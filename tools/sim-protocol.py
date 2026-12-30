"""Generate the Rust, C/Swift and browser views of sim/protocol.json."""
from pathlib import Path
import argparse
import json

ROOT = Path(__file__).resolve().parents[1]
SPEC = json.loads((ROOT / "sim/protocol.json").read_text())
BANNER = "// Generated from sim/protocol.json by tools/sim-protocol.py.\n"
C_TYPE = {"Pose": "OxfordPose", "i32": "int32_t", "u32": "uint32_t", "f32": "float"}


def camel(name):
    first, *rest = name.split("_")
    return first + "".join(s.title() for s in rest)


def generate():
    rust = [BANNER, "use serde::{Deserialize, Serialize};", "", "#[repr(C)]",
            "#[derive(Debug, Default, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]",
            "pub struct Pose {"]
    rust.extend(f"    pub {n}: {t}," for n, t in SPEC["pose"].items())
    rust.append("}")
    header = [BANNER, "#ifndef OXFORD_PROTOCOL_H", "#define OXFORD_PROTOCOL_H", "#include <stdint.h>"]
    js = [BANNER]
    layout = [BANNER, "#[repr(C)]", "#[derive(Clone, Copy, Default)]", "pub struct OxfordMotion {"]
    layout.extend(f"    pub {n}: {t}," for n, t in SPEC["motion"].items())
    layout.extend(["}", ""])
    wire = {}
    for name, ty in (("pose", "Pose"), ("motion", "OxfordMotion")):
        struct = C_TYPE.get(ty, ty)
        header.extend(["", f"typedef struct {struct} {{"])
        fields = {}
        size = 0
        for field, kind in SPEC[name].items():
            fields[field] = size
            header.append(f"    {C_TYPE[kind]} {field};")
            layout.append(f"const _: () = assert!(std::mem::offset_of!({ty}, {field}) == {size * 4});")
            layout.append(f"const _: fn({ty}) -> {kind} = |row| row.{field};")
            size += len(SPEC["pose"]) if kind == "Pose" else 1
        layout.append(f"const _: () = assert!(std::mem::size_of::<{ty}>() == {size * 4});")
        header.append(f"}} {struct};")
        entry = {"stride": size, "offset": fields}
        if name == "pose":
            wire.update(entry)
        else:
            wire[name] = entry
    header.extend(["", "enum {"])
    for key, value in SPEC["status"].items():
        wire["OX_" + key] = value
        header.append(f"    OX_{key} = {value},")
        layout.append(f"const OX_{key}: i32 = {value};")
    header.append("};")
    layout.append('const LAYOUT: &[u8] = br#"' + json.dumps(wire, separators=(",", ":")) + '"#;')
    # Rigs are sampled only for visible vehicles and attachments. They
    # aren't part of a snapshot or the solver's save compatibility key.
    js.append(f"export const rigSize={max(map(len, SPEC['rigs'].values()))}")
    for name, fields in SPEC["rigs"].items():
        ty = "Oxford" + name.title() + "Rig"
        layout.extend(["", "#[repr(C)]", f"pub struct {ty} {{"])
        header.extend(["", f"typedef struct {ty} {{"])
        js.append("export function read" + name.title() + "Rig(out,f){")
        for i, field in enumerate(fields):
            layout.append(f"    pub {field}: f32,")
            header.append(f"    float {field};")
            js.append(f"  out.{camel(field)}=f[{i}]")
        layout.extend(["}", f"const _: () = assert!(std::mem::size_of::<{ty}>() == {len(fields)*4});"])
        header.append(f"}} {ty};")
        js.extend(["  return out", "}"])
    layout.extend(["", "mod tack {"])
    js.append("export const Tack=Object.freeze({")
    for i, name in enumerate(SPEC["tack"]):
        layout.append(f"    pub const {name.upper()}: u32 = {1 << i};")
        header.append(f"#define OX_TACK_{name.upper()} {1 << i}u")
        js.append(f"  {name}:{1 << i},")
    layout.append("}")
    js.append("})")
    for name, js_name in (("step_mm", "stepLength"), ("horse_step_mm", "[horseStride,horseBackStride]")):
        lengths = SPEC[name]
        rust.extend(["", "#[rustfmt::skip]",
                     f"pub const {name.upper()}: [u32; {len(lengths)}] = {lengths};"])
        metres = [value / SPEC["unit"]["MM"] if value else 0 for value in lengths]
        js.append(f"export const {js_name}=Object.freeze({metres})")
    for name, values in SPEC.items():
        if name in ("bits", "pose", "motion", "status", "step_mm", "horse_step_mm", "rigs", "tack"):
            continue
        strings = isinstance(values, list)
        if strings:
            values = {tag.upper(): tag for tag in values}
        if name != "unit" and len(set(values.values())) != len(values):
            raise ValueError(f"Duplicate {name} value")
        rust.extend(["", f"pub mod {name} {{"])
        header.append("")
        js.append("export const " + name.title().replace("_", "") + "=Object.freeze({")
        for key, value in values.items():
            val = json.dumps(value)
            typ = "&str" if strings else "u32"
            rust.append(f"    pub const {key}: {typ} = {val};")
            header.append(f"#define OX_{name.upper()}_{key} {val}" + ("" if strings else "u"))
            js.append(f"  {key}:{val},")
        if strings:
            rust.append("    pub const ALL: &[&str] = &[")
            rust.extend(f"        {key}," for key in values)
            rust.append("    ];")
        rust.append("}")
        js.append("})")
    rust.extend(["", "pub mod bits {"])
    js.append("export const Bits=Object.freeze({")
    for word, fields in SPEC["bits"].items():
        used = 0
        for name, (shift, width) in fields.items():
            # A negative width denotes a signed two's-complement field.
            bits = abs(width)
            mask = (1 << bits) - 1
            if shift < 0 or bits == 0 or shift + bits > 32 or used & (mask << shift):
                raise ValueError(f"Invalid or overlapping {word} field {name}")
            used |= mask << shift
            signed = width < 0
            ty = "i32" if signed else "u32"
            left, right = 32 - shift - bits, 32 - bits
            if signed:
                rs = f"((word << {left}) as i32) >> {right}" if left else f"(word as i32) >> {right}"
                c = f"(int32_t)(word << {left}) >> {right}"
                expr = f"(word<<{left})>>{right}" if left else f"word>>{right}"
            else:
                rs = f"(word >> {shift}) & {mask}" if shift else f"word & {mask}"
                c = f"(word >> {shift}) & {mask}u"
                expr = f"(word>>>{shift})&{mask}" if shift else f"word&{mask}"
            encode = f"(value as u32 & {mask})" if signed else f"(value & {mask})"
            encode = f"{encode} << {shift}" if shift else encode[1:-1]
            rust.extend([f"    pub const fn {name}(word: u32) -> {ty} {{",f"        {rs}","    }",
                         f"    pub const fn pack_{name}(value: {ty}) -> u32 {{",f"        {encode}","    }"])
            header.append(f"static inline {C_TYPE[ty]} ox_{name}(uint32_t word) {{ return {c}; }}")
            js.append(f"  {camel(name)}:word=>{expr},")
    rust.append("}")
    header.append("#endif")
    js.append("})")
    return {"sim/core/src/protocol.rs": rust, "sim/bridge/include/OxfordProtocol.h": header,
            "sim/bridge/src/layout.rs": layout, "src/engine/simulation/protocol.js": js}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    options = parser.parse_args()
    stale = []
    for path, lines in generate().items():
        target = ROOT / path
        data = "\n".join(lines) + "\n"
        if not target.exists() or target.read_text() != data:
            if options.check:
                stale.append(path)
            else:
                target.write_text(data)
    if stale:
        raise SystemExit("Run make sim-protocol to update " + ", ".join(stale))
