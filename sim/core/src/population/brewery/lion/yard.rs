// Morrell's, 1907. The service rooms and equipment in lionYard.js and
// lionStalls.js set the stations. The division of labour, second turns,
// meals and reliefs are staged, including the hands who cross the road.
use super::*;

const ENTER: Mark = p(-156570, 368130);
const THRESHOLD: Mark = p(-157960, 367970);
const LOBBY: Mark = p(-158910, 367540);
const RETURN: Mark = p(-159560, 367490);
const WICKET: Mark = p(-159560, 369200);
const SCREEN: Mark = p(-160680, 369120);
const DESKS: Mark = p(-163610, 368930);
const BOOKS: Mark = p(-164130, 371960);
const TEAPOT: Mark = p(-164100, 368580);
const UNDER: Mark = p(-155470, 398520);
const BACK: Mark = p(-183700, 406430);
const LANE: Mark = p(-184160, 370400);
const STORE: Mark = p(-181050, 370460);
const QUENCH: Mark = p(-211100, 420200);
const FORGE: Mark = p(-208290, 420260);
const CART: Mark = p(-208800, 415380);
const STEAM: Mark = p(-192230, 409770);
const FIRES: Mark = p(-192230, 413600);
const FLUE: Mark = p(-192220, 422970);
const PORCH: Mark = p(-159490, 409800);
const MALT: Mark = p(-159490, 413270);
const SACKS: Mark = p(-160520, 413270);
const BEND: Mark = p(-144210, 399500);
const WHEEL: Mark = p(-140380, 398180);
const SUCTION: Mark = p(-137680, 408440);
const DELIVERY: Mark = p(-136150, 412760);
const CROSS: Mark = p(-166200, 364090);
const ARCH: Mark = p(-166800, 359200);
const YARD_END: Mark = p(-166860, 349000);
const TACK: Mark = p(-171400, 359200);
const FEED: Mark = p(-161570, 359720);
const WEST_ROW: Mark = p(-170830, 343310);
const EAST_ROW: Mark = p(-168540, 341000);
const HAY: Mark = p(-170440, 334000);

const LEDGER: u32 = 39;
const PEN: u32 = 27;
const ORDER: u32 = 28;
const PAPER: u32 = 4;
const HAMMER: u32 = 33;
const STIR: u32 = 29;
const PADDLE: u32 = 19;

// The return trip retraces every mark. Keep the long walk to the
// bottle room within the works, round the closed grille on St Thomas's.
macro_rules! via {
    (office, $($end:expr),+) => { &[ENTER, THRESHOLD, LOBBY, RETURN, WICKET, SCREEN, DESKS, $($end),+] };
    (south, $($end:expr),+) => { &[NORTH, WEST, YARD, UNDER, SOUTH, $($end),+] };
    (store, $($end:expr),+) => { via!(south, BACK, LANE, STORE, $($end),+) };
    (smithy, $($end:expr),+) => { via!(south, BACK, p(-199710,409510), CART, FORGE, $($end),+) };
    (boiler, $($end:expr),+) => { via!(south, BACK, STEAM, FIRES, $($end),+) };
    (malt, $($end:expr),+) => { via!(south, PORCH, MALT, $($end),+) };
    (wheel, $($end:expr),+) => { &[NORTH, WEST, YARD, p(-154080,398800), p(-151000,401660), BEND, WHEEL, $($end),+] };
    (street, $($end:expr),+) => { &[p(-155430,368070), GATE, p(-155100,363600), CROSS, $($end),+] };
    (stable, $($end:expr),+) => { via!(street, ARCH, YARD_END, $($end),+) };
}

// The sorting benches face the three street windows. A packing case
// stands behind each pair, across the open aisle between the columns.
const fn bench(x: i32) -> Mark {
    p(x, 368590 + (x + 180880) * 31 / 1000)
}
const fn aisle(x: i32) -> Mark {
    p(x, 370460 + (x + 180880) * 31 / 1000)
}
const fn cases(x: i32) -> Mark {
    p(x, 371760 + (x + 180880) * 24 / 1000)
}
const fn sorter(x: i32) -> [Mark; 10] {
    [
        NORTH,
        WEST,
        YARD,
        UNDER,
        SOUTH,
        BACK,
        LANE,
        STORE,
        aisle(x),
        bench(x),
    ]
}
const fn sorting(
    name: &'static str,
    hours: (u64, u64),
    route: &'static [Mark; 10],
    rounds: &'static [Round],
) -> Job {
    let x = route[9].0;
    Job {
        female: true,
        ..job(name, hours, route, (x + 35, 367600), WRAP, 0, rounds)
    }
}
const fn floor(x: i32) -> Mark {
    p(x, 413270)
}
const fn bed(x: i32) -> Mark {
    p(x, 415470)
}

pub(super) const JOBS: &[Job] = &[
    // At the two ledger desks, the press and the return of the screen.
    // The messenger takes orders from the dispatch clerk at the wicket.
    Job {
        dress: CLERK,
        ..job(
            "Accounts clerk",
            (485, 1055),
            via!(office, p(-163880, 368390), p(-163800, 366790)),
            (-162930, 366845),
            LEDGER,
            PEN,
            &[
                visit(
                    609,
                    14,
                    &[p(-163880, 368390), DESKS, BOOKS, p(-164740, 372870)],
                    (-165880, 372870),
                    INSPECT,
                    0,
                ),
                tea(731, &[p(-163880, 368390), DESKS, TEAPOT], (-165300, 368580)),
                visit(
                    905,
                    19,
                    &[
                        p(-163880, 368390),
                        DESKS,
                        SCREEN,
                        WICKET,
                        p(-159560, 370600),
                    ],
                    (-159420, 372510),
                    EXPLAIN,
                    0,
                ),
            ],
        )
    },
    Job {
        dress: CLERK,
        ..job(
            "Cashier",
            (510, 1060),
            via!(office, BOOKS),
            (-163000, 372035),
            LEDGER,
            PEN,
            &[
                visit(
                    569,
                    11,
                    &[DESKS, SCREEN, WICKET, p(-159560, 370600)],
                    (-159420, 372510),
                    TALK,
                    0,
                ),
                tea(765, &[DESKS, TEAPOT], (-165300, 368580)),
                visit(
                    979,
                    21,
                    &[p(-165210, 371940)],
                    (-165210, 373100),
                    INSPECT,
                    0,
                ),
            ],
        )
    },
    Job {
        dress: CLERK,
        female: true,
        ..job(
            "Ledger clerk",
            (536, 1025),
            via!(office, p(-164320, 371060), p(-165210, 371940)),
            (-165310, 373040),
            INSPECT,
            0,
            &[
                visit(
                    621,
                    17,
                    &[p(-164320, 371060), DESKS, p(-163630, 369610)],
                    (-163800, 366790),
                    TALK,
                    0,
                ),
                tea(792, &[p(-164320, 371060), DESKS, TEAPOT], (-165300, 368580)),
                visit(
                    978,
                    23,
                    &[
                        p(-164320, 371060),
                        DESKS,
                        SCREEN,
                        WICKET,
                        p(-159560, 370600),
                    ],
                    (-159420, 372510),
                    LISTEN,
                    0,
                ),
            ],
        )
    },
    Job {
        dress: SERVICE,
        ..job(
            "Brewery messenger",
            (447, 1004),
            &[ENTER, THRESHOLD, LOBBY, p(-159740, 366370)],
            (-159400, 365110),
            READ,
            PAPER,
            &[
                visit(
                    473,
                    6,
                    &[LOBBY, RETURN, WICKET, p(-159560, 370600)],
                    (-159420, 372510),
                    OFFER,
                    ORDER,
                ),
                visit(
                    520,
                    12,
                    &[LOBBY, THRESHOLD, ENTER, NORTH, WEST, p(-156390, 388170)],
                    (-158200, 388170),
                    OFFER,
                    ORDER,
                ),
                tea(
                    695,
                    &[LOBBY, RETURN, WICKET, SCREEN, DESKS, TEAPOT],
                    (-165300, 368580),
                ),
                visit(
                    757,
                    8,
                    &[LOBBY, RETURN, WICKET, p(-159560, 370600)],
                    (-159420, 372510),
                    OFFER,
                    ORDER,
                ),
                visit(
                    815,
                    8,
                    &[LOBBY, THRESHOLD, ENTER, NORTH, WEST, YARD],
                    (-155440, 393890),
                    EXPLAIN,
                    0,
                ),
            ],
        )
    },
    // Cases are sorted, packed and checked in pairs. Take turns at the
    // door so that one hand always remains at each of the three benches.
    sorting(
        "Bottle sorter",
        (407, 961),
        &sorter(-180880),
        &[
            visit(
                525,
                27,
                &[aisle(-180880), cases(-180880)],
                (-180880, 372970),
                INSPECT,
                0,
            ),
            tea(670, &[aisle(-180880), STORE, LANE], (-184160, 369120)),
            visit(
                824,
                18,
                &[aisle(-180880), STORE, p(-184110, 373030)],
                (-183000, 373030),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    sorting(
        "Bottle packer",
        (419, 980),
        &sorter(-179240),
        &[
            visit(
                473,
                32,
                &[aisle(-179240), cases(-179240)],
                (-179240, 373000),
                WRAP,
                0,
            ),
            tea(705, &[aisle(-179240), STORE, LANE], (-184160, 369120)),
            visit(
                768,
                31,
                &[aisle(-179240), cases(-179240)],
                (-179240, 373000),
                INSPECT,
                0,
            ),
        ],
    ),
    sorting(
        "Bottle washer",
        (411, 971),
        &sorter(-176940),
        &[
            visit(
                552,
                35,
                &[aisle(-176940), cases(-176940)],
                (-176940, 373150),
                INSPECT,
                0,
            ),
            tea(
                675,
                &[aisle(-176940), STORE, LANE, p(-184110, 373030)],
                (-183110, 373030),
            ),
            visit(
                861,
                28,
                &[aisle(-176940), STORE],
                (-182550, 370390),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    sorting(
        "Cork sorter",
        (438, 999),
        &sorter(-175070),
        &[
            visit(
                604,
                18,
                &[aisle(-175070), cases(-175070)],
                (-175070, 373240),
                WRAP,
                0,
            ),
            tea(
                712,
                &[aisle(-175070), STORE, LANE, p(-184110, 373030)],
                (-183110, 373030),
            ),
            visit(
                902,
                24,
                &[aisle(-175070), cases(-175070)],
                (-175070, 373240),
                INSPECT,
                0,
            ),
        ],
    ),
    sorting(
        "Bottle labeller",
        (452, 1012),
        &sorter(-172270),
        &[
            visit(
                536,
                32,
                &[aisle(-172270), cases(-172270)],
                (-172270, 373150),
                WRAP,
                0,
            ),
            tea(741, &[aisle(-172270), STORE, LANE], (-184160, 369120)),
            visit(
                859,
                14,
                &[aisle(-172270), cases(-172270)],
                (-172270, 373150),
                INSPECT,
                0,
            ),
        ],
    ),
    job(
        "Case packer",
        (461, 1023),
        &sorter(-171270),
        (-171235, 367740),
        WRAP,
        0,
        &[
            visit(
                466,
                37,
                &[aisle(-171270), cases(-171270)],
                (-171270, 373100),
                INSPECT,
                0,
            ),
            tea(776, &[aisle(-171270), STORE, LANE], (-184160, 369120)),
            visit(
                808,
                33,
                &[aisle(-171270), STORE, LANE, p(-184110, 373030)],
                (-184110, 375110),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    Job {
        dress: SHOP,
        ..job(
            "Bottle storekeeper",
            (387, 1030),
            via!(store, aisle(-176130), cases(-176130)),
            (-176130, 373160),
            INSPECT,
            0,
            &[
                visit(
                    473,
                    26,
                    &[aisle(-176130), STORE, LANE, p(-184110, 373030)],
                    (-184110, 377330),
                    EXPLAIN,
                    0,
                ),
                visit(
                    559,
                    17,
                    &[aisle(-176130), aisle(-172270)],
                    (-172270, 368790),
                    TALK,
                    0,
                ),
                tea(
                    745,
                    &[aisle(-176130), STORE, LANE, p(-184110, 373030)],
                    (-183110, 373030),
                ),
                visit(
                    895,
                    35,
                    &[aisle(-176130), STORE, LANE, p(-184130, 366870)],
                    (-184130, 364080),
                    INSPECT,
                    0,
                ),
            ],
        )
    },
    // Fire the second shell until the evening relief. Keep the
    // shovelling side open while the gauge glass is checked.
    job(
        "Second boiler fireman",
        (240, 815),
        via!(boiler, p(-192220, 421430)),
        (-190900, 421430),
        WRAP,
        0,
        &[
            visit(
                346,
                19,
                &[FLUE, p(-192200, 424800), p(-187510, 424770)],
                (-187510, 423510),
                INSPECT,
                0,
            ),
            tea(517, &[FIRES, STEAM], (-192230, 408300)),
            visit(659, 26, &[FLUE], (-193520, 422970), SWEEP, BROOM),
        ],
    ),
    job(
        "Coal porter",
        (274, 840),
        via!(boiler, FLUE),
        (-193520, 422970),
        SWEEP,
        BROOM,
        &[
            visit(
                407,
                42,
                &[FIRES, STEAM, BACK],
                (-183700, 410000),
                INSPECT,
                0,
            ),
            tea(561, &[FIRES, STEAM], (-192230, 408300)),
            visit(
                658,
                31,
                &[FIRES, p(-188200, 413700)],
                (-187550, 410160),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Boiler cleaner",
        (356, 952),
        via!(
            boiler,
            p(-188200, 413700),
            p(-178510, 413700),
            p(-178510, 415130)
        ),
        (-178510, 416430),
        INSPECT,
        0,
        &[
            visit(
                453,
                35,
                &[p(-178510, 413700), p(-188200, 413700)],
                (-188200, 415100),
                SWEEP,
                BROOM,
            ),
            tea(
                693,
                &[p(-178510, 413700), p(-187550, 413700), p(-187550, 409770)],
                (-187550, 407130),
            ),
            visit(
                817,
                29,
                &[p(-178510, 413700), p(-188200, 413700), FIRES],
                (-192230, 416670),
                LISTEN,
                0,
            ),
        ],
    ),
    job(
        "Evening fireman",
        (799, 1290),
        via!(boiler, p(-192220, 421430)),
        (-190900, 421430),
        WRAP,
        0,
        &[
            visit(
                803,
                15,
                &[FLUE, p(-192200, 424800)],
                (-187510, 424770),
                INSPECT,
                0,
            ),
            visit(
                997,
                41,
                &[p(-192220, 418100)],
                (-190900, 416670),
                INSPECT,
                0,
            ),
            tea(1069, &[FIRES, STEAM], (-192230, 408300)),
            visit(1182, 23, &[FLUE], (-193520, 422970), SWEEP, BROOM),
        ],
    ),
    // Hoops are brought across from the low rack to the open cask.
    // The stave bench is approached on the west side of the truss.
    job(
        "Cooper",
        (381, 956),
        via!(smithy, p(-205690, 422100)),
        (-205620, 422860),
        CHOP,
        HAMMER,
        &[
            visit(
                523,
                34,
                &[p(-202280, 421290)],
                (-202240, 422280),
                INSPECT,
                0,
            ),
            tea(691, &[FORGE, CART], (-208800, 413700)),
            visit(
                789,
                32,
                &[p(-208110, 421080), p(-206500, 424010)],
                (-206460, 425110),
                WRAP,
                0,
            ),
        ],
    ),
    job(
        "Cooper’s labourer",
        (394, 965),
        via!(smithy, p(-202280, 421290)),
        (-202240, 422280),
        WRAP,
        0,
        &[
            visit(
                472,
                28,
                &[FORGE, p(-206500, 424010)],
                (-206460, 425110),
                INSPECT,
                0,
            ),
            visit(
                521,
                39,
                &[FORGE, p(-205690, 422100)],
                (-205620, 422860),
                WRAP,
                0,
            ),
            tea(720, &[FORGE, CART], (-208800, 413700)),
            visit(828, 15, &[p(-203170, 419050)], (-203170, 417950), TALK, 0),
        ],
    ),
    job(
        "Smith’s striker",
        (425, 1017),
        via!(smithy, QUENCH, p(-211270, 422630), p(-212820, 422830)),
        (-213170, 424000),
        INSPECT,
        0,
        &[
            visit(491, 36, &[p(-211270, 422630)], (-210280, 422110), WRAP, 0),
            tea(
                755,
                &[p(-211270, 422630), QUENCH, FORGE, CART],
                (-208800, 413700),
            ),
            visit(
                884,
                26,
                &[p(-211270, 422630), QUENCH],
                (-212700, 420320),
                CHOP,
                HAMMER,
            ),
        ],
    ),
    job(
        "Fitter",
        (427, 1009),
        via!(smithy, p(-203170, 419050)),
        (-203120, 417990),
        WRAP,
        0,
        &[
            visit(563, 14, &[FORGE, QUENCH], (-211770, 420620), TALK, 0),
            tea(654, &[FORGE, CART], (-208800, 413700)),
            visit(
                825,
                23,
                &[p(-202280, 421290)],
                (-202240, 422280),
                INSPECT,
                0,
            ),
        ],
    ),
    // Enter from the loading canopy and work across the slope of the
    // growing floor. The reliefs take over the same beds after dinner.
    job(
        "Barley steep attendant",
        (266, 811),
        via!(malt, floor(-145570), p(-145570, 416960)),
        (-145570, 419210),
        STIR,
        PADDLE,
        &[
            visit(
                405,
                34,
                &[p(-141240, 416960)],
                (-141240, 419210),
                INSPECT,
                0,
            ),
            tea(516, &[floor(-145570), MALT, PORCH], (-159490, 407190)),
            visit(
                725,
                27,
                &[floor(-145570), floor(-150240)],
                (-150240, 415470),
                TALK,
                0,
            ),
        ],
    ),
    job(
        "Malt floor labourer",
        (303, 851),
        via!(malt, floor(-150240), bed(-150240)),
        (-150240, 416950),
        SWEEP,
        BROOM,
        &[
            visit(
                392,
                57,
                &[floor(-150240), floor(-145570), p(-145570, 416960)],
                (-145570, 419210),
                INSPECT,
                0,
            ),
            tea(566, &[floor(-150240), MALT, PORCH], (-159490, 407190)),
            visit(769, 22, &[bed(-151290)], (-151290, 416990), SWEEP, BROOM),
        ],
    ),
    job(
        "Malt turner",
        (290, 839),
        via!(malt, floor(-164260), bed(-164260)),
        (-164260, 416950),
        SWEEP,
        BROOM,
        &[
            visit(443, 19, &[bed(-163100)], (-163100, 417020), SWEEP, BROOM),
            tea(593, &[floor(-164260), MALT, PORCH], (-159490, 407190)),
            visit(
                705,
                34,
                &[floor(-164260), MALT, p(-159490, 414570)],
                (-159490, 418370),
                TALK,
                0,
            ),
        ],
    ),
    job(
        "Kiln hand",
        (321, 890),
        via!(malt, floor(-169960), bed(-169960)),
        (-169960, 417240),
        INSPECT,
        0,
        &[
            visit(484, 49, &[bed(-168850)], (-168850, 417240), SWEEP, BROOM),
            tea(631, &[floor(-169960), MALT, PORCH], (-159490, 407190)),
            visit(
                784,
                26,
                &[floor(-169960), floor(-164260)],
                (-164260, 415470),
                LISTEN,
                0,
            ),
        ],
    ),
    job(
        "Grain porter",
        (363, 947),
        via!(malt, SACKS, p(-160520, 423400), p(-163970, 423400)),
        (-163970, 424600),
        WRAP,
        0,
        &[
            visit(
                496,
                41,
                &[p(-160520, 423400), SACKS, MALT, PORCH],
                (-158010, 410080),
                INSPECT,
                0,
            ),
            tea(
                670,
                &[p(-160520, 423400), SACKS, MALT, PORCH],
                (-159490, 407190),
            ),
            visit(
                803,
                24,
                &[p(-160520, 423400), SACKS, floor(-169960)],
                (-169960, 415470),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Steep attendant, second turn",
        (814, 1277),
        via!(malt, floor(-145570), p(-145570, 416960)),
        (-145570, 419210),
        INSPECT,
        0,
        &[
            visit(
                903,
                54,
                &[p(-141240, 416960)],
                (-141240, 419210),
                STIR,
                PADDLE,
            ),
            tea(1048, &[floor(-145570), MALT, PORCH], (-159490, 407190)),
            visit(
                1189,
                40,
                &[floor(-145570), floor(-150240), bed(-150240)],
                (-150240, 417030),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Malt turner, second turn",
        (847, 1284),
        via!(malt, floor(-164260), bed(-164260)),
        (-164260, 416950),
        SWEEP,
        BROOM,
        &[
            visit(
                932,
                38,
                &[floor(-164260), floor(-169960), bed(-169960)],
                (-169960, 417110),
                INSPECT,
                0,
            ),
            tea(1011, &[floor(-164260), MALT, PORCH], (-159490, 407190)),
            visit(
                1119,
                49,
                &[floor(-164260), MALT, p(-159490, 418370)],
                (-158400, 418370),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    // A clear walk along the river wall leads to the two pumps and
    // bench. Check the discharge line while the other man oils the drive.
    job(
        "Pump engineman",
        (278, 831),
        via!(
            wheel,
            p(-140540, 400200),
            p(-138760, 404780),
            SUCTION,
            p(-136780, 408130)
        ),
        (-135660, 407750),
        WRAP,
        0,
        &[
            visit(
                406,
                24,
                &[SUCTION, p(-138760, 404780)],
                (-136780, 404160),
                INSPECT,
                0,
            ),
            tea(
                539,
                &[SUCTION, p(-138760, 404780), p(-140540, 400200), WHEEL, BEND],
                (-144210, 401260),
            ),
            visit(696, 23, &[SUCTION, DELIVERY], (-135300, 412460), TALK, 0),
        ],
    ),
    job(
        "Engine oiler",
        (331, 949),
        via!(
            wheel,
            p(-140540, 400200),
            p(-138760, 404780),
            SUCTION,
            DELIVERY,
            p(-135300, 412460)
        ),
        (-134080, 412040),
        INSPECT,
        0,
        &[
            visit(
                545,
                36,
                &[DELIVERY, p(-135320, 415270)],
                (-134190, 414820),
                SWEEP,
                BROOM,
            ),
            tea(
                660,
                &[
                    DELIVERY,
                    SUCTION,
                    p(-138760, 404780),
                    p(-140540, 400200),
                    WHEEL,
                    BEND,
                ],
                (-144210, 401260),
            ),
            visit(830, 19, &[DELIVERY, SUCTION], (-136780, 408130), TALK, 0),
        ],
    ),
    job(
        "Mill fitter",
        (397, 1002),
        via!(
            wheel,
            p(-140540, 400200),
            p(-138760, 404780),
            SUCTION,
            DELIVERY,
            p(-135320, 415270),
            p(-133890, 417720)
        ),
        (-134830, 418050),
        WRAP,
        0,
        &[
            visit(
                514,
                32,
                &[p(-135320, 415270), DELIVERY],
                (-135300, 412460),
                EXPLAIN,
                0,
            ),
            tea(
                711,
                &[
                    p(-135320, 415270),
                    DELIVERY,
                    SUCTION,
                    p(-138760, 404780),
                    p(-140540, 400200),
                    WHEEL,
                    BEND,
                ],
                (-144210, 401260),
            ),
            visit(
                901,
                36,
                &[p(-132930, 417600), p(-132150, 419700)],
                (-131030, 419340),
                INSPECT,
                0,
            ),
        ],
    ),
    job(
        "Pump engineman, second turn",
        (835, 1298),
        via!(
            wheel,
            p(-140540, 400200),
            p(-138760, 404780),
            SUCTION,
            p(-136780, 408130)
        ),
        (-135660, 407750),
        INSPECT,
        0,
        &[
            visit(
                958,
                34,
                &[SUCTION, DELIVERY, p(-135300, 412460)],
                (-134080, 412040),
                WRAP,
                0,
            ),
            tea(
                1090,
                &[SUCTION, p(-138760, 404780), p(-140540, 400200), WHEEL, BEND],
                (-144210, 401260),
            ),
            visit(
                1193,
                41,
                &[SUCTION, p(-138760, 404780)],
                (-136780, 404160),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    // The horses face away from the common court. Work from the next
    // box, with the groom on the near side at the dividing rail.
    job(
        "Groom, west stalls",
        (257, 807),
        via!(
            stable,
            WEST_ROW,
            p(-173450, 342720),
            p(-177810, 343060),
            p(-177910, 341940)
        ),
        (-177800, 339370),
        INSPECT,
        0,
        &[
            visit(
                409,
                22,
                &[
                    p(-177810, 343060),
                    p(-173450, 342720),
                    p(-173750, 339350),
                    p(-173720, 337460),
                ],
                (-175320, 337450),
                WRAP,
                0,
            ),
            tea(
                548,
                &[p(-177810, 343060), p(-173450, 342720), WEST_ROW],
                (-170830, 341050),
            ),
            visit(
                657,
                41,
                &[
                    p(-177810, 343060),
                    p(-173450, 342720),
                    p(-173750, 339350),
                    p(-174310, 331720),
                    p(-178670, 332060),
                ],
                (-179420, 332180),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Groom, east stalls",
        (269, 820),
        via!(
            stable,
            EAST_ROW,
            p(-167440, 343580),
            p(-163270, 343220),
            p(-163330, 342030)
        ),
        (-163940, 339060),
        WRAP,
        0,
        &[
            visit(
                420,
                21,
                &[
                    p(-163270, 343220),
                    p(-167440, 343580),
                    EAST_ROW,
                    HAY,
                    p(-168170, 335220),
                    p(-164000, 334850),
                ],
                (-162970, 334930),
                INSPECT,
                0,
            ),
            tea(
                573,
                &[p(-163270, 343220), p(-167440, 343580), WEST_ROW],
                (-170830, 341050),
            ),
            visit(
                684,
                55,
                &[p(-163270, 343220), p(-167440, 343580), EAST_ROW],
                (-170100, 340800),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Harness cleaner",
        (362, 934),
        via!(street, ARCH, TACK, p(-171580, 353990), p(-173090, 352600)),
        (-174330, 352550),
        WRAP,
        0,
        &[
            visit(
                436,
                13,
                &[p(-171790, 349260), WEST_ROW],
                (-174100, 342720),
                INSPECT,
                0,
            ),
            tea(656, &[p(-171580, 353990), TACK], (-171400, 361430)),
            visit(
                769,
                38,
                &[p(-171790, 349260), WEST_ROW, p(-173450, 342720)],
                (-177910, 341940),
                TALK,
                0,
            ),
        ],
    ),
    job(
        "Forage porter",
        (325, 906),
        via!(street, FEED, p(-161290, 353840), p(-161800, 353620)),
        (-160760, 353620),
        INSPECT,
        0,
        &[
            visit(
                386,
                34,
                &[
                    p(-161290, 353840),
                    FEED,
                    ARCH,
                    YARD_END,
                    EAST_ROW,
                    HAY,
                    p(-171740, 328300),
                    p(-171430, 324250),
                ],
                (-169430, 324330),
                WRAP,
                0,
            ),
            tea(633, &[p(-161290, 353840), FEED], (-161570, 361200)),
            visit(
                741,
                48,
                &[p(-161210, 350210)],
                (-161230, 348910),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Hay storeman",
        (461, 1013),
        via!(
            stable,
            EAST_ROW,
            HAY,
            p(-171740, 328300),
            p(-171430, 324250),
            p(-170730, 324250)
        ),
        (-169120, 324360),
        WRAP,
        0,
        &[
            visit(
                550,
                32,
                &[
                    p(-171430, 324250),
                    p(-171740, 328300),
                    HAY,
                    p(-174310, 331720),
                    p(-178670, 332060),
                ],
                (-179450, 332060),
                INSPECT,
                0,
            ),
            tea(
                723,
                &[p(-171430, 324250), p(-171740, 328300), HAY],
                (-170440, 335820),
            ),
            visit(
                841,
                39,
                &[
                    p(-171430, 324250),
                    p(-171740, 328300),
                    HAY,
                    EAST_ROW,
                    YARD_END,
                ],
                (-166860, 351510),
                SWEEP,
                BROOM,
            ),
        ],
    ),
    job(
        "Evening ostler",
        (811, 1282),
        via!(
            stable,
            WEST_ROW,
            p(-173450, 342720),
            p(-177810, 343060),
            p(-177910, 341940)
        ),
        (-177800, 339370),
        INSPECT,
        0,
        &[
            visit(
                876,
                59,
                &[
                    p(-177810, 343060),
                    p(-173450, 342720),
                    WEST_ROW,
                    p(-167440, 343580),
                    p(-163270, 343220),
                    p(-163330, 342030),
                ],
                (-163940, 339060),
                WRAP,
                0,
            ),
            tea(
                1038,
                &[p(-177810, 343060), p(-173450, 342720), WEST_ROW],
                (-170830, 341050),
            ),
            visit(
                1122,
                44,
                &[p(-177810, 343060), p(-173450, 342720), WEST_ROW, YARD_END],
                (-166860, 351510),
                SWEEP,
                BROOM,
            ),
            visit(
                1228,
                30,
                &[
                    p(-177810, 343060),
                    p(-173450, 342720),
                    WEST_ROW,
                    p(-167440, 343580),
                    p(-163270, 343220),
                    p(-163330, 342030),
                ],
                (-163940, 339060),
                INSPECT,
                0,
            ),
        ],
    ),
];
