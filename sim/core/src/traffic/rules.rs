// Production and the traffic workshop use one set of decision parameters.
// Distances and speeds use millimetres, times use milliseconds. None of
// these values can switch off the final committed-footprint checks.
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Rules {
    pub junction_clearance: i32,
    pub following_gap: i32,
    pub forecast_ms: i32,
    pub passing_separation: i32,
    pub pull_away: i32,
    pub braking: i32,
    pub reaction_ms: i32,
}

impl Rules {
    pub fn checked(self) -> Result<Self, String> {
        for (field, value, range) in [
            ("junctionClearance", self.junction_clearance, 2500..=12000),
            ("followingGap", self.following_gap, 1300..=8000),
            ("forecastMs", self.forecast_ms, 500..=5000),
            ("passingSeparation", self.passing_separation, 2200..=4500),
            ("pullAway", self.pull_away, 40..=300),
            ("braking", self.braking, 400..=3500),
            ("reactionMs", self.reaction_ms, 100..=500),
        ] {
            if !range.contains(&value) {
                return Err(format!("{field} must be in {range:?}"));
            }
        }
        Ok(self)
    }
}
impl Default for Rules {
    fn default() -> Self {
        serde_json::from_str::<Self>(include_str!("rules.json"))
            .expect("Invalid traffic rules")
            .checked()
            .expect("Unsafe traffic rules")
    }
}
