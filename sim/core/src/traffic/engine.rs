//! Crank, clutch and tyre forces at the fixed street clock. Inputs and
//! outputs are mm/s. Work inside a step in metres, kg, seconds and rpm.
use super::*;
use crate::city::roads::Power;

impl Power {
    fn ratio(&self, gear: i32) -> f64 {
        match gear {
            -1 => self.reverse,
            0 => 0.,
            _ => self.gears[gear as usize - 1],
        }
    }
    fn turns(&self) -> f64 {
        30. / (std::f64::consts::PI * self.radius)
    }
    fn rated(&self) -> f64 {
        self.top * self.gears.last().unwrap() * self.turns()
    }
    fn idle(&self) -> f64 {
        (self.rated() * 0.21).max(310.)
    }
}

#[derive(Clone, Default, Serialize, Deserialize)]
pub(super) struct Engine {
    manual: bool,
    gear: i32,
    clutch: bool,
    engagement: f64,
    changing: u32,
    cranking: u32,
    rpm: f64,
    heat: f64,
    wear: f64,
    lateral: f64,
    slip: f64,
    load: f64,
    braking: bool,
    residual: f64,
}

impl Engine {
    pub fn valid(&self, model: &crate::Vehicle) -> bool {
        self.gear >= -1
            && self.gear <= model.power.as_ref().map_or(0, |p| p.gears.len() as i32)
            && (0.0..=8191.).contains(&self.rpm)
            && (0.0..=150.).contains(&self.heat)
            && [self.engagement, self.slip, self.load, self.wear]
                .iter()
                .all(|v| (0.0..=1.).contains(v))
            && self.lateral.abs() <= 0.36
            && self.residual.abs() <= 1.
    }
    pub fn control(&mut self, spec: &Power, speed: i32, cmd: &Command) -> bool {
        let stopped = speed == 0;
        match cmd.verb.as_str() {
            command::GEAR if cmd.value == -2 => self.assist(),
            // Select a cold, neutral start. A return to assisted driving
            // leaves wear and coolant temperature untouched.
            command::GEAR if cmd.value == -3 && stopped => {
                self.manual = true;
                self.rpm = 0.;
                self.engagement = 0.;
                self.clutch = false;
                self.gear = 0;
                self.cranking = 0;
            }
            command::GEAR
                if self.manual
                    && (spec.ford || self.clutch)
                    && (-1..=spec.gears.len() as i32).contains(&cmd.value)
                    && (speed.abs() < 150 || cmd.value * speed >= 0) =>
            {
                self.gear = cmd.value;
                self.engagement = 0.;
                self.changing = if spec.ford { 3 } else { 8 };
            }
            command::CLUTCH if self.manual => self.clutch = cmd.value != 0,
            command::CRANK
                if self.manual
                    && stopped
                    && self.rpm == 0.
                    && self.cranking == 0
                    && (self.gear == 0 || self.clutch)
                    && self.heat < 112. =>
            {
                self.cranking = 48
            }
            command::SERVICE if stopped => {
                self.heat = 20.;
                self.wear = 0.;
            }
            _ => return false,
        }
        true
    }
    pub fn assist(&mut self) {
        self.clutch = false;
        self.manual = false;
        self.cranking = 0;
    }
    pub fn park(&mut self) {
        *self = Self {
            heat: self.heat,
            wear: self.wear,
            ..Self::default()
        };
    }
    pub fn cool(&mut self, ticks: u64) {
        if self.heat > 18. {
            self.heat = 18. + (self.heat - 18.) * (-(ticks as f64) / (HZ as f64 * 320.)).exp();
        }
    }
    pub fn report(&self, spec: &Power, p: &mut Pose) {
        p.power = bits::pack_rpm(self.rpm.round() as u32)
            | bits::pack_gear(self.gear)
            | bits::pack_effort((self.load * 127.).round() as u32)
            | bits::pack_skid((self.slip * 127.).round() as u32);
        p.controls |= bits::pack_manual_gears(self.manual as u32)
            | bits::pack_clutch(self.clutch as u32)
            | bits::pack_heat(self.heat.round() as u32)
            | bits::pack_wear((self.wear * 100.).round() as u32)
            | bits::pack_crank((self.cranking > 0) as u32)
            | bits::pack_ford(spec.ford as u32)
            | bits::pack_braking(self.braking as u32);
    }

    // Pedal input is proportional to the available forward/reverse
    // range. Routed drivers use a speed governor and the same clutch.
    pub fn step(
        &mut self,
        spec: &Power,
        speed: i32,
        demand: i32,
        brake: bool,
        routed: bool,
        road: &super::running::Road,
    ) -> i32 {
        let dt = 1. / HZ as f64;
        let v = speed as f64 * 0.001;
        let target = demand as f64 * 0.001;
        let idle = spec.idle();
        let rated = spec.rated();
        let max_rev = spec.top * spec.gears.last().unwrap() / spec.reverse;
        let direction = if self.manual {
            self.gear.signum() as f64
        } else if target < 0. || target == 0. && v < 0. {
            -1.
        } else {
            1.
        };
        let braking = brake
            || (if self.manual {
                target < 0.
            } else {
                target * v < 0.
            });
        let hold = routed && demand == 0;
        let throttle = if braking || hold {
            0.
        } else if routed {
            ((target.abs() - v.abs()) * 2.6 + 0.16 + road.grade * 4.).clamp(0., 1.)
        } else if target < 0. {
            (-target / max_rev).min(1.)
        } else {
            (target / spec.top).min(1.)
        };
        if !self.manual {
            if self.rpm == 0. {
                self.rpm = idle;
            }
            let mut g = self.gear;
            if v.abs() < 0.12 {
                g = direction as i32;
            }
            if v > 0. && g < 1 {
                g = 1;
            }
            if v < 0. && g == 0 {
                g = -1;
            }
            if g > 0 && self.changing == 0 {
                let rev = v.abs() * spec.turns();
                while g > 1 && rev * spec.ratio(g - 1) < rated * 0.62 {
                    g -= 1;
                }
                if g < spec.gears.len() as i32
                    && rev * spec.ratio(g) > rated * (0.71 + 0.19 * throttle)
                {
                    g += 1;
                }
            }
            if self.gear != g {
                if v.abs() > 0.2 {
                    self.changing = if spec.ford { 5 } else { 16 };
                }
                self.gear = g;
                self.engagement = 0.;
            }
        }
        if self.cranking > 0 {
            self.cranking -= 1;
            if self.cranking == 0 {
                self.rpm = idle * 1.24;
            }
        }
        self.changing = self.changing.saturating_sub(1);
        let ratio = spec.ratio(self.gear);
        let coupled = v.abs() * spec.turns() * ratio;
        let open = self.gear == 0
            || self.clutch
            || self.changing > 0
            || !self.manual && coupled < idle && throttle < 0.01;
        if open {
            self.engagement = 0.;
        } else {
            self.engagement = (self.engagement + dt / if spec.ford { 0.19 } else { 0.32 }).min(1.);
        }
        let mut bite = self.engagement;
        // With some throttle, feed the clutch in until the driven
        // wheels can sustain combustion. Dropping it at idle still stalls.
        if !self.manual || throttle > 0. && self.gear.abs() == 1 {
            bite = bite.min((coupled / idle).max(throttle.sqrt() * 0.72));
        }
        if self.rpm > 0. {
            let free = idle + (rated * 1.1 - idle) * throttle;
            let coupled_rpm = if self.manual && (throttle == 0. || self.gear.abs() > 1) {
                coupled
            } else {
                coupled.max(idle)
            };
            self.rpm += (free - self.rpm) * dt / spec.inertia * (1. - bite)
                + (coupled_rpm - self.rpm) * bite * 0.30;
            self.rpm = self.rpm.clamp(0., 8191.);
            if self.manual && (self.rpm < idle * 0.47 || self.heat >= 125.) {
                self.rpm = 0.;
            }
        }
        let rev = self.rpm / rated;
        let hot = ((self.heat - 96.) / 32.).clamp(0., 1.);
        let combustion = if self.rpm > 0. {
            throttle * ((1.075 - rev) * 12.).clamp(0., 1.)
        } else {
            0.
        };
        self.load = combustion * (0.23 + 0.77 * bite);
        // Heat soaks in slowly under pull. Airflow and an unloaded
        // radiator cool the engine even when the clutch is open.
        self.heat = self.heat.max(18.);
        self.heat += (0.89 * self.load + 0.12 * rev.min(2.)
            - (self.heat - 18.) * (0.005 + v.abs() * 0.00054) * spec.cooling)
            * dt;
        self.heat = self.heat.clamp(18., 150.);
        self.wear = (self.wear
            + dt * (v.abs() / 2_000_000. + (rev - 1.).max(0.).powi(2) * 0.004 + hot * 0.00055))
            .min(1.);
        let torque = spec.torque
            * (1. - 0.82 * (rev - 0.61).powi(2)).max(0.35)
            * (1. - 0.48 * hot - 0.22 * self.wear);
        let mass = spec.mass + spec.load;
        let drive = direction * combustion * torque * ratio * 0.82 * bite / (spec.radius * mass);
        let drag = 9.81 * road.drag + 0.57 * spec.width * v * v / mass;
        let compression =
            (1. - combustion) * bite * ratio * spec.torque * (0.065 + 0.15 * rev.min(1.5))
                / (spec.radius * mass);
        let brake_demand = if braking || hold {
            1.
        } else if routed {
            ((v.abs() - target.abs()) * 2.).clamp(0., 1.)
        } else {
            0.
        };
        self.braking = brake_demand > 0.1;
        let brakes = spec.brake * spec.mass / mass * brake_demand * (1. - 0.25 * self.wear);
        // The driven axle is also the limiting axle under braking.
        let grip = 9.81 * road.grip * 0.53;
        self.slip = if v.abs() > 0.4 {
            ((brakes + compression - grip * 0.86) / (0.28 * grip).max(0.1)).clamp(0., 1.)
        } else {
            0.
        };
        let force = drive.clamp(-grip, grip) - 9.81 * road.grade;
        let opposition = drag + (brakes + compression).min(grip) * (1. - 0.14 * self.slip);
        let free = v + force * dt;
        let mut next = free.signum() * (free.abs() - opposition * dt).max(0.);
        if braking && next * v <= 0.
            || hold && v.abs() < 0.06
            // Keep the handbrake on through cranking and clutch take-up.
            || speed == 0 && next * drive <= 0.
        {
            next = 0.;
        }
        if routed {
            // Never pass a stop or reverse to compensate for a grade.
            next = next.clamp(target.min(0.), target.max(0.));
        }
        if next == 0. {
            self.residual = 0.;
            return 0;
        }
        let exact = next.clamp(-max_rev, spec.top) * 1000. + self.residual;
        self.residual = exact - exact.round();
        exact.round() as i32
    }

    pub fn steer(
        &mut self,
        spec: &Power,
        angle: &mut i32,
        input: i32,
        speed: i32,
        road: &super::running::Road,
    ) -> i32 {
        let v = speed as f64 * 0.001;
        let lock = spec.lock / (1. + 0.006 * v * v);
        let target = (input as f64 * 0.001 * lock + road.rut * v.abs().min(4.) * 0.08)
            .clamp(-spec.lock, spec.lock);
        let rate = (if input == 0 {
            1.35 + 0.09 * v.abs()
        } else {
            1.28
        }) * (900. / (spec.mass + spec.load)).sqrt().clamp(0.68, 1.36);
        let delta = (rate * 1000. / HZ as f64).round() as i32;
        *angle += ((target * 1000.).round() as i32 - *angle).clamp(-delta, delta);
        let tangent = (*angle as f64 * 0.001).tan();
        let limit =
            road.grip * 9.81 * (1. - 0.62 * self.slip) * spec.wheelbase / v.powi(2).max(0.1);
        let actual = tangent.clamp(-limit, limit);
        self.lateral += ((actual - tangent) * 0.65 - self.lateral) * 0.12;
        (actual.atan() * 1000.).round() as i32
    }
    pub fn drift(&self, p: &mut Pose, step: i32) {
        let shift = (self.lateral * step as f64).round() as i64;
        p.x -= (shift * p.dz as i64 / UNIT as i64) as i32;
        p.z += (shift * p.dx as i64 / UNIT as i64) as i32;
    }
}
