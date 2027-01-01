//! Sprung coachwork and seated occupants, integrated once per simulation
//! publication. Unloaded geometry remains the datum for the running gear.
use super::{
    CARRIAGE, CYCLE, DRAY, HashMap, MOTOR, OxfordMotion, TAU, TRAIN, TRAM, arc, bits, smooth,
};

#[derive(Clone, Copy)]
struct Spec {
    base: f32,
    track: f32,
    hz: f32,
    damping: f32,
    roll: f32,
    draft: f32,
}

// The spring rates and effective lever arms are drawing estimates. Keep
// the long tourers quieter than the little light cars. An unsprung dray
// has only the compliance of its tyres, timber and load.
impl Spec {
    fn car(base: f32, track: f32) -> Self {
        let light = 1. - smooth(1.75, 3.35, base);
        Self {
            base,
            track,
            hz: 1.35 + 0.62 * light,
            damping: 0.46 - 0.12 * light,
            roll: 0.006 + 0.002 * light,
            draft: 0.,
        }
    }

    fn team(rear: f32, pair: bool, dray: bool) -> Self {
        if dray {
            Self {
                base: 2.52,
                track: 1.8,
                hz: 3.5,
                damping: 0.54,
                roll: 0.002,
                draft: 0.0015,
            }
        } else if rear == 0. {
            Self {
                base: 2.91,
                track: 1.7,
                hz: 1.85,
                damping: 0.31,
                roll: 0.011,
                draft: 0.005,
            }
        } else {
            Self {
                base: 1.38 - rear,
                track: 1.7,
                hz: if pair { 1.31 } else { 1.54 },
                damping: 0.37,
                roll: 0.012,
                draft: if pair { 0.001 } else { 0.002 },
            }
        }
    }
}

// Displacement relative to the axle and velocity in the road frame.
// Move the support before applying the damper. This keeps a sustained
// gradient from loading the springs indefinitely and lets the body lag
// behind the wheel as it climbs a kerb.
#[derive(Default)]
struct Spring {
    x: f32,
    v: f32,
}

impl Spring {
    fn advance(
        &mut self,
        ground: f32,
        load: f32,
        omega: f32,
        damping: f32,
        dt: f32,
        limit: f32,
    ) -> f32 {
        let steps = (dt * 120.).ceil() as usize;
        let h = dt / steps as f32;
        let u = ground / dt;
        for _ in 0..steps {
            self.v += h * (omega * omega * (load - self.x) - 2. * damping * omega * (self.v - u));
            self.x += h * (self.v - u);
            if self.x.abs() > limit {
                self.x = self.x.clamp(-limit, limit);
                self.v = 0.;
            }
        }
        self.x
    }
}

#[derive(Default)]
struct Body {
    front: Spring,
    rear: Spring,
    roll: Spring,
    surge: Spring,
    sway: Spring,
    steer: f32,
    crank: f32,
    change: f32,
}

#[derive(Default)]
pub(super) struct Ride {
    specs: HashMap<u32, Spec>,
    bodies: HashMap<u32, Body>,
}

impl Ride {
    pub fn car(&mut self, model: u32, base: f32, track: f32) {
        self.specs.insert(model, Spec::car(base, track));
    }

    pub fn team(&mut self, model: u32, rear: f32, pair: bool, dray: bool) {
        self.specs.insert(model, Spec::team(rear, pair, dray));
    }

    pub fn begin(&mut self, prior: &HashMap<u32, (OxfordMotion, usize)>) {
        self.bodies.retain(|id, _| prior.contains_key(id));
    }

    pub fn place(&mut self, row: &mut OxfordMotion, last: Option<OxfordMotion>, dt: f32) {
        let p = row.pose;
        let spec = match p.kind {
            CARRIAGE | MOTOR => {
                let Some(&spec) = self.specs.get(&bits::model(p.flags)) else {
                    return;
                };
                spec
            }
            DRAY => Spec::team(0., false, true),
            TRAIN | TRAM => Spec {
                base: 2.44,
                track: 1.27,
                hz: 1.45,
                damping: 0.47,
                roll: 0.005,
                draft: 0.,
            },
            CYCLE => Spec::car(1.04, 1.),
            _ => return,
        };
        let state = self.bodies.entry(p.id).or_default();
        let motor = p.kind == MOTOR && spec.draft == 0.;
        if motor {
            // Motorists use the pose mixer for a freed hand instead of
            // the walking blend. Gaze turns to the side being signalled.
            row.weight = 0.;
            row.gaze = bits::signal(p.controls) as f32;
        }
        let front = bits::front_ride(p.road) as f32 * 0.001;
        let rear = bits::rear_ride(p.road) as f32 * 0.001;
        let cross = bits::side_ride(p.road) as f32 * 0.001 / spec.track;
        let Some(old) = last.filter(|_| dt <= 0.25) else {
            *state = Body::default();
            row.heave = (front + rear) * 0.5;
            row.pitch_spring = (front - rear) / spec.base;
            row.roll_spring = cross;
            if p.kind == CYCLE {
                state.crank = (p.travel as f64 / 4550.).rem_euclid(1.) as f32;
                row.phase = state.crank;
            }
            return;
        };
        if dt == 0. {
            row.heave = old.heave;
            row.pitch_spring = old.pitch_spring;
            row.roll_spring = old.roll_spring;
            row.surge = old.surge;
            row.sway = old.sway;
            row.gaze_turn = old.gaze_turn;
            if motor || spec.draft > 0. {
                row.weight = old.weight;
                row.gaze = old.gaze;
            }
            if p.kind == CYCLE {
                row.phase = old.phase;
            }
            return;
        }
        let metres = p.travel.wrapping_sub(old.pose.travel) as f32 * 0.001;
        let velocity = (p.speed + old.pose.speed) as f32 * 0.0005;
        let accel = ((p.speed - old.pose.speed) as f32 * 0.001 / dt).clamp(-7., 4.);
        let yaw = (arc(old.heading - row.heading) / dt).clamp(-1.8, 1.8);
        let lateral = (velocity * yaw).clamp(-6., 6.);
        if motor {
            row.gaze = old.gaze + (row.gaze - old.gaze).clamp(-dt * 3.6, dt * 3.6);
            // Leave the Ford driver's hands on the rim through pedal shifts.
            if bits::ford(p.controls) == 0 && bits::gear(p.power) != bits::gear(old.pose.power) {
                state.change = 0.23;
            }
            let target = if state.change > 0. && row.gaze.abs() < 0.02 {
                1.
            } else {
                0.
            };
            row.weight = old.weight + (target - old.weight).clamp(-dt * 5., dt * 6.);
            state.change = (state.change - dt).max(0.);
        }
        if p.kind == CYCLE {
            // Positive rotation about the bicycle's forward axis leans
            // right. Stop turning the cranks while braking, retaining the
            // phase for the balancing foot and the first stroke away.
            let lean = (lateral / 9.81).atan().clamp(-0.43, 0.43) * smooth(0.5, 1.6, velocity);
            row.roll_spring = state.roll.advance(0., lean, 11., 0.85, dt, 0.45);
            row.heave = (front + rear) * 0.5;
            row.pitch_spring = (front - rear) / spec.base;
            state.crank =
                (state.crank + metres * smooth(-0.55, -0.04, accel) / 4.55).rem_euclid(1.);
            row.phase = state.crank;
            return;
        }

        let hz = TAU * spec.hz;
        let y = (p.y - old.pose.y) as f32 * 0.001;
        let pitch = (row.pitch - old.pitch) * spec.base * 0.5;
        let bank = row.bank - old.bank;
        let df = y + pitch + front - bits::front_ride(old.pose.road) as f32 * 0.001;
        let dr = y - pitch + rear - bits::rear_ride(old.pose.road) as f32 * 0.001;
        let db = bank + cross - bits::side_ride(old.pose.road) as f32 * 0.001 / spec.track;
        let transfer = accel * spec.roll * 0.72;
        let pull = spec.draft
            * (TAU * 2. * row.phase).sin()
            * row.weight
            * (0.5 + bits::effort(p.power) as f32 / 127.);
        let f = front
            + state
                .front
                .advance(df, transfer + pull, hz, spec.damping, dt, 0.063);
        let r = rear
            + state
                .rear
                .advance(dr, -transfer, hz * 1.09, spec.damping, dt, 0.063);
        row.heave = (f + r) * 0.5;
        row.pitch_spring = (f - r) / spec.base;
        row.roll_spring = cross
            + state
                .roll
                .advance(db, lateral * spec.roll, hz * 0.86, spec.damping, dt, 0.065);

        // A seated traveller braces as the car slows. Horizontal offsets
        // are positive toward the front and the right respectively.
        row.surge = state
            .surge
            .advance(0., -accel * 0.009, 10., 0.74, dt, 0.056);
        if spec.draft > 0. {
            // On a box the rein-taking gesture occupies the driver's
            // gesture channel. Ease off the reins after the wheels stop.
            let holding = if bits::holding(p.power) != 0 {
                bits::effort(p.power) as f32 / 127.
            } else {
                0.
            };
            let take = smooth(0.03, 0.74, holding.max(row.surge * 44.));
            row.gaze = old.gaze + (take - old.gaze).clamp(-1.8 * dt, 3.6 * dt);
        }
        row.sway = state
            .sway
            .advance(0., -lateral * 0.008, 9., 0.77, dt, 0.043);
        let turn = if matches!(p.kind, MOTOR | CARRIAGE) {
            row.steer * smooth(0.1, 1.5, velocity) * 0.22 + yaw * 0.12
        } else {
            yaw * 0.18
        };
        state.steer += (turn.clamp(-0.19, 0.19) - state.steer) * (1. - (-6. * dt).exp());
        row.gaze_turn = state.steer;
    }
}
