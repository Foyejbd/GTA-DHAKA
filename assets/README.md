# GTA DHAKA Asset Library

This folder is the project's licensed asset intake area. Keep imported assets separated by category and never place unverified downloads in the runtime.

## Directory layout

```
assets/
  characters/quaternius/
  vehicles/cars/
  vehicles/bangladesh/
  buildings/modular/
  buildings/dhaka_custom/
  environment/textures/
  environment/hdri/
  environment/vegetation/
  audio/kenney/
  audio/opengameart/
  audio/dhaka_ambience/
  manifests/
```

## Consistent art direction

The target is a grounded, realistic Dhaka environment. Quaternius and Kenney packs are primarily stylized/low-poly, so use them as rig/animation and greybox sources where appropriate, not as the final photorealistic city look. Use Poly Haven PBR materials/HDRIs for physically based environment rendering. Create or commission Dhaka-specific CNGs, rickshaws, buses, shopfronts, signs and building facades to establish local identity.

## Character and animation intake

- [Quaternius Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html) — rigged humanoid bases, glTF/FBX; pack page states CC0.
- [Quaternius Ultimate Animated Character Pack](https://quaternius.com/packs/ultimatedanimatedcharacter) — animated character models; pack page states CC0.
- [Quaternius RPG Character Pack](https://quaternius.com/packs/rpgcharacters.html) — rigged and animated characters; pack page states CC0.

Check the individual pack page and its included licence file at the time of download. Quaternius licence terms can differ between older CC0 packs and newer releases.

## Roads, modular props and city blockout

- [Kenney City Kit (Roads)](https://kenney.nl/assets/city-kit-roads) — roads, traffic lights and signs; official page states CC0.
- [Kenney City Kit (Roads) download page](https://kenney-assets.itch.io/city-kit-roads) — includes glTF and other model formats; page states CC0.
- [Quaternius Downtown City MegaKit](https://quaternius.com/packs/downtowncitymegakit.html) — modular urban blockout kit; verify the current pack licence and free-tier contents before download.

Use these to establish scale and modular placement. Replace generic storefronts and road dressing with Dhaka-specific designs.

## Vehicles

- [Out on Parole original passenger car reference](https://sketchfab.com/3d-models/20f9af9b8a404d5cb022ac6fe87f21f5) — original README credits comrade1280 under CC BY 4.0. Preserve attribution and verify the model's current page terms before reusing.
- [Kenney Car Kit](https://kenney.nl/assets/car-kit) — use as a prototype vehicle source only after checking the pack page licence.
- Bangladesh CNG, cycle rickshaw, battery rickshaw, local bus, microbus and motorcycle: create original project-specific models or use individually verified assets. Do not substitute an unrelated generic vehicle and label it a Dhaka CNG/rickshaw.

## Realistic environment materials and lighting

- [Poly Haven](https://polyhaven.com/) — all HDRIs, textures and 3D models are stated by Poly Haven to be CC0.
- [Poly Haven licence](https://polyhaven.com/license)
- [Poly Haven textures](https://polyhaven.com/textures)
- [Poly Haven HDRIs](https://polyhaven.com/hdris)
- [Poly Haven models](https://polyhaven.com/models)

Use PBR maps where available: base color, normal, roughness, ambient occlusion and displacement/height when performance allows. Generate mobile texture variants at reduced resolution.

## Audio

- [Kenney RPG Audio](https://kenney.nl/assets/rpg-audio) — footsteps/foley pack; official pack page should be checked for current CC0 terms.
- [Kenney UI Audio](https://kenney.nl/assets/ui-audio) — UI feedback; official pack page states CC0.
- [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds) — UI sound pack; official pack page states CC0.
- [OpenGameArt](https://opengameart.org/) — every sound must be checked individually. Record creator, exact page URL, licence badge and any attribution wording before import.

For authentic Dhaka ambience, record original traffic, market, rickshaw bell, CNG engine, rain and public-space sounds, or use individually licensed recordings. Do not assume a whole OpenGameArt category is CC0.

## Import rules

1. Download from the creator's own page.
2. Keep the original archive in a local source-archive folder outside the deployed web root.
3. Record exact pack version, download date, creator, URL, licence and attribution in `ASSET_MANIFEST.md`.
4. Import glTF/GLB into the game, then optimise geometry, texture dimensions, draw calls and animation clips.
5. Keep source assets separate from game-ready exports.
6. Do not commit huge original archives or paid-tier files.
7. Only mark assets as integrated after the actual files exist and have been tested in the game.

## Current integration status

The GitHub integration used for this update can create and update text files, but cannot upload binary ZIP/GLB/PNG/OGG assets. Therefore this commit adds the asset intake structure and verified source catalogue, not the downloadable model/audio binaries. The game still needs the assets downloaded and imported locally before they appear in gameplay.
