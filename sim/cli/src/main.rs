//! Native offline host. Commands, physics and checkpoint semantics live in oxford-sim.
mod doorways;
#[cfg(unix)]
mod resident;
#[cfg(unix)]
mod workshop;
use oxford_sim::{City, Command, Config, Event, HZ, Simulation, Stop};
use serde_json::{Value, json};
use std::{
    env, fs,
    io::{BufWriter, Write},
    path::{Path, PathBuf},
    sync::{Arc, Mutex},
    time::Instant,
};

const USAGE: &str = "oxford-run --world FILE.oxcity [--scenario day|morning-rush|crossing]
  [--start TICK --count N --seed N --seeds N --weather Clear|Rain|Snow]
  [--ticks DURATION --until EVENT --target ID --commands FILE.jsonl]
  [--load FILE --fork-tick TICK | --seek-tick TICK] [--jump-minute MINUTE] [--save FILE]
  [--person ID --inspect --at EAST SOUTH --span METRES --sample-every TICKS]
  [--trace FILE.jsonl --limit N --profile]
oxford-run --world FILE.oxcity --doorways";
type Result<T> = std::result::Result<T, String>;
struct Options {
    world: PathBuf,
    config: Config,
    seeds: u32,
    duration: u64,
    stop: Stop,
    log: Vec<Command>,
    load: Option<PathBuf>,
    save: Option<PathBuf>,
    fork: Option<u64>,
    seek: Option<u64>,
    jump: Option<u32>,
    id: u32,
    region: Option<(i32, i32)>,
    span: i32,
    sample: u64,
    trace: Option<PathBuf>,
    limit: usize,
    profile: bool,
    doorways: bool,
}
fn metres(s: &str) -> Result<i32> {
    let x = s.parse::<f64>().map_err(|_| "Invalid coordinates")?;
    if !x.is_finite() || x.abs() > 100_000.0 {
        return Err("Position outside survey range".into());
    }
    Ok((x * 1000.).round() as i32)
}
fn parse(mut args: impl Iterator<Item = String>) -> Result<Options> {
    let mut o = Options {
        world: PathBuf::new(),
        config: Config::default(),
        seeds: 1,
        duration: 180 * HZ,
        stop: Stop::default(),
        log: vec![],
        load: None,
        save: None,
        fork: None,
        seek: None,
        jump: None,
        id: 0,
        region: None,
        span: 32_000,
        sample: 6,
        trace: None,
        limit: 20,
        profile: false,
        doorways: false,
    };
    let (mut inspect, mut start, mut count, mut configured) = (false, false, false, false);
    let mut duration = None;
    while let Some(flag) = args.next() {
        let mut next = || {
            args.next()
                .ok_or_else(|| format!("Missing value after {flag}"))
        };
        macro_rules! num {
            () => {
                next()?
                    .parse()
                    .map_err(|_| format!("Expected integer for {flag}"))?
            };
        }
        match flag.as_str() {
            "--world" => o.world = next()?.into(),
            "--doorways" => o.doorways = true,
            "--scenario" => {
                o.config.scenario = next()?;
                configured = true
            }
            "--count" => {
                o.config.count = num!();
                count = true
            }
            "--start" => {
                o.config.start = num!();
                start = true
            }
            "--seed" => {
                o.config.seed = num!();
                configured = true
            }
            "--weather" => {
                o.config.weather = next()?;
                configured = true
            }
            "--seeds" => o.seeds = num!(),
            "--ticks" => duration = Some(num!()),
            "--jump-minute" => o.jump = Some(num!()),
            "--until" => o.stop.kind = next()?,
            "--target" => o.stop.id = num!(),
            "--person" => o.id = num!(),
            "--at" => o.region = Some((metres(&next()?)?, metres(&next()?)?)),
            "--span" => o.span = metres(&next()?)?,
            "--sample-every" => o.sample = num!(),
            "--trace" => o.trace = Some(next()?.into()),
            "--limit" => o.limit = num!(),
            "--load" => o.load = Some(next()?.into()),
            "--save" => o.save = Some(next()?.into()),
            "--fork-tick" => o.fork = Some(num!()),
            "--seek-tick" => o.seek = Some(num!()),
            "--inspect" => inspect = true,
            "--profile" => o.profile = true,
            "--commands" => {
                let data = fs::read_to_string(next()?).map_err(|e| e.to_string())?;
                for (i, line) in data
                    .lines()
                    .enumerate()
                    .filter(|(_, l)| !l.trim().is_empty())
                {
                    o.log.push(
                        serde_json::from_str(line)
                            .map_err(|e| format!("Command line {}: {e}", i + 1))?,
                    )
                }
            }
            _ => return Err(format!("Unrecognised option {flag}\n{USAGE}")),
        }
    }
    if o.world.as_os_str().is_empty() {
        return Err(USAGE.into());
    }
    if !(1..=10_000).contains(&o.seeds) || o.sample == 0 || o.span < 1 || o.limit > 100_000 {
        return Err("Invalid seeds, interval, span or limit".into());
    }
    if o.config.scenario == "crossing" {
        if !count {
            o.config.count = 0
        }
        if !start {
            o.config.start = 0
        }
    } else if o.config.scenario == "morning-rush" && !count {
        o.config.count = 100_000
    }
    if o.seeds > 1 && (o.load.is_some() || o.save.is_some() || o.trace.is_some()) {
        return Err("Run one seed when reading or writing a session or trace".into());
    }
    if o.load.is_some() && (configured || count || start) {
        return Err("A session supplies its own starting configuration".into());
    }
    if o.fork.is_some() && o.seek.is_some()
        || o.load.is_none() && (o.fork.is_some() || o.seek.is_some())
    {
        return Err("Use --load and one of --fork-tick or --seek-tick".into());
    }
    if o.seek.is_some() && (!o.log.is_empty() || o.save.is_some() || o.jump.is_some()) {
        return Err("Use --fork-tick to change or save a branch".into());
    }
    if o.fork.is_some() && o.save == o.load {
        return Err("Choose a new destination for the branch".into());
    }
    o.duration = duration.unwrap_or(if o.jump.is_some() { 0 } else { o.duration });
    if inspect || o.seek.is_some() {
        o.duration = 0
    }
    if o.trace.is_some() && o.region.is_none() && o.id == 0 {
        return Err("Select --at or --person for the trace".into());
    }
    if o.save.as_ref() == Some(&o.world)
        || o.trace.as_ref() == Some(&o.world)
        || o.trace.is_some() && (o.trace == o.save || o.trace == o.load)
    {
        return Err("Input and output paths conflict".into());
    }
    Ok(o)
}
fn write(path: &Path, data: &[u8]) -> Result<()> {
    let mut name = path.as_os_str().to_owned();
    name.push(format!(".{}.tmp", std::process::id()));
    let mut file = fs::File::create_new(&name).map_err(|e| e.to_string())?;
    file.write_all(data)
        .and_then(|_| file.sync_all())
        .and_then(|_| fs::rename(&name, path))
        .map_err(|e| e.to_string())
}
fn sample(o: &Options, sim: &Simulation, w: &mut impl Write) -> Result<()> {
    // A resident has a direct journey slot. Following one person for a day
    // should not construct the street, railway and wildlife at every sample.
    if (1..=sim.config().count).contains(&o.id) {
        let pose = sim.resident_pose(o.id).filter(|p| {
            o.region
                .is_none_or(|(x, z)| (p.x - x).abs() <= o.span / 2 && (p.z - z).abs() <= o.span / 2)
        });
        return writeln!(w, "{}", json!({"tick":sim.tick(),"poses":pose.as_slice()}))
            .map_err(|e| e.to_string());
    }
    let mut poses = if let Some((x, z)) = o.region {
        let r = o.span / 2;
        let mut ps = sim.sample(x, z, r * 2);
        ps.retain(|p| (p.x - x).abs() <= r && (p.z - z).abs() <= r);
        ps
    } else {
        sim.sample(0, 0, 200_000_000)
    };
    if o.id != 0 {
        poses.retain(|p| p.id == o.id)
    }
    writeln!(w, "{}", json!({"tick":sim.tick(),"poses":poses})).map_err(|e| e.to_string())
}
fn run(city: Arc<City>, o: &Options, index: u32) -> Result<Value> {
    let start = Instant::now();
    let mut sim = if let Some(path) = &o.load {
        Simulation::restore(
            city.clone(),
            &fs::read(path).map_err(|e| e.to_string())?,
            o.fork.or(o.seek),
        )?
    } else {
        let mut config = o.config.clone();
        config.seed = config
            .seed
            .checked_add(index as u64)
            .ok_or("Seed overflow")?;
        Simulation::new(city.clone(), config)?
    };
    for cmd in &o.log {
        sim.enqueue(cmd.clone())?;
    }
    if let Some(minute) = o.jump {
        sim.jump(minute)?;
    }
    let from = sim.tick();
    let through = from.checked_add(o.duration).ok_or("Tick overflow")?;
    let mut samples = o
        .trace
        .as_ref()
        .map(|p| fs::File::create_new(p).map(BufWriter::new))
        .transpose()
        .map_err(|e| e.to_string())?;
    if let Some(w) = &mut samples {
        sample(o, &sim, w)?
    }
    let mut next = from.saturating_add(o.sample);
    let ready = Instant::now();
    let mut events = Vec::<Event>::new();
    let mut matched = None;
    let mut totals = std::collections::BTreeMap::<String, u64>::new();
    let mut timings = Vec::new();
    let mut reason = "limit".to_string();
    while sim.tick() < through {
        let end = if samples.is_some() {
            next.min(through)
        } else {
            through
        };
        let begun = Instant::now();
        let step = sim.advance(end, &o.stop, if o.profile { 1 } else { 1024 });
        if o.profile && timings.len() < 200_000 {
            timings.push(begun.elapsed().as_nanos() as u64)
        }
        for e in sim.events() {
            if e.tick == step.tick
                && (o.stop.id == 0 || o.stop.id == e.id)
                && (step.reason == "matched" && e.kind == o.stop.kind
                    || step.reason == "blocked" && e.kind == "blocked")
            {
                matched = Some(e.clone());
            }
            *totals.entry(e.kind.clone()).or_default() += 1;
            if events.len() < o.limit {
                events.push(e)
            }
        }
        if let Some(w) = &mut samples
            && (step.tick == end || step.reason != "yield")
        {
            sample(o, &sim, w)?;
            next = next.saturating_add(o.sample);
        }
        match step.reason.as_str() {
            "yield" | "limit" => {}
            "invalid" => return Err(format!("Invalid tick or command at {}", step.tick)),
            _ => {
                reason = step.reason;
                break;
            }
        }
    }
    let duration = ready.elapsed();
    if let Some(w) = &mut samples {
        w.flush().map_err(|e| e.to_string())?
    }
    if let Some(path) = &o.save {
        write(path, &sim.checkpoint()?)?
    }
    let ms = |t: std::time::Duration| t.as_secs_f64() * 1000.;
    let mut result = json!({"tick":sim.tick(),"from":from,"seed":sim.config().seed,"reason":reason,
        "elapsedMs":ms(start.elapsed()),"simulationMs":ms(duration),"events":events,"eventCounts":totals,
        "summary":sim.inspect(0),"world":format!("{:016x}",city.identity)});
    if let Some(e) = matched {
        result["match"] = json!({"event":e,"decision":sim.traffic_inspect(e.id)});
    }
    if !timings.is_empty() {
        timings.sort_unstable();
        let us = |pct| timings[(timings.len() - 1) * pct / 100] as f64 / 1000.;
        result["tickUs"] =
            json!({"samples":timings.len(),"p50":us(50usize),"p95":us(95usize),"p99":us(99usize)});
    }
    if o.id != 0 {
        result["person"] = sim.inspect(o.id)
    }
    if let Some((x, z)) = o.region {
        let mut poses = sim.sample(x, z, o.span);
        poses.retain(|p| (p.x - x).abs() <= o.span / 2 && (p.z - z).abs() <= o.span / 2);
        let n = poses.len();
        poses.truncate(o.limit);
        let r = o.span / 2;
        let inside = |a: i32, b: i32| (a - x).abs() <= r && (b - z).abs() <= r;
        let links = |g: &oxford_sim::Graph| {
            g.edges
                .iter()
                .filter_map(|&[i, j, _]| {
                    let a = &g.nodes[i as usize];
                    let b = &g.nodes[j as usize];
                    (a.x.min(b.x) <= x + r
                        && a.x.max(b.x) >= x - r
                        && a.z.min(b.z) <= z + r
                        && a.z.max(b.z) >= z - r)
                        .then_some([a.x, a.z, b.x, b.z, (a.width + b.width) / 2])
                })
                .collect::<Vec<_>>()
        };
        result["area"] = json!({"walk":links(&city.walk),"road":links(&city.road),
            "doors":city.doors.iter().filter(|d|inside(d.x,d.z)).map(|d|[d.x,d.z]).collect::<Vec<_>>(),
            "lamps":city.lamps.iter().filter(|p|inside(p[0],p[1])).collect::<Vec<_>>()});
        result["region"] = json!({"count":n,"poses":poses});
        if o.duration == 0 {
            result["pedestrians"] = city.pedestrian_clearance([x-r,z-r,x+r,z+r],o.limit);
        }
    }
    Ok(result)
}
fn execute() -> Result<Value> {
    #[cfg(unix)]
    if env::args().nth(1).as_deref() == Some("--traffic") {
        return workshop::serve();
    }
    #[cfg(unix)]
    if env::args().nth(1).as_deref() == Some("--resident") {
        return resident::serve();
    }
    let o = parse(env::args().skip(1))?;
    let bytes = fs::read(&o.world).map_err(|e| {
        format!(
            "Cannot open {} ({e}). Run make sim-world.",
            o.world.display()
        )
    })?;
    let city = Arc::new(City::decode(&bytes)?);
    drop(bytes);
    execute_with(city, o)
}
fn execute_with(city: Arc<City>, o: Options) -> Result<Value> {
    if o.doorways {
        return Ok(doorways::probe(&city));
    }
    if o.seeds == 1 {
        return run(city, &o, 0);
    }
    let next = std::sync::atomic::AtomicU32::new(0);
    let results = Mutex::new(Vec::new());
    let jobs = std::thread::available_parallelism()
        .map_or(1, usize::from)
        .min(o.seeds as usize)
        .min(4);
    std::thread::scope(|scope| {
        for _ in 0..jobs {
            scope.spawn(|| {
                loop {
                    let i = next.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
                    if i >= o.seeds {
                        break;
                    }
                    let r = run(city.clone(), &o, i);
                    results.lock().unwrap().push((i, r));
                }
            });
        }
    });
    let mut rows = results.into_inner().unwrap();
    rows.sort_unstable_by_key(|r| r.0);
    rows.into_iter()
        .map(|r| r.1)
        .collect::<Result<Vec<_>>>()
        .map(Value::Array)
}
fn main() {
    if env::args().any(|s| s == "--help") {
        println!("{USAGE}");
        return;
    }
    match execute() {
        Ok(v) => println!("{v}"),
        Err(e) => {
            eprintln!("{e}");
            std::process::exit(1)
        }
    }
}
