//! Hanley's City Brewery, St Ebbe's, 1914. The different turns on the
//! tower stair and the straight stair in the square room follow the
//! reconstructed floors. Staffing, hours, rounds and meals are staged.
use super::*;

// Each interior has a single datum where the district sampled the
// ground for that range. Heights include the rise at the doorway.
pub(super) fn base(east: i32, south: i32) -> Plan {
    if east < 231000 {
        (230300, 427420)
    } else if south < 426000 {
        (235755, 419160)
    } else if south < 436000 {
        (237150, 431550)
    } else {
        (236530, 440330)
    }
}

const fn at(h: u64, m: u64) -> u64 {
    h * 60 + m
}

const MATE: [Mark; 2] = [(227850, 423450, 0), (227850, 421900, 0)];
const DRIVER: [Mark; 2] = [(227000, 423450, 0), (227000, 421900, 0)];

// The bench faces the loading skids. Go round the east end, away from
// the clock queue, to reach either works entrance.
const FRONT: Mark = (227150, 423450, 0);
const END: Mark = (231200, 423450, 0);
const TURN: Mark = (231200, 426400, 0);
// Cross the end of the covered loading bay. The cooler and boiler
// share the entrance but turn off the passage at different points.
const COOLER: [Mark; 9] = [
    FRONT,
    END,
    (233000, 425300, 0),
    (235649, 424846, 0),
    (236036, 424809, 40),
    (236296, 424784, 200),
    (239283, 424497, 200),
    (239124, 422854, 200),
    (240866, 422686, 200),
];
const STOKER: [Mark; 9] = [
    FRONT,
    END,
    COOLER[2],
    COOLER[3],
    COOLER[4],
    COOLER[5],
    (237969, 424623, 200),
    (237620, 420987, 200),
    (238891, 418858, 200),
];

// Kinder tower frame: x along the west wall, z into the yard.
const fn tower(x: i32, z: i32, y: i32) -> Mark {
    let e = (138439 * x as i64 - 990371 * z as i64) / 1_000_000;
    let s = (990371 * x as i64 + 138439 * z as i64) / 1_000_000;
    (237150 + e as i32, 431550 + s as i32, y)
}
const LEVELS: [i32; 5] = [160, 4000, 7600, 11650, 15840];
const fn machine<const N: usize>(floor: usize) -> [Mark; N] {
    let mut path = [FRONT; N];
    path[1] = END;
    path[2] = TURN;
    path[3] = (234300, 429050, 0);
    path[4] = tower(-1990, 700, 0);
    path[5] = tower(-1990, 0, LEVELS[0]);
    path[6] = tower(-1990, -3920, LEVELS[0]);
    let mut i = 0;
    // Enter and leave each ramp on tread centres, then stay level while
    // turning round the newel. The fore and return pitches run opposite.
    while i < floor {
        let j = 7 + 8 * i;
        let lo = LEVELS[i];
        let hi = LEVELS[i + 1];
        let mid = (lo + hi) / 2;
        path[j] = tower(-3700, -3920, lo);
        path[j + 1] = tower(-3700, -4620, lo);
        path[j + 2] = tower(-3700, -7480, mid);
        path[j + 3] = tower(-3700, -8260, mid);
        path[j + 4] = tower(-2540, -8260, mid);
        path[j + 5] = tower(-2540, -7740, mid);
        path[j + 6] = tower(-2540, -4880, hi);
        path[j + 7] = tower(-2540, -3920, hi);
        i += 1;
    }
    // The two large vessels narrow the passage by the newel. Turn
    // square off the stair before following the side of the setting.
    if floor == 1 || floor == 2 {
        path[N - 3] = tower(-1580, -3920, LEVELS[floor]);
        path[N - 2] = tower(-1580, -5800, LEVELS[floor]);
        path[N - 1] = tower(if floor == 1 { -980 } else { -1530 }, -5800, LEVELS[floor]);
    } else {
        path[N - 1] = tower(if floor == 4 { 920 } else { 250 }, -5800, LEVELS[floor]);
    }
    path
}
const ENGINE: [Mark; 8] = machine(0);
const COPPER: [Mark; 18] = machine(1);
const MASH: [Mark; 26] = machine(2);
const MILL: [Mark; 32] = machine(3);
const MACHINE_FACE: Plan = {
    let (x, z, _) = tower(1250, -5800, 0);
    (x, z)
};
// The mill is off by the engine man's meal. Arrive one minute early
// for the handover and keep the engine man's path to the yard clear.
const fn relief() -> [Mark; 26] {
    let mut path = [tower(490, -5120, LEVELS[0]); 26];
    let mut i = 0;
    while i < 25 {
        path[i] = MILL[30 - i];
        i += 1;
    }
    path
}

// The north end of the square room has one straight flight across
// the building. Walk through the middle aisle before turning towards
// a square or racking cock, leaving room for another hand to pass.
const fn squares<const N: usize>(post: Mark) -> [Mark; N] {
    let mut way = [FRONT; N];
    way[1] = END;
    way[2] = TURN;
    way[3] = (230100, 432200, 0);
    way[4] = (233900, 440170, 0);
    way[5] = (235031, 440248, 0);
    way[6] = (236531, 440330, 160);
    way[7] = (237827, 440400, 160);
    if post.2 == 4840 {
        way[8] = (237974, 437704, 160);
        way[9] = (238582, 437738, 160);
        way[10] = (245488, 438115, 4840);
        way[11] = (246361, 438163, 4840);
        way[12] = (246214, 440859, 4840);
    }
    way[N - 3] = (242020, 440629, post.2);
    way[N - 2] = match post.1 {
        ..445000 => (241901, 442806, post.2),
        ..449000 => (241704, 446421, post.2),
        ..453000 => (241486, 450415, post.2),
        _ => (241267, 454409, post.2),
    };
    way[N - 1] = post;
    way
}
const RACKER: [Mark; 11] = squares((242423, 446460, 160));
const LOADER: [Mark; 11] = squares((242620, 442846, 160));
const STORE: [Mark; 11] = squares((240548, 454370, 160));
const FERMENT: [Mark; 16] = squares((240985, 446382, 4840));
const BREWER: [Mark; 16] = squares((241986, 454448, 4840));

// Work along a single rank, keeping to its walking side of the aisle.
// The same grid is used for the casks below and the squares above.
const WEST: Plan = (240068, 450337);
const EAST: Plan = (242904, 450492);
// The shared sorting motion puts both hands on a cock or shutter at 1.04 m.
const HANDLE: u32 = WRAP;
const RAKE: u32 = 29;
const BLADE: u32 = 19;
const fn round(start: u64, minutes: u64, route: &'static [Mark], face: Plan, action: u32) -> Round {
    Round {
        start,
        minutes,
        route,
        face,
        action,
        item: if action == RAKE { BLADE } else { 0 },
    }
}

// Wait by the first rack between calls. Return from the skids only
// after the last barrel is secured and the horse is away.
const fn loading(start: u64) -> Round {
    round(
        start - 15,
        21,
        &[
            LOADER[9],
            LOADER[8],
            LOADER[7],
            LOADER[6],
            LOADER[5],
            LOADER[4],
            LOADER[3],
            TURN,
            END,
            (230300, 423450, 0),
            (230300, 421500, 0),
        ],
        (230300, 420500),
        HANDLE,
    )
}

// Approach the lip to one side of the stationary rake. The drive runs
// from 07:00 to noon. Hand work falls before and after that turn.
const fn mash(start: u64) -> Round {
    const OAR: &[Mark] = &[
        tower(-1580, -4870, LEVELS[2]),
        tower(-1060, -4150, LEVELS[2]),
    ];
    let (x, z, _) = tower(1350, -5800, 0);
    round(start, 12, OAR, (x, z), RAKE)
}

// Retrace the route to the yard, then turn into the assigned place
// from in front of the seat instead of walking through the bench.
const fn dinner<const N: usize>(path: &[Mark; N], seat: i32) -> [Mark; N] {
    let x = 227000 + seat * 850;
    let mut route = [(x, 423450, 0); N];
    let mut i = 0;
    while i < N - 2 {
        route[i] = path[N - 2 - i];
        i += 1;
    }
    route[N - 1] = (x, 425000, 0);
    route
}

const fn tea(start: u64, route: &'static [Mark]) -> Round {
    Round {
        start,
        minutes: 25,
        route,
        face: (route[route.len() - 1].0, 424000),
        action: SEATED_SIP,
        item: TEACUP,
    }
}

// The gate post is on the north side of the narrow cartway. The
// approach from the clock and the patrol share a crossing in the yard.
const CROSS: Mark = (224500, 418220, 0);
const WATCH: [Mark; 6] = [
    FRONT,
    (225730, 422160, 0),
    CROSS,
    (222500, 417860, 0),
    (219600, 416320, 0),
    (211200, 419240, 0),
];
const YARD: [Mark; 5] = [FRONT, END, TURN, (231200, 430180, 0), (229350, 430180, 0)];
const SHED: [Mark; 3] = [FRONT, END, (232130, 421520, 0)];
const STORES: [Mark; 7] = [
    FRONT,
    (225730, 422160, 0),
    CROSS,
    (224000, 410000, 0),
    (222400, 402000, 0),
    (227800, 402000, 0),
    (227800, 401600, 0),
];
const EMPTIES: [Mark; 7] = [
    FRONT,
    STORES[1],
    CROSS,
    STORES[3],
    STORES[4],
    (225610, 402000, 0),
    (225610, 403110, 0),
];

const fn office(z: i32) -> [Mark; 7] {
    [
        FRONT,
        END,
        (231200, 427420, 0),
        (230300, 427420, 160),
        (229270, 427420, 160),
        (229270, z, 160),
        (228840, z, 160),
    ]
}
const DISPATCH: [Mark; 7] = office(426430);
const BOOKS: [Mark; 7] = office(428390);
const fn wash(x: i32) -> [Mark; 7] {
    [
        FRONT,
        END,
        TURN,
        (230100, 432200, 0),
        (230100, 443600, 0),
        (x, 448000, 0),
        (x, 449400, 0),
    ]
}
const RINSE: [Mark; 7] = wash(228000);
const SCOUR: [Mark; 7] = wash(230000);
const DRAIN: [Mark; 7] = wash(232000);

// Stay between the chimney and fireman's back before crossing to the
// two flights at the far end of the boiler house.
const COAL: [Mark; 9] = [
    FRONT,
    END,
    COOLER[2],
    COOLER[3],
    COOLER[4],
    COOLER[5],
    STOKER[6],
    (237105, 415670, 200),
    (239017, 415485, 200),
];
const PAN_N: [Mark; 17] = [
    FRONT,
    END,
    COOLER[2],
    COOLER[3],
    COOLER[4],
    COOLER[5],
    STOKER[6],
    (236835, 412842, 200),
    (237125, 412815, 200),
    (242241, 412322, 3810),
    (242927, 412256, 3810),
    (243039, 413421, 3810),
    (242609, 413462, 3810),
    (237493, 413955, 7420),
    (236947, 414007, 7420),
    (237062, 415202, 7420),
    (237253, 417187, 7420),
];
// Go behind the northern attendant, then turn out past the chimney.
const PAN_S: [Mark; 19] = {
    let mut way = [(237782, 422682, 7420); 19];
    let mut i = 0;
    while i < 15 {
        way[i] = PAN_N[i];
        i += 1
    }
    way[15] = (236340, 415738, 7420);
    way[16] = (236531, 417729, 7420);
    way[17] = (237244, 417721, 7420);
    way
};
const LOFT: [Mark; 40] = machine(4);
const YEAST: [Mark; 16] = squares((240548, 454370, 4840));
const SKIM: [Mark; 16] = squares((242423, 446460, 4840));
const FILL: [Mark; 11] = squares((241986, 454448, 160));
const BUNG: [Mark; 11] = squares((240985, 446382, 160));
const NORTH_GATE: Plan = (207750, 422150);

const fn hand(
    name: &'static str,
    hours: (u64, u64),
    route: &'static [Mark],
    face: Plan,
    action: u32,
    rounds: &'static [Round],
) -> Job {
    Job {
        name,
        hours,
        route,
        face,
        action,
        rounds,
        dress: MANUAL,
        female: false,
        item: if action == SWEEP { BROOM } else { 0 },
    }
}
const fn sweep(start: u64, minutes: u64, route: &'static [Mark], face: Plan) -> Round {
    Round {
        start,
        minutes,
        route,
        face,
        action: SWEEP,
        item: BROOM,
    }
}
const fn patrol(start: u64) -> Round {
    round(
        start,
        8,
        &[
            WATCH[4],
            WATCH[3],
            CROSS,
            (224000, 410000, 0),
            (222400, 405000, 0),
        ],
        (225610, 404500),
        INSPECT,
    )
}

pub(super) const WORKS: Brewery = Brewery {
    name: "Hanley's City Brewery",
    first: 430,
    // Leave the centre clear for the dray. Follow the south cheek past
    // the last shop before turning right towards the clock.
    approach: &[
        (208210, 423480),
        (222500, 417860),
        (224500, 418220),
        (226000, 422650),
        (226000, 424540),
    ],
    face: (226000, 425190),
    departments: &[&[
        Job {
            name: "Drayman",
            dress: MANUAL,
            female: false,
            hours: (at(7, 30), at(16, 30)),
            route: &DRIVER,
            face: (227000, 420900),
            action: INSPECT,
            item: 0,
            rounds: &[tea(at(12, 10), &dinner(&DRIVER, 0))],
        },
        Job {
            name: "Dray loader",
            dress: MANUAL,
            female: false,
            hours: (at(7, 15), at(16, 45)),
            route: &LOADER,
            face: (243319, 442884),
            action: HANDLE,
            item: 0,
            rounds: &[
                loading(at(8, 30)),
                tea(at(12, 13), &dinner(&LOADER, 1)),
                loading(at(14, 0)),
            ],
        },
        Job {
            name: "Stoker",
            dress: MANUAL,
            female: false,
            hours: (at(5, 30), at(17, 20)),
            route: &STOKER,
            face: (239886, 418762),
            action: HANDLE,
            item: 0,
            rounds: &[
                round(
                    at(6, 0),
                    4,
                    &[(238810, 419590, 200)],
                    (239806, 419495),
                    INSPECT,
                ),
                tea(at(11, 10), &dinner(&STOKER, 0)),
                Round {
                    start: at(17, 0),
                    minutes: 14,
                    route: &[(238167, 418927, 200)],
                    face: (239163, 418832),
                    action: SWEEP,
                    item: BROOM,
                },
            ],
        },
        Job {
            name: "Engine man",
            dress: MANUAL,
            female: false,
            hours: (at(5, 50), at(17, 10)),
            route: &ENGINE,
            face: MACHINE_FACE,
            action: INSPECT,
            item: 0,
            rounds: &[tea(at(11, 45), &dinner(&ENGINE, 0))],
        },
        Job {
            name: "Malt mill hand",
            dress: MANUAL,
            female: false,
            hours: (at(6, 5), at(15, 15)),
            route: &MILL,
            face: MACHINE_FACE,
            action: HANDLE,
            item: 0,
            rounds: &[
                Round {
                    start: at(9, 30),
                    minutes: 26,
                    route: &[tower(-350, -4720, LEVELS[3])],
                    face: MACHINE_FACE,
                    action: SWEEP,
                    item: BROOM,
                },
                round(at(11, 44), 27, &relief(), MACHINE_FACE, INSPECT),
                tea(at(12, 46), &dinner(&MILL, 0)),
            ],
        },
        Job {
            name: "Mashman",
            dress: MANUAL,
            female: false,
            hours: (at(6, 40), at(14, 30)),
            route: &MASH,
            face: MACHINE_FACE,
            action: INSPECT,
            item: 0,
            rounds: &[
                mash(at(6, 46)),
                tea(at(12, 2), &dinner(&MASH, 2)),
                mash(at(12, 30)),
                Round {
                    start: at(13, 0),
                    minutes: 25,
                    route: &[tower(-1580, -4080, LEVELS[2])],
                    face: (240500, 429500),
                    action: SWEEP,
                    item: BROOM,
                },
            ],
        },
        Job {
            name: "Copper man",
            dress: MANUAL,
            female: false,
            hours: (at(7, 5), at(16, 35)),
            route: &COPPER,
            face: MACHINE_FACE,
            action: INSPECT,
            item: 0,
            rounds: &[tea(at(11, 0), &dinner(&COPPER, 2))],
        },
        Job {
            name: "Cooler attendant",
            dress: MANUAL,
            female: false,
            hours: (at(9, 15), at(17, 30)),
            route: &COOLER,
            face: (241862, 422591),
            action: INSPECT,
            item: 0,
            rounds: &[tea(at(10, 55), &dinner(&COOLER, 3))],
        },
        Job {
            name: "Racker",
            dress: MANUAL,
            female: false,
            hours: (at(6, 10), at(16, 10)),
            route: &RACKER,
            face: (243122, 446498),
            action: HANDLE,
            item: 0,
            rounds: &[
                round(
                    at(8, 17),
                    14,
                    &[(242620, 442846, 160)],
                    (243319, 442884),
                    INSPECT,
                ),
                tea(at(12, 6), &dinner(&RACKER, 3)),
                round(at(13, 20), 31, &[(242205, 450454, 160)], EAST, HANDLE),
            ],
        },
        Job {
            name: "Cellar hand",
            dress: MANUAL,
            female: false,
            hours: (at(6, 25), at(16, 25)),
            route: &STORE,
            face: (239849, 454331),
            action: INSPECT,
            item: 0,
            rounds: &[
                round(at(7, 40), 18, &[(240767, 450376, 160)], WEST, HANDLE),
                tea(at(11, 35), &dinner(&STORE, 1)),
                round(
                    at(13, 5),
                    24,
                    &[
                        (241267, 454409, 160),
                        (241901, 442806, 160),
                        (241182, 442767, 160),
                    ],
                    (240484, 442729),
                    HANDLE,
                ),
            ],
        },
        Job {
            name: "Fermenting room hand",
            dress: SHOP,
            female: false,
            hours: (at(6, 20), at(16, 20)),
            route: &FERMENT,
            face: (240286, 446343),
            action: INSPECT,
            item: 0,
            rounds: &[
                round(
                    at(7, 10),
                    12,
                    &[(241182, 442767, 4840)],
                    (240484, 442729),
                    RAKE,
                ),
                round(at(10, 20), 17, &[(240767, 450376, 4840)], WEST, RAKE),
                tea(at(12, 36), &dinner(&FERMENT, 2)),
                round(at(14, 20), 15, &[(240767, 450376, 4840)], WEST, RAKE),
            ],
        },
        Job {
            name: "Brewer",
            dress: SHOP,
            female: false,
            hours: (at(6, 30), at(17, 0)),
            route: &BREWER,
            face: (242685, 454486),
            action: INSPECT,
            item: 0,
            rounds: &[
                round(at(8, 10), 16, &[(242205, 450454, 4840)], EAST, INSPECT),
                tea(at(12, 39), &dinner(&BREWER, 3)),
                round(
                    at(14, 16),
                    22,
                    &[
                        (241267, 454409, 4840),
                        (241901, 442806, 4840),
                        (242620, 442846, 4840),
                    ],
                    (243319, 442884),
                    INSPECT,
                ),
            ],
        },
        hand(
            "Drayman’s mate",
            (at(7, 35), at(16, 42)),
            &MATE,
            (227850, 420900),
            INSPECT,
            &[tea(at(11, 30), &dinner(&MATE, 2))],
        ),
        // The clock is behind the gate, so the porter returns to the
        // street after stamping. Patrol the stores between the rounds.
        hand(
            "Early watch",
            (at(2, 10), at(9, 50)),
            &WATCH,
            NORTH_GATE,
            LISTEN,
            &[
                patrol(at(3, 12)),
                tea(at(6, 55), &dinner(&WATCH, 0)),
                patrol(at(7, 40)),
            ],
        ),
        hand(
            "Gate porter",
            (at(10, 0), at(17, 50)),
            &WATCH,
            NORTH_GATE,
            LISTEN,
            &[
                patrol(at(10, 48)),
                tea(at(13, 16), &dinner(&WATCH, 0)),
                patrol(at(16, 5)),
            ],
        ),
        hand(
            "Evening watch",
            (at(18, 0), at(23, 5)),
            &WATCH,
            NORTH_GATE,
            LISTEN,
            &[
                patrol(at(18, 42)),
                tea(at(20, 0), &dinner(&WATCH, 0)),
                patrol(at(21, 32)),
                patrol(at(22, 45)),
            ],
        ),
        // Orders and return tallies share the standing desk. Give the
        // two clerks different hours and keep one present over dinner.
        Job {
            dress: CLERK,
            ..hand(
                "Dispatch clerk",
                (at(7, 45), at(17, 25)),
                &DISPATCH,
                (227840, 426430),
                HANDLE,
                &[
                    round(
                        at(8, 19),
                        7,
                        &[
                            DISPATCH[5],
                            DISPATCH[4],
                            DISPATCH[3],
                            DISPATCH[2],
                            END,
                            (231370, 421930, 0),
                        ],
                        (230300, 421500),
                        EXPLAIN,
                    ),
                    tea(at(13, 14), &dinner(&DISPATCH, 1)),
                ],
            )
        },
        Job {
            dress: CLERK,
            female: true,
            ..hand(
                "Accounts clerk",
                (at(8, 20), at(17, 40)),
                &BOOKS,
                (227840, 428390),
                HANDLE,
                &[
                    round(
                        at(10, 34),
                        4,
                        &[(229530, 428390, 160), (229530, 426500, 160)],
                        (228840, 426430),
                        TALK,
                    ),
                    tea(at(12, 44), &dinner(&BOOKS, 1)),
                ],
            )
        },
        hand(
            "Cask rinser",
            (at(6, 48), at(15, 38)),
            &RINSE,
            (228000, 450400),
            HANDLE,
            &[
                tea(at(10, 37), &dinner(&RINSE, 0)),
                sweep(at(14, 52), 12, &[(228000, 448220, 0)], (228000, 449220)),
            ],
        ),
        hand(
            "Cask scourer",
            (at(7, 26), at(16, 14)),
            &SCOUR,
            (230000, 450400),
            HANDLE,
            &[
                tea(at(11, 4), &dinner(&SCOUR, 1)),
                round(
                    at(14, 48),
                    7,
                    &[(230000, 448450, 0)],
                    (232000, 449400),
                    TALK,
                ),
            ],
        ),
        hand(
            "Cask examiner",
            (at(8, 7), at(17, 15)),
            &DRAIN,
            (232000, 450400),
            INSPECT,
            &[
                tea(at(11, 33), &dinner(&DRAIN, 3)),
                sweep(at(16, 45), 18, &[(232000, 448100, 0)], (232000, 449100)),
            ],
        ),
        hand(
            "Storekeeper",
            (at(6, 56), at(16, 50)),
            &STORES,
            (228800, 401600),
            INSPECT,
            &[
                round(
                    at(9, 25),
                    6,
                    &[(227550, 402350, 0)],
                    (225610, 403110),
                    EXPLAIN,
                ),
                tea(at(13, 12), &dinner(&STORES, 2)),
            ],
        ),
        hand(
            "Returned cask sorter",
            (at(7, 57), at(17, 28)),
            &EMPTIES,
            (225610, 404110),
            HANDLE,
            &[
                round(
                    at(9, 22),
                    20,
                    &[(226680, 403110, 0)],
                    (226680, 404110),
                    INSPECT,
                ),
                tea(at(13, 11), &dinner(&EMPTIES, 3)),
                round(
                    at(15, 9),
                    23,
                    &[(224260, 403110, 0)],
                    (224260, 404110),
                    HANDLE,
                ),
            ],
        ),
        hand(
            "Hoist hand",
            (at(7, 11), at(16, 5)),
            &SHED,
            (233130, 421520),
            HANDLE,
            &[
                round(
                    at(8, 26),
                    7,
                    &[(231820, 421520, 0)],
                    (230300, 421500),
                    EXPLAIN,
                ),
                tea(at(10, 29), &dinner(&SHED, 1)),
                round(
                    at(13, 56),
                    7,
                    &[(231820, 421520, 0)],
                    (230300, 421500),
                    OFFER,
                ),
            ],
        ),
        hand(
            "Yard cooper",
            (at(6, 35), at(16, 0)),
            &YARD,
            (228350, 430180),
            HANDLE,
            &[
                round(
                    at(9, 12),
                    18,
                    &[(229350, 431610, 0)],
                    (228350, 431610),
                    INSPECT,
                ),
                tea(at(10, 26), &dinner(&YARD, 2)),
                round(
                    at(15, 14),
                    21,
                    &[
                        (231200, 430180, 0),
                        (230100, 432200, 0),
                        (233950, 435030, 0),
                    ],
                    (233950, 436030),
                    HANDLE,
                ),
            ],
        ),
        // Draw fuel before raising steam. The outgoing stoker clears
        // both hearths before the ash gang arrive.
        hand(
            "Fire lighter",
            (at(2, 50), at(5, 17)),
            &STOKER,
            (239886, 418762),
            HANDLE,
            &[sweep(
                at(4, 5),
                12,
                &[(238167, 418927, 200)],
                (239163, 418832),
            )],
        ),
        hand(
            "Coal trimmer",
            (at(5, 43), at(15, 53)),
            &COAL,
            (240013, 415390),
            HANDLE,
            &[
                round(
                    at(8, 49),
                    14,
                    &[(239127, 416564, 200)],
                    (240123, 416470),
                    INSPECT,
                ),
                tea(at(9, 34), &dinner(&COAL, 3)),
            ],
        ),
        hand(
            "Ash clearer",
            (at(17, 33), at(21, 12)),
            &STOKER,
            (239886, 418762),
            INSPECT,
            &[
                sweep(at(17, 42), 24, &[(238167, 418927, 200)], (239163, 418832)),
                tea(at(19, 16), &dinner(&STOKER, 1)),
            ],
        ),
        hand(
            "Cooling pan attendant",
            (at(9, 26), at(18, 8)),
            &PAN_N,
            (238567, 417061),
            INSPECT,
            &[
                tea(at(10, 8), &dinner(&PAN_N, 0)),
                round(
                    at(14, 46),
                    12,
                    &[(237153, 416140, 7420)],
                    (238153, 416044),
                    INSPECT,
                ),
            ],
        ),
        hand(
            "Cooler cleaner",
            (at(10, 12), at(19, 6)),
            &PAN_S,
            (239096, 422556),
            INSPECT,
            &[
                tea(at(13, 49), &dinner(&PAN_S, 2)),
                sweep(at(16, 16), 20, &[(237872, 423490, 7420)], (238866, 423390)),
            ],
        ),
        hand(
            "Grist loft hand",
            (at(5, 41), at(14, 45)),
            &LOFT,
            MACHINE_FACE,
            HANDLE,
            &[
                sweep(
                    at(9, 44),
                    20,
                    &[tower(-350, -4720, LEVELS[4])],
                    MACHINE_FACE,
                ),
                tea(at(10, 24), &dinner(&LOFT, 3)),
            ],
        ),
        hand(
            "Engine cleaner",
            (at(3, 15), at(5, 37)),
            &ENGINE,
            MACHINE_FACE,
            INSPECT,
            &[sweep(
                at(4, 42),
                20,
                &[tower(-350, -4720, LEVELS[0])],
                MACHINE_FACE,
            )],
        ),
        hand(
            "Engine fitter",
            (at(17, 24), at(21, 18)),
            &ENGINE,
            MACHINE_FACE,
            HANDLE,
            &[
                round(
                    at(18, 2),
                    11,
                    &[tower(490, -5120, LEVELS[0])],
                    MACHINE_FACE,
                    INSPECT,
                ),
                tea(at(19, 25), &dinner(&ENGINE, 2)),
            ],
        ),
        hand(
            "Copper cleaner",
            (at(16, 48), at(20, 55)),
            &COPPER,
            MACHINE_FACE,
            HANDLE,
            &[
                sweep(
                    at(17, 41),
                    18,
                    &[tower(-1580, -4500, LEVELS[1])],
                    MACHINE_FACE,
                ),
                tea(at(19, 30), &dinner(&COPPER, 3)),
            ],
        ),
        // Cover the working squares even outside the brewing turn.
        // Reserve the middle of the aisle for the cellar and stair.
        hand(
            "Early fermentation watch",
            (at(2, 3), at(6, 7)),
            &FERMENT,
            (240286, 446343),
            INSPECT,
            &[
                round(at(3, 25), 8, &[(240767, 450376, 4840)], WEST, INSPECT),
                tea(at(4, 40), &dinner(&FERMENT, 1)),
            ],
        ),
        hand(
            "Late fermentation watch",
            (at(16, 36), at(23, 10)),
            &FERMENT,
            (240286, 446343),
            INSPECT,
            &[
                round(at(17, 26), 17, &[(240767, 450376, 4840)], WEST, RAKE),
                tea(at(19, 50), &dinner(&FERMENT, 1)),
                round(
                    at(22, 4),
                    11,
                    &[(241182, 442767, 4840)],
                    (240484, 442729),
                    INSPECT,
                ),
            ],
        ),
        hand(
            "Yeast collector",
            (at(6, 15), at(15, 35)),
            &YEAST,
            (239849, 454331),
            INSPECT,
            &[
                round(at(7, 35), 12, &[(240767, 450376, 4840)], WEST, RAKE),
                tea(at(9, 58), &dinner(&YEAST, 1)),
                round(at(12, 58), 10, &[(240767, 450376, 4840)], WEST, HANDLE),
            ],
        ),
        hand(
            "Skimmer",
            (at(7, 39), at(17, 3)),
            &SKIM,
            (243122, 446498),
            INSPECT,
            &[
                round(
                    at(9, 19),
                    10,
                    &[(242620, 442846, 4840)],
                    (243319, 442884),
                    RAKE,
                ),
                tea(at(13, 42), &dinner(&SKIM, 1)),
                round(at(15, 3), 23, &[(242205, 450454, 4840)], EAST, RAKE),
            ],
        ),
        hand(
            "Cellar foreman",
            (at(6, 1), at(15, 50)),
            &FILL,
            (242685, 454486),
            INSPECT,
            &[
                round(at(7, 24), 11, &[(242205, 450454, 160)], EAST, INSPECT),
                tea(at(9, 54), &dinner(&FILL, 2)),
                round(at(14, 14), 8, &[(242205, 450454, 160)], EAST, HANDLE),
            ],
        ),
        hand(
            "Bung setter",
            (at(8, 3), at(17, 1)),
            &BUNG,
            (240286, 446343),
            HANDLE,
            &[
                round(
                    at(9, 45),
                    17,
                    &[(241182, 442767, 160)],
                    (240484, 442729),
                    INSPECT,
                ),
                tea(at(13, 44), &dinner(&BUNG, 3)),
            ],
        ),
        hand(
            "Evening cellarman",
            (at(16, 19), at(22, 14)),
            &RACKER,
            (243122, 446498),
            INSPECT,
            &[
                round(at(17, 45), 12, &[(242205, 450454, 160)], EAST, HANDLE),
                tea(at(19, 13), &dinner(&RACKER, 0)),
                round(
                    at(21, 37),
                    11,
                    &[(242620, 442846, 160)],
                    (243319, 442884),
                    INSPECT,
                ),
            ],
        ),
    ]],
};
