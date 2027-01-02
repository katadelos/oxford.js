// Compile precisely the same survey types, codec and checks as the reader.
// The spatial index is skipped by serde and only built on the runtime side.
type Space = ();
#[allow(dead_code)]
#[path = "../../core/src/city.rs"]
mod city;
#[path = "../../core/src/protocol.rs"]
pub mod protocol;
use city::City;
use std::{
    env, fs, io,
    path::{Path, PathBuf},
};

fn matches(file: &Path, binary: &[u8]) -> io::Result<bool> {
    use io::Read;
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
    let usage = "Usage: oxford-bake WORLD.oxcity [PREVIOUS.oxcity] < WORLD.json\n       oxford-bake --web INPUT.oxcity OUTPUT ROOF_OUTPUT";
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
    let city: City = serde_json::from_reader(io::BufReader::new(io::stdin().lock()))
        .map_err(|e| e.to_string())?;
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
        serde_json::json!({"world":output,"bytes":binary.len(),"reused":reused,"walk":city.walk.nodes.len(),"roads":city.road.nodes.len(),"doors":city.doors.len(),"gates":city.gates.len(),"routes":city.routes.len()})
    );
    Ok(())
}
