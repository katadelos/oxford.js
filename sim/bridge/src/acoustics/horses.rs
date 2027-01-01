//! Keep the sounds with the animal. A station horse has one identity from
//! its box to the rank. The shafts are silent until a horse is put to.
use super::*;
use crate::{rig::ox_tack, tack::*};
use oxford_sim::protocol::{bits, entity};
use std::f64::consts::{FRAC_PI_4, TAU};

#[derive(Default, Copy, Clone)]
struct Team {
    count: u32,
    front: bool,
    dray: bool,
}

#[derive(Default)]
pub(super) struct Stable {
    teams: HashMap<u32, Team>,
    last: HashMap<u64, Horse>,
    next: HashMap<u64, Horse>,
    quiet_until: f64,
}

#[derive(Copy, Clone, Default)]
struct Horse {
    at: Point,
    u: f32,
    v: f32, // saddle heading in survey axes
    pace: f32,
    cycle: f64,
    turn: f64,
    back: bool,
    gear: u32,
    breath: f64,
    effort: f32,
    draw: f32,
    alert: f32,
    swish: f64,
    dip: f64,
    since: f64,
}

impl Horse {
    fn point(self, forward: f32, side: f32, height: f32) -> Point {
        [
            self.at[0] + forward * self.u - side * self.v,
            self.at[1] + forward * self.v + side * self.u,
            self.at[2] + height,
        ]
    }

    // Match the hind/fore law in activity/horse.js. The near fore and
    // off hind approach one another in time as the horse breaks into trot.
    fn contact(self, leg: usize) -> f64 {
        if self.turn > 0. {
            return self.turn / FRAC_PI_4 + [0.075, 0.5, 0.54, 0.12][leg];
        }
        let fore = if self.back {
            0.485
        } else {
            0.241 + 0.244 * smooth(1.84, 2.63, self.pace) as f64
        };
        self.cycle - if leg >= 2 { 0.5 } else { 0. } - if leg % 2 == 1 { fore } else { 0. }
    }
}

// Each horse has its own register and breathing intervals. These are
// sound design choices. Sample variation must not advance the world RNG.
fn variation(seed: u32, event: u32) -> f32 {
    let mut n = seed.wrapping_add(event.wrapping_mul(0x9e3779b9));
    n = (n ^ (n >> 16)).wrapping_mul(0x7feb352d);
    n = (n ^ (n >> 15)).wrapping_mul(0x846ca68b);
    ((n ^ (n >> 16)) >> 8) as f32 / 16777216.
}

impl Street {
    pub(crate) fn team(&mut self, model: u32, count: u32, front: bool, dray: bool) {
        self.horses.teams.insert(
            model,
            Team {
                count: count.min(2),
                front,
                dray,
            },
        );
    }

    pub(super) fn horses(&mut self, rows: &[OxfordMotion], tick: f64, dt: f64, jump: bool) {
        if jump {
            self.horses.last.clear();
            self.horses.quiet_until = 0.;
        }
        let begin = self.notes.len();
        let mut load = 0.;
        self.horses.next.clear();
        for row in rows {
            let p = row.pose;
            let team = match p.kind {
                CARRIAGE | MOTOR => match self.horses.teams.get(&bits::model(p.flags)) {
                    Some(t) => *t,
                    None => continue,
                },
                TRAM => Team {
                    count: 2,
                    ..Team::default()
                },
                DRAY if bits::parked_dray(p.flags) != 0 => continue,
                DRAY | TOW_HORSE | HORSE => Team {
                    count: 1,
                    dray: p.kind == DRAY,
                    front: p.kind == DRAY,
                },
                _ => continue,
            };
            let [x, z, y] = position(p);
            let d2 =
                (x - self.eye[0]).powi(2) + (z - self.eye[1]).powi(2) + (y - self.eye[2]).powi(2);
            if d2 > 65. * 65. {
                continue;
            }
            load += team.count as f32 / (1. + d2 / 100.);
            // Match ox_team_rig's rotating kingbolt or the dray bed and
            // forecarriage. Tram horses draw abreast of a fixed pole.
            let (pivot, shaft, angle) = match p.kind {
                TRAM => (0., 4.68, 0.),
                HORSE | TOW_HORSE => (0., 0., 0.),
                DRAY => (1.26, 2.91, -row.steer),
                _ if team.dray => (1.26, 2.91, row.steer),
                _ if team.front => (1.38, 1.53, row.steer),
                _ => (0., 2.91, 0.),
            };
            let (a, b) = (p.dx as f32 * 1e-6, p.dz as f32 * 1e-6);
            let (s, c) = angle.sin_cos();
            let (u, v) = (a * c - b * s, b * c + a * s);
            let back = p.speed < 0 || p.kind == HORSE && bits::backing(p.flags) != 0;
            let stride = if back {
                -(HORSE_STEP_MM[1] as f64)
            } else {
                HORSE_STEP_MM[0] as f64
            };
            for i in 0..team.count {
                let (off, phase) = match p.kind {
                    TRAM => (if i == 0 { -0.52 } else { 0.52 }, 0.38 * i as f64),
                    HORSE => (0., p.id.wrapping_sub(entity::HORSE) as f64 * 0.173),
                    _ if team.count == 2 => (if i == 0 { -0.535 } else { 0.535 }, 0.203 * i as f64),
                    _ => (0., 0.),
                };
                let key = u64::from(p.id) * 2 + u64::from(i);
                let seed = p.id.wrapping_add(i.wrapping_mul(0x670a2793));
                let extra = if team.front {
                    row.front - off * (row.turn + angle)
                } else {
                    0.
                };
                let distance = p.travel as f64 + extra as f64 * 1000.;
                let cycle = distance / stride + phase;
                let seconds = tick / HZ as f64;
                // carriage() in activity/horse.js drives both fly whisk
                // and dip. Let the sound fall within the gesture rather
                // than locking every newly parked cab to the same instant.
                let clock = seconds
                    + phase * 11.
                    + 0.23 * cycle * 1.84
                    + 0.46 * (variation(seed, 7) as f64 - 0.5);
                let mut h = Horse {
                    at: [
                        x + a * pivot + u * shaft - v * off,
                        z + b * pivot + v * shaft + u * off,
                        y,
                    ],
                    u,
                    v,
                    back,
                    cycle,
                    pace: (p.speed as f32).abs() * 0.001,
                    turn: if p.kind == HORSE {
                        bits::turn(p.action) as f64 * 0.001
                    } else {
                        0.
                    },
                    gear: if p.kind == HORSE {
                        ox_tack(p.flags)
                    } else {
                        COLLAR | BRIDLE
                    },
                    swish: (clock * 1.13 / TAU - 0.21).floor(),
                    dip: (clock * 0.73 / TAU - 0.21).floor(),
                    breath: variation(seed, 4) as f64,
                    effort: smooth(0.6, 3.2, (p.speed as f32).abs() * 0.001),
                    draw: bits::effort(p.power) as f32
                        / if bits::holding(p.power) != 0 {
                            -127.
                        } else {
                            127.
                        },
                    alert: bits::alert(p.controls) as f32 / 127.,
                    since: seconds,
                };
                if let Some(old) = self.horses.last.get(&key).copied() {
                    if dt == 0. {
                        h = old;
                    } else if (old.at[0] - h.at[0]).abs() + (old.at[1] - h.at[1]).abs() < 6. {
                        self.animal(&mut h, old, p, seed, seconds, dt, team.dray);
                    }
                }
                self.horses.next.insert(key, h);
            }
        }
        std::mem::swap(&mut self.horses.next, &mut self.horses.last);
        // Preserve the sound of a single cab. Several close teams share
        // headroom, including simultaneous diagonal footfalls in a trot.
        let gain = (1. + 0.36 * (load - 1.).max(0.)).sqrt().recip();
        for note in &mut self.notes[begin..] {
            note.level *= gain;
        }
    }

    fn animal(
        &mut self,
        h: &mut Horse,
        old: Horse,
        p: Pose,
        seed: u32,
        t: f64,
        dt: f64,
        heavy: bool,
    ) {
        let pitch = 0.93 + 0.14 * variation(seed, 1)
            - if heavy || p.kind == TOW_HORSE {
                0.055
            } else {
                0.
            };
        let rest = h.pace < 0.08 && h.turn == 0.;
        let gear = h.gear & COLLAR != 0;
        let bridled = h.gear & BRIDLE != 0;
        let feed = if p.kind == HORSE {
            let drink = if bits::tied(p.flags) == 0 {
                bits::drink_or_rest(p.action)
            } else {
                0
            };
            bits::feed(p.flags).max(drink) as f32 * 0.001
        } else {
            0.
        };
        let head = h.point(1.39, 0., 1.59 - 0.73 * feed);
        let collar = h.point(0.51, 0., 1.24);
        let pulling = h.pace >= 0.3;
        h.since = if pulling == (old.pace >= 0.3) {
            old.since
        } else {
            t
        };
        // Quicker, louder breaths under load, still audible at the halt.
        let fatigue = bits::wear(p.controls) as f32 * 0.01;
        let effort = (0.62 * h.effort
            + 0.42 * h.draw.abs()
            + 0.46 * fatigue
            + if pulling && heavy { 0.16 } else { 0. })
        .min(1.);
        h.effort = old.effort
            + (effort - old.effort) * (dt as f32 / if effort > old.effort { 3. } else { 16. });
        let period = 5.6 + variation(seed, 2) - 3.9 * h.effort
            + 0.68 * (variation(seed, old.breath as u32 + 53) - 0.5);
        h.breath = old.breath + dt / period as f64;
        let stopped = !pulling && old.pace >= 0.3 && t - old.since > 6.;
        if h.alert > old.alert + 0.33 && bridled {
            self.play(c"snort", head, 0.086 + 0.061 * h.alert, 4., pitch, 4, 0.14);
            h.breath = h.breath.ceil();
        } else if stopped && h.effort > 0.44 && variation(seed, t as u32) > 0.42 {
            self.play(c"horseBlow", head, 0.15, 4.6, pitch, 4, 0.26);
            h.breath = h.breath.ceil();
        } else if h.breath.floor() > old.breath.floor() {
            let choice = variation(seed, h.breath as u32 + 37);
            if rest
                && feed < 0.3
                && t - h.since > 4.
                && choice < 0.013
                && t >= self.horses.quiet_until
            {
                self.play(c"whinny", head, 0.19, 10., pitch, 4, 0.);
                self.horses.quiet_until = t + 58.;
            } else if choice < 0.12 && feed < 0.5 {
                self.play(c"snort", head, 0.14, 5., pitch, 4, 0.);
            } else {
                self.play(
                    c"breath",
                    head,
                    0.045 + 0.042 * h.effort,
                    2.4 + 1.3 * h.effort,
                    pitch * (1. + 0.094 * h.effort),
                    4,
                    0.,
                );
            }
        }
        // The groom's collar, bridle, traces and holdbacks follow the
        // very same fitting thresholds as the visible tack.
        let changed = h.gear ^ old.gear;
        if changed & BRIDLE != 0 {
            self.effect(c"bit", head, 0.11, 3.4);
        } else if changed & (COLLAR | SADDLE | TUGS | BELLYBAND) != 0
            || (gear && h.draw > 0.32 && old.draw <= 0.32 && h.pace < 0.8)
        {
            self.effect(c"leather", collar, 0.066, 3.1);
        } else if gear && h.draw < -0.4 && old.draw >= -0.4 {
            self.effect(c"leather", h.point(-0.73, 0., 1.02), 0.082, 3.6);
        } else if changed & (NEARTRACE | OFFTRACE | NEARHOLD | OFFHOLD) != 0 {
            self.effect(c"tack", h.point(-0.26, 0., 0.94), 0.115, 4.);
        }
        if rest {
            if h.swish > old.swish && variation(seed, t as u32 + 71) < 0.51 {
                self.effect(c"tail", h.point(-1.04, 0., 1.), 0.036, 1.85);
            }
            if h.dip > old.dip {
                let choice = variation(seed, t as u32 + 15);
                if choice < 0.36 {
                    self.effect(
                        c"hoofShift",
                        h.point(0.54, if choice < 0.18 { -0.19 } else { 0.19 }, 0.),
                        0.122,
                        4.,
                    );
                } else if bridled && choice < 0.79 {
                    self.effect(c"bit", head, 0.072, 3.);
                }
            }
            return;
        }
        if h.back != old.back || (h.turn > 0.) != (old.turn > 0.) {
            return;
        }
        let drive = if h.turn > 0. {
            0.62
        } else {
            smooth(0., 1.46, h.pace)
        };
        for leg in 0..4 {
            let start = old.contact(leg);
            let end = h.contact(leg);
            if end.floor() <= start.floor() || end - start > 0.85 {
                continue;
            }
            let late = ((end - end.floor()) / (end - start)) as f32;
            let fore = leg % 2 == 1;
            let speed = smooth(1.84, 2.63, h.pace);
            let reach = if h.turn > 0. {
                0.
            } else if h.back {
                -0.22
            } else {
                1.84 * (0.29 - 0.076 * speed)
            };
            let along = if fore { 0.555 } else { -0.713 };
            let advance = late * dt as f32 * h.pace;
            let hoof = h.point(
                along + reach + if h.back { advance } else { -advance },
                if leg < 2 { -0.19 } else { 0.19 },
                0.,
            );
            let accent = if fore { 0.195 } else { 0.152 };
            // A damp or soft bed takes the edge off the iron shoe.
            let damp = bits::wet(p.road) as f32 / 31.;
            // Teams carry the hind and fore surface in the motor-only
            // skid field. The road field remains the wheels' contact.
            let shoe = (bits::skid(p.power) >> if fore { 3 } else { 0 }) & 7;
            let (weight, tone) = match shoe {
                1 => (1.15, 1.075),              // setts
                2 => (0.79, 0.94),               // gravel
                3 => (0.58 - 0.18 * damp, 0.84), // earth
                4 => (1.18, 1.12),               // rail
                5 => (1.04, 0.92),               // bridge
                6 => (1.13, 0.97),               // joint
                _ => (1., 1.),
            };
            let gain = drive
                * accent
                * weight
                * (1. - 0.12 * damp)
                * if p.kind == TOW_HORSE {
                    0.55
                } else if heavy {
                    1.09
                } else {
                    1.
                };
            let delay = dt.min(0.055) as f32 * (1. - late);
            self.play(
                c"hooves",
                hoof,
                gain,
                7.,
                pitch * tone * if fore { 0.97 } else { 1.04 },
                0,
                delay,
            );
            if leg == 1 && gear {
                let note = variation(seed, (end.floor() as i32 as u32).wrapping_add(101));
                if note < 0.13 {
                    self.play(c"leather", collar, 0.052, 3.1, pitch, 0, delay + 0.04);
                } else if note < 0.25 {
                    self.play(c"tack", collar, 0.085, 4., pitch, 0, delay + 0.08);
                } else if note < 0.34 && bridled {
                    self.play(c"bit", head, 0.070, 3., pitch, 0, delay + 0.064);
                }
            }
        }
    }
}
