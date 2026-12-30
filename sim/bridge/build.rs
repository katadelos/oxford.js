use std::{env, fs, path::PathBuf};

fn main() {
    let path = "include/OxfordSimulation.h";
    println!("cargo:rerun-if-changed={path}");
    let header = fs::read_to_string(path).unwrap();
    let (_, pose) = header.split_once("typedef struct OxfordPose {").unwrap();
    let (pose, _) = pose.split_once('}').unwrap();
    let mut fields = Vec::new();
    let mut checks = String::new();
    for decl in pose
        .split_terminator(';')
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        let (ty, name) = decl.split_once(' ').unwrap();
        let rust = match ty {
            "int32_t" => "i32",
            "uint32_t" => "u32",
            _ => panic!("Unsupported pose field {decl}"),
        };
        let index = fields.len();
        checks.push_str(&format!(
            "const _: () = assert!(std::mem::offset_of!(Pose, {name}) == {index} * 4);\n\
             const _: fn(Pose) -> {rust} = |row| row.{name};\n"
        ));
        fields.push(format!(r#""{name}":{index}"#));
    }
    checks.push_str(&format!(
        "const _: () = assert!(std::mem::size_of::<Pose>() == {} * 4);\n",
        fields.len()
    ));
    let (_, codes) = header.split_once("enum {").unwrap();
    let (codes, _) = codes.split_once('}').unwrap();
    let mut tags = Vec::new();
    for decl in codes.split(',') {
        let (name, val) = decl.trim().split_once(" = ").unwrap();
        checks.push_str(&format!("const {name}: i32 = {val};\n"));
        tags.push(format!(r#""{name}":{val}"#));
    }
    checks.push_str(&format!(
        r##"const LAYOUT: &[u8] = br#"{{"stride":{},"offset":{{{}}},{}}}"#;"##,
        fields.len(),
        fields.join(","),
        tags.join(",")
    ));
    let generated = PathBuf::from(env::var_os("OUT_DIR").unwrap()).join("layout.rs");
    fs::write(generated, checks).unwrap();
}
