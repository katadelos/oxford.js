//! A term-time weekday around 1911. See docs/survey.md for the census
//! units, registration boundaries and the estimates between them.
use super::plans::{Role, draw};
use crate::protocol::{bits, garb};
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub(super) enum Area {
    Centre,
    North,
    Jericho,
    West,
    South,
    East,
    Clement,
    University,
    Headington,
    Cowley,
    Marston,
    Iffley,
    Botley,
    Wolvercot,
    Abingdon,
    Wallingford,
    Witney,
    Burford,
    Eynsham,
    Kidlington,
    Woodstock,
    Wheatley,
    Villages,
}

use Area::*;

const STUDENTS: u32 = 3114 + 328;

// Place weights count people, not modelled doors. The split within St Giles
// and across western/southern parishes approximates the walking survey.
// University is the full-time student body, treated as an in-term increment.
pub(super) const PLACES: &[(Area, u32)] = &[
    (Centre, 8821),
    (North, 8143),
    (Jericho, 5100),
    (West, 8901),
    (South, 5633),
    (East, 12287),
    (Clement, 4163),
    (University, STUDENTS),
    (Headington, 4488),
    (Cowley, 2510),
    (Marston, 716),
    (Iffley, 357),
    (Botley, 450),
    (Wolvercot, 1297),
    (Abingdon, 6809),
    (Wallingford, 2716),
    (Witney, 3529),
    (Burford, 1047),
    (Eynsham, 1683),
    (Kidlington, 1087),
    (Woodstock, 1594),
    (Wheatley, 966),
    (Villages, 2800),
];

pub(crate) const fn population() -> u32 {
    let (mut total, mut i) = (0, 0);
    while i < PLACES.len() {
        total += PLACES[i].1;
        i += 1;
    }
    total
}

impl Area {
    pub fn at(x: i32, z: i32) -> Self {
        match (x.div_euclid(1000), z.div_euclid(1000)) {
            (-27000..=-25000, -6200..=-5200) => Burford,
            (-16500..=-14300, -4300..=-2400) => Witney,
            (-8500..=-7150, -3500..=-2400) => Eynsham,
            (-7000..=-6100, -11000..=-9800) => Woodstock,
            (-2400..=-800, -8600..=-7200) => Kidlington,
            (-2500..=-900, -3750..=-2880) => Wolvercot,
            (-2800..=-700, 8000..=9900) => Abingdon,
            (8800..=10100, 16000..=18200) => Wallingford,
            (8100..=9500, 300..=1350) => Wheatley,
            (-2700..=-1550, -150..=750) => Botley,
            (1350..=2350, -2550..=-300) => Marston,
            (2700..=4800, -1500..=740) => Headington,
            (2650..=4500, 1200..=3000) => Cowley,
            (1250..=2400, 2050..=3100) => Iffley,
            (-1549..=-126, -780..=-161) => Jericho,
            (-1549..=-75, -160..=880) => West,
            (-899..=1150, -3500..=-421) => North,
            (1120..=2699, -299..=475) => Clement,
            (1120..=2699, 476..=2049) => East,
            (-50..=1119, 975..=2150) => South,
            (-125..=1119, -420..=974) => Centre,
            _ => Villages,
        }
    }

    pub fn rural(self) -> bool {
        matches!(
            self,
            Marston | Iffley | Botley | Wolvercot | Eynsham | Kidlington | Wheatley | Villages
        )
    }

    // Populations Past, 1911 registration subdistricts, rounded per
    // thousand. Under 14, 65+, overseas birthplace (female and male).
    fn rates(self) -> (u32, u32, u32, u32) {
        match self {
            Centre | West | South => (262, 58, 10, 18),
            Abingdon => (264, 72, 9, 11),
            Wallingford => (277, 94, 9, 8),
            Woodstock => (292, 79, 6, 4),
            Eynsham => (290, 89, 7, 3),
            Witney => (288, 83, 5, 4),
            Burford => (255, 101, 6, 5),
            North | Jericho | Clement | East | Headington | Marston | Cowley | Iffley => {
                (249, 72, 23, 18)
            }
            _ => (289, 88, 6, 4),
        }
    }

    // Females per thousand. Parish totals include children. Concentrate
    // the excess in working ages, particularly in live-in service.
    fn women(self) -> u32 {
        match self {
            North => 692,
            Jericho => 550,
            East => 550,
            Clement => 544,
            Headington => 518,
            Cowley => 462,
            Marston => 494,
            Iffley => 574,
            Eynsham => 519,
            Centre => 551,
            South => 514,
            West => 498,
            Abingdon => 528,
            Wallingford => 516,
            Witney => 551,
            Burford => 514,
            Woodstock => 543,
            Wolvercot => 525,
            Kidlington => 493,
            _ => 510,
        }
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub(super) enum Age {
    UnderFive,
    School,
    Young,
    Mature,
    Older,
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub(super) enum Companion {
    Alone,
    Pram,
    Dog,
}

// Partial institutional returns for 1910–11. These are scholarship
// constituencies and an administrative count. None records ancestry,
// complexion, parental occupation or even the student's place of birth.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub(super) enum StudentReturn {
    RhodesUnitedStates,
    RhodesBritishColonies,
    RhodesGermany,
    IndiaOffice,
}

#[derive(Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub(super) struct Counts {
    people: u32,
    female: u32,
    under14: u32,
    age65_plus: u32,
    #[serde(skip_serializing_if = "Option::is_none")]
    born_abroad: Option<u32>,
}

impl Counts {
    pub fn add(&mut self, profile: Profile) {
        self.people += 1;
        self.female += u32::from(profile.female);
        self.under14 += u32::from(matches!(profile.age, Age::UnderFive | Age::School));
        self.age65_plus += u32::from(profile.age == Age::Older);
        if let Some(abroad) = profile.born_abroad {
            *self.born_abroad.get_or_insert(0) += u32::from(abroad);
        }
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize)]
pub(super) struct Profile {
    pub area: Area,
    pub age: Age,
    pub female: bool,
    pub student_return: Option<StudentReturn>,
    pub born_abroad: Option<bool>,
    pub dress: u32,
    pub variant: u32,
    pub companion: Companion,
}

impl Profile {
    pub fn new(area: Area, slot: u32, seed: u64, id: u32) -> Self {
        let roll = |stream, of| draw(seed, id, stream) % of;
        let (children, older, abroad_f, abroad_m) = area.rates();
        let age = match roll(100, 1000) {
            _ if area == University => Age::Young,
            n if n < children * 5 / 14 => Age::UnderFive,
            n if n < children => Age::School,
            ..=529 => Age::Young,
            n if n < 1000 - older => Age::Mature,
            _ => Age::Older,
        };
        // Assign the 328 women across the non-Rhodes places. Slots are
        // shuffled together with the sampled addresses before assignment.
        const RHODES: u32 = 89 + 77 + 10;
        let female = match age {
            _ if area == University => {
                slot >= RHODES && (slot - RHODES) * 328 % (STUDENTS - RHODES) < 328
            }
            Age::UnderFive | Age::School => roll(101, 1000) < 496,
            _ => roll(101, 1000) < (area.women() * 1000 - 496 * children) / (1000 - children),
        };
        // The 24% figure refers to matriculations. Keep the other
        // students' origins open, including families in imperial service.
        let student_return = match (area, slot) {
            (University, 0..89) => Some(StudentReturn::RhodesUnitedStates),
            (University, 89..166) => Some(StudentReturn::RhodesBritishColonies),
            (University, 166..RHODES) => Some(StudentReturn::RhodesGermany),
            (University, RHODES..232) => Some(StudentReturn::IndiaOffice),
            _ => None,
        };
        let born_abroad = (area != University)
            .then(|| roll(1110, 1000) < if female { abroad_f } else { abroad_m });
        let dress = match (area, age, roll(103, 1000)) {
            (University, ..) => garb::UNDERGRADUATE,
            (_, Age::UnderFive | Age::School, _) => garb::TOWN,
            (North | Centre, Age::Mature | Age::Older, 0..=42) if !female => garb::DON,
            (North, _, 0..=359) if female && age != Age::Older => garb::SERVICE,
            (North, _, 0..=549) => garb::AFFLUENT,
            (Centre, _, 0..=127) => garb::AFFLUENT,
            (North | Centre, _, 550..=735) => garb::CLERK,
            (West, _, 0..=155) if !female && age != Age::Older => garb::RAILWAY,
            (Abingdon, _, 0..=129)
            | (Wallingford, _, 0..=225)
            | (Woodstock, _, 0..=272)
            | (Burford, _, 0..=346)
            | (Eynsham, _, 0..=324)
            | (Witney, _, 0..=131) => garb::RURAL,
            (West | Jericho, _, 0..=564) => garb::MANUAL,
            (South | East | Clement, _, 0..=365) => garb::MANUAL,
            (South | East | Clement, _, 366..=407) => garb::AFFLUENT,
            (_, _, 0..=369) if area.rural() && area != Eynsham => garb::RURAL,
            (Witney | Wolvercot | Cowley | Headington | Abingdon, _, 0..=379) => garb::MANUAL,
            (_, _, 565..=793) if female && age != Age::Older => garb::SERVICE,
            (_, _, 794..=904) if age != Age::Older => garb::SHOP,
            (_, _, 905..=969) => garb::CLERK,
            (_, _, 970..=999) if !matches!(area, West | Jericho) => garb::AFFLUENT,
            _ => garb::TOWN,
        };
        // Artistic palette weights per thousand. Neither the birthplace
        // field nor either student return supplies a physical description.
        let variety = if area == University { 15 } else { 2 };
        let variant = if roll(104, 1000) < variety {
            30 + roll(105, 2)
        } else {
            roll(105, 30)
        };
        Self {
            area,
            age,
            female,
            student_return,
            born_abroad,
            dress,
            variant,
            companion: Companion::Alone,
        }
    }

    pub fn wardrobe(self) -> &'static str {
        match self.dress {
            garb::TOWN => "Town",
            garb::MANUAL => "Workshop",
            garb::RURAL => "Country",
            garb::SERVICE => "Domestic service",
            garb::SHOP => "Shop",
            garb::CLERK => "Clerk",
            garb::AFFLUENT => "Formal",
            garb::UNDERGRADUATE => "Student",
            garb::DON => "Don",
            garb::RAILWAY => "Railway",
            garb::CONSTABLE => "Police",
            _ => unreachable!(),
        }
    }

    pub fn outfit(self) -> u32 {
        let age = match self.age {
            Age::UnderFive | Age::School => 0,
            Age::Young => 1,
            Age::Mature => 2,
            Age::Older => 3,
        };
        garb::BASE
            + (8 * self.dress + 4 * u32::from(self.female) + age) * garb::VARIANTS
            + self.variant
    }

    pub fn schedule(&mut self, seed: u64, id: u32) -> (Role, u16) {
        let value = draw(seed, id, 106) % 100;
        let role = match self.age {
            Age::UnderFive => Role::Dependent,
            Age::School => Role::Pupil,
            _ if self.dress == garb::UNDERGRADUATE => Role::Student,
            _ if self.dress == garb::DON => Role::Don,
            Age::Older if value < 74 => Role::Resident,
            _ if self.dress == garb::RAILWAY && value < 28 => Role::NightShift,
            _ if self.dress == garb::SERVICE && self.area == North && value < 67 => {
                Role::HomeWorker
            }
            _ if matches!(self.dress, garb::SHOP | garb::SERVICE | garb::RAILWAY) => Role::Worker,
            _ if value < 6 && self.dress == garb::MANUAL => Role::NightShift,
            _ if self.female && value < 51 => Role::Resident,
            _ if self.female && value < 71 || !self.female && value < 10 => Role::HomeWorker,
            _ if self.dress == garb::AFFLUENT && value < 52 => Role::Resident,
            _ => Role::Worker,
        };
        if matches!(role, Role::Resident | Role::HomeWorker) {
            self.companion = match draw(seed, id, 107) % 100 {
                0..=7 if self.female && self.age != Age::Older => Companion::Pram,
                8..=13 if self.age != Age::Older => Companion::Dog,
                _ => Companion::Alone,
            }
        }
        let step = draw(seed, id, 2);
        let pace = match (self.companion, self.age) {
            (Companion::Pram | Companion::Dog, _) => 1000 + step % 191,
            (_, Age::Older) => 790 + step % 341,
            (_, Age::School) => 940 + step % 402,
            _ => 1000 + step % 571,
        };
        (role, pace as u16)
    }

    pub fn flags(self, pace: u16, wet: bool, pattern: u32) -> u32 {
        let hands_free = self.companion == Companion::Alone
            && self.age != Age::School
            && self.dress != garb::CONSTABLE;
        let prop = if hands_free && wet && pattern % 3 != 0 {
            2
        } else if hands_free
            && matches!(self.dress, garb::CLERK | garb::DON | garb::UNDERGRADUATE)
            && pattern % 3 == 0
        {
            1
        } else {
            0
        };
        bits::pack_outfit(self.outfit())
            | bits::pack_companion(self.companion as u32)
            | bits::pack_prop(prop)
            | bits::pack_pace(pace.into())
    }
}
