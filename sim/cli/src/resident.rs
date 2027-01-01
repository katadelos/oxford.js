//! One immutable bake per team. Requests have exclusive use of a small
//! spatial overlay. No simulation state survives the request.
use super::*;
use oxford_sim::Threshold;
use serde::Deserialize;
use std::{
    collections::HashMap,
    hash::{DefaultHasher, Hash, Hasher},
    io::{BufRead, BufReader, Read},
    os::unix::net::UnixListener,
    time::Duration,
};

type Rect = [i32; 6];
#[derive(Deserialize, Default)]
#[serde(default, deny_unknown_fields)]
struct Patch {
    remove: Vec<Rect>,
    fittings_out: Vec<Rect>,
    add: Vec<Rect>,
    levels: Vec<[i32; 3]>,
    decks_out: Vec<Rect>,
    decks_in: Vec<Rect>,
    doors_out: Vec<Threshold>,
    doors_in: Vec<Threshold>,
}
#[derive(Deserialize)]
struct Route {
    points: Vec<[i32; 2]>,
    feet: Option<i32>,
}

fn walk(city: &City, route: Route) -> Value {
    let mut prev = None;
    let mut feet = route.feet.unwrap_or_default();
    let mut samples = 0;
    let mut rise = 0;
    for pair in route.points.windows(2) {
        let [[a, b], [x, z]] = [pair[0], pair[1]];
        let n = ((f64::from(x - a).hypot(f64::from(z - b)) / 50.).ceil() as i64).max(1);
        for j in i64::from(samples != 0)..=n {
            let x = a + (i64::from(x - a) * j / n) as i32;
            let z = b + (i64::from(z - b) * j / n) as i32;
            samples += 1;
            match city.walking_level(x, z, feet, prev) {
                Err(reason) => {
                    return json!({"clear":false,"samples":samples,"reason":reason,
                    "at":[x as f64/1000.,z as f64/1000.],"feetMm":feet});
                }
                Ok((y, deck)) => {
                    if prev.is_some() {
                        rise = rise.max(y.abs_diff(feet));
                    }
                    prev = Some(deck);
                    feet = y;
                }
            }
        }
    }
    json!({"clear":true,"samples":samples,"maxStepMm":rise,"feetMm":feet})
}

// Only the small ordered tables need a merged view. The terrain and
// million-entry obstacle index remain shared, including their backing arrays.
fn merged<T: Clone, K: Eq + Hash>(
    base: &[T],
    out: Vec<T>,
    mut rows: Vec<T>,
    key: impl Fn(&T) -> K,
) -> Result<Option<Vec<T>>> {
    if out.is_empty() && rows.is_empty() {
        return Ok(None);
    }
    let mut counts = HashMap::new();
    for row in out {
        *counts.entry(key(&row)).or_insert(0usize) += 1;
    }
    for row in base {
        if let Some(count) = counts.get_mut(&key(row))
            && *count > 0
        {
            *count -= 1;
        } else {
            rows.push(row.clone())
        }
    }
    if counts.values().any(|&n| n != 0) {
        return Err(
            "Unmatched deck or doorway. Check the compiled base and builder selection.".into(),
        );
    }
    Ok(Some(rows))
}
fn request(shared: &mut Arc<City>, mut req: Value) -> Result<Value> {
    let bounds: Option<[i32; 4]> =
        serde_json::from_value(req["bounds"].take()).map_err(|e| e.to_string())?;
    if let Some(area) = bounds
        && req["geometry"] == true
    {
        let links = shared
            .pedestrian_links(area)
            .map(|pair| {
                pair.map(|i| {
                    let p = &shared.walk.nodes[i as usize];
                    [p.x as f64 / 1000., p.z as f64 / 1000.]
                })
            })
            .collect::<Vec<_>>();
        return Ok(json!(links));
    }
    let city = Arc::get_mut(shared).unwrap();
    let identity = city.identity;
    let mut key = DefaultHasher::new();
    identity.hash(&mut key);
    let patch = req["patch"].take();
    patch.to_string().hash(&mut key);
    let p: Patch = serde_json::from_value(patch).map_err(|e| e.to_string())?;
    let mut decks = merged(&city.decks, p.decks_out, p.decks_in, |r| *r)?;
    let mut doors = merged(&city.thresholds, p.doors_out, p.doors_in, |d| {
        (
            d.x,
            d.z,
            d.y,
            d.dx,
            d.dz,
            d.width,
            d.height,
            d.kind.clone(),
            d.through,
        )
    })?;
    let changed = decks.is_some()
        || doors.is_some()
        || !p.add.is_empty()
        || !p.fittings_out.is_empty()
        || !p.remove.is_empty()
        || !p.levels.is_empty();
    let mut culled = 0;
    if changed {
        culled = city.preview(&p.remove, &p.fittings_out, p.add, p.levels)?;
        city.identity = key.finish();
    }
    if let Some(rows) = &mut decks {
        rows.sort_by_key(|r| (r[1], r[0], r[5]));
        std::mem::swap(rows, &mut city.decks);
    }
    if let Some(rows) = &mut doors {
        rows.sort_by_key(|d| (d.x, d.z, d.y, d.dx, d.dz));
        std::mem::swap(rows, &mut city.thresholds);
    }
    // Always restore the original view, including on invalid simulation arguments.
    let result = (|| {
        if let Some(args) = req.get_mut("args") {
            let args: Vec<String> =
                serde_json::from_value(args.take()).map_err(|e| e.to_string())?;
            return execute_with(shared.clone(), parse(args.into_iter())?);
        }
        let routes: Vec<Route> =
            serde_json::from_value(req["routes"].take()).map_err(|e| e.to_string())?;
        let mut result = json!({"paths":routes.into_iter().map(|r|walk(shared,r)).collect::<Vec<_>>(),"city":shared.identity.to_string(),"culledFittings":culled});
        if let Some(area) = bounds {
            let start = Instant::now();
            result["pedestrians"] = shared.pedestrian_clearance(area, 20);
            result["checkMs"] = json!(start.elapsed().as_secs_f64() * 1000.);
        }
        Ok(result)
    })();
    let city = Arc::get_mut(shared).unwrap();
    city.identity = identity;
    city.end_preview();
    if let Some(rows) = decks {
        city.decks = rows;
    }
    if let Some(rows) = doors {
        city.thresholds = rows;
    }
    result
}

pub(super) fn serve() -> Result<Value> {
    let err = |e: std::io::Error| e.to_string();
    let socket = env::args().nth(2).ok_or("Expected a socket path")?;
    let file = fs::File::open(env::args().nth(3).ok_or("Expected a frozen city")?).map_err(err)?;
    // SAFETY: the coordinator holds a private immutable snapshot, published
    // by rename. No writer modifies this inode during the mapping's lifetime.
    let mapped = unsafe { memmap2::Mmap::map(&file) }.map_err(err)?;
    let mut city = Arc::new(City::decode(&mapped)?);
    drop(mapped);
    let listener = UnixListener::bind(&socket).map_err(err)?;
    listener.set_nonblocking(true).map_err(err)?;
    let mut last = Instant::now();
    while last.elapsed() < Duration::from_secs(180) {
        let mut client = match listener.accept() {
            Ok((s, _)) => s,
            Err(e) if e.kind() == std::io::ErrorKind::WouldBlock => {
                std::thread::sleep(Duration::from_millis(20));
                continue;
            }
            Err(e) => return Err(err(e)),
        };
        // Darwin inherits the listening socket's nonblocking flag.
        // A paving delta or a full doorway result can span many buffers.
        client.set_nonblocking(false).map_err(err)?;
        client
            .set_write_timeout(Some(Duration::from_secs(30)))
            .map_err(err)?;
        client
            .set_read_timeout(Some(Duration::from_secs(15)))
            .map_err(err)?;
        let mut line = String::new();
        if BufReader::new(&client)
            .take(16 << 20)
            .read_line(&mut line)
            .is_err()
        {
            continue;
        }
        let result = match serde_json::from_str::<Value>(&line) {
            Ok(v) if v == "stop" => break,
            Ok(v) => request(&mut city, v),
            Err(e) => Err(e.to_string()),
        };
        let reply = match result {
            Ok(v) => json!({"result":v,"pid":std::process::id()}),
            Err(e) => json!({"error":e}),
        };
        let _ = writeln!(client, "{reply}");
        last = Instant::now();
    }
    Ok(Value::Null)
}
