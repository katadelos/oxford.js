use oxford_sim::City;
use std::{env, fs, path::PathBuf};
fn main() -> Result<(), String> {
    let mut args = env::args_os().skip(1).map(PathBuf::from);
    let usage = "Usage: oxford-bake WORLD.json WORLD.oxcity";
    let input = args.next().ok_or(usage)?;
    let output = args.next().ok_or(usage)?;
    if args.next().is_some() {
        return Err(usage.into());
    }
    let city: City = serde_json::from_reader(std::io::BufReader::new(
        fs::File::open(input).map_err(|e| e.to_string())?,
    ))
    .map_err(|e| e.to_string())?;
    let binary = city.bake()?;
    let temp = output.with_extension(format!("{}.tmp", std::process::id()));
    fs::write(&temp, &binary)
        .and_then(|_| fs::rename(&temp, &output))
        .map_err(|e| e.to_string())?;
    println!(
        "{}",
        serde_json::json!({"world":output,"bytes":binary.len(),"walk":city.walk.nodes.len(),"roads":city.road.nodes.len(),"doors":city.doors.len(),"gates":city.gates.len(),"routes":city.routes.len()})
    );
    Ok(())
}
