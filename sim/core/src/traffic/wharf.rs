//! Wharf carriers make a complete street circuit between the two
//! loading faces. Keep their dwell clock in committed traffic state:
//! a traffic hold outside the gate must not consume working time.
use super::{City, Driver, Track};

impl Driver {
    pub(super) fn wharf_limit(&mut self, city: &City) -> i32 {
        let Track::Wharf {
            route,
            stop,
            elapsed,
        } = &mut self.track
        else {
            return i32::MAX;
        };
        let line = &city.routes[*route as usize];
        let stops = &line.stops;
        let Some(call) = stops.get(*stop) else {
            // The circuit closes at the loading face. Brake before
            // reaching the seam, while mileage still refers to this lap.
            return line.lengths.last().unwrap() - self.at;
        };
        if self.at != call.at {
            return (call.at - self.at).max(0);
        }
        if *elapsed == call.wait {
            *elapsed = 0;
            *stop += 1;
            return stops.get(*stop).map_or_else(
                || line.lengths.last().unwrap() - self.at,
                |s| s.at - self.at,
            );
        }
        *elapsed += 1;
        self.pose.speed = 0;
        self.desired = 0;
        self.blocking = 0;
        self.remainder = 0;
        // CARRIAGE action on a wharf round is the load in thousandths.
        // A weighing call has no transfer and retains the arriving load.
        let portion = (1000 * *elapsed / call.wait) as u32;
        match call.direction {
            1 => self.pose.action = portion,
            -1 => self.pose.action = 1000 - portion,
            _ => {}
        }
        0
    }
}
