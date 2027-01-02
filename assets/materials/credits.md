# Oxford surface materials

The source maps are adaptations of CC0 1.0 assets from
[Poly Haven](https://polyhaven.com/license) and [ambientCG](https://docs.ambientcg.com/license/).
The full text is in LICENSE-CC0.txt. See mineral/credits.json, substrates/credits.json,
plants/credits.json and finishes/credits.json for the artists, sources, dimensions and edits.
The image files carry sRGB colour, linear OpenGL tangent-space normals (+Y up),
linear roughness (white rough) and relative displacement (white high).

The source labels describe the use in the model. The scans are analogues.
They cannot establish a quarry, species, alloy, date or weathering history for an
Oxford building. Dark stone fragments supply the flint fracture, a rolled plate
supplies the lead texture and cleft slab faces supply the slate. A ceramic tile
face supplies the glaze texture. Brushed steel supplies fine polishing marks
along U on metal fittings. It is a procedural material from ambientCG. The surveyed
building supplies its courses, laps, openings, base tints and tooling geometry.
Relief depths and dry material responses are estimates.

Run `python3 tools/materials.py` with the dependencies in tools/requirements.txt
after editing the maps or their credits. It writes scans.bin and the physical
repeats in src/lighting/surfaceCuts.js together. The viewer samples in metres
with vertical texture coordinates increasing upwards and board grain along U.
The main array layers hold linear luminance variation, height and two signed
slopes. The smaller wrapped swatches hold linear RGB residuals and roughness
variation around each finish. Distant surfaces retain the authored palette.
