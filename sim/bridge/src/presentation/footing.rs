use super::{OxfordMotion, Pose, TAU, smooth};

#[derive(Default)]
#[repr(C)]
pub struct OxfordWalk {
    ground: f32,
    breath: f32,
    rise: f32,
    strike_age: f32,
    run: f32,
}

#[derive(Default)]
pub(super) struct Footing {
    pub view: OxfordWalk,
    velocity: f32,
    breath: f32,
    phase: f32,
    idle: f32,
    lift: f32,
}

impl Footing {
    // One clock for the eye and the player's boots, even with audio muted.
    // The simulation still owns the exact floor and collision position.
    pub fn sample(&mut self, last: Pose, row: &OxfordMotion, dt: f32, wall: f32, rate: f64) {
        let p = row.pose;
        let dy = (p.y - last.y) as f32 * 0.001;
        let distance = p.travel.wrapping_sub(last.travel) as f32 * 0.001;
        if p.parent != 0
            || row.continuous == 0
            || dy.abs() > 0.45
            || !(0.0..1.5).contains(&distance)
            || !(0.0..0.25).contains(&dt)
            || !(0.0..0.25).contains(&wall)
        {
            *self = Self {
                idle: 1.,
                ..Self::default()
            };
            self.view.strike_age = -1.;
            return;
        }
        self.view.strike_age = -1.;
        if rate <= 0. {
            return;
        }

        // Critically damp only the vertical discontinuity at steps and kerbs.
        // A flight of stairs must never leave the eye a whole step behind.
        let error = (self.view.ground - dy).clamp(-0.18, 0.18);
        let decay = (-28. * wall).exp();
        let v = self.velocity + 28. * error;
        self.view.ground = (error + v * wall) * decay;
        self.velocity = (self.velocity - 28. * v * wall) * decay;
        if self.view.ground.abs() < 0.00005 && self.velocity.abs() < 0.001 {
            self.view.ground = 0.;
            self.velocity = 0.;
        }

        // Inhale a little faster than the exhale. Keep real-time breathing
        // independent of the simulation speed and never turn the horizon.
        self.breath = (self.breath + wall * TAU / 4.6) % TAU;
        self.view.breath = 0.0035 * (self.breath + 0.12 * self.breath.sin()).sin();
        self.idle += wall;
        if distance > 0. && dt > 0. {
            if self.idle > 0.24 {
                self.phase = 0.72;
            }
            self.idle = 0.;
            let speed = distance / dt;
            self.view.run = smooth(2.6, 6.5, speed);
            let cadence = (speed / 0.65)
                .min(1.44 + 0.25 * speed + 0.24 * self.view.run)
                .min(3.45);
            self.phase += dt * cadence;
            if self.phase >= 1. {
                self.phase -= 1.;
                self.view.strike_age = self.phase / cadence;
            }
        }
        // Rise between contacts, never at heel strike. Fade on stopping or
        // fast-forward so a held movement key against a wall stays quiet.
        let moving = if rate == 1. && self.idle < 0.05 {
            1.
        } else {
            0.
        };
        self.lift += (moving - self.lift) * (1. - (-wall * 16.).exp());
        self.view.rise = 0.005 * self.lift * (1. - (self.phase * TAU).cos());
    }
}
