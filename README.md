# GTA DHAKA — Dhanmondi Environment Alpha 0.9

Three.js browser prototype for PC and Android browsers. This milestone adds a Bangladesh-inspired mixed-traffic layer to the procedural Dhanmondi district.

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

## Traffic milestone
- Procedural CNG auto-rickshaw, cycle rickshaw, battery/e-rickshaw and city bus prototypes.
- Mixed traffic fleet with different vehicle sizes and speeds.
- 3-phase traffic lights (red, amber, green) at generated junctions.
- Zebra pedestrian crossing markings at junctions.
- Basic signal-aware stopping behaviour for prototype traffic.
- Existing player controller, passenger sedan, pedestrians and mission marker remain in the prototype.

## 3D asset generated
A single Bangladesh-style green CNG auto-rickshaw model was generated using the connected Image to 3D service (Trellis 2 Pro). Download it here:
https://models.imageto3dapp.com/models/IIfJO7nsUvNt_5KHR1qU1g.glb

The model has **not yet been committed into this repository** because the runtime could not retrieve the binary file. Download it and place it at `public/assets/vehicles/bangladesh-cng.glb` before integration. The current traffic fleet uses procedural meshes, so the game remains playable without that GLB.



## Dhanmondi environment upgrade
The procedural streetscape adds:
- Bangla/English shopfronts for pharmacy, mobile accessories, tea, grocery, stationery, restaurant, mobile recharge and fruit shops.
- Roadside tea stalls with kettle, cups, jars, counter, canopy and stools.
- Textured shop awnings, display counters and signboards rendered with browser canvas.
- Footpath paving seams, tactile paving strips, curb/drain details and roadside bins.
- Streetlights with warm point lights, utility poles and overhead cable runs.
- Bengali neighborhood/road signs and roadside tree guards.

The streetscape is inspired by the mixed residential-retail character documented around Dhanmondi Road 27, including pharmacies, bookshops, restaurants, electronics/mobile shops, tea stalls and juice bars. It is a procedural interpretation, not a geospatially accurate reconstruction. References: [Dhanmondi retail study](https://www.scirp.org/pdf/oalibj_2022090915183694.pdf) and [Dhaka neighborhood retailing study](https://www.bip.org.bd/admin/uploads/member-publication/2021/MP--86fbfb4889f8fbfb4889f8fbfb4889f8.pdf).

## Optional animated pedestrian model
The game looks for this file:

`public/assets/characters/dhaka-pedestrian.glb`

The GLB should contain:
- One humanoid character with a working skeleton.
- Embedded animation clips. A clip name containing `walk`, `run` or `locomotion` is used for walking; a clip containing `idle` or `stand` is used while waiting.
- Y-up orientation, with the character standing upright.

The model is optional. If it is absent or fails to load, the procedural pedestrians remain active.

A suitable CC0 starting point is [Quaternius Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html), which provides rigged humanoid models. The base-character pack itself is not an animation pack. The [Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) provides separate humanoid animation clips; they must be exported/retargeted onto a compatible character and combined into a GLB before this game can use them directly. Check the creator's pack pages and license when downloading. <https://quaternius.com/packs/universalbasecharacters.html>

## Important limitations
This is a playable prototype, not a finished realistic city simulation.
- The district and new streetscape are procedural and Dhaka-inspired, not a geospatially accurate Dhanmondi map. Signboard Bengali text depends on a Bengali-capable font being available on the device.
- Traffic routes are simple loops, not a complete lane graph. Junction timing is illustrative and does not yet implement full signal phases per approach.
- Vehicles do not yet have collision avoidance, realistic suspension, passenger animations, honking logic or pathfinding.
- The optional animated GLB pipeline is implemented, but no character GLB is bundled yet. Without that file, pedestrians remain procedural placeholders.\n- Sidewalk walkers use simple rectangular waypoint loops, not navigation-mesh pathfinding.\n- Pedestrian AI is limited to selected zebra crossings; it is not city-wide sidewalk pathfinding or a complete collision-avoidance system.
- CNG/rickshaw/bus models are procedural placeholders until dedicated licensed GLB assets are integrated.
- The generated CNG GLB is a single object. Image-to-3D is suitable for one object per generation, not a full multi-vehicle street scene in one pass.
- Native Android APK packaging, save/load, story missions, combat, police, voice acting and multiplayer remain future work.

## Next steps
1. Integrate the generated CNG GLB and create separate 3D assets for cycle rickshaw, battery rickshaw and bus.
2. Replace loop traffic with a lane graph and junction signal controller.
3. Add pedestrian pathfinding, crossing phases and collision avoidance.
4. Replace procedural district blocks with licensed Dhanmondi map/building data and proper attribution.
5. Profile and tune for low-end Android devices.
