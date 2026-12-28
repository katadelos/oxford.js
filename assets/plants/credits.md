# Vegetation

These source files are dedicated to the public domain under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/legalcode).

## Bark

The panels of `bark.jpg` run left to right in two rows. The small cuts in `src/data/fieldBark.js` use the same order. Diffuse colour and ambient occlusion are combined at reduced contrast for tinting by the individual tree. Tree species without a direct match share a similar surface structure.

1. [Tree Bark 03](https://polyhaven.com/a/tree_bark_03) by Rob Tuytel
2. [Bark Willow](https://polyhaven.com/a/bark_willow) by Dario Barresi and Dimitrios Savva
3. [Bark Platanus](https://polyhaven.com/a/bark_platanus) by Dimitrios Savva
4. [Knotted Pine Bark](https://polyhaven.com/a/knotted_pine_bark) by Dimitrios Savva
5. [Bark005](https://ambientcg.com/view?id=Bark005) by Lennart Demes, ambientCG, 1K JPG colour and ambient occlusion
6. [Silver Birch](https://tevy.dev/models/silver-birch) by tevy.dev, upper bole from the birch_bark_color texture in the v1 model, with the seam adjusted

The first four panels use the 1K diffuse and AO images from [Poly Haven](https://polyhaven.com/license). The fifth uses [ambientCG](https://docs.ambientcg.com/license/).

## Herbs and climbers

[Stinging Nettle Clump](https://tevy.dev/models/nettle-clump) and [Wildflower Patch](https://tevy.dev/models/wildflower-patch) by tevy.dev. The original v1 lod0.glb files carry the CC0 dedication. Individual flowering groups and nettle stems, texture colours, normals and wind weights are extracted and quantised in `src/data/wildPlants.js`.

[Hedera scanned leaves1.jpg](https://commons.wikimedia.org/wiki/File:Hedera_scanned_leaves1.jpg) by Andrikkos, 15 June 2014. Three blades are isolated, oriented by the petiole and reduced to greyscale in `src/data/ivy.js`.
