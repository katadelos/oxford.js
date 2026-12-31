//! Head and chase cameras share the sampled chassis pivot. Free exploration
//! and input devices belong to the viewers. No observer state enters a save.
use oxford_sim::protocol::kind;

#[repr(C)]
pub struct OxfordCamera {
    offset: [f32; 3],
    rotation: [f32; 4],
}

#[derive(Clone, Copy)]
struct Rotation([f32; 4]);

impl Rotation {
    fn axis(index: usize, angle: f32) -> Self {
        let (sin, cos) = (0.5 * angle).sin_cos();
        let mut q = [0., 0., 0., cos];
        q[index] = sin;
        Self(q)
    }
    fn inverse(self) -> Self {
        let [x, y, z, w] = self.0;
        Self([-x, -y, -z, w])
    }
    fn act(self, [x, y, z]: [f32; 3]) -> [f32; 3] {
        let [x, y, z, _] = (self * Self([x, y, z, 0.]) * self.inverse()).0;
        [x, y, z]
    }
}

impl std::ops::Mul for Rotation {
    type Output = Self;
    fn mul(self, other: Self) -> Self {
        let [x, y, z, w] = self.0;
        let [a, b, c, d] = other.0;
        Self([
            w * a + x * d + y * c - z * b,
            w * b - x * c + y * d + z * a,
            w * c + x * b - y * a + z * d,
            w * d - x * a - y * b - z * c,
        ])
    }
}

// The committed passenger point is the eye in a hired cab. Characters
// face +Z and sit a little behind the lens, including on side benches.
#[unsafe(no_mangle)]
pub extern "C" fn ox_passenger(out: &mut OxfordCamera, heading: f32, facing: f32) {
    let pose = Rotation::axis(1, heading + facing);
    out.offset = pose.act([0., -1.17, -0.045]);
    out.rotation = pose.0;
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_camera(
    out: &mut OxfordCamera,
    mount: u32,
    outside: u32,
    yaw: f32,
    pitch: f32,
    bearing: f32,
    incline: f32,
    bank: f32,
    centre: i32,
    length: i32,
    forward: i32,
    height: i32,
    right: i32,
) {
    let chase = outside != 0 && mount != 0;
    let tilt = if chase {
        (pitch - 0.308).max(-1.51)
    } else {
        pitch
    };
    let mut rotation = Rotation::axis(1, -yaw) * Rotation::axis(0, tilt);
    // Stay on the vehicle even as the passenger climbs in or steps down.
    let flat = Rotation::axis(1, -bearing);
    let mut offset = flat.act([
        right as f32 * 0.001,
        height as f32 * 0.001,
        -0.001 * forward as f32,
    ]);
    if mount == 0 || mount == kind::TRAIN {
        offset[1] += 1.65;
    }
    if mount == kind::MOTOR {
        offset = flat.act([0., 0., -0.001 * centre as f32]);
        if chase {
            offset[1] = 0.001 * height as f32 - 0.485;
        } else {
            let body = flat * Rotation::axis(0, incline) * Rotation::axis(2, bank);
            let seat = body.act([
                0.001 * right as f32,
                0.001 * height as f32,
                0.001 * (centre as f32 - forward as f32),
            ]);
            for (p, d) in offset.iter_mut().zip(seat) {
                *p += d;
            }
            rotation = body * flat.inverse() * rotation;
        }
    }
    if chase {
        if mount == kind::TRAM {
            offset[1] += 1.45;
        }
        let reach = match mount {
            kind::MOTOR => (0.00133 * length as f32).max(4.4),
            kind::TRAIN => 18.,
            _ => 8.,
        };
        let boom = rotation.act([0., 0., reach]);
        for (p, d) in offset.iter_mut().zip(boom) {
            *p += d;
        }
    }
    out.offset = offset;
    out.rotation = rotation.0;
}
