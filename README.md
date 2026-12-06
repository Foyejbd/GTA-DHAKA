# GTA DHAKA — Dhanmondi Environment Alpha 1.0

Three.js browser prototype for PC and Android browsers. The project includes a procedural Dhaka-inspired district, mixed traffic, pedestrian crossing behaviour and a Dhanmondi-style streetscape.

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Build and preview:

```bash
npm run build
npm run preview
```

## Controls

- WASD / arrow keys: walk or drive
- Mouse: camera look
- E: enter / exit the sedan
- Shift: sprint
- R: reset player position
- Android: on-screen joystick and action buttons

## Traffic and environment

- Procedural CNG auto-rickshaw, cycle rickshaw, battery/e-rickshaw and city bus prototypes.
- Mixed traffic fleet with different vehicle sizes and speeds.
- Traffic wheels rotate while vehicles move; signal approaches use gradual braking and acceleration instead of instant stopping.
- 3-phase traffic lights and signal-aware stopping behaviour at generated junctions.
- Zebra pedestrian crossings and selected signal-aware crossing pedestrians.
- Bangla/English shopfronts for pharmacy, mobile accessories, tea, grocery, stationery, restaurant, mobile recharge and fruit shops.
- Roadside tea stalls with kettle, cups, jars, counter, canopy and stools.
- Footpath paving seams, tactile paving strips, curb/drain details and roadside bins.
- Streetlights, utility poles, overhead cables, Bengali neighborhood signs and roadside tree guards.

The streetscape is a procedural interpretation of Dhanmondi's mixed residential-retail character, not a geospatially accurate reconstruction.

## Out on Parole player character

The player loader accepts a prepared Quaternius male character exported from the Out on Parole pipeline at `public/assets/characters/outonparole-player.glb`. Include the `Idle_Loop`, `Walk_Loop`, and `Jog_Fwd_Loop` clips for idle, walking, and sprint animation. The loader scales the model to approximately 1.8 m and disables character shadow casting for better mobile performance. If the GLB is missing, the temporary player remains visible. The Out on Parole repository contains the preparation code, not the finished GLB binary. Its `tools/prep_chars.py` requires the separately downloaded Universal Base Characters Standard and Universal Animation Library packs.

## Animated pedestrian asset setup

The pedestrian loader now targets the supplied Quaternius Universal Animation Library model:

`public/assets/characters/ual1-standard.glb`

To enable it:

1. Extract `Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb` from the uploaded Universal Animation Library archive.
2. Copy the file into the project at `public/assets/characters/ual1-standard.glb`.
3. Run `npm run dev` and check the pedestrians in the browser.

The loader prefers the exact `Walk_Loop` and `Idle_Loop` animation clips, with name-based fallbacks. The GLB is optional. If the file is absent or fails to load, the procedural pedestrians remain active.

**Important:** the Universal Animation Library GLB includes its own animated character mesh and rig. It is used as a complete animated pedestrian placeholder. The separate Universal Base Characters models are rigged characters but do not include animation clips in the supplied glTF files. They cannot simply be swapped into this loader without skeleton retargeting and testing.

Both uploaded Quaternius packs state CC0 1.0 in their included license files. Keep the original license files with your asset archive for your records.

## Other optional assets

The pedestrian system can fall back to procedural characters if the animation GLB is not installed.

The traffic loader supports optional GLB replacements for three vehicle types. Place your models at these exact paths:

- CNG: `public/assets/vehicles/dhaka-cng.glb`
- Cycle rickshaw: `public/assets/vehicles/dhaka-cycle-rickshaw.glb`
- Battery/e-rickshaw: `public/assets/vehicles/dhaka-battery-rickshaw.glb`

Each model is scaled to a compact vehicle footprint and replaces only its matching procedural vehicles after loading. Missing or invalid files leave that vehicle type's procedural fleet active. The GLB should face forward along its local negative Z axis, with the wheels and body included in one scene. Make sure you have permission to use and redistribute any model you add.

## Important limitations

This is a playable prototype, not a finished realistic city simulation.

- The district and streetscape are procedural and Dhaka-inspired, not a geospatially accurate Dhanmondi map.
- Bengali signboard rendering depends on a Bengali-capable font being available on the device.
- Traffic routes are simple loops, not a complete lane graph. Junction timing is illustrative.
- Vehicles do not yet have full collision avoidance, realistic suspension, passenger animations, honking logic or pathfinding.
- Sidewalk walkers use simple rectangular waypoint loops, not navigation-mesh pathfinding.
- Pedestrian AI is limited to selected zebra crossings and does not provide city-wide sidewalk navigation.
- CNG, rickshaw and bus models remain procedural placeholders until dedicated 3D assets are integrated.
- Native Android APK packaging, save/load, story missions, combat, police, voice acting and multiplayer remain future work.

## Next steps

1. Test the animated pedestrian GLB in the live browser build.
2. Retarget the animation library to the separate Universal Base Characters if distinct character appearances are required.
3. Add vehicle wheel animation and more realistic acceleration/braking to the mixed traffic fleet.
4. Replace loop traffic with a lane graph and more complete junction signal control.
5. Profile and tune for low-end Android devices.
