//! Quinton's 1902 plan, Woolley fig. 20. Use the cartway as a sound
//! path through the street range. Transmission factors are estimates.
use super::{Point, Pose, Street, position, smooth};

#[derive(Clone, Copy, PartialEq)]
pub(super) enum Room {
    Vault,
    Stair,
    Wing(bool, bool), // west of the arch, behind the cross wall
    Pans,
    Boiler,
    Service,
    Store,
    Upper(u8, Partition),
}

#[derive(Clone, Copy, PartialEq)]
pub(super) enum Partition {
    Front,
    Rear,
    Side,
    Dining,
    Loft,
}

// Local x west, d inward from Park End Street, y above the range datum.
fn local([e, s, y]: Point) -> Point {
    let (u, v) = (e + 362.52, s - 260.46);
    [
        -0.997907 * u + 0.064659 * v,
        0.064659 * u + 0.997907 * v,
        y + 6.6585,
    ]
}

pub(super) fn room(p: Point) -> Option<Room> {
    if !(-372. ..-351.).contains(&p[0]) || !(259. ..290.).contains(&p[1]) {
        return None;
    }
    let [x, d, y] = local(p);
    if x.abs() > 9.28 || !(0. ..28.42).contains(&d) || !(-0.5..14.79).contains(&y) {
        return None;
    }
    if d < 13.74 {
        if (x + 3.55).abs() < 1.34 && (9.37..13.42).contains(&d) {
            return Some(Room::Stair);
        }
        let rear = d > 6.86;
        // Split within the floor thickness, beneath seated pose roots.
        return Some(if y >= 3.64 {
            let floor = if y >= 10.74 {
                3
            } else if y >= 6.97 {
                2
            } else {
                1
            };
            let space = if rear {
                if x < -5.03 {
                    Partition::Side
                } else {
                    Partition::Rear
                }
            } else if floor == 3 && x < -2.56 {
                Partition::Dining
            } else {
                Partition::Front
            };
            Room::Upper(floor, space)
        } else if x.abs() < 1.84 {
            Room::Vault
        } else {
            Room::Wing(x > 0., rear)
        });
    }
    if d < 23.11 && x < 4.16 {
        (y < 4.27).then_some(Room::Pans)
    } else if y >= 3.64 {
        (y < 7.38).then_some(Room::Upper(1, Partition::Loft))
    } else if d < 19.65 {
        Some(Room::Service)
    } else if d < 23.11 {
        Some(Room::Boiler)
    } else {
        Some(Room::Store)
    }
}

pub(super) fn path(a: Point, b: Point) -> Option<f32> {
    use Room::*;
    let first = room(a);
    // Sound coming through an open door is strongest on its centre line.
    // Keep the path reciprocal as a walker moves through the opening.
    let opening = |side, axis: usize, centre: f32| {
        let p = local(if first == Some(side) { a } else { b });
        0.27 + 0.53 * (1. - smooth(0.55, 2.6, (p[axis] - centre).abs()))
    };
    Some(match (first, room(b)) {
        (None, None) => return None,
        (Some(u), Some(v)) if u == v => 1.,
        (Some(u), None) | (None, Some(u)) => {
            let [x, d, _] = local(if first.is_none() { a } else { b });
            let open = if d < 0. {
                1. - smooth(1.84, 6., x.abs())
            } else {
                0.
            };
            match u {
                Vault => 0.17 + 0.83 * open,
                Pans => 0.09 + 0.45 * open,
                _ => 0.14,
            }
        }
        (Some(Upper(i, _)), Some(Upper(j, _))) if i == j => 0.44,
        (Some(Stair), Some(Upper(_, Partition::Rear)))
        | (Some(Upper(_, Partition::Rear)), Some(Stair)) => 0.64,
        (Some(Upper(..)), _) | (_, Some(Upper(..))) => 0.13,
        (Some(Vault), Some(Pans)) | (Some(Pans), Some(Vault)) => 0.75,
        (Some(Vault), Some(Wing(_, rear))) | (Some(Wing(_, rear)), Some(Vault)) => {
            opening(Vault, 1, if rear { 8.15 } else { 4.55 })
        }
        (Some(Service), Some(Pans)) | (Some(Pans), Some(Service)) => opening(Service, 1, 15.57),
        (Some(Service), Some(Boiler)) | (Some(Boiler), Some(Service)) => opening(Service, 0, 6.6),
        _ => 0.27,
    })
}

fn ahead(p: Pose, reach: f32) -> Point {
    let [x, z, y] = position(p);
    [
        x + reach * p.dx as f32 * 1e-6,
        z + reach * p.dz as f32 * 1e-6,
        y,
    ]
}

impl Street {
    pub(super) fn works_loops(&mut self, p: Pose, task: u32) {
        // The shift at the middle pan keeps steam up. The relief worker
        // takes over the same loop and the fire dies down at wash-up.
        if task == 29 {
            let [x, z, y] = ahead(p, 1.02);
            self.rolling(c"copperBoil", [x, z, y + 1.01], 0.192, 5.65, 1.);
            // Furnace in the adjoining boiler house, x=5.6, d=21.94.
            self.rolling(c"boilerFire", [-366.69, 282.72, y + 0.53], 0.136, 4., 1.);
        } else if p.speed != 0 {
            // The porter still faces inward when backing the empty barrow.
            let [x, z, y] = ahead(p, 1.06);
            let pace = p.speed.abs() as f32 * 0.001;
            let weight = if task == 32 { 0.122 } else { 0.086 };
            self.rolling(
                c"handcart",
                [x, z, y + 0.34],
                weight * pace.min(1.),
                4.5,
                0.82 * pace,
            );
        }
    }

    // Tool positions and contact times from cooperPose.js.
    pub(super) fn works_contact(&mut self, p: Pose, task: u32, hit: impl Fn(u32) -> bool) {
        let contact = |phase: f32| hit((phase * 65536.).round() as u32);
        let (name, volume, radius, height, forward) = match task {
            29 if contact(0.5) => (c"paddle", 0.155, 4.5, 1.01, 0.78),
            30 if contact(0.49) => (c"peel", 0.122, 3., 0.872, 0.377),
            31 if contact(0.61) => (c"twine", 0.108, 2.6, 0.992, 0.448),
            // The back stroke reverses the wheel in the atlas. The same
            // spot on the axle catches at half a turn in either direction.
            32 | 34 if p.speed != 0 && contact(0.5) => {
                let load = if task == 32 { 0.084 } else { 0.048 };
                (c"axle", load, 3., 0.18, 0.74)
            }
            35 if contact(0.492) => (c"crock", 0.142, 3.7, 0.981, 0.636),
            36 if contact(0.43) => (c"sugar", 0.132, 3., 0.98, 0.51),
            37 if contact(0.5) => (c"crate", 0.167, 5., 0.84, 0.7),
            39 if contact(0.11) || contact(0.484) => (c"nib", 0.074, 1.86, 0.801, 0.5),
            40 if (p.action >> 8) & 255 == 29 && contact(0.5) => (c"crock", 0.093, 3., 0.99, 0.7),
            41 if contact(0.5) => (c"timePunch", 0.206, 4.6, 1.22, 0.46),
            41 if contact(0.34) || contact(0.6) => (c"timeSlip", 0.089, 2.2, 1.22, 0.46),
            _ => return,
        };
        let [x, z, y] = ahead(p, forward);
        self.effect(name, [x, z, y + height], volume, radius);
    }
}
