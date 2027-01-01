//! Turf Tavern, Bath Place, 1913. The turn from the passage towards
//! the south door follows bathWalk in holywellYards.js. The bar layout,
//! rota and meetings at the tables are reconstructed.
use super::*;

pub(super) const HOUSE: &str = "Turf Tavern";
pub(super) const OPEN: u64 = 8 * HOUR;

// Millimetres from the south door, x along the front and d into the
// house. The origin in survey/turf.js is at (645776.5, 19201.5) mm.
fn inn(x: i32, d: i32) -> Point {
    let turn = |a: i32, b: i32| {
        (999422 * i64::from(a) + 34002 * i64::from(b)).div_euclid(1_000_000) as i32
    };
    (645777 + turn(x, d), 19202 + turn(-d, x))
}

fn entry() -> [Point; 3] {
    // The public walk runs from St Helen's Passage to Bath Place.
    [inn(0, -1900), inn(0, 0), inn(0, 2520)]
}

pub(super) fn bar() -> Bar {
    let [flags, sill, lobby] = entry();
    // The west counter runs north. The keeper faces east over the lip.
    let counter = |u, v| inn(-1305 + v, 5280 + u);
    Bar {
        approach: [flags, sill, lobby, inn(0, 4810), counter(-470, 575)],
        serve: counter(-470, -575),
        at_pump: counter(600, -575),
        facing: counter(600, 425),
        engine: Engine::Turf,
        interval: 23,
    }
}

pub(super) fn appointments(out: &mut Vec<Booking>) {
    let house = bar();
    // Change over between rounds. The publican turns past the open
    // end of the counter before heading north behind the pumps.
    for (start, end) in [
        (OPEN, 11 * HOUR + 49 * MIN),
        (11 * HOUR + 53 * MIN, 15 * HOUR + 37 * MIN),
        (15 * HOUR + 41 * MIN, 18 * HOUR + 47 * MIN),
        (18 * HOUR + 51 * MIN, 23 * HOUR),
    ] {
        let mut route = entry().to_vec();
        route.extend([inn(-2105, 2520), inn(-2105, 4810), house.serve]);
        out.push(Booking {
            name: HOUSE,
            route,
            seat: 0,
            facing: house.approach[4],
            start,
            end,
            order: None,
            side: 0,
            keeper: true,
        });
    }
    counter(out, house, HOUSE);

    // Slide in from opposite ends of each window settle. Both sit
    // looking into the room, turned a little towards one another.
    for (side, times) in [
        (
            -1,
            [
                (835, 917),
                (1143, 1308),
                (1608, 1717),
                (1831, 2021),
                (2112, 2237),
            ],
        ),
        (
            1,
            [
                (1029, 1120),
                (1249, 1356),
                (1451, 1555),
                (1744, 1903),
                (1935, 2154),
            ],
        ),
    ] {
        let place = |x, seat| {
            [
                inn(side * x, 2350),
                inn(side * x, 780),
                inn(side * seat, 780),
            ]
        };
        let first = out.len();
        table(
            out,
            HOUSE,
            &entry(),
            [(&place(860, 1390), 456), (&place(2596, 2110), 456)],
            &times,
        );
        for b in &mut out[first..] {
            b.facing = inn(side * if b.side == 0 { 2110 } else { 1390 }, 2320);
        }
    }

    // Through the screen, turn in the gap behind the loose chairs.
    // Meet across each table, alternating the end of the back bench.
    let mut back = entry().to_vec();
    back.push(inn(0, 8680));
    for (side, times) in [
        (-1, [(1108, 1220), (1320, 1435), (1751, 1953), (2023, 2243)]),
        (1, [(1201, 1340), (1548, 1656), (1854, 2042), (2101, 2214)]),
    ] {
        let chair = [inn(side * 1750, 8680), inn(side * 1750, 9500)];
        for (i, window) in times.iter().enumerate() {
            let (x, seat) = if i % 2 == 0 {
                (860, 1390)
            } else {
                (2596, 2110)
            };
            let bench = [
                inn(side * x, 8680),
                inn(side * x, 10840),
                inn(side * seat, 10840),
            ];
            table(
                out,
                HOUSE,
                &back,
                [(&bench, 456), (&chair, 456)],
                std::slice::from_ref(window),
            );
        }
    }

    // Leave the exchange point free between the two high stools.
    let first = out.len();
    let stool = |d| [inn(0, d), inn(-708, d)];
    table(
        out,
        HOUSE,
        &entry(),
        [(&stool(3804), 743), (&stool(6820), 743)],
        &[
            (903, 938),
            (1225, 1317),
            (1709, 1811),
            (1909, 2007),
            (2141, 2227),
        ],
    );
    for b in &mut out[first..] {
        b.facing = inn(-1880, if b.side == 0 { 4100 } else { 6524 });
    }
}
