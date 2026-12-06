# GTA DHAKA Web Prototype

Three.js browser-playable open-world Dhaka game prototype for desktop and Android browsers.

## Development

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Build for hosting:

```bash
npm run build
```

The production site is generated in `dist/`.

## Controls
- PC: WASD / arrows to move, Shift to run, mouse to look, R to reset.
- Android: touch joystick, RUN and LOOK buttons.

## Status
Version 0.1 is a greybox prototype with procedural placeholder buildings and a temporary player. Real Dhaka map data, optimized GLB assets, vehicles, NPCs, missions and Bangla voice systems are planned milestones.

Check licences for all third-party assets and data. OpenStreetMap data requires ODbL attribution and compliance.


## Vehicle integration (Alpha 0.2)
- Added a reusable GLTFLoader-based sedan loader in `src/systems/vehicle-loader.js`.
- Press **E** near the parked sedan to enter or exit.
- WASD / arrow keys control the car while driving.
- If the GLB is not present, the game creates a procedural fallback sedan.
- To use the supplied model, copy `generic-passenger-car-pack.glb` to `public/assets/vehicles/generic-passenger-car-pack.glb`. The large binary model is distributed separately and is not committed to this source update.
