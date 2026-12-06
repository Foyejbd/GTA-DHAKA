import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';

const ROAD = 38;
const SIGNAL_CYCLE = 20;
const PEDESTRIAN_MODEL_URL = '/assets/characters/ual1-standard.glb';
const SIDEWALK_TRAFFIC_RADIUS_SQ = 16;
const CROSSING_TRAFFIC_RADIUS_SQ = 30.25;
const skinColors = [0xb97855, 0x8d5a42, 0xd09a70, 0x9b684e];
const shirtColors = [0x285b83, 0x9c3d32, 0x3d754f, 0xb18a36, 0x5b4b78, 0x3b4148];
const material = color => new THREE.MeshStandardMaterial({ color, roughness: 0.88 });

function signalPhase(time, axis, offset) {
  const t = ((time + offset + (axis === 'z' ? 10 : 0)) % SIGNAL_CYCLE + SIGNAL_CYCLE) % SIGNAL_CYCLE;
  if (t < 8) return 'green';
  if (t < 10) return 'amber';
  return 'red';
}

function makePerson(index) {
  const root = new THREE.Group();
  const skin = material(skinColors[index % skinColors.length]);
  const shirt = material(shirtColors[index % shirtColors.length]);
  const pants = material(index % 2 ? 0x242b35 : 0x4b4a45);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.48, 4, 7), shirt);
  torso.position.y = 1.05;
  root.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), skin);
  head.position.y = 1.52;
  root.add(head);

  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.38, 3, 6), pants);
  const legR = legL.clone();
  legL.position.set(-0.11, 0.48, 0);
  legR.position.set(0.11, 0.48, 0);
  root.add(legL, legR);

  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.32, 3, 6), skin);
  const armR = armL.clone();
  armL.position.set(-0.29, 1.08, 0);
  armR.position.set(0.29, 1.08, 0);
  root.add(armL, armR);

  root.traverse(object => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  return { root, legL, legR, armL, armR };
}

function createSidewalkWalkers(scene, random) {
  const walkers = [];

  for (let i = 0; i < 18; i++) {
    const gx = (i % 5) - 2;
    const gz = (Math.floor(i / 5) % 3) - 1;
    const cx = gx * ROAD;
    const cz = gz * ROAD;
    const left = cx - 14.5;
    const right = cx + 14.5;
    const top = cz - 14.5;
    const bottom = cz + 14.5;
    const route = [
      new THREE.Vector3(left, 0, top),
      new THREE.Vector3(right, 0, top),
      new THREE.Vector3(right, 0, bottom),
      new THREE.Vector3(left, 0, bottom)
    ];

    const person = makePerson(i + 100);
    const routeIndex = i % route.length;
    person.root.position.copy(route[routeIndex]);
    scene.add(person.root);

    walkers.push({
      ...person,
      isSidewalkWalker: true,
      route,
      routeIndex,
      progress: 0,
      speed: 1 + random() * 0.45,
      phase: random() * Math.PI * 2
    });
  }

  return walkers;
}

function loadAnimatedPedestrian(scene, walkers) {
  const loader = new GLTFLoader();

  loader.load(
    PEDESTRIAN_MODEL_URL,
    gltf => {
      const bounds = new THREE.Box3().setFromObject(gltf.scene);
      const size = bounds.getSize(new THREE.Vector3());
      const scale = size.y > 0 ? 1.72 / size.y : 1;

      for (const walker of walkers) {
        const model = cloneSkeleton(gltf.scene);
        model.scale.setScalar(scale);

        const modelBounds = new THREE.Box3().setFromObject(model);
        model.position.y -= modelBounds.min.y;
        model.traverse(object => {
          if (object.isMesh) {
            object.castShadow = true;
            object.receiveShadow = true;
          }
        });

        const oldRoot = walker.root;
        const parent = oldRoot.parent;
        const position = oldRoot.position.clone();
        const rotation = oldRoot.rotation.clone();
        parent?.remove(oldRoot);

        const root = new THREE.Group();
        root.position.copy(position);
        root.rotation.copy(rotation);
        root.add(model);
        parent?.add(root);
        walker.root = root;
        walker.model = model;

        const clips = gltf.animations || [];
        if (clips.length) {
          walker.mixer = new THREE.AnimationMixer(model);
          const walkClip =
            clips.find(clip => clip.name === 'Walk_Loop') ||
            clips.find(clip => /walk|run|locomotion/i.test(clip.name)) ||
            clips[0];
          const jogClip = clips.find(clip => clip.name === 'Jog_Fwd_Loop' || /jog/i.test(clip.name));
          const idleClip =
            clips.find(clip => clip.name === 'Idle_Loop') ||
            clips.find(clip => /idle|stand/i.test(clip.name));
          walker.walkAction = walker.mixer.clipAction(walkClip);
          walker.jogAction = jogClip ? walker.mixer.clipAction(jogClip) : null;
          walker.idleAction = idleClip ? walker.mixer.clipAction(idleClip) : null;

          if (walker.state === 'crossing' || walker.isSidewalkWalker) {
            walker.walkAction.play();
          } else {
            walker.idleAction?.play();
          }
        }
      }
    },
    undefined,
    error => console.info(
      'Optional pedestrian GLB unavailable; procedural pedestrians remain active.',
      error
    )
  );
}

function isTrafficNear(traffic, position, radiusSquared) {
  return Boolean(traffic?.fleet?.some(vehicle => {
    const vehiclePosition = vehicle.position || vehicle.root?.position;
    if (!vehiclePosition) return false;
    const dx = vehiclePosition.x - position.x;
    const dz = vehiclePosition.z - position.z;
    return dx * dx + dz * dz < radiusSquared;
  }));
}

function animateFallbackWalker(walker, time, strideRate = 8) {
  if (!walker.legL) return;
  const stride = Math.sin(time * strideRate + walker.phase) * 0.42;
  walker.legL.rotation.x = stride;
  walker.legR.rotation.x = -stride;
  walker.armL.rotation.x = -stride * 0.5;
  walker.armR.rotation.x = stride * 0.5;
}

export function createDhakaPedestrians(scene, traffic) {
  const walkers = [];
  let seed = 90317;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let gx = -2; gx <= 2; gx++) {
    for (let gz = -2; gz <= 2; gz++) {
      if ((gx + gz) % 2 !== 0) continue;

      for (let n = 0; n < 2; n++) {
        const crossingAxis = n === 0 ? 'x' : 'z';
        const person = makePerson(walkers.length);
        const offset = ((gx * 17 + gz * 29 + 90) % SIGNAL_CYCLE + SIGNAL_CYCLE) % SIGNAL_CYCLE;
        const sign = random() < 0.5 ? -1 : 1;
        const along = random() < 0.5 ? -1 : 1;
        const junctionX = gx * ROAD;
        const junctionZ = gz * ROAD;

        const start = crossingAxis === 'x'
          ? new THREE.Vector3(junctionX + along * 5.8, 0, junctionZ - sign * 9.2)
          : new THREE.Vector3(junctionX - sign * 9.2, 0, junctionZ + along * 5.8);
        const end = crossingAxis === 'x'
          ? new THREE.Vector3(start.x, 0, junctionZ + sign * 9.2)
          : new THREE.Vector3(junctionX + sign * 9.2, 0, start.z);

        person.root.position.copy(start);
        scene.add(person.root);
        walkers.push({
          ...person,
          crossingAxis,
          offset,
          sign,
          junctionX,
          junctionZ,
          state: 'waiting',
          wait: random() * 4,
          progress: 0,
          speed: 1.15 + random() * 0.35,
          phase: random() * Math.PI * 2,
          from: start.clone(),
          to: end.clone()
        });
      }
    }
  }

  const sidewalkWalkers = createSidewalkWalkers(scene, random);
  loadAnimatedPedestrian(scene, [...walkers, ...sidewalkWalkers]);

  return {
    walkers,
    sidewalkWalkers,

    update(dt, time) {
      for (const walker of sidewalkWalkers) {
        walker.mixer?.update(dt);
        const from = walker.route[walker.routeIndex];
        const nextIndex = (walker.routeIndex + 1) % walker.route.length;
        const to = walker.route[nextIndex];

        if (!isTrafficNear(traffic, walker.root.position, SIDEWALK_TRAFFIC_RADIUS_SQ)) {
          walker.progress += walker.speed * dt / 29;
          if (walker.progress >= 1) {
            walker.progress = 0;
            walker.routeIndex = nextIndex;
          }

          walker.root.position.lerpVectors(from, to, walker.progress);
          const direction = to.clone().sub(from);
          walker.root.rotation.y = Math.atan2(direction.x, direction.z);
          animateFallbackWalker(walker, time);
          const desiredAction = walker.speed > 1.38 ? walker.jogAction : walker.walkAction;
          const otherAction = desiredAction === walker.jogAction ? walker.walkAction : walker.jogAction;
          if (desiredAction && !desiredAction.isRunning()) {
            otherAction?.fadeOut(0.12);
            walker.idleAction?.fadeOut(0.12);
            desiredAction.reset().fadeIn(0.12).play();
          }
          if (walker.walkAction && !walker.walkAction.isRunning() && !walker.jogAction?.isRunning()) {
            walker.idleAction?.stop();
            walker.walkAction.reset().play();
          }
        } else if (walker.walkAction?.isRunning() || walker.jogAction?.isRunning()) {
          walker.walkAction.fadeOut(0.15);
          walker.jogAction?.fadeOut(0.15);
          walker.idleAction?.reset().fadeIn(0.15).play();
        }
      }

      for (const walker of walkers) {
        walker.mixer?.update(dt);
        const canCross = signalPhase(time, walker.crossingAxis, walker.offset) === 'red';

        if (walker.state === 'waiting') {
          walker.wait = Math.max(0, walker.wait - dt);
          if (walker.wait === 0 && canCross) {
            walker.state = 'crossing';
            walker.progress = 0;
            walker.idleAction?.fadeOut(0.15);
            walker.walkAction?.reset().fadeIn(0.15).play();
          }
          walker.root.position.y = Math.sin(time * 2 + walker.phase) * 0.025;
          continue;
        }

        if (!isTrafficNear(traffic, walker.root.position, CROSSING_TRAFFIC_RADIUS_SQ)) {
          walker.progress = Math.min(1, walker.progress + walker.speed * dt / 18.4);
          walker.root.position.lerpVectors(walker.from, walker.to, walker.progress);
          const direction = walker.to.clone().sub(walker.from);
          walker.root.rotation.y = Math.atan2(direction.x, direction.z);
          animateFallbackWalker(walker, time, 9);
        }

        if (walker.progress >= 1) {
          walker.state = 'waiting';
          walker.wait = 2.5 + (walker.phase % 2);
          walker.walkAction?.fadeOut(0.15);
          walker.jogAction?.fadeOut(0.15);
          walker.idleAction?.reset().fadeIn(0.15).play();
          const previousStart = walker.from.clone();
          walker.from.copy(walker.to);
          walker.to.copy(previousStart);
          walker.progress = 0;
        }
      }
    }
  };
}
