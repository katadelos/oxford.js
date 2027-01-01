//! A single baked Oxford per checkout. Only the recorded input checkpoints
//! and the cursor survive a restart. A comparison never advances either.
use super::*;
use oxford_sim::{Boundary, TrafficRules};
use serde::{Deserialize, Serialize};
use std::{
    collections::{BTreeMap, VecDeque},
    io::{BufRead, BufReader, Read},
    os::unix::net::UnixListener,
    time::Duration,
};

fn err(e: impl std::fmt::Display) -> String {
    e.to_string()
}

#[derive(Deserialize, Default)]
#[serde(default, deny_unknown_fields)]
struct Request {
    op: String,
    session: String,
    config: Config,
    commands: Vec<Command>,
    load: Option<PathBuf>,
    from_tick: Option<u64>,
    rules: TrafficRules,
    until: String,
    target: u32,
    seconds: u64,
    seeds: u32,
    tick: Option<u64>,
    before: Option<u64>,
    at: Option<[i32; 2]>,
    radius: i32,
    compare: bool,
}

#[derive(Serialize, Deserialize)]
struct Case {
    world: u64,
    config: Config,
    rules: TrafficRules,
    start: u64,
    end: u64,
    cursor: u64,
    target: u32,
    checkpoints: Vec<u64>,
    report: Value,
}

impl Case {
    fn summary(&self) -> Value {
        json!({"config":self.config,"rules":self.rules,"start":self.start,"end":self.end,
            "cursor":self.cursor,"target":self.target,"checkpoints":self.checkpoints,
            "counts":self.report["counts"],"retained":self.report["retained"]})
    }
    fn save(&self, path: &Path) -> Result<()> {
        write(
            &path.join("case.json"),
            &serde_json::to_vec(self).map_err(err)?,
        )
    }
    fn inspect(&self, id: u32) -> Vec<&Value> {
        self.report["incidents"]
            .as_array()
            .unwrap()
            .iter()
            .filter(|e| id == 0 || e["id"] == id || e["other"] == id)
            .collect()
    }
}

fn start(city: &Arc<City>, q: &Request, index: u32) -> Result<Simulation> {
    let mut sim = if let Some(path) = &q.load {
        let sim = Simulation::restore(city.clone(), &fs::read(path).map_err(err)?, None)?;
        if let Some(from) = q.from_tick {
            sim.workshop_seek(from)?
        } else {
            sim
        }
    } else {
        let mut config = q.config.clone();
        config.seed = config
            .seed
            .checked_add(u64::from(index))
            .ok_or("Seed overflow")?;
        Simulation::new(city.clone(), config)?
    };
    sim.set_rules(q.rules)?;
    for command in &q.commands {
        sim.enqueue(command.clone())?;
    }
    Ok(sim)
}

fn advance(
    sim: &mut Simulation,
    end: u64,
    stop: &Stop,
    events: &mut BTreeMap<String, u32>,
) -> Result<Option<Event>> {
    while sim.tick() < end {
        let step = sim.advance(end, stop, 1024);
        let mut matched = None;
        for e in sim.events() {
            *events.entry(e.kind.clone()).or_default() += 1;
            if e.tick == step.tick
                && (e.id == stop.id || stop.id == 0)
                && (step.reason == "matched" && e.kind == stop.kind
                    || step.reason == "blocked" && e.kind == "blocked")
            {
                matched = Some(e);
            }
        }
        if matched.is_some() {
            return Ok(matched);
        }
        if !matches!(step.reason.as_str(), "limit" | "yield") {
            return Err(format!(
                "Simulation stopped at {} ({})",
                step.tick, step.reason
            ));
        }
    }
    Ok(None)
}

fn record(city: &Arc<City>, q: &Request, path: &Path) -> Result<Value> {
    let mut sim = start(city, q, 0)?;
    let first = sim.tick();
    let end = first + q.seconds * HZ;
    let monitor = matches!(
        q.until.as_str(),
        "incident"
            | "overlap"
            | "off_road"
            | "stalled"
            | "no_progress"
            | "reversal"
            | "pedestrian_oscillation"
            | "pedestrian_trapped"
            | "cab_pickup_stalled"
            | "cycle_oscillation"
            | "cycle_blocked"
            | "cycle_contact"
    );
    let stop = Stop {
        kind: if monitor {
            String::new()
        } else {
            q.until.clone()
        },
        id: q.target,
    };
    let mut ring = VecDeque::new();
    let mut events = BTreeMap::new();
    let mut matched = None;
    ring.push_back((first, sim.workshop_save()?));
    while sim.tick() < end {
        let to = end.min(sim.tick() + 5 * HZ);
        if monitor {
            while sim.tick() < to {
                let since = sim.tick();
                advance(
                    &mut sim,
                    to.min(since + HZ - since % HZ),
                    &stop,
                    &mut events,
                )?;
                matched = sim.workshop_incident(&q.until, q.target, since);
                if matched.is_some() {
                    break;
                }
            }
        } else {
            matched = advance(&mut sim, to, &stop, &mut events)?;
        }
        if ring.len() == 8 {
            ring.remove(1);
        }
        ring.push_back((sim.tick(), sim.workshop_save()?));
        if matched.is_some() {
            break;
        }
    }
    let report = sim.traffic_report(0);
    let target = if q.target != 0 {
        q.target
    } else {
        matched
            .as_ref()
            .map(|e| e.id)
            .unwrap_or_else(|| report["incidents"][0]["id"].as_u64().unwrap_or(0) as u32)
    };
    let case = Case {
        world: city.identity,
        config: sim.config().clone(),
        rules: q.rules,
        start: first,
        end: sim.tick(),
        cursor: sim.tick(),
        target,
        checkpoints: ring.iter().map(|p| p.0).collect(),
        report,
    };
    fs::create_dir_all(path).map_err(err)?;
    for (tick, data) in ring {
        write(&path.join(tick.to_string()), &data)?;
    }
    case.save(path)?;
    Ok(
        json!({"recording":case.summary(),"matched":matched,"eventCounts":events,
        "decision":sim.traffic_inspect(target),"incidents":case.inspect(target)}),
    )
}

fn restore(city: &Arc<City>, case: &Case, path: &Path, tick: u64) -> Result<Simulation> {
    if tick < case.start || tick > case.end {
        return Err("Tick outside recorded interval".into());
    }
    let at = case
        .checkpoints
        .iter()
        .rev()
        .find(|&&n| n <= tick)
        .ok_or("No earlier checkpoint")?;
    // A rewind pins the exact state independently of the rolling window.
    let saved = if tick == case.cursor && *at != tick {
        tick
    } else {
        *at
    };
    let data = fs::read(path.join(saved.to_string())).map_err(err)?;
    let mut sim = Simulation::workshop_load(city.clone(), &data)
        .map_err(|e| format!("{e}. Record this incident again if the state layout changed."))?;
    sim.set_rules(case.rules)?;
    advance(&mut sim, tick, &Stop::default(), &mut BTreeMap::new())?;
    sim.clear_observations();
    Ok(sim)
}

fn explore(city: &Arc<City>, q: &Request) -> Result<Value> {
    let mut runs = vec![];
    let mut issues = BTreeMap::new();
    for n in 0..q.seeds {
        let mut sim = start(city, q, n)?;
        let end = sim.tick() + q.seconds * HZ;
        let mut events = BTreeMap::new();
        advance(&mut sim, end, &Stop::default(), &mut events)?;
        let report = sim.traffic_report(0);
        for item in report["incidents"].as_array().unwrap() {
            let pose = &item["pose"];
            if let (Some(x), Some(z)) = (pose["x"].as_i64(), pose["z"].as_i64()) {
                let cell = (
                    x.div_euclid(25000) * 25,
                    z.div_euclid(25000) * 25,
                    item["kind"].as_str().unwrap().to_owned(),
                );
                let entry = issues.entry(cell).or_insert((
                    0,
                    sim.config().seed,
                    item["id"].clone(),
                    item["firstTick"].clone(),
                ));
                entry.0 += 1;
            }
        }
        runs.push(
            json!({"seed":sim.config().seed,"eventCounts":events,"counts":report["counts"],
            "dropped":report["dropped"],"first":report["incidents"][0]}),
        )
    }
    let mut cells: Vec<_> = issues.into_iter().collect();
    cells.sort_by_key(|(_, v)| std::cmp::Reverse(v.0));
    let hotspots:Vec<_>=cells.into_iter().take(16).map(|((x,z,kind),(count,seed,id,tick))|
        json!({"cellMetres":[x,z],"kind":kind,"retained":count,"seed":seed,"target":id,"firstTick":tick})).collect();
    Ok(json!({"runs":runs,"hotspots":hotspots}))
}

struct Reference {
    key: Value,
    result: Value,
    boundary: Option<Arc<Boundary>>,
}
fn play(
    mut sim: Simulation,
    q: &Request,
    target: u32,
    mut capture: Option<&mut Boundary>,
) -> Result<Value> {
    let from = sim.tick();
    let end = from + q.seconds * HZ;
    let mut events = BTreeMap::new();
    let mut timeline = vec![];
    let mut next = from;
    loop {
        if target != 0 && sim.tick() >= next {
            timeline.push(sim.traffic_sample(target));
            next += HZ;
        }
        if sim.tick() == end {
            break;
        }
        let to = if capture.is_some() {
            sim.tick() + 1
        } else {
            end.min(sim.tick() + HZ)
        };
        advance(&mut sim, to, &Stop::default(), &mut events)?;
        if let Some(b) = capture.as_mut() {
            b.record(&sim);
        }
    }
    let report = sim.traffic_report(0);
    Ok(
        json!({"from":from,"tick":sim.tick(),"eventCounts":events,"counts":report["counts"],
        "first":report["incidents"][0],"decision":sim.traffic_inspect(target),"timeline":timeline}),
    )
}

fn replay(
    city: &Arc<City>,
    cache: &mut Option<Reference>,
    case: &Case,
    path: &Path,
    q: &Request,
    target: u32,
) -> Result<Value> {
    let tick = q.tick.unwrap_or(case.cursor);
    let key = json!([
        q.session,
        case.config,
        case.start,
        case.end,
        case.rules,
        tick,
        q.seconds,
        target,
        q.at,
        q.radius
    ]);
    let mut result = json!({"rules":q.rules,"target":target,"replayedDrivers":0});
    if q.compare || q.at.is_some() {
        let hit = cache.as_ref().is_some_and(|r| r.key == key);
        if !hit {
            let sim = restore(city, case, path, tick)?;
            let mut boundary = q.at.map(|p| Boundary::new(&sim, p, q.radius, target));
            let baseline = play(sim, q, target, boundary.as_mut())?;
            *cache = Some(Reference {
                key,
                result: baseline,
                boundary: boundary.map(Arc::new),
            });
        }
        result["cachedReference"] = json!(hit);
    }
    let mut sim = restore(city, case, path, tick)?;
    sim.set_rules(q.rules)?;
    if q.at.is_some() {
        result["replayedDrivers"] = json!(
            cache
                .as_ref()
                .unwrap()
                .boundary
                .as_ref()
                .unwrap()
                .replay(&mut sim)?
        );
    }
    result["after"] = play(sim, q, target, None)?;
    if q.compare {
        let before = &cache.as_ref().unwrap().result;
        let after = &result["after"];
        let different = before["timeline"]
            .as_array()
            .unwrap()
            .iter()
            .zip(after["timeline"].as_array().unwrap())
            .find(|(a, b)| a != b)
            .map(|(a, b)| json!({"before":a,"after":b}));
        result["firstChangedSample"] = json!(different);
        result["before"] = before.clone();
        result["recordedRules"] = json!(case.rules);
    }
    Ok(result)
}

fn run(city: &Arc<City>, cache: &mut Option<Reference>, base: &Path, q: Request) -> Result<Value> {
    if q.session.is_empty()
        || q.session.len() > 64
        || !q
            .session
            .bytes()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, b'-' | b'_'))
    {
        return Err("Invalid session name".into());
    }
    q.rules.checked()?;
    if q.op == "replay" && q.seconds > 300 {
        return Err("Use record for runs longer than five minutes".into());
    }
    if q.seconds > 86400 || q.seeds > 64 || q.op == "replay" && q.at.is_some() && q.seconds > 30 {
        return Err("Maximum one day, 64 seeds, or 30 seconds of local playback".into());
    }
    let path = base.join(&q.session);
    match q.op.as_str() {
        "record" => {
            *cache = None;
            return record(city, &q, &path);
        }
        "explore" => return explore(city, &q),
        "street" => {
            let [x, z] = q.at.ok_or("Provide a street position")?;
            return Ok(start(city, &q, 0)?.street(x, z));
        }
        _ => {}
    }
    let mut case: Case = serde_json::from_slice(
        &fs::read(path.join("case.json"))
            .map_err(|_| format!("Record a traffic session named {} first", q.session))?,
    )
    .map_err(err)?;
    if case.world != city.identity {
        return Err("Different city. Record the incident again.".into());
    }
    let id = if q.target == 0 { case.target } else { q.target };
    match q.op.as_str() {
        "status" => Ok(json!({"recording":case.summary(),"incidents":case.inspect(q.target)})),
        "replay" => replay(city, cache, &case, &path, &q, id),
        "inspect" | "rewind" => {
            let mut tick = q.tick.unwrap_or(case.cursor);
            if let Some(seconds) = q.before {
                let incident = case
                    .inspect(id)
                    .into_iter()
                    .last()
                    .ok_or("No retained incident for this actor")?;
                tick = incident["firstTick"]
                    .as_u64()
                    .ok_or("Missing incident tick")?
                    .saturating_sub(seconds.saturating_mul(HZ))
                    .max(case.start);
            }
            let sim = restore(city, &case, &path, tick)?;
            if q.op == "rewind" {
                let old = case.cursor;
                if tick != old && !case.checkpoints.contains(&tick) {
                    write(&path.join(tick.to_string()), &sim.workshop_save()?)?;
                }
                case.cursor = tick;
                case.target = id;
                case.save(&path)?;
                if old != tick && !case.checkpoints.contains(&old) {
                    let _ = fs::remove_file(path.join(old.to_string()));
                }
            }
            let mut result = json!({"recording":case.summary(),"tick":tick,"decision":sim.traffic_inspect(id),"incidents":case.inspect(id)});
            if let Some([x, z]) = q.at {
                result["street"] = sim.street(x, z);
                result["nearby"] = json!(sim.sample(x, z, q.radius));
            }
            Ok(result)
        }
        _ => Err("Unknown traffic operation".into()),
    }
}

pub(super) fn serve() -> Result<Value> {
    let mut args = env::args().skip(2);
    let socket = args.next().ok_or("Missing socket")?;
    let world = args.next().ok_or("Missing city")?;
    let base = PathBuf::from(args.next().ok_or("Missing cache directory")?);
    let city = Arc::new(City::decode(&fs::read(world).map_err(err)?)?);
    let server = UnixListener::bind(&socket).map_err(err)?;
    server.set_nonblocking(true).map_err(err)?;
    let mut idle = Instant::now();
    let mut cache = None;
    while idle.elapsed() < Duration::from_secs(600) {
        let (mut stream, _) = match server.accept() {
            Ok(s) => s,
            Err(e) if e.kind() == std::io::ErrorKind::WouldBlock => {
                std::thread::sleep(Duration::from_millis(8));
                continue;
            }
            Err(e) => return Err(err(e)),
        };
        stream.set_nonblocking(false).map_err(err)?;
        stream
            .set_read_timeout(Some(Duration::from_secs(15)))
            .map_err(err)?;
        stream
            .set_write_timeout(Some(Duration::from_secs(15)))
            .map_err(err)?;
        let mut line = String::new();
        if BufReader::new((&stream).take(16 << 20))
            .read_line(&mut line)
            .is_err()
        {
            continue;
        }
        let start = Instant::now();
        let stop = line.trim() == "stop";
        let response = if stop {
            Ok(json!({"stopped":true}))
        } else {
            serde_json::from_str(&line)
                .map_err(err)
                .and_then(|q| run(&city, &mut cache, &base, q))
        };
        let mut response = match response {
            Ok(v) => json!({"result":v}),
            Err(e) => json!({"error":e}),
        };
        response["world"] = json!(format!("{:016x}", city.identity));
        response["pid"] = json!(std::process::id());
        response["runMs"] = json!(start.elapsed().as_millis());
        let _ = writeln!(stream, "{response}");
        if stop {
            break;
        }
        idle = Instant::now();
    }
    Ok(Value::Null)
}
