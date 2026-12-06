import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// GLB exported from the Out on Parole / Quaternius character preparation pipeline.
export const OUTONPAROLE_PLAYER_URL = '/assets/characters/outonparole-player.glb';

export async function loadOutOnParolePlayer(playerRoot) {
  const gltf = await new GLTFLoader().loadAsync(OUTONPAROLE_PLAYER_URL);
  const model = gltf.scene;
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  model.scale.setScalar(size.y > 0 ? 1.8 / size.y : 1);
  const scaledBounds = new THREE.Box3().setFromObject(model);
  model.position.y -= scaledBounds.min.y;
  model.traverse(object => {
    if (object.isMesh) {
      object.castShadow = false;
      object.receiveShadow = false;
    }
  });

  // Keep the temporary player visible until the actual character loads.
  playerRoot.children.forEach(child => { child.visible = false; });
  playerRoot.add(model);

  const mixer = new THREE.AnimationMixer(model);
  const clips = gltf.animations || [];
  const find = (exact, pattern) => clips.find(c => c.name === exact) || clips.find(c => pattern.test(c.name));
  const idle = find('Idle_Loop', /idle|stand/i);
  const walk = find('Walk_Loop', /walk/i);
  const jog = find('Jog_Fwd_Loop', /jog|run/i);
  const actions = {
    idle: idle ? mixer.clipAction(idle) : null,
    walk: walk ? mixer.clipAction(walk) : null,
    jog: jog ? mixer.clipAction(jog) : null
  };
  let current = null;
  const play = name => {
    const next = actions[name] || actions.idle || actions.walk;
    if (!next || next === current) return;
    next.reset().fadeIn(0.16).play();
    current?.fadeOut(0.16);
    current = next;
  };
  play('idle');
  return {
    update(dt, moving, sprinting) {
      play(moving ? (sprinting ? 'jog' : 'walk') : 'idle');
      mixer.update(Math.min(dt, 0.05));
    }
  };
}
