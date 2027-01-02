mod barriers;
// Compile precisely the same survey types, codec and checks as the reader.
// The spatial index is skipped by serde and only built on the runtime side.
type Space = ();
#[allow(dead_code)]
#[path = "../../core/src/city.rs"]
mod city;
#[path = "../../core/src/protocol.rs"]
pub mod protocol;
mod skyline;
mod terrain;
use city::City;
use std::{
    env, fs,
    io::{self, Read},
    path::{Path, PathBuf},
};

// JavaScript rounds ties toward positive infinity, including below datum.
fn round(x: f64) -> f64 {
    let base = x.floor();
    if x - base >= 0.5 { base + 1. } else { base }
}

fn frame(input: &mut impl Read) -> Result<Vec<u8>, String> {
    let mut size = [0; 4];
    input.read_exact(&mut size).map_err(|e| e.to_string())?;
    let mut bytes = vec![0; u32::from_le_bytes(size) as usize];
    input.read_exact(&mut bytes).map_err(|e| e.to_string())?;
    Ok(bytes)
}

fn doubles(input: &mut impl Read) -> Result<Vec<f64>, String> {
    let bytes = frame(input)?;
    if bytes.len() % 8 != 0 {
        return Err("Incomplete survey column".into());
    }
    Ok(bytes
        .chunks_exact(8)
        .map(|b| f64::from_le_bytes(b.try_into().unwrap()))
        .collect())
}

fn matches(file: &Path, binary: &[u8]) -> io::Result<bool> {
    let mut input = fs::File::open(file)?;
    if input.metadata()?.len() != binary.len() as u64 {
        return Ok(false);
    }
    let mut buffer = [0u8; 65536];
    for chunk in binary.chunks(buffer.len()) {
        input.read_exact(&mut buffer[..chunk.len()])?;
        if &buffer[..chunk.len()] != chunk {
            return Ok(false);
        }
    }
    Ok(true)
}

fn main() -> Result<(), String> {
    let mut args = env::args_os().skip(1).map(PathBuf::from);
    let usage = "Usage: oxford-bake WORLD.oxcity [PREVIOUS.oxcity] < SURVEY\n       oxford-bake --web INPUT.oxcity OUTPUT ROOF_OUTPUT";
    let output = args.next().ok_or(usage)?;
    if output == Path::new("--web") {
        let input = args.next().ok_or(usage)?;
        let output = args.next().ok_or(usage)?;
        let roof_output = args.next().ok_or(usage)?;
        if args.next().is_some() {
            return Err(usage.into());
        }
        let city = City::unpack(&fs::read(input).map_err(|e| e.to_string())?)?;
        let metadata = city.metadata();
        let (binary, roofs) = city.web_packet()?;
        fs::write(&output, &binary).map_err(|e| e.to_string())?;
        fs::write(&roof_output, &roofs).map_err(|e| e.to_string())?;
        println!(
            "{}",
            serde_json::json!({"world":output,"bytes":binary.len(),"roofs":roof_output,"roofBytes":roofs.len(),"metadata":metadata})
        );
        return Ok(());
    }
    let previous = args.next();
    if args.next().is_some() {
        return Err(usage.into());
    }
    let mut input = io::BufReader::new(io::stdin().lock());
    let roofs = skyline::survey(frame(&mut input)?)?;
    let levels = doubles(&mut input)?;
    let obstacles = barriers::read(&mut input)?;
    let terrain = terrain::sample(&mut input)?;
    let mut city: City = serde_json::from_reader(input).map_err(|e| e.to_string())?;
    city.terrain = terrain;
    city.obstacles = obstacles;
    skyline::install(&mut city, roofs, &levels)?;
    let binary = city.bake()?;
    let temp = output.with_extension(format!("{}.tmp", std::process::id()));
    let reused = previous.as_ref().is_some_and(|old| {
        matches(old, &binary).unwrap_or(false) && fs::hard_link(old, &temp).is_ok()
    });
    if !reused {
        fs::write(&temp, &binary).map_err(|e| e.to_string())?;
    }
    fs::rename(&temp, &output).map_err(|e| e.to_string())?;
    println!(
        "{}",
        serde_json::json!({"world":output,"bytes":binary.len(),"reused":reused,"walk":city.walk.nodes.len(),"roads":city.road.nodes.len(),"doors":city.doors.len(),"gates":city.gates.len(),"routes":city.routes.len(),"roofs":city.roofs.len(),"landings":city.landings.len(),"obstacles":city.obstacles.len(),"terrain":city.terrain.len()})
    );
    Ok(())
}
