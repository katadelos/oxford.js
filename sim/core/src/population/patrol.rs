//! Stations follow the period frontages. The street corners, alternating
//! rounds and relief times are a reconstruction, not recorded duty sheets.
use super::routing::{Network, Search, point};
use super::{NONE, demography};
use crate::{City, DAY, HZ};
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, Serialize, Deserialize)]
pub(super) struct Patrol {
    pub station: String,
    pub beat: String,
    pub start: u64,
    pub pace: u16,
    pub duration: u64,
    pub interval: u64,
    pub rounds: u8,
    pub path: Vec<u32>,
}

type Corner = (i32, i32);
type Round = (&'static str, &'static [Corner]);

// Start on the public walk immediately outside the station, including
// where the building's threshold has no recorded walk-through door.
const STATIONS: &[(&str, Corner, &[Round])] = &[
    // City force. Town Hall, Blue Boar Street. James Street at St Mary's
    // Road and the Banbury Road station in Summertown.
    (
        "Blue Boar Street",
        (413, 390),
        &[
            ("Carfax", &[(332, 326), (305, 165), (110, 196), (154, 328)]),
            ("Market", &[(450, 272), (345, 165), (270, 229), (289, 312)]),
            (
                "High Street",
                &[(567, 319), (906, 356), (693, 438), (520, 382)],
            ),
            (
                "Broad Street",
                &[(342, 168), (315, 65), (575, 87), (522, 280)],
            ),
            ("Holywell", &[(571, 186), (710, 35), (890, 79), (844, 310)]),
            (
                "St Giles",
                &[(286, 82), (182, -299), (96, -498), (-36, -191), (147, 120)],
            ),
            (
                "Jericho",
                &[(-67, -89), (-305, -246), (-373, -463), (-101, -380)],
            ),
            (
                "Railway approach",
                &[(40, 320), (-277, 269), (-478, 187), (-225, 117)],
            ),
            (
                "St Thomas",
                &[(11, 353), (-278, 347), (-287, 420), (19, 473)],
            ),
            (
                "Gloucester Green",
                &[(137, 188), (12, 91), (-27, 23), (194, 55)],
            ),
            ("St Ebbe", &[(269, 433), (100, 547), (314, 756), (425, 641)]),
            (
                "Folly Bridge",
                &[(376, 686), (449, 967), (484, 1095), (356, 778)],
            ),
            ("Merton", &[(539, 414), (753, 453), (902, 366), (581, 257)]),
        ],
    ),
    (
        "James Street",
        (1716, 849),
        &[
            ("Cowley Road", &[(1745, 760), (2020, 884), (1886, 1081)]),
            ("The Plain", &[(1423, 554), (1192, 493), (1491, 850)]),
            (
                "St Clement's",
                &[(1192, 490), (1635, 436), (1800, 340), (1560, 500)],
            ),
            ("Iffley Road", &[(1531, 977), (1704, 1235), (1870, 1110)]),
        ],
    ),
    (
        "Summertown",
        (-304, -2616),
        &[
            (
                "Banbury Road",
                &[(-348, -2882), (-101, -1690), (-85, -1350)],
            ),
            (
                "Woodstock Road",
                &[(-512, -2407), (-306, -1663), (-177, -1915)],
            ),
        ],
    ),
    // Local forces. See abAbbey.js, witneyGreenSouth.js, burford.js
    // and wallingfordSouth.js for the station sites.
    (
        "Bridge Street, Abingdon",
        (-1150, 9526),
        &[
            (
                "Market Place",
                &[(-1210, 9420), (-1325, 9450), (-1300, 9645)],
            ),
            ("Vineyard", &[(-1190, 9316), (-1119, 9096), (-1117, 9211)]),
        ],
    ),
    (
        "Church Green, Witney",
        (-15418, -2799),
        &[(
            "Market Square",
            &[(-15572, -3230), (-15505, -3405), (-15430, -3147)],
        )],
    ),
    (
        "High Street, Burford",
        (-25898, -5532),
        &[(
            "The Hill",
            &[(-25868, -5660), (-25845, -5859), (-25917, -5464)],
        )],
    ),
    (
        "St Leonard's Square, Wallingford",
        (9682, 17253),
        &[(
            "High Street",
            &[(9705, 17118), (9728, 17013), (9956, 17009), (9744, 17060)],
        )],
    ),
];

pub(super) fn roster(city: &City, network: &Network, zones: &[u32], count: u32) -> Vec<Patrol> {
    let mut duties = Vec::new();
    let limit = (u64::from(count) * STATIONS.iter().map(|s| s.2.len() as u64 * 3).sum::<u64>()
        + u64::from(demography::population() / 2))
        / u64::from(demography::population());
    if limit == 0 {
        return duties;
    }
    let mut search = Search::new(&city.walk);
    let demand = vec![0; zones.len()];
    let queues = vec![0; zones.len()];
    let street = |(x, z): Corner, zone, radius| {
        let x = x * 1000;
        let z = z * 1000;
        city.walk
            .nodes
            .iter()
            .enumerate()
            .filter(|(i, n)| {
                n.x.abs_diff(x) <= radius
                    && n.z.abs_diff(z) <= radius
                    && zones[*i] != NONE
                    && (zone == NONE || zones[*i] == zone)
                    && n.kind == "street"
            })
            .map(|(i, n)| {
                (
                    i64::from(n.x - x).pow(2) + i64::from(n.z - z).pow(2),
                    i as u32,
                )
            })
            .min()
            .map(|(_, i)| i)
    };
    for &(station, origin, beats) in STATIONS {
        let Some(base) = street(origin, NONE, 12000) else {
            continue;
        };
        for &(beat, corners) in beats {
            let mut path = vec![base];
            let visits = corners
                .iter()
                .filter_map(|&p| street(p, zones[base as usize], 150000));
            for stop in visits.chain([base]) {
                search.begin(city, *path.last().unwrap(), stop, false, false);
                let mut budget = u32::MAX;
                let section = search
                    .advance(city, network, &demand, &queues, &mut budget)
                    .unwrap();
                path.extend(section.into_iter().skip(1));
            }
            if path.len() < 4 {
                continue;
            }
            let length: u64 = path
                .windows(2)
                .map(|p| u64::from(point(city, p[0]).distance(point(city, p[1]))))
                .sum();
            let offset = (duties.len() as u64 * 157 % 1200) * HZ;
            for shift in [6, 14, 22] {
                let pace = 1120 + (duties.len() as u16 * 73 % 131);
                let duration = length * HZ / u64::from(pace);
                let rounds = ((8 * 3600 * HZ) / (duration + 360 * HZ)).clamp(2, 60) as u8;
                duties.push(Patrol {
                    station: station.into(),
                    beat: beat.into(),
                    pace,
                    start: (shift * 3600 * HZ + offset) % DAY,
                    duration,
                    interval: 8 * 3600 * HZ / u64::from(rounds),
                    rounds,
                    path: path.clone(),
                });
            }
        }
    }
    duties.truncate(limit as usize);
    duties
}
