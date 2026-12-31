//! One term weekday. All ringing is keyed to civil time, including after a
//! seek. Each row gives the age of the most recent blow, never a queue of
//! strikes to catch up on. Pitch is a playback ratio in thousandths.
use super::{DAY, HZ, Pose, UNIT, kind};
use crate::protocol::entity::BELL;

const MINUTE: u64 = 60 * HZ;
const QUARTER: u64 = 15 * MINUTE;

fn tower(id: u32, x: i32, z: i32, y: i32, tick: u64) -> Pose {
    Pose {
        id: BELL + id,
        kind: kind::BELL,
        x,
        z,
        y,
        dz: UNIT,
        travel: (tick % DAY) as i32,
        ..Pose::default()
    }
}

fn strike(p: &mut Pose, voice: u32, pitch: i32, elapsed: u64) {
    p.flags = voice;
    p.speed = pitch;
    p.action = elapsed as u32;
}

pub(super) fn poses(tick: u64, mut emit: impl FnMut(Pose)) {
    let day = tick % DAY;
    // St Martin's, Oxford History, "The clock and the quarter-boys".
    // Taylor's two little bells precede the internal chimes and tenor.
    // The intervals and register are staged, not a transcription.
    let mut carfax = tower(0, 306250, 322050, 12000, tick);
    let q = day / QUARTER;
    let count = (q + 3) % 4 + 1;
    let hour = (q / 4 + 11) % 12 + 1;
    let t = day % QUARTER;
    let chimes_end = 2 * HZ + count * HZ;
    if t < HZ {
        strike(&mut carfax, 1, 1000, t);
    } else if t < 2 * HZ {
        strike(&mut carfax, 2, 1000, t - HZ);
    } else if t < chimes_end {
        strike(&mut carfax, 3, 1000, t % HZ);
    } else if count == 4 && t < chimes_end + hour * 3 * HZ {
        strike(&mut carfax, 4, 1000, (t - chimes_end) % (3 * HZ));
    }
    emit(carfax);

    // Alden's Oxford Guide (1903), p.67; Christ Church, "Things to see".
    // Nine o'clock Oxford time. The four-and-a-half-second spacing is chosen.
    let interval = 9 * HZ / 2;
    if let Some(age) = day.checked_sub((21 * 60 + 5) * MINUTE)
        && age < 101 * interval
    {
        let mut tom = tower(1, 411000, 516000, 28500, tick);
        strike(&mut tom, 5, 1000, age % interval);
        emit(tom);
    }

    // Higgins, A Day in the Life of an Undergraduate (1914). Individual
    // college calls overlap. Doorways, order, bell sizes and exact minutes
    // are a reconstruction, not rules attributed to particular colleges.
    for (id, x, z, morning, hall, pitch, gap) in [
        (2, 435400, 133600, 469, 1135, 1170, 109), // Exeter
        (3, 412000, 153000, 474, 1165, 980, 123),  // Jesus
        (4, 444000, 187000, 477, 1137, 1070, 117), // Lincoln
        (5, 365000, 39000, 465, 1166, 910, 132),   // Balliol
        (6, 712000, 394000, 472, 1136, 1020, 126), // Merton
    ] {
        for minute in [morning, hall] {
            if let Some(age) = day.checked_sub(minute * MINUTE)
                && age < gap * 18
            {
                let mut p = tower(id, x, z, 15400, day);
                strike(&mut p, 6, pitch, age % gap);
                emit(p);
            }
        }
    }
}
