//! Morrell's, 1907. The dray yard and link are visible in Taunt HT181.
//! The working posts, staffing, two delivery turns, hours and breaks
//! are a reconstruction. Survey millimetres follow lionPlant.js.
use super::*;

pub(super) const FLOOR: i32 = -6990;
const LOFT: i32 = 3730;
const fn p(x: i32, z: i32) -> Mark {
    (x, z, 0)
}
const fn up(x: i32, z: i32) -> Mark {
    (x, z, LOFT)
}
const GATE: Mark = p(-155170, 365140);
const NORTH: Mark = p(-155440, 373140);
const WEST: Mark = p(-154460, 386350);
const DOOR: Mark = p(-157600, 388170);
const AISLE: Mark = p(-162190, 388170);
const YARD: Mark = p(-154470, 392350);
const SOUTH: Mark = p(-155260, 403550);
const RACK: Mark = p(-172610, 388170);
const FOOT: Mark = p(-159180, 396540);
const HEAD: Mark = up(-159180, 390954);
const LINK: Mark = up(-159180, 388470);
const SQUARES: Mark = up(-140250, 388470);
const SAMPLE: Mark = up(-140750, 386460);
const STAIR: Mark = p(-162190, 397650);
const LANDING: Mark = p(-159180, 397650);
const MASH: Mark = p(-162190, 381400);
const PUMP: Mark = p(-161080, 384800);
const COPPER: Mark = p(-162190, 395150);
const SKID: Mark = p(-156600, 394200);
const CASKS: Mark = p(-173540, 388170);

const fn job(
    name: &'static str,
    hours: (u64, u64),
    route: &'static [Mark],
    face: Plan,
    action: u32,
    item: u32,
    rounds: &'static [Round],
) -> Job {
    Job {
        name,
        dress: MANUAL,
        female: false,
        hours,
        route,
        face,
        action,
        item,
        rounds,
    }
}
const fn visit(
    start: u64,
    minutes: u64,
    route: &'static [Mark],
    face: Plan,
    action: u32,
    item: u32,
) -> Round {
    Round {
        start,
        minutes,
        route,
        face,
        action,
        item,
    }
}
const fn tea(start: u64, route: &'static [Mark], face: Plan) -> Round {
    visit(start, 22, route, face, TEA, CUP)
}
// Take the same route out through the paired doors with the next run
// of casks. Keep both the waiting man and the driver clear of the skids.
const fn loading(t: u64) -> Round {
    const ROUTE: &[Mark] = &[RACK, AISLE, DOOR, p(-156390, 388170), SKID];
    visit(t - 2, 6, ROUTE, (-155500, 395500), OFFER, 0)
}
pub(super) const WORKS: Brewery = Brewery {
    name: "Morrell’s Lion Brewery",
    first: 330,
    approach: &[
        (-154850, 363460),
        (-155170, 365140),
        (-155430, 368070),
        (-156760, 370370),
    ],
    face: (-157410, 370324),
    departments: &[LEADS, cellar::JOBS, plant::JOBS, yard::JOBS],
};

mod cellar;
mod plant;
mod yard;
const LEADS: &[Job] = &[
    job(
        "Drayman",
        (420, 970),
        &[NORTH, WEST, YARD, p(-154610, 393815)],
        (-153250, 393815),
        INSPECT,
        0,
        &[tea(708, &[YARD, p(-156080, 390110)], (-154300, 391700))],
    ),
    job(
        "Cellarman",
        (405, 975),
        &[NORTH, WEST, DOOR, AISLE, RACK, CASKS],
        (-174600, 388170),
        INSPECT,
        0,
        &[
            loading(480),
            tea(
                698,
                &[RACK, p(-172610, 397300), p(-172610, 402120)],
                (-171140, 403930),
            ),
            loading(780),
        ],
    ),
    Job {
        dress: CLERK,
        ..job(
            "Dispatch clerk",
            (450, 1050),
            &[
                p(-156570, 368130),
                p(-157960, 367970),
                p(-158910, 367540),
                p(-159560, 367490),
                p(-159560, 370600),
                p(-159420, 372510),
            ],
            (-158100, 372510),
            39,
            27,
            &[
                visit(
                    475,
                    4,
                    &[
                        p(-159560, 370600),
                        p(-159560, 367490),
                        p(-158910, 367540),
                        p(-157960, 367970),
                        p(-156570, 368130),
                        NORTH,
                        WEST,
                        YARD,
                    ],
                    (-154610, 393815),
                    EXPLAIN,
                    0,
                ),
                tea(
                    753,
                    &[
                        p(-159560, 370600),
                        p(-159560, 367490),
                        p(-158910, 367540),
                        p(-157960, 367970),
                        p(-156570, 368130),
                    ],
                    (-154100, 367800),
                ),
            ],
        )
    },
    job(
        "Mash tun attendant",
        (330, 930),
        &[NORTH, WEST, DOOR, AISLE, MASH],
        (-164700, 381400),
        INSPECT,
        0,
        &[
            visit(
                538,
                23,
                &[AISLE, p(-162190, 394100)],
                (-164700, 395150),
                INSPECT,
                0,
            ),
            tea(688, &[AISLE, DOOR, p(-156500, 386300)], (-154100, 386300)),
            visit(
                810,
                36,
                &[AISLE, p(-162190, 390100)],
                (-164700, 390100),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Pump attendant",
        (345, 990),
        &[NORTH, WEST, DOOR, AISLE, p(-162190, 384800), PUMP],
        (-159650, 384800),
        INSPECT,
        0,
        &[
            visit(
                562,
                17,
                &[p(-162190, 384800), AISLE, RACK, p(-171580, 393000)],
                (-169200, 393000),
                INSPECT,
                0,
            ),
            tea(
                722,
                &[p(-162190, 384800), AISLE, DOOR, p(-156420, 390710)],
                (-154800, 390250),
            ),
        ],
    ),
    job(
        "Copper hand",
        (390, 990),
        &[NORTH, WEST, DOOR, AISLE, COPPER],
        (-164700, 395150),
        INSPECT,
        0,
        &[
            visit(
                557,
                11,
                &[AISLE, p(-162190, 384800)],
                (-161080, 384800),
                TALK,
                0,
            ),
            tea(
                752,
                &[STAIR, p(-160020, 397650), p(-160020, 401830)],
                (-162190, 404200),
            ),
        ],
    ),
    job(
        "Malt miller",
        (330, 900),
        &[
            NORTH,
            WEST,
            DOOR,
            AISLE,
            STAIR,
            LANDING,
            FOOT,
            HEAD,
            LINK,
            up(-162190, 388470),
            up(-162190, 381400),
            up(-162820, 381400),
        ],
        (-164700, 381400),
        INSPECT,
        0,
        &[
            visit(
                570,
                28,
                &[up(-162190, 383650)],
                (-159910, 382320),
                SWEEP,
                BROOM,
            ),
            tea(
                695,
                &[up(-162190, 388470), LINK, up(-151440, 388470)],
                (-151440, 390000),
            ),
        ],
    ),
    Job {
        dress: SHOP,
        ..job(
            "Brewer",
            (360, 990),
            &[
                NORTH, WEST, DOOR, AISLE, STAIR, LANDING, FOOT, HEAD, LINK, SQUARES, SAMPLE,
            ],
            (-138750, 386460),
            INSPECT,
            0,
            &[
                visit(
                    528,
                    16,
                    &[up(-142200, 380700)],
                    (-140300, 380700),
                    INSPECT,
                    0,
                ),
                tea(731, &[SQUARES, up(-149700, 388470)], (-149700, 387100)),
                visit(
                    875,
                    14,
                    &[SQUARES, LINK, up(-162190, 388470), up(-162190, 382800)],
                    (-164700, 381400),
                    INSPECT,
                    0,
                ),
            ],
        )
    },
    job(
        "Tun room hand",
        (375, 1010),
        &[
            p(-155610, 372430),
            p(-149170, 372430),
            p(-144370, 372430),
            p(-143550, 372430),
        ],
        (-144370, 373600),
        SWEEP,
        BROOM,
        &[
            visit(
                520,
                42,
                &[p(-144370, 372430), p(-142200, 380700), p(-140750, 386460)],
                (-138750, 386460),
                INSPECT,
                0,
            ),
            tea(
                730,
                &[p(-149170, 372430), p(-152580, 372430)],
                (-154670, 372430),
            ),
        ],
    ),
    job(
        "Boiler fireman",
        (315, 1020),
        &[
            NORTH,
            WEST,
            YARD,
            p(-155470, 398520),
            SOUTH,
            p(-183700, 406430),
            p(-192230, 409770),
            p(-192230, 413600),
            p(-192230, 416670),
        ],
        (-190930, 416670),
        INSPECT,
        0,
        &[
            tea(
                706,
                &[p(-192230, 413600), p(-192230, 410100)],
                (-192230, 408000),
            ),
            visit(
                841,
                20,
                &[p(-192230, 413600)],
                (-191300, 413600),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Smith",
        (420, 1020),
        &[
            NORTH,
            WEST,
            YARD,
            p(-155830, 398300),
            SOUTH,
            p(-184410, 406830),
            p(-199710, 409510),
            p(-208800, 415380),
            p(-208290, 420260),
            p(-211510, 420620),
        ],
        (-213310, 420620),
        CHOP,
        33,
        &[tea(
            740,
            &[p(-208290, 420260), p(-208800, 415380)],
            (-208800, 413800),
        )],
    ),
    job(
        "Maltster",
        (345, 945),
        &[
            NORTH,
            WEST,
            YARD,
            p(-155910, 398880),
            SOUTH,
            p(-159490, 409800),
            p(-159490, 414570),
            p(-159490, 418370),
        ],
        (-158400, 418370),
        SWEEP,
        BROOM,
        &[
            visit(
                542,
                24,
                &[p(-159490, 414570)],
                (-157960, 414570),
                INSPECT,
                0,
            ),
            tea(
                718,
                &[p(-159490, 414570), p(-159490, 409800)],
                (-159490, 407300),
            ),
        ],
    ),
    job(
        "Wheel house attendant",
        (405, 1005),
        &[
            NORTH,
            WEST,
            YARD,
            p(-154080, 398800),
            p(-151000, 401660),
            p(-144210, 399500),
            p(-140380, 398180),
            p(-137590, 406150),
        ],
        (-136100, 406150),
        INSPECT,
        0,
        &[tea(
            748,
            &[p(-140380, 398180), p(-144210, 399500)],
            (-145200, 401660),
        )],
    ),
    job(
        "Ostler",
        (360, 1020),
        &[
            p(-155430, 368070),
            GATE,
            p(-155100, 363600),
            p(-166200, 365180),
            p(-166800, 359200),
            p(-171400, 359200),
            p(-171580, 353990),
        ],
        (-173000, 353990),
        SWEEP,
        BROOM,
        &[
            visit(
                452,
                15,
                &[
                    p(-171400, 359200),
                    p(-166600, 359200),
                    p(-166600, 353120),
                    p(-167100, 348100),
                    p(-170200, 345620),
                ],
                (-170200, 342200),
                INSPECT,
                0,
            ),
            tea(685, &[p(-171400, 359200)], (-171400, 360130)),
        ],
    ),
];
