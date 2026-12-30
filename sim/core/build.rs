// A local edit of the solver can change outcomes without changing the layout
// of a save. Distinguish those builds before replaying any commands.
use std::{fs, path::Path};
fn sources(dir: &Path, key: &mut u64) {
    let mut paths = fs::read_dir(dir)
        .unwrap()
        .map(|e| e.unwrap().path())
        .collect::<Vec<_>>();
    paths.sort();
    for path in paths {
        if path.is_dir() {
            sources(&path, key)
        } else if path.extension().is_some_and(|ext| ext == "rs") {
            for byte in fs::read(path).unwrap() {
                *key = (*key ^ byte as u64).wrapping_mul(0x100000001b3);
            }
        }
    }
}
fn main() {
    println!("cargo:rerun-if-changed=src");
    let mut key = 0xcbf29ce484222325;
    sources(Path::new("src"), &mut key);
    println!("cargo:rustc-env=OXFORD_RULES={key:016x}");
}
