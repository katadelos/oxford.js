//! Public rooms. Survey axes and thresholds follow the matching plans in
//! src/survey. The falloff, transmission and colour of the voices are staged.
use super::{Point, smooth};
use Inn::*;
use Wall::*;
use std::f32::consts::FRAC_1_SQRT_2;

enum Inn {
    Farmers,
    Bear,
    Turf,
    KingsArms,
    WhiteHorse,
    Plough,
    Crown,
    Coach,
    StarGarter,
    Maidenhead,
    MarketVaults,
    Plumbers,
    Bookbinders,
    CastleHotel,
    RoyalBlenheim,
    Chequers,
}

enum Wall {
    Front,
    Inset(f32),
    Left,
    Right,
    Corner(Splay),
}

// The Plumbers' door bisects a right angle. At the Royal Blenheim the
// two street walls meet at an acute angle. Use each sill line for both
// the cut through the floor and the transmission of street sound.
struct Splay {
    at: [f32; 2],
    along: [f32; 2],
}
const PLUMBERS: Splay = Splay {
    at: [-2.0525, 0.5925],
    along: [FRAC_1_SQRT_2; 2],
};
const BLENHEIM: Splay = Splay {
    at: [-6.384073, 0.785905],
    along: [0.838471, 0.544946],
};

impl Splay {
    fn left(&self, d: f32) -> f32 {
        self.at[0] - (d - self.at[1]) * self.along[0] / self.along[1]
    }

    fn project(&self, x: f32, d: f32) -> (f32, f32) {
        let (x, d) = (x - self.at[0], d - self.at[1]);
        let [a, b] = self.along;
        (b * x + a * d, a * x - b * d)
    }
}

impl Wall {
    // Signed distance into the house, then station along this face.
    fn project(&self, [x, d, _]: Point, half: f32) -> (f32, f32) {
        match self {
            Front => (d, x),
            Inset(offset) => (d - offset, x),
            Left => (x + half, d),
            Right => (half - x, d),
            Corner(splay) => splay.project(x, d),
        }
    }
}

// Face, station, clear width and height, then the stone's half-width and projection.
struct Door(Wall, f32, [f32; 2], [f32; 2]);

struct House {
    inn: Inn,
    sill: Point, // middle of frontage at finished floor height
    along: [f32; 2],
    size: Point, // half-width, public depth, clear height
    doors: &'static [Door],
    voices: [f32; 3], // level per customer, reach, pitch
}

const HOUSES: &[House] = &[
    House {
        inn: Farmers,
        sill: [-2.27, 461.03, -6.138],
        along: [-0.999736, -0.022982],
        size: [4.351, 5.18, 2.2],
        doors: &[
            Door(Front, -1.52, [0.934, 2.04], [0.582, 0.355]),
            Door(Front, 0.91, [0.934, 2.04], [0.582, 0.355]),
        ],
        voices: [0.085, 2.55, 0.955],
    },
    House {
        inn: Bear,
        sill: [476.44, 360.245, -0.72],
        along: [-0.375270, -0.926916],
        size: [3.997, 9.62, 2.34],
        doors: &[Door(Front, 1.18, [1.55, 2.144], [0.89, 0.92])],
        voices: [0.093, 2.68, 0.975],
    },
    House {
        inn: Turf,
        sill: [645.7765, 19.2015, -1.557],
        along: [0.999422, 0.034002],
        size: [3.367, 11.66, 2.245],
        doors: &[
            Door(Front, 0., [1.018, 2.071], [0.627, 0.38]),
            Door(Right, 4.435, [0.934, 2.012], [0.569, 0.727]),
        ],
        voices: [0.099, 2.76, 1.018],
    },
    House {
        inn: KingsArms,
        sill: [566.4355, -20.116, -0.796],
        along: [0.973136, -0.230233],
        size: [4.856, 10.929, 2.98],
        doors: &[Door(Left, 5.465, [1.839, 2.116], [1.015, 0.34])],
        voices: [0.092, 3.35, 1.045],
    },
    House {
        inn: WhiteHorse,
        sill: [467.255, 31.39, -0.201],
        along: [0.979579, -0.201059],
        size: [2.139, 9., 2.38],
        doors: &[Door(Front, -1.25, [1.02, 2.095], [0.615, 0.32])],
        voices: [0.083, 2.42, 0.99],
    },
    House {
        inn: Plough,
        sill: [264.3111, 152.8416, 0.348],
        along: [-0.31, -0.950737],
        size: [2.81, 12.6, 2.74],
        doors: &[
            Door(Front, -1.877, [1.094, 2.191], [0.655, 0.305]),
            Door(Right, 11.04, [1.23, 2.15], [0.723, 0.305]),
        ],
        voices: [0.097, 2.9, 1.003],
    },
    House {
        inn: Crown,
        sill: [283.9973, 294.044, 0.686],
        along: [-0.970146, 0.242522],
        size: [11.381, 5.73, 2.81],
        doors: &[
            Door(Front, -2.35, [1.26, 2.14], [0.78, 0.37]),
            Door(Front, 3.64, [1.26, 2.14], [0.78, 0.37]),
        ],
        voices: [0.097, 3.08, 0.996],
    },
    House {
        inn: Coach,
        sill: [548.4902, -4.821, -0.585],
        along: [0.845080, -0.534640],
        size: [2.579, 7.18, 2.655],
        doors: &[Door(Front, 0., [1.1, 2.078], [0.654, 0.34])],
        voices: [0.082, 2.48, 0.964],
    },
    House {
        inn: StarGarter,
        sill: [295.9458, 196.3067, 0.77],
        along: [0.350956, 0.936392],
        size: [2.581, 15.35, 2.98],
        doors: &[
            Door(Front, -1.54, [1.21, 2.31], [0.704, 0.32]),
            Door(Front, 1.56, [1.414, 2.31], [0.799, 0.32]),
        ],
        voices: [0.092, 2.85, 1.039],
    },
    House {
        inn: Maidenhead,
        sill: [448.67, 213.91, 0.681],
        along: [-0.282403, -0.959296],
        size: [6.87, 7.24, 3.24],
        doors: &[Door(Front, 1.8, [1.46, 2.16], [0.875, 0.36])],
        voices: [0.093, 3.05, 1.004],
    },
    House {
        inn: MarketVaults,
        sill: [389.4688, 317.7704, 1.279],
        along: [-0.956674, 0.291162],
        size: [2.646, 12.21, 3.32],
        doors: &[Door(Front, 1.49, [1.24, 2.228], [0.806, 0.38])],
        voices: [0.094, 2.92, 0.981],
    },
    House {
        inn: Plumbers,
        sill: [264.0566, 714.5888, -6.903],
        along: [0.993056, -0.117642],
        size: [2.645, 7.3, 2.814],
        doors: &[Door(Corner(PLUMBERS), 0., [1.166, 2.11], [0.718, 0.294])],
        voices: [0.082, 2.42, 0.947],
    },
    House {
        inn: Bookbinders,
        sill: [-496.7673, -381.796, -6.278],
        along: [-0.787384, 0.616463],
        size: [4.915, 8.08, 2.77],
        doors: &[Door(Right, 1.18, [1.1, 2.093], [0.677, 0.245])],
        voices: [0.087, 2.66, 1.011],
    },
    House {
        inn: CastleHotel,
        sill: [-395.635, 262.5, -6.595],
        along: [-0.998107, 0.061499],
        size: [4.91, 10.31, 3.24],
        doors: &[Door(Front, 0., [1.112, 2.169], [0.857, 0.36])],
        voices: [0.073, 2.78, 1.029], // quieter company over tea
    },
    House {
        inn: RoyalBlenheim,
        sill: [228.775, 459.75, -1.93],
        along: [0.998628, 0.052363],
        size: [6.684, 8.13, 3.55],
        doors: &[Door(Corner(BLENHEIM), 0., [1.54, 2.206], [0.884, 0.34])],
        voices: [0.092, 3.17, 0.984],
    },
    House {
        inn: Chequers,
        sill: [409.3707, 334.5943, 0.446],
        along: [-0.164399, -0.986394],
        size: [11.075, 7.4, 2.837],
        doors: &[
            Door(Front, 7.255, [1.03, 2.113], [0.605, 0.263]),
            Door(Inset(2.54), 2.165, [1.04, 2.113], [0.61, 0.263]),
            Door(Inset(2.54), -4.14, [0.977, 2.113], [0.579, 0.263]),
            Door(Inset(2.84), -5.6, [1.09, 2.113], [0.635, 0.263]),
        ],
        voices: [0.088, 2.91, 0.979],
    },
];

// Hall’s 67/C/6/2. The lounge and club step back from the tap.
fn chequers_front(x: f32) -> f32 {
    if x < -4.725 {
        2.84
    } else if x < 3.375 {
        2.54
    } else {
        0.
    }
}

impl House {
    fn local(&self, [e, s, y]: Point) -> Point {
        let [x, z, floor] = self.sill;
        let [u, v] = self.along;
        let (a, b) = (e - x, s - z);
        [u * a + v * b, v * a - u * b, y - floor]
    }

    fn contains(&self, p: Point, steps: bool) -> bool {
        let [w, depth, high] = self.size;
        let [x, d, h] = p;
        // The lower stones at the Bear and Turf lie 311 mm below the boards.
        let bottom = if steps { -0.36 } else { -0.26 };
        if !(bottom..high).contains(&h) {
            return false;
        }
        // The Crown's projecting bar occupies part of the yard. The
        // Vaults' eastern party line follows No. 133's oblique return.
        let front = match self.inn {
            Chequers => chequers_front(x),
            Crown if (x + 6.87).abs() <= 3.33 => -1.22,
            // Two canted bays project between the hotel's narrow gates.
            CastleHotel => -0.94 * ((1.62 - (x.abs() - 2.86).abs()) / 0.865).clamp(0., 1.),
            _ => 0.,
        };
        let depth = match self.inn {
            Chequers if x > 9.895 => 4.65,
            Chequers if x > 3.375 => 6.45,
            Chequers if x > -4.725 => 6.81,
            _ => depth,
        };
        let left = match self.inn {
            Maidenhead => -w * 0.5, // No. 10 shares the southern gable
            MarketVaults => -w + (95. / 725.) * d,
            Plumbers => PLUMBERS.left(d).max(-w),
            RoyalBlenheim => BLENHEIM.left(d).max(-6.894854 - 0.444353 * d),
            _ => -w,
        };
        if (left..=w).contains(&x) && (front..=depth).contains(&d) {
            return true;
        }
        // The stone extends under the two jambs and onto the pavement.
        steps
            && self
                .doors
                .iter()
                .any(|Door(wall, centre, _, [half, projection])| {
                    let (inside, along) = wall.project(p, w);
                    inside.abs() <= *projection && (along - centre).abs() <= *half
                })
    }
}

fn room(p: Point, steps: bool) -> Option<(&'static House, Point)> {
    for house in HOUSES {
        // Allow for the long rooms behind the narrow Cornmarket and
        // High Street fronts, including the oblique rear corners.
        let reach = house.size[0] + house.size[1];
        if (house.sill[0] - p[0]).abs() <= reach && (house.sill[1] - p[1]).abs() <= reach {
            let q = house.local(p);
            if house.contains(q, steps) {
                return Some((house, q));
            }
        }
    }
    None
}

pub(super) fn voices(p: Point) -> Option<[f32; 3]> {
    room(p, false).map(|(house, _)| house.voices)
}

pub(super) fn floor(p: Point) -> Option<u32> {
    let (house, [x, d, _]) = room(p, true)?;
    let hard = match house.inn {
        Chequers => d < chequers_front(x) + 0.255,
        Farmers => x < 0.2 || d < 0.26, // quarries up to the oak divider
        Bear => d < 0.3 || d < 1.988 && (x - 1.18).abs() < 0.84,
        Turf => d < 5.92, // flags between the two doors
        KingsArms => x < -4.47 || x < -2.57 && (d - 5.465).abs() < 0.945,
        WhiteHorse => d < 0.34,
        Plough => d < 0.24 || x > 2.237,
        Crown => d < 1.838 && (x + 2.35).abs().min((x - 3.64).abs()) <= 0.78,
        Coach => d < 0.22 || d < 4.374 && x.abs() < 0.612,
        StarGarter => {
            d < 0.28
                || d < 2.128 && (x + 1.54).abs() < 0.693
                || d < 7.518 && (x - 1.56).abs() < 0.693
        }
        Maidenhead => d < 0.3 || d < 2.169 && (x - 1.8).abs() < 0.935,
        MarketVaults => d < 0.32 || d < 2. && (x - 1.49).abs() < 0.764,
        Plumbers => {
            let (inside, along) = PLUMBERS.project(x, d);
            inside < 0.336 || inside < 1.575 && along.abs() < 0.648
        }
        Bookbinders => x > 4.615,
        // Dampen the heel over the small fireside rug.
        CastleHotel if (x + 2.905).abs() < 0.999 && (d - 5.057).abs() < 0.862 => return Some(2),
        CastleHotel => d < 3.551 && x.abs() < 0.909,
        RoyalBlenheim => {
            let (inside, along) = BLENHEIM.project(x, d);
            inside < 0.316 && along.abs() <= 0.884 || inside < 1.874 && along.abs() <= 0.843
        }
    };
    Some(if hard { 1 } else { 4 })
}

// Sample the straight sound path at the plane of a door or screen.
// The gradual edge keeps a passing voice audible just round a jamb.
fn gap(at: f32, centre: f32, width: f32) -> f32 {
    1. - smooth(-0.16, 0.21, (at - centre).abs() - width * 0.5)
}

pub(super) fn path(a: Point, b: Point) -> Option<f32> {
    let (house, p, q) = if let Some((house, p)) = room(a, false) {
        (house, p, house.local(b))
    } else {
        let (house, p) = room(b, false)?;
        (house, p, house.local(a))
    };
    let cross = |axis: usize, wall: f32| {
        let k = 1 - axis;
        let t = (wall - p[axis]) / (q[axis] - p[axis]);
        (0. ..=1.).contains(&t).then(|| p[k] + t * (q[k] - p[k]))
    };
    // The Farmers' screen stops short of the bar. The paired glass
    // screens at the Turf and King's Arms leave the middle clear. Take
    // the bowed screen at the plane of its throat.
    let screen = |axis, wall, centre, width| {
        cross(axis, wall).map_or(1., |u| 1. - 0.6 * gap(u, centre, width))
    };
    let pair =
        |wall, centre, width| cross(1, wall).map_or(1., |x| 1. - 0.6 * gap(x.abs(), centre, width));
    let direct = match house.inn {
        Chequers => {
            screen(0, 3.375, 3.225, 6.45)
                * screen(0, -1.065, 4.03, 2.54)
                * screen(0, -4.725, 5.657, 2.303)
        }
        Farmers => screen(0, 0.251, 1.011, 1.502),
        // At the Bear the passage between the two leaves leads to
        // the public bar. The back room opens only on the street end.
        Bear => {
            screen(0, 0.12, 0.606, 0.609)
                * screen(0, 0.12, 2.857, 0.773)
                * screen(1, 4.95, 1.08, 5.23)
        }
        Turf => pair(7.99, 1.893, 2.144),
        KingsArms => pair(4.2, 2.788, 3.364),
        // The bay returns screen the bar door from a walker close to
        // the yard windows. Two more screens divide the parlour.
        Crown => {
            screen(0, -10.2, -0.61, 1.22)
                * screen(0, -3.54, -0.61, 1.22)
                * screen(0, 2.38, 0.95, 1.3)
                * screen(0, 2.38, 4.38, 2.1)
        }
        // The passage runs alongside the tap before the cross wall
        // turns visitors into the back room through a central opening.
        StarGarter => {
            screen(0, 0.767, 0.813, 1.09)
                * screen(0, 0.767, 5.008, 4.448)
                * pair(8.94, 1.524, 1.632)
        }
        Maidenhead => screen(0, -0.245, 1.1385, 1.703) * screen(0, 3.748, 1.1385, 1.703),
        MarketVaults => screen(1, 7.66, 1.2065, 2.439),
        Bookbinders => screen(1, 2.28, -2.7975, 3.635) * screen(1, 2.28, 3.4725, 2.285),
        _ => 1.,
    };
    if house.contains(q, false) {
        return Some(direct);
    }
    let mut open = 0_f32;
    for Door(wall, centre, [width, height], _) in house.doors {
        let (a, x) = wall.project(p, house.size[0]);
        let (b, z) = wall.project(q, house.size[0]);
        if a >= 0. && b < 0. {
            let t = a / (a - b);
            let u = x + t * (z - x);
            let y = p[2] + t * (q[2] - p[2]);
            let aperture = gap(u, *centre, *width)
                * (1. - smooth(height - 0.18, height + 0.15, y))
                * smooth(-0.23, 0., y);
            open = open.max(aperture);
        }
    }
    Some(direct * (0.16 + 0.78 * open))
}
