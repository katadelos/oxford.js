//! One owner per handle. Only this translation layer knows about host time,
//! pointer lifetimes and the two transports. See include/OxfordSimulation.h.
mod acoustics;
mod camera;
mod landscape;
mod presentation;
mod rig;
use oxford_sim::{City, Command, Config, Event, Pose, Progress, Simulation, Stop};
use serde::{Serialize, de::DeserializeOwned};
use serde_json::{Value, json};
use std::{slice, sync::Arc};

include!("layout.rs");

const SECOND: u128 = 1_000_000_000;

#[derive(Default)]
struct Playback {
    rate: i32,
    credit: u128,
    stop: Stop,
    deadline: Option<u64>,
}

#[derive(Default)]
pub struct OxfordSim {
    sim: Option<Simulation>,
    generation: u32,
    play: Playback,
    events: Vec<Event>,
    poses: Vec<Pose>,
    output: Vec<u8>,
}

type Reply = Result<i32, String>;

impl OxfordSim {
    fn world(&mut self) -> Result<&mut Simulation, String> {
        self.sim
            .as_mut()
            .ok_or_else(|| "Open a physical city first".into())
    }

    fn replace(&mut self, sim: Simulation) {
        self.sim = Some(sim);
        self.reset_playback();
    }

    fn reset_playback(&mut self) {
        self.generation = self.generation.wrapping_add(1);
        self.poses.clear();
        self.play = Playback::default();
    }

    fn run(&mut self, call: impl FnOnce(&mut Self) -> Reply) -> i32 {
        self.output.clear();
        match call(self) {
            Ok(code) => code,
            Err(error) => {
                self.output = error.into_bytes();
                OX_ERROR
            }
        }
    }

    fn encode(&mut self, value: impl Serialize) -> Reply {
        // Safari cannot rely on a JSON parser that preserves long integers.
        // Keep the ordinary native JSON representation for Swift.
        #[cfg(target_arch = "wasm32")]
        let value = {
            let mut data = serde_json::to_value(value).map_err(|e| e.to_string())?;
            wire_integers(&mut data, false)?;
            data
        };
        serde_json::to_writer(&mut self.output, &value).map_err(|e| e.to_string())?;
        Ok(OX_OK)
    }

    fn completed(&mut self, progress: Progress, manual: bool) -> Reply {
        let events = self.world()?.events();
        if events
            .iter()
            .any(|event| event.kind == oxford_sim::protocol::event::RELOCATE)
        {
            self.generation = self.generation.wrapping_add(1);
        }
        self.events.extend(events);
        let status = match progress.reason.as_str() {
            "yield" => OX_YIELD,
            "limit" => OX_OK,
            _ => OX_STOPPED,
        };
        if status == OX_STOPPED {
            self.play = Playback::default();
        }
        if manual || status == OX_STOPPED {
            self.encode(progress)?;
        }
        Ok(status)
    }

    fn pump(&mut self, ns: u64, max_work: u32) -> Reply {
        if max_work == 0 {
            return Err("Work allowance must be positive".into());
        }
        let play = &mut self.play;
        let sim = self.sim.as_mut().ok_or("Open a physical city first")?;
        let from = sim.tick();
        let ticks = match play.rate {
            0 => return Ok(OX_IDLE),
            -1 => u64::from(max_work),
            rate => {
                play.credit += u128::from(ns) * u128::from(oxford_sim::HZ) * rate as u128;
                (play.credit / SECOND).min(max_work.into()) as u64
            }
        };
        if ticks == 0 {
            return Ok(OX_IDLE);
        }
        let through = from
            .checked_add(ticks)
            .ok_or("Tick overflow")?
            .min(play.deadline.unwrap_or(u64::MAX));
        let mut progress = sim.advance(through, &play.stop, max_work);
        if play.deadline == Some(progress.tick) && progress.reason == "limit" {
            progress.reason = "timeout".into();
        }
        if play.rate > 0 {
            // A yield spends only the committed ticks. Preserve fractional
            // time and backlog across every bounded chunk.
            play.credit -= u128::from(progress.tick - from) * SECOND;
        }
        self.completed(progress, false)
    }
}

#[cfg(target_arch = "wasm32")]
fn wire_integers(value: &mut Value, incoming: bool) -> Result<(), String> {
    match value {
        Value::Array(items) => {
            for item in items {
                wire_integers(item, incoming)?;
            }
        }
        Value::Object(fields) => {
            for (name, field) in fields {
                if incoming
                    && matches!(name.as_str(), "seed" | "start" | "tick" | "sequence")
                    && let Some(text) = field.as_str()
                {
                    *field =
                        Value::from(text.parse::<u64>().map_err(|_| format!("Invalid {name}"))?);
                } else {
                    wire_integers(field, incoming)?;
                }
            }
        }
        Value::Number(n) if !incoming && n.as_u64().is_some_and(|i| i > (1 << 53) - 1) => {
            *value = Value::String(n.to_string());
        }
        _ => {}
    }
    Ok(())
}

// Inputs are caller-owned for one call. The ABI never keeps a foreign pointer.
unsafe fn bytes<'a>(data: *const u8, size: u32) -> Result<&'a [u8], String> {
    if size == 0 {
        return Ok(&[]);
    }
    if data.is_null() || size as usize > isize::MAX as usize {
        return Err("Invalid input buffer".into());
    }
    Ok(unsafe { slice::from_raw_parts(data, size as usize) })
}

fn decode<T: DeserializeOwned>(input: &[u8]) -> Result<T, String> {
    #[cfg(target_arch = "wasm32")]
    {
        let mut data: Value = serde_json::from_slice(input).map_err(|e| e.to_string())?;
        wire_integers(&mut data, true)?;
        serde_json::from_value(data).map_err(|e| e.to_string())
    }
    #[cfg(not(target_arch = "wasm32"))]
    serde_json::from_slice(input).map_err(|e| e.to_string())
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_create() -> *mut OxfordSim {
    Box::into_raw(Box::default())
}

/// # Safety
/// Relinquish a live handle from ox_create exactly once, after all reads.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ox_destroy(handle: *mut OxfordSim) {
    if !handle.is_null() {
        drop(unsafe { Box::from_raw(handle) });
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_abi() -> u32 {
    OX_ABI as u32
}
#[unsafe(no_mangle)]
pub extern "C" fn ox_tick(handle: &OxfordSim) -> u64 {
    handle.sim.as_ref().map_or(0, Simulation::tick)
}
#[unsafe(no_mangle)]
pub extern "C" fn ox_generation(handle: &OxfordSim) -> u32 {
    handle.generation
}
#[unsafe(no_mangle)]
pub extern "C" fn ox_output(handle: &OxfordSim) -> *const u8 {
    handle.output.as_ptr()
}
#[unsafe(no_mangle)]
pub extern "C" fn ox_length(handle: &OxfordSim) -> u32 {
    handle.output.len() as u32
}
#[unsafe(no_mangle)]
pub extern "C" fn ox_release_output(handle: &mut OxfordSim) {
    handle.output = Vec::new();
}
#[unsafe(no_mangle)]
pub extern "C" fn ox_describe(handle: &mut OxfordSim) -> i32 {
    handle.run(|h| {
        h.output.extend_from_slice(LAYOUT);
        Ok(OX_OK)
    })
}

/// # Safety
/// Native callers lend both spans for the call. In WebAssembly the city
/// must be the exact non-empty allocation from ox_alloc, relinquished once
/// even on error. The config is borrowed and must not overlap that input.
#[cfg_attr(target_arch = "wasm32", unsafe(export_name = "ox_open_owned"))]
#[cfg_attr(not(target_arch = "wasm32"), unsafe(no_mangle))]
pub unsafe extern "C" fn ox_open(
    handle: &mut OxfordSim,
    data: *const u8,
    size: u32,
    config: *const u8,
    len: u32,
) -> i32 {
    handle.run(|h| {
        #[cfg(not(target_arch = "wasm32"))]
        let input = unsafe { bytes(data, size)? };
        #[cfg(target_arch = "wasm32")]
        let input = unsafe { wasm::take_input(data, size)? };
        let config = if len == 0 {
            Config::default()
        } else {
            decode(unsafe { bytes(config, len)? })?
        };
        #[cfg(not(target_arch = "wasm32"))]
        let city = Arc::new(City::decode(input)?);
        #[cfg(target_arch = "wasm32")]
        let city = Arc::new(City::decode_web(input)?);
        let sim = Simulation::new(city, config)?;
        h.replace(sim);
        Ok(OX_OK)
    })
}

/// # Safety
/// The roof survey must be the exact non-empty allocation from ox_alloc,
/// relinquished once even on error.
#[cfg(target_arch = "wasm32")]
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ox_roofs_owned(handle: &mut OxfordSim, data: *const u8, size: u32) -> i32 {
    handle.run(|h| {
        let input = unsafe { wasm::take_input(data, size)? };
        h.world()?.install_web_roofs(input)?;
        Ok(OX_OK)
    })
}

/// # Safety
/// The session span must be readable for the duration of the call.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ox_restore(
    handle: &mut OxfordSim,
    data: *const u8,
    size: u32,
    fork: u32,
    tick: u64,
) -> i32 {
    handle.run(|h| {
        let city = h.world()?.shared_city();
        let sim = Simulation::restore(
            city,
            unsafe { bytes(data, size)? },
            (fork != 0).then_some(tick),
        )?;
        // Validate an independent candidate before touching the running city.
        h.replace(sim);
        Ok(OX_OK)
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_jump(handle: &mut OxfordSim, minute: u32) -> i32 {
    handle.run(|h| {
        h.world()?.jump(minute)?;
        h.events.clear();
        h.reset_playback();
        Ok(OX_OK)
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_checkpoint(handle: &mut OxfordSim) -> i32 {
    handle.run(|h| {
        let data = h.world()?.checkpoint()?;
        u32::try_from(data.len()).map_err(|_| "Session exceeds transfer limit")?;
        h.output = data;
        Ok(OX_OK)
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_inspect(handle: &mut OxfordSim, id: u32) -> i32 {
    handle.run(|h| {
        let report = h.world()?.inspect(id);
        h.encode(report)
    })
}

/// # Safety
/// The UTF-8 command array must be readable for the duration of the call.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ox_enqueue(handle: &mut OxfordSim, data: *const u8, size: u32) -> i32 {
    handle.run(|h| {
        let commands: Vec<Command> = decode(unsafe { bytes(data, size)? })?;
        let sim = h.world()?;
        let replies: Vec<Value> = commands
            .into_iter()
            .map(|command| match sim.enqueue(command) {
                Ok((tick, sequence)) => json!({"tick": tick, "sequence": sequence}),
                Err(reason) => json!({"error": reason}),
            })
            .collect();
        h.encode(replies)
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_events(handle: &mut OxfordSim) -> i32 {
    handle.run(|h| {
        if h.events.is_empty() {
            return Ok(OX_IDLE);
        }
        let mut events = std::mem::take(&mut h.events);
        let result = h.encode(&events);
        if result.is_ok() {
            events.clear();
        }
        h.events = events;
        result
    })
}

/// # Safety
/// The stop description must be readable for the duration of the call.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ox_advance(
    handle: &mut OxfordSim,
    through: u64,
    max_work: u32,
    data: *const u8,
    size: u32,
) -> i32 {
    handle.run(|h| {
        if max_work == 0 {
            return Err("Work allowance must be positive".into());
        }
        let stop = if size == 0 {
            Stop::default()
        } else {
            decode(unsafe { bytes(data, size)? })?
        };
        let sim = h.world()?;
        if through < sim.tick() {
            return Err("Cannot advance into the past".into());
        }
        let progress = sim.advance(through, &stop, max_work);
        h.play = Playback::default();
        h.completed(progress, true)
    })
}

/// # Safety
/// The optional wait condition must be readable for the duration of the call.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn ox_play(
    handle: &mut OxfordSim,
    rate: i32,
    data: *const u8,
    size: u32,
) -> i32 {
    handle.run(|h| {
        h.world()?;
        if !matches!(rate, -1 | 0 | 1 | 2 | 4 | 8) {
            return Err("Expected pause, 1x, 2x, 4x, 8x or maximum speed".into());
        }
        let stop = if size == 0 {
            Stop::default()
        } else {
            decode(unsafe { bytes(data, size)? })?
        };
        if size != 0 && stop.kind.is_empty() {
            return Err("A wait needs a stop condition".into());
        }
        // One absolute deadline per event wait, independent of playback chunks.
        let deadline = (!stop.kind.is_empty()).then_some(ox_tick(h) + oxford_sim::DAY);
        h.play = Playback {
            rate,
            stop,
            credit: 0,
            deadline,
        };
        Ok(OX_OK)
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_pump(handle: &mut OxfordSim, elapsed_ns: u64, max_work: u32) -> i32 {
    handle.run(|h| h.pump(elapsed_ns, max_work))
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_sample(handle: &mut OxfordSim, x: i32, z: i32, radius: i32) -> i32 {
    handle.run(|h| {
        if radius < 0 {
            return Err("Sample radius must be non-negative".into());
        }
        h.poses = h.world()?.sample(x, z, radius);
        u32::try_from(std::mem::size_of_val(&h.poses[..]))
            .map_err(|_| "Sample exceeds transfer limit")?;
        Ok(OX_OK)
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn ox_poses(handle: &OxfordSim) -> *const Pose {
    handle.poses.as_ptr()
}
#[unsafe(no_mangle)]
pub extern "C" fn ox_count(handle: &OxfordSim) -> u32 {
    handle.poses.len() as u32
}

// Native callers pass their own input directly. The worker transfers its
// survey allocations and borrows memory for other commands.
#[cfg(target_arch = "wasm32")]
mod wasm {
    use std::alloc::{Layout, alloc, dealloc};
    use std::ptr;

    pub(super) unsafe fn take_input(data: *const u8, size: u32) -> Result<Box<[u8]>, String> {
        if size == 0 || data.is_null() {
            return Err("Missing city input".into());
        }
        Ok(unsafe {
            Box::from_raw(ptr::slice_from_raw_parts_mut(
                data.cast_mut(),
                size as usize,
            ))
        })
    }

    #[unsafe(no_mangle)]
    pub extern "C" fn ox_alloc(size: u32) -> *mut u8 {
        if size == 0 {
            return ptr::null_mut();
        }
        let Ok(layout) = Layout::array::<u8>(size as usize) else {
            return ptr::null_mut();
        };
        unsafe { alloc(layout) }
    }

    /// # Safety
    /// The pointer and size must be the original ox_alloc pair, freed once.
    #[unsafe(no_mangle)]
    pub unsafe extern "C" fn ox_free(data: *mut u8, size: u32) {
        if !data.is_null()
            && let Ok(layout) = Layout::array::<u8>(size as usize)
        {
            unsafe { dealloc(data, layout) };
        }
    }
}
