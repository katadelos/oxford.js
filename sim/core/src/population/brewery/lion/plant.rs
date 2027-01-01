//! Working parties on the two sides of the dray yard. These are inferred
//! posts and reliefs for 1907. The tuns keep a later watch than the mill.
//! Each excursion starts at the post and retraces its own way back.
use super::*;

const HANDLE: u32 = WRAP;
const GRIND: Mark = p(-161590, 388170);
const UPPER: Mark = up(-162190, 388470);
const PARTITION: Mark = up(-167950, 385240);
const LOFT_AISLE: Mark = up(-173610, 385240);
const TURN: Mark = up(-162190, 385240);
const WEST_TEA: Mark = p(-156440, 386810);
const EAST_TEA: Mark = p(-151670, 372430);
const YARD_TEA: Mark = p(-160020, 402120);
const SOUTH_DOOR: Mark = p(-160020, 397650);
const TAP: Mark = p(-155610, 372430);
const TUN_DOOR: Mark = p(-149170, 372430);
const TUN: Mark = p(-144370, 372430);

// Approach the wet stair south of the sampling table. The west rank
// stops two squares short so the skimmers can come out on this landing.
const TABLE: Mark = p(-146080, 372650);
const BY_TABLE: Mark = p(-143720, 374780);
const WET_APPROACH: Mark = p(-146780, 374900);
const WET_FOOT: Mark = p(-146650, 375500);
const WET_HEAD: Mark = up(-145507, 380968);
const WET_TURN: Mark = up(-145335, 381790);
const SQUARE_AISLE: Mark = up(-141966, 381790);

// The first part of each trip is shared as far as the split between
// the gallery and the grist case, or the landing in the opposite range.
macro_rules! loft {
    ($($stop:expr),+) => {
        &[NORTH, WEST, DOOR, AISLE, STAIR, LANDING, FOOT, HEAD, LINK, $($stop),+]
    };
}
macro_rules! wet_floor {
    ($($stop:expr),+) => {
        &[TAP, TUN_DOOR, TUN, BY_TABLE, WET_APPROACH, WET_FOOT, WET_HEAD, WET_TURN, SQUARE_AISLE, $($stop),+]
    };
}

// The sampling walk is oblique to St Thomas Street. Keep one measured
// centre line on both storeys, with the men offset towards their vessel.
const fn axis(z: i32) -> i32 {
    -144370 + (z - 372430) * 412 / 1604
}
const fn square(z: i32, side: i32) -> Mark {
    up(axis(z) + side * 240, z)
}
const fn store(z: i32, side: i32) -> Mark {
    p(axis(z) + side * 645, z)
}
const fn vat(z: i32, side: i32) -> Plan {
    (axis(z) + side * 2400, z)
}

pub(super) const JOBS: &[Job] = &[
    job(
        "Liquor tap man",
        (306, 865),
        &[
            NORTH,
            WEST,
            DOOR,
            GRIND,
            p(-161590, 380220),
            p(-162485, 380220),
        ],
        (-164700, 381400),
        HANDLE,
        0,
        &[
            visit(
                354,
                5,
                &[p(-161590, 380220), p(-161590, 383480)],
                (-159650, 384800),
                INSPECT,
                0,
            ),
            visit(
                548,
                19,
                &[p(-161590, 380220), GRIND, p(-161590, 394360)],
                (-164700, 395150),
                TALK,
                0,
            ),
            tea(
                633,
                &[p(-161590, 380220), GRIND, DOOR, WEST_TEA],
                (-154350, 386810),
            ),
            visit(
                791,
                32,
                &[p(-161590, 380220), p(-161590, 378870)],
                (-160300, 378870),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Mashman",
        (328, 908),
        &[
            NORTH,
            WEST,
            DOOR,
            GRIND,
            p(-161590, 382680),
            p(-162490, 382680),
        ],
        (-164700, 381400),
        INSPECT,
        0,
        &[
            visit(
                364,
                9,
                &[p(-161590, 382680), p(-161590, 381520)],
                (-162190, 381400),
                EXPLAIN,
                0,
            ),
            visit(
                582,
                47,
                &[p(-162490, 384010), p(-164360, 384380)],
                (-164380, 383550),
                SWEEP,
                BROOM,
            ),
            tea(
                674,
                &[p(-161590, 382680), GRIND, DOOR, WEST_TEA],
                (-153500, 386810),
            ),
            visit(
                787,
                15,
                &[p(-161590, 382680), GRIND, AISLE, RACK, p(-172610, 395810)],
                (-170535, 395810),
                INSPECT,
                0,
            ),
        ],
    ),
    job(
        "Copperman's assistant",
        (403, 996),
        &[
            NORTH,
            WEST,
            DOOR,
            GRIND,
            p(-161590, 393810),
            p(-162375, 393810),
        ],
        (-164700, 395150),
        HANDLE,
        0,
        &[
            visit(
                498,
                16,
                &[p(-162190, 392410), p(-165850, 392410)],
                (-164700, 395150),
                INSPECT,
                0,
            ),
            tea(
                720,
                &[p(-161590, 393810), SOUTH_DOOR, YARD_TEA],
                (-158400, 403000),
            ),
            visit(
                894,
                45,
                &[p(-161590, 393810), p(-161590, 391420)],
                (-162900, 391420),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Hop porter",
        (415, 972),
        &[
            NORTH,
            WEST,
            DOOR,
            GRIND,
            p(-161590, 396490),
            p(-162400, 396490),
        ],
        (-164700, 395150),
        INSPECT,
        0,
        &[
            visit(
                477,
                25,
                &[STAIR, LANDING, FOOT, HEAD, LINK, UPPER, up(-162190, 398610)],
                (-164440, 398610),
                HANDLE,
                0,
            ),
            visit(
                584,
                21,
                &[STAIR, p(-164600, 397850)],
                (-164700, 395150),
                INSPECT,
                0,
            ),
            tea(
                739,
                &[STAIR, SOUTH_DOOR, p(-159360, 402090)],
                (-161320, 402270),
            ),
            visit(
                851,
                31,
                &[STAIR, p(-164600, 397850), p(-164600, 399940)],
                (-164600, 401300),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Pump greaser",
        (342, 928),
        &[NORTH, WEST, DOOR, p(-161150, 388170), p(-160950, 386880)],
        (-159910, 386965),
        HANDLE,
        0,
        &[
            visit(
                374,
                9,
                &[p(-161590, 386880), p(-161590, 384800)],
                (-161080, 384800),
                TALK,
                0,
            ),
            visit(
                561,
                12,
                &[p(-161590, 386880), p(-161590, 383450)],
                (-159650, 384800),
                INSPECT,
                0,
            ),
            tea(
                703,
                &[p(-161150, 388170), DOOR, p(-156420, 389920)],
                (-154680, 391000),
            ),
            visit(
                825,
                24,
                &[p(-161590, 386880), GRIND, p(-161590, 393010)],
                (-164700, 395150),
                INSPECT,
                0,
            ),
        ],
    ),
    job(
        "Wort pump relief",
        (662, 1177),
        &[
            NORTH,
            WEST,
            DOOR,
            GRIND,
            p(-161590, 385850),
            p(-160970, 385850),
        ],
        (-159910, 385850),
        INSPECT,
        0,
        &[
            visit(723, 18, &[PUMP], (-159650, 384800), HANDLE, 0),
            visit(
                838,
                37,
                &[p(-161590, 385850), GRIND, p(-161590, 390840)],
                (-160280, 390840),
                INSPECT,
                0,
            ),
            tea(
                942,
                &[p(-161590, 385850), GRIND, DOOR, WEST_TEA],
                (-153410, 386810),
            ),
            visit(
                1008,
                82,
                &[p(-161590, 385850), p(-161590, 383600)],
                (-160800, 383000),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Grist feeder",
        (304, 863),
        loft![UPPER, up(-162190, 380430), up(-162855, 380430)],
        (-164700, 381400),
        HANDLE,
        0,
        &[
            visit(
                417,
                21,
                &[
                    up(-162190, 380430),
                    up(-162190, 379630),
                    up(-165100, 379630),
                ],
                (-165100, 378140),
                INSPECT,
                0,
            ),
            visit(
                552,
                14,
                &[up(-162190, 380430), TURN, UPPER],
                (-165190, 388120),
                TALK,
                0,
            ),
            tea(
                635,
                &[up(-162190, 380430), UPPER, LINK, up(-155380, 388900)],
                (-155380, 390100),
            ),
            visit(
                749,
                48,
                &[
                    up(-162190, 380430),
                    up(-162190, 379630),
                    up(-163510, 379630),
                ],
                (-162400, 379630),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Malt sack porter",
        (313, 889),
        loft![UPPER, up(-162190, 378140), up(-162505, 378140)],
        (-165100, 378140),
        WRAP,
        0,
        &[
            visit(
                393,
                19,
                &[up(-162190, 379550), up(-160110, 379550)],
                (-159910, 378140),
                HANDLE,
                0,
            ),
            visit(
                497,
                23,
                &[up(-162190, 379550), up(-162190, 380170)],
                (-164700, 381400),
                OFFER,
                0,
            ),
            tea(
                652,
                &[up(-162190, 379550), UPPER, LINK, up(-154460, 388900)],
                (-154460, 390100),
            ),
            visit(
                756,
                34,
                &[up(-162190, 379550), TURN, PARTITION, LOFT_AISLE],
                (-173610, 383610),
                INSPECT,
                0,
            ),
        ],
    ),
    job(
        "Malt floor hand",
        (369, 951),
        loft![UPPER, up(-162315, 382330)],
        (-160160, 382320),
        WRAP,
        0,
        &[
            visit(
                443,
                13,
                &[up(-162190, 383890), up(-159910, 383890)],
                (-159910, 382320),
                HANDLE,
                0,
            ),
            visit(
                607,
                42,
                &[up(-162190, 383890), up(-164650, 383890)],
                (-164650, 382900),
                SWEEP,
                BROOM,
            ),
            tea(697, &[UPPER, LINK, up(-152730, 388900)], (-151440, 388470)),
            visit(
                835,
                27,
                &[TURN, up(-164650, 385240)],
                (-165190, 386900),
                INSPECT,
                0,
            ),
        ],
    ),
    job(
        "Refrigerator man",
        (405, 987),
        loft![UPPER, up(-162190, 386880), up(-164010, 386880)],
        (-165190, 386880),
        HANDLE,
        0,
        &[
            visit(
                551,
                13,
                &[
                    up(-164010, 388190),
                    UPPER,
                    LINK,
                    SQUARES,
                    up(-141215, 384470),
                ],
                (-139600, 383600),
                INSPECT,
                0,
            ),
            tea(
                687,
                &[up(-162190, 386880), UPPER, LINK, up(-155380, 388900)],
                (-155380, 390100),
            ),
            visit(
                804,
                18,
                &[TURN, PARTITION, up(-171550, 385240), up(-171550, 386960)],
                (-170210, 386960),
                INSPECT,
                0,
            ),
        ],
    ),
    job(
        "Cooler hand",
        (457, 1040),
        loft![UPPER, up(-164025, 389370)],
        (-165190, 389370),
        INSPECT,
        0,
        &[
            visit(
                626,
                14,
                &[up(-164025, 388080)],
                (-165190, 388080),
                HANDLE,
                0,
            ),
            tea(743, &[UPPER, LINK, up(-153260, 388860)], (-153260, 390100)),
            visit(
                831,
                33,
                &[up(-164025, 391480)],
                (-165190, 391480),
                SWEEP,
                BROOM,
            ),
            visit(
                970,
                19,
                &[up(-164025, 388080)],
                (-165190, 388080),
                HANDLE,
                0,
            ),
        ],
    ),
    job(
        "Sampling clerk",
        (391, 957),
        &[TAP, TUN_DOOR, TABLE],
        (-145830, 373770),
        HANDLE,
        0,
        &[
            visit(
                476,
                11,
                &[TUN, store(375830, 0)],
                vat(375830, 1),
                INSPECT,
                0,
            ),
            visit(
                625,
                14,
                &[
                    TUN,
                    BY_TABLE,
                    WET_APPROACH,
                    WET_FOOT,
                    WET_HEAD,
                    WET_TURN,
                    SQUARE_AISLE,
                    square(383480, 0),
                ],
                vat(386460, 1),
                TALK,
                0,
            ),
            tea(701, &[TUN_DOOR, EAST_TEA], (-153160, 372430)),
            visit(
                807,
                17,
                &[TUN, store(367860, 0)],
                vat(367860, -1),
                INSPECT,
                0,
            ),
        ],
    ),
    job(
        "Yeast skimmer",
        (345, 914),
        wet_floor![square(380100, 1)],
        vat(380700, 1),
        INSPECT,
        0,
        &[
            visit(431, 19, &[square(379550, 1)], vat(380700, 1), HANDLE, 0),
            visit(
                537,
                24,
                &[square(383730, 0), square(385070, 1)],
                vat(386460, 1),
                INSPECT,
                0,
            ),
            tea(
                665,
                &[SQUARE_AISLE, SQUARES, up(-148080, 388890)],
                (-148080, 390170),
            ),
            visit(
                828,
                29,
                &[
                    SQUARE_AISLE,
                    WET_TURN,
                    WET_HEAD,
                    WET_FOOT,
                    WET_APPROACH,
                    BY_TABLE,
                    TUN,
                    p(-145730, 371280),
                ],
                (-144780, 371320),
                TALK,
                0,
            ),
        ],
    ),
    job(
        "Fermenting room hand",
        (373, 972),
        wet_floor![square(376420, 1)],
        vat(376420, 1),
        INSPECT,
        0,
        &[
            visit(458, 17, &[square(377880, 1)], vat(376420, 1), HANDLE, 0),
            visit(597, 32, &[square(375080, -1)], vat(372120, -1), INSPECT, 0),
            tea(
                716,
                &[SQUARE_AISLE, SQUARES, up(-146990, 388880)],
                (-146990, 390170),
            ),
            visit(852, 27, &[square(379210, 1)], vat(380700, 1), HANDLE, 0),
        ],
    ),
    job(
        "Fermentation foreman",
        (332, 959),
        wet_floor![square(372120, -1)],
        vat(372120, -1),
        INSPECT,
        0,
        &[
            visit(
                461,
                16,
                &[square(374260, 0), square(375360, -1)],
                vat(376420, 1),
                EXPLAIN,
                0,
            ),
            visit(534, 11, &[square(372120, 1)], vat(372120, 1), INSPECT, 0),
            tea(
                673,
                &[SQUARE_AISLE, SQUARES, up(-146990, 388880)],
                (-148080, 388890),
            ),
            visit(
                839,
                15,
                &[
                    square(376420, 0),
                    SQUARE_AISLE,
                    WET_TURN,
                    WET_HEAD,
                    WET_FOOT,
                    WET_APPROACH,
                    BY_TABLE,
                    TUN,
                    p(-144780, 371320),
                ],
                (-145730, 371280),
                EXPLAIN,
                0,
            ),
        ],
    ),
    job(
        "Evening tunman",
        (654, 1260),
        wet_floor![square(367900, 1)],
        vat(367900, 1),
        INSPECT,
        0,
        &[
            visit(
                745,
                17,
                &[square(370440, 0), square(372120, 1)],
                vat(372120, 1),
                HANDLE,
                0,
            ),
            visit(861, 24, &[square(367900, -1)], vat(367900, -1), INSPECT, 0),
            tea(
                949,
                &[SQUARE_AISLE, SQUARES, up(-147360, 388880)],
                (-147360, 390100),
            ),
            visit(
                1015,
                65,
                &[SQUARE_AISLE, square(386460, 1)],
                vat(386460, 1),
                INSPECT,
                0,
            ),
            visit(1154, 47, &[square(376420, 1)], vat(376420, 1), HANDLE, 0),
        ],
    ),
    job(
        "Conditioning room hand",
        (358, 930),
        &[TAP, TUN_DOOR, TUN, store(375830, 1)],
        vat(375830, 1),
        HANDLE,
        0,
        &[
            visit(518, 23, &[store(380620, 1)], vat(380620, 1), INSPECT, 0),
            visit(617, 32, &[store(378430, 0)], vat(380620, 1), SWEEP, BROOM),
            tea(682, &[TUN, TUN_DOOR, EAST_TEA], (-153460, 372430)),
            visit(
                788,
                17,
                &[store(380620, 0), store(385840, 1)],
                vat(385840, 1),
                HANDLE,
                0,
            ),
        ],
    ),
    job(
        "Late cellar hand",
        (627, 1230),
        &[TAP, TUN_DOOR, TUN, store(385840, -1)],
        vat(385840, -1),
        INSPECT,
        0,
        &[
            visit(698, 17, &[store(389690, -1)], vat(389690, -1), HANDLE, 0),
            visit(
                782,
                22,
                &[store(380620, 0), store(375830, 0), TUN, p(-145480, 371510)],
                (-146080, 372650),
                LISTEN,
                0,
            ),
            tea(
                918,
                &[store(380620, 0), TUN, TUN_DOOR, EAST_TEA],
                (-152900, 372400),
            ),
            visit(1018, 58, &[store(389690, 0)], vat(389690, 1), SWEEP, BROOM),
            visit(1162, 23, &[store(380620, 1)], vat(380620, 1), INSPECT, 0),
        ],
    ),
    job(
        "Ale store attendant",
        (399, 984),
        &[TAP, TUN_DOOR, TUN, store(367860, -1)],
        vat(367860, -1),
        INSPECT,
        0,
        &[
            visit(512, 35, &[store(367860, 1)], vat(367860, 1), HANDLE, 0),
            visit(641, 28, &[store(370710, 0)], vat(367860, -1), SWEEP, BROOM),
            tea(731, &[TUN, TUN_DOOR, p(-151220, 372430)], (-152580, 372430)),
            visit(843, 18, &[TUN, store(380620, 1)], vat(380620, 1), HANDLE, 0),
        ],
    ),
    job(
        "Receiving cistern man",
        (416, 993),
        loft![
            UPPER,
            TURN,
            PARTITION,
            up(-171550, 385240),
            up(-171550, 388120)
        ],
        (-170210, 388120),
        HANDLE,
        0,
        &[
            visit(
                479,
                22,
                &[up(-171550, 389510)],
                (-170210, 389510),
                INSPECT,
                0,
            ),
            visit(
                576,
                12,
                &[up(-171550, 385240), PARTITION, TURN, up(-163650, 387860)],
                (-165190, 387860),
                TALK,
                0,
            ),
            tea(
                709,
                &[
                    up(-171550, 385240),
                    PARTITION,
                    TURN,
                    UPPER,
                    LINK,
                    up(-155220, 388880),
                ],
                (-155220, 390100),
            ),
            visit(
                856,
                16,
                &[up(-171550, 386780)],
                (-170210, 386780),
                INSPECT,
                0,
            ),
        ],
    ),
    job(
        "Cask store porter",
        (356, 935),
        loft![UPPER, TURN, PARTITION, LOFT_AISLE, up(-173610, 381220)],
        (-176280, 381220),
        INSPECT,
        0,
        &[
            visit(
                449,
                27,
                &[up(-173610, 379130)],
                (-170810, 379130),
                HANDLE,
                0,
            ),
            visit(
                555,
                21,
                &[LOFT_AISLE, up(-173610, 392130)],
                (-175860, 392130),
                INSPECT,
                0,
            ),
            tea(
                656,
                &[
                    LOFT_AISLE,
                    PARTITION,
                    TURN,
                    UPPER,
                    LINK,
                    up(-155340, 388860),
                ],
                (-154460, 388900),
            ),
            visit(
                812,
                39,
                &[up(-173610, 383550)],
                (-173610, 384880),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Cask examiner",
        (449, 1019),
        loft![UPPER, TURN, PARTITION, LOFT_AISLE, up(-173610, 394220)],
        (-175860, 394220),
        INSPECT,
        0,
        &[
            visit(
                516,
                16,
                &[up(-173610, 396320)],
                (-169880, 396320),
                HANDLE,
                0,
            ),
            visit(
                589,
                38,
                &[up(-173610, 389120), up(-172450, 389120)],
                (-171550, 388120),
                EXPLAIN,
                0,
            ),
            tea(
                745,
                &[
                    LOFT_AISLE,
                    PARTITION,
                    TURN,
                    UPPER,
                    LINK,
                    up(-154460, 388900),
                ],
                (-153260, 388860),
            ),
            visit(
                916,
                30,
                &[up(-173610, 391650)],
                (-175860, 391650),
                INSPECT,
                0,
            ),
        ],
    ),
];
