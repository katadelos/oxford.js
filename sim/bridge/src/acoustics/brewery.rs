// Approximate the long ranges by their working axes. The brewhouse
// doors face the yard, the link runs over the dray road. Transmission
// through a floor is appreciably lower than through an open cart door.
use super::{HZ, Point, Street, smooth};

pub(super) fn at_work([x, z, _]: Point) -> bool {
    ((-181.8..-134.).contains(&x) && (365.0..401.).contains(&z))
        || ((-215.0..-127.).contains(&x) && (403.0..428.).contains(&z))
        || ((222.0..236.0).contains(&x) && (417.0..426.0).contains(&z))
        || ((235.0..250.).contains(&x) && (411.0..460.).contains(&z))
}

#[derive(PartialEq, Clone, Copy)]
enum Room {
    Brew,
    Rack,
    Link,
    Tun,
    Tower,
    Cooler,
    Stores,
}
fn room([x, z, y]: Point) -> Option<(Room, u8)> {
    use Room::*;
    if (-181.8..-134.).contains(&x) && (362.0..400.6).contains(&z) && y < 3.5 {
        let loft = u8::from(y > -3.44);
        let u = x + 144.37 - (z - 372.43) * 0.257;
        if (-4.8..4.9).contains(&u) && z < 391.9 {
            return Some((Tun, loft));
        }
        if z > 376.4 && x < -157.6 && x > -181.75 + 0.16 * (z - 377.16) {
            return Some((if x < -167.82 { Rack } else { Brew }, loft));
        }
        if loft == 1 && (z - 388.47).abs() < 1.36 && x > -157.6 && x < -144.3 {
            return Some((Link, 1));
        }
    }
    if (235.0..250.).contains(&x) && (410.0..460.0).contains(&z) {
        let d = z + 0.14 * (x - 237.15);
        if d < 427.4 && x < 245.6 {
            return Some((Cooler, u8::from(y > 5.8)));
        }
        if d < 436.6 && x > 237.15 + 0.14 * (z - 431.55) && x < 248.8 {
            return Some((
                Tower,
                // The receiver is a storey above the malt mill. The
                // tower sill datum is -1.36 m, below the yard survey zero.
                [2.45, 6.05, 10.1, 14.3]
                    .into_iter()
                    .filter(|level| y > *level)
                    .count() as u8,
            ));
        }
        if d > 436.6 && x > 236.53 + 0.14 * (z - 440.33) {
            return Some((Stores, u8::from(y > 2.55)));
        }
    }
    None
}

pub(super) fn floor(p: Point) -> Option<u32> {
    room(p).map(|(_, floor)| if floor > 0 { 4 } else { 1 })
}

pub(super) fn path(a: Point, b: Point) -> Option<f32> {
    use Room::*;
    let left = room(a);
    Some(match (left, room(b)) {
        (None, None) => return None,
        (Some((u, i)), Some((v, j))) if i != j => {
            if u == v {
                0.23
            } else {
                0.075
            }
        }
        (Some(u), Some(v)) if u == v => 1.,
        (Some((Link, _)), Some(_)) | (Some(_), Some((Link, _))) => 0.62,
        (Some((Brew, _)), Some((Rack, _))) | (Some((Rack, _)), Some((Brew, _))) => 0.47,
        (Some((r, 0)), None) | (None, Some((r, 0))) => {
            let [x, z, _] = if left.is_some() { b } else { a };
            let (e, s) = match r {
                Brew => (-157.6, 388.17),
                Rack => (-172.61, 400.48),
                Tun => (-149.17, 372.43),
                Tower => (236.87, 429.58),
                Cooler => (236.3, 424.78),
                _ => return Some(0.16),
            };
            0.15 + 0.70 * (1. - smooth(0.8, 5.5, (x - e).hypot(z - s)))
        }
        _ => 0.13,
    })
}

impl Street {
    pub(super) fn breweries(&mut self, tick: f64, jump: bool) {
        let minute = (tick / (60. * HZ as f64)).rem_euclid(1440.);
        let running = |from: f64, to: f64| (from..to).contains(&minute);
        let prev = self.tick;
        // End of travel is a quarter revolution from the crank's
        // vertical starting position. Don't replay impacts after seeks.
        let contact = |hz: f64, phase: f64| {
            let count = |t: f64| (t * hz / HZ as f64 + phase).floor();
            !jump && count(tick) > count(prev)
        };
        let lion = (self.eye[0] + 161.).abs() < 95. && (self.eye[1] - 393.).abs() < 81.;
        let city = (self.eye[0] - 243.).abs() < 80. && (self.eye[1] - 433.).abs() < 72.;
        if !(lion || city) {
            return;
        }
        let in_shift = |morrells, hanley| {
            let (start, end) = if lion { morrells } else { hanley };
            running(start, end)
        };
        let (at, rpm, drive, mill) = if lion {
            (
                [-159.65, 384.8, -5.87],
                36.,
                running(375., 960.),
                [-164.7, 381.4, -1.827],
            )
        } else {
            (
                [243., 433.25, 0.15],
                42.,
                running(360., 1020.),
                [243., 433.25, 11.5],
            )
        };
        if drive {
            self.rolling(c"brewBelt", at, 0.133, 5.8, rpm as f32 / 36.);
            if contact(2. * rpm / 60., 0.5) {
                self.effect(c"brewBearing", at, 0.184, 7.2);
            }
        }
        if in_shift((330., 570.), (375., 570.)) {
            self.rolling(c"brewGrain", mill, 0.156, 5.7, 1.);
        }
        if lion && running(315., 1020.) {
            let stream = [-127.046, 408.8, -6.84];
            self.rolling(c"streamFlow", stream, 0.166, 6., 1.1);
            if contact(5. * 24. / 60., 0.) {
                self.effect(c"brewFloat", stream, 0.22, 6.5);
            }
        }
        if in_shift((240., 1290.), (336., 1034.)) {
            self.rolling(
                c"boilerFire",
                if lion {
                    [-191., 417., -6.2]
                } else {
                    [241., 418., -0.7]
                },
                0.15,
                5.,
                1.,
            );
        }
        if in_shift((540., 760.), (548., 777.)) {
            self.rolling(
                c"copperBoil",
                if lion {
                    [-164.7, 395.15, -5.4]
                } else {
                    [243., 432.6, 4.3]
                },
                0.142,
                4.8,
                0.92,
            );
        }
        if in_shift((690., 960.), (629., 856.)) {
            self.rolling(
                c"brewRunoff",
                if lion {
                    [-165.19, 388.12, -1.93]
                } else {
                    [241., 424., 1.25]
                },
                0.12,
                3.8,
                1.,
            );
        }
    }
}
