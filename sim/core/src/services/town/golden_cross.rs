//! Golden Cross Hotel, 1907. Pantin figs 15–16 and Taunt HT10410.
//! Room uses, rota, guests and rounds are staged. The working handle
//! turns on the middle socket of the three-motion engine in goldenBar.
use super::*;

pub(super) const HOUSE: &str = "Golden Cross Hotel";
pub(super) const DINING: &str = "Golden Cross dining room";
pub(super) const OFFICE: &str = "Golden Cross office";
pub(super) const KITCHEN: &str = "Golden Cross kitchen";
pub(super) const PORTER: &str = "Golden Cross yard porter";
pub(super) const NORTH: &str = "Golden Cross north chambers";
pub(super) const SOUTH: &str = "Golden Cross south chambers";
pub(super) const OPEN: u64 = 9 * HOUR;

fn inn(x: i32, z: i32) -> Point {
    let along = |a, b| ((955336_i64 * a as i64 + 295520_i64 * b as i64) / 1_000_000) as i32;
    (327000 + along(x, z), 278500 + along(z, -x))
}

pub(super) fn bar() -> Bar {
    Bar {
        approach: [
            inn(33100, -1100),
            inn(33950, -3980),
            inn(39900, -3980),
            inn(39900, -1100),
            inn(40075, -1100),
        ],
        serve: inn(41225, -1100),
        at_pump: inn(41225, 350),
        facing: inn(40225, 350),
        engine: Engine::GoldenCross,
        interval: 18,
    }
}

pub(super) fn height(city: &City, (x, z): Point, leg: usize, room: &str) -> Option<i32> {
    // Sample the landing through the clear hall, not through a fitted
    // bed or table. Use the baked deck on the winders beside room 58.
    if leg < 2 {
        return Some(city.ground(x, z, 5000, false)?[2]);
    }
    let (a, b) = inn(21100, -4920);
    let ground = city.ground(a, b, 5000, false)?[2];
    let floor = city.deck(a, b, ground, true).ok()??;
    let u = x - 327000;
    let v = z - 278500;
    let south = ((295520_i64 * u as i64 + 955336_i64 * v as i64) / 1_000_000) as i32;
    let east = ((955336_i64 * u as i64 - 295520_i64 * v as i64) / 1_000_000) as i32;
    let rise = match room {
        // From the yard there is a choice of the hotel hall or the
        // stair door beside the arch. The latter crosses under room
        // 58 before turning back above the same run of wheel tracks.
        NORTH if leg == 2 && (31500..35000).contains(&east) => {
            return Some(city.ground(x, z, 5000, false)?[2]);
        }
        NORTH if (3..=20).contains(&leg) && east >= 35250 => {
            let step = leg as i32 - 2;
            return city.deck(x, z, floor + step * 3200 / 18, true).ok()?;
        }
        NORTH if leg == 9 && east < 23000 => {
            ((-south - 5905 + 220).div_euclid(220)).clamp(0, 18) * 3200 / 18
        }
        NORTH if leg > 9 => 3200,
        SOUTH if leg == 4 => (south - 3840 + 120).clamp(0, 1200) * 889 / 1200,
        SOUTH if (5..=8).contains(&leg) => {
            // Each chord crosses two winders. The outer chords are
            // shorter in east projection than the pair at the crown.
            let (start, span) = [(0, 150), (150, 390), (540, 390), (930, 150)][leg - 5];
            let d = (19420 - east - start).clamp(0, span);
            889 + ((leg as i32 - 5) * 1422 + d * 1422 / span) / 4
        }
        SOUTH if leg == 9 => 2311 + (5040 - south + 120).clamp(0, 1200) * 889 / 1200,
        SOUTH if leg > 9 => 3200,
        _ => 0,
    };
    Some(floor + rise)
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let clock = |t: u64| t / 100 * HOUR + t % 100 * MIN;
    let visit = |name, route: Vec<Point>, facing, start, end| Booking {
        name,
        route,
        facing,
        start: clock(start),
        end: clock(end),
        seat: 0,
        order: None,
        side: 0,
        keeper: name == HOUSE,
    };
    let b = bar();
    let [yard, door, lobby, _, client] = b.approach;
    // Relieve at the north end in the gap between rounds.
    for (start, end) in [(900, 1216), (1219, 1552), (1555, 1928), (1931, 2300)] {
        out.push(visit(
            HOUSE,
            vec![yard, door, lobby, inn(41225, -3900), b.serve],
            client,
            start,
            end,
        ));
    }
    counter(out, b, HOUSE);
    let hall = [inn(21050, -1100), inn(21050, -3340), inn(21050, -5420)];
    table(
        out,
        DINING,
        &hall,
        [
            (
                &[
                    inn(20500, -5420),
                    inn(20500, -7950),
                    inn(16120, -7950),
                    inn(16120, -7050),
                ],
                460,
            ),
            (
                &[
                    inn(20500, -5420),
                    inn(20500, -7950),
                    inn(17900, -7950),
                    inn(17900, -7050),
                ],
                460,
            ),
        ],
        &[
            (751, 839),
            (1213, 1310),
            (1330, 1421),
            (1759, 1904),
            (1934, 2050),
        ],
    );
    for (start, end) in [(728, 1106), (1110, 1510), (1514, 1853), (1857, 2205)] {
        let mut desk = hall.to_vec();
        desk.extend([
            inn(22200, -5420),
            inn(23180, -4920),
            inn(23180, -6690),
            inn(24381, -6190),
        ]);
        out.push(visit(OFFICE, desk, inn(24381, -5570), start, end));
    }
    for (start, end) in [(647, 1034), (1039, 1445), (1604, 1925), (1929, 2152)] {
        out.push(visit(
            KITCHEN,
            vec![
                inn(26970, -1100),
                inn(26970, -3500),
                inn(26970, -7950),
                inn(29800, -7950),
            ],
            inn(30700, -7950),
            start,
            end,
        ));
    }
    for (start, end) in [(855, 909), (1504, 1525), (2024, 2046)] {
        out.push(visit(
            PORTER,
            vec![inn(11400, -620), inn(11400, -2050)],
            inn(10850, -3100),
            start,
            end,
        ));
    }
    // From the inn yard, through the low cross passage and into
    // the stable aisle. Return along the same route to Cornmarket.
    for (start, end) in [(716, 743), (1318, 1341), (1820, 1842)] {
        out.push(visit(
            PORTER,
            vec![
                yard,
                inn(33250, -12100),
                inn(47000, -12100),
                inn(47000, -5420),
            ],
            inn(46165, -5080),
            start,
            end,
        ));
    }
    // Pass the open register opposite the clerk before turning back
    // to the stair. Room 56 opens on the north side of the gallery.
    let mut first = hall.to_vec();
    first.extend([
        inn(22200, -5420),
        inn(23180, -4920),
        inn(24381, -4933),
        inn(23180, -4920),
        inn(22200, -5420),
        inn(21950, -5420),
        inn(21950, -10420),
        inn(24300, -10420),
        inn(24300, -8320),
    ]);
    out.push(visit(NORTH, first, inn(24300, -5600), 953, 1040));

    // Returning guest to no.58. Walk each nosing of the double turn,
    // then round the bow of 60D and back across the bridge.
    let mut bridge = vec![yard, inn(33250, -10390), inn(35270, -10390)];
    for step in 1..=18 {
        let (x, z) = match step {
            1..=4 => (35270 + 240 * step, -10390),
            5 => (36571, -10390),
            6 => (36820, -10141),
            7..=13 => (36820, -9800 + 221 * (step - 7)),
            14 => (36820, -8133),
            15 => (37069, -7884),
            _ => (37410 + 240 * (step - 16), -7884),
        };
        bridge.push(inn(x, z));
    }
    bridge.extend([
        inn(38680, -7884),
        inn(38680, -6710),
        inn(35760, -6710),
        inn(35760, -10320),
        inn(33930, -10320),
        inn(33815, -8420),
        inn(33815, -7580),
    ]);
    out.push(visit(NORTH, bridge, inn(32600, -7090), 1741, 1828));
    out.push(visit(
        SOUTH,
        vec![
            inn(18880, -530),
            inn(18880, 810),
            inn(18880, 2350),
            inn(19420, 3840),
            inn(19420, 5040),
            inn(19270, 5430),
            inn(18880, 5590),
            inn(18490, 5430),
            inn(18340, 5040),
            inn(18340, 3220),
            inn(16200, 3220),
            inn(16200, 4780),
        ],
        inn(15230, 4780),
        1622,
        1706,
    ));
}
