//! Straight crossings of the compiled openings. A diagonal slide around
//! a blocked jamb must not count as walking along the requested line.
use oxford_sim::{City, HZ, Threshold, UNIT, protocol::walk_speed};
use serde_json::{Value, json};

const REACH: i32 = walk_speed::NORMAL as i32 / 2;
fn m(mm: i32) -> f64 {
    f64::from(mm) / 1000.
}

fn cross(city: &City, d: &Threshold, offset: i32, sign: i32) -> Value {
    let project = |a, b, distance| {
        ((i64::from(a) * i64::from(distance) + i64::from(b) * i64::from(offset)) / i64::from(UNIT))
            as i32
    };
    let mut feet = d.y;
    let mut deck = None;
    let mut rise = 0;
    for tick in 0..=HZ as i32 {
        let along = sign * (REACH - tick * walk_speed::NORMAL as i32 / HZ as i32);
        let x = d.x + project(d.dx, d.dz, along);
        let z = d.z + project(d.dz, -d.dx, along);
        let (y, raised) = match city.walking_level(x, z, feet, deck) {
            Ok(level) => level,
            Err(reason) => {
                let problem = if reason == "obstacle" && city.clear(x, z, 0) {
                    "shoulder"
                } else {
                    reason
                };
                return json!({"problem":problem,"at":[m(x),m(z)],"feet":m(feet)});
            }
        };
        if along == 0 && y.abs_diff(d.y) > 350 {
            return json!({"problem":"sill-level","at":[m(x),m(z)],"feet":m(y)});
        }
        if deck.is_some() {
            rise = rise.max((y - feet).abs());
        }
        feet = y;
        deck = Some(raised);
    }
    json!({"maxStep":m(rise)})
}

fn opening(city: &City, d: &Threshold, id: String) -> Value {
    let mut result = json!({"id":id,"kind":d.kind,"at":[m(d.x),m(d.z)],"sill":m(d.y),
        "width":m(d.width),"height":m(d.height),"normal":[d.dx as f64/UNIT as f64,d.dz as f64/UNIT as f64]});
    let margin = d.width / 2 - City::PLAYER_RADIUS;
    let axis = f64::from(d.dx).hypot(f64::from(d.dz));
    if margin <= 0 || d.height < 1650 || (axis - f64::from(UNIT)).abs() > 2. {
        result["status"] = json!("blocked");
        result["problem"] = json!(if margin <= 0 {
            "width"
        } else if d.height < 1650 {
            "height"
        } else {
            "normal"
        });
        return result;
    }
    let mut paths = Vec::new();
    let mut clear = Vec::new();
    for offset in [0, -margin / 2, margin / 2, -margin, margin] {
        let enter = cross(city, d, offset, 1);
        let exit = cross(city, d, offset, -1);
        if enter["problem"].is_null() && exit["problem"].is_null() {
            clear.push(m(offset));
        }
        paths.push(json!({"offset":m(offset),"in":enter,"out":exit}));
    }
    // No walking survey at either end of the centre line is a separate
    // failure from hitting an obstacle on the way through.
    result["status"] = json!(if clear.is_empty()
        && paths[0]["in"]["problem"] == "no-ground"
        && paths[0]["out"]["problem"] == "no-ground"
    {
        "missingGround"
    } else if clear.is_empty() {
        "blocked"
    } else if clear[0] == 0. {
        "passed"
    } else {
        "offsetOnly"
    });
    result["clearOffsets"] = json!(clear);
    result["paths"] = Value::Array(paths);
    result
}

pub fn probe(city: &City) -> Value {
    let mut rows = Vec::new();
    for (i, d) in city
        .thresholds
        .iter()
        .enumerate()
        .filter(|(_, d)| d.through)
    {
        rows.push(opening(city, d, format!("thresholds/{i}")));
    }
    for (i, d) in city.doors.iter().enumerate().filter(|(_, d)| d.through) {
        let opening_data = Threshold {
            x: d.x,
            z: d.z,
            y: d.y,
            kind: d.kind.clone(),
            width: d.width,
            height: d.height,
            dx: d.dx,
            dz: d.dz,
            through: true,
            node: d.node as i32,
        };
        rows.push(opening(city, &opening_data, format!("doors/{i}")));
    }
    json!({"kind":"doorway","shoulder":m(City::PLAYER_RADIUS),"reach":m(REACH),"results":rows})
}
