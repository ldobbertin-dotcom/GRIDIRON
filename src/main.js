
import * as THREE from 'three';
import './style.css';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101a2a);
scene.fog = new THREE.Fog(0x101a2a, 90, 230);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);

camera.position.set(0, 9, 18);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x263b25, 2));

const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.position.set(-30, 55, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

// Stadium lighting
for (const x of [-48, 48]) {
  for (const z of [-35, 35]) {
    const light = new THREE.PointLight(0xe6f2ff, 180, 95);
    light.position.set(x, 28, z);
    scene.add(light);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.4, 28, 8),
      new THREE.MeshStandardMaterial({ color: 0x30343a })
    );
    pole.position.set(x, 14, z);
    scene.add(pole);
  }
}

// Field
const field = new THREE.Mesh(
  new THREE.BoxGeometry(53.3, 0.4, 110),
  new THREE.MeshStandardMaterial({
    color: 0x237d36,
    roughness: 0.9
  })
);
field.position.y = -0.2;
field.receiveShadow = true;
scene.add(field);

// Yard lines
for (let z = -50; z <= 50; z += 5) {
  const line = new THREE.Mesh(
    new THREE.BoxGeometry(53.3, 0.025, 0.12),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  line.position.set(0, 0.015, z);
  scene.add(line);
}

// Sidelines
for (const x of [-26.5, 26.5]) {
  const line = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.03, 110),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  line.position.set(x, 0.02, 0);
  scene.add(line);
}

// End zones
for (const z of [-53, 53]) {
  const endzone = new THREE.Mesh(
    new THREE.BoxGeometry(53.3, 0.05, 7),
    new THREE.MeshStandardMaterial({ color: 0x183c91 })
  );
  endzone.position.set(0, 0.04, z);
  scene.add(endzone);
}

// Stands
function makeStand(x, z, width, depth) {
  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(width, 12, depth),
    new THREE.MeshStandardMaterial({
      color: 0x303b50,
      roughness: 0.8
    })
  );
  stand.position.set(x, 6, z);
  stand.castShadow = true;
  scene.add(stand);

  const rows = 5;
  for (let i = 0; i < rows; i++) {
    const row = new THREE.Mesh(
      new THREE.BoxGeometry(width - i * 2, 0.5, depth - 2),
      new THREE.MeshStandardMaterial({
        color: i % 2 ? 0x46536b : 0x35435c
      })
    );
    row.position.set(x, 2 + i * 2.1, z);
    scene.add(row);
  }
}

makeStand(0, -65, 90, 16);
makeStand(0, 65, 90, 16);
makeStand(-38, 0, 15, 105);
makeStand(38, 0, 15, 105);

// Player creator
function createPlayer(color, x, z) {
  const player = new THREE.Group();

  const jersey = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.65
  });

  const pants = new THREE.MeshStandardMaterial({
    color: 0x20242c
  });

  const skin = new THREE.MeshStandardMaterial({
    color: 0xb77c53
  });

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 1.1, 0.5),
    jersey
  );
  torso.position.y = 1.65;
  player.add(torso);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 16, 16),
    skin
  );
  head.position.y = 2.45;
  player.add(head);

  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0x171d2b })
  );
  helmet.position.y = 2.53;
  player.add(helmet);

  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.85, 0.35),
      pants
    );
    leg.position.set(side * 0.23, 0.7, 0);
    player.add(leg);
    legs.push(leg);

    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.85, 0.3),
      jersey
    );
    arm.position.set(side * 0.57, 1.65, 0);
    player.add(arm);
  }

  player.position.set(x, 0, z);
  player.userData.legs = legs;
  player.userData.speed = 0;
  player.userData.arms = player.children.slice(5);

  player.traverse(obj => {
    if (obj.isMesh) {
      obj.castShadow = true;
    }
  });

  scene.add(player);
  return player;
}

// Teams
const players = [];

const user = createPlayer(0xe8e8e8, 0, 20);
players.push(user);

const receivers = [
  createPlayer(0xe8e8e8, -10, 12),
  createPlayer(0xe8e8e8, 10, 12),
  createPlayer(0xe8e8e8, -17, 8),
  createPlayer(0xe8e8e8, 17, 8)
];

const defenders = [
  createPlayer(0xd52b35, -9, -1),
  createPlayer(0xd52b35, 9, -1),
  createPlayer(0xd52b35, -3, -5),
  createPlayer(0xd52b35, 3, -5),
  createPlayer(0xd52b35, -16, -8),
  createPlayer(0xd52b35, 16, -8),
  createPlayer(0xd52b35, -11, -14),
  createPlayer(0xd52b35, 11, -14),
  createPlayer(0xd52b35, -4, -17),
  createPlayer(0xd52b35, 4, -17),
  createPlayer(0xd52b35, 0, -20)
];

players.push(...receivers, ...defenders);

// Football
const ball = new THREE.Mesh(
  new THREE.SphereGeometry(0.25, 16, 12),
  new THREE.MeshStandardMaterial({ color: 0x8b451e })
);
ball.scale.set(1.5, 0.7, 0.7);
ball.position.set(0, 2, 19);
scene.add(ball);

// Controls
const keys = {};
let yaw = 0;
let pitch = 0;
let pointerLocked = false;
let ballHeld = true;
let ballVelocity = new THREE.Vector3();

window.addEventListener('keydown', e => {
  keys[e.code] = true;
});

window.addEventListener('keyup', e => {
  keys[e.code] = false;
});

renderer.domElement.addEventListener('click', () => {
  if (!pointerLocked) {
    renderer.domElement.requestPointerLock();
  }
});

document.addEventListener('pointerlockchange', () => {
  pointerLocked = document.pointerLockElement === renderer.domElement;
});

document.addEventListener('mousemove', e => {
  if (!pointerLocked) return;

  yaw -= e.movementX * 0.002;
  pitch -= e.movementY * 0.002;
  pitch = THREE.MathUtils.clamp(pitch, -0.5, 0.7);
});

function throwBall() {
  if (!ballHeld) return;

  ballHeld = false;
  const direction = new THREE.Vector3(
    -Math.sin(yaw),
    0.15,
    -Math.cos(yaw)
  ).normalize();

  ballVelocity.copy(direction.multiplyScalar(30));
}

window.addEventListener('keydown', e => {
  if (e.code === 'KeyF') {
    throwBall();
  }
});

// Game loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);

  const forward = new THREE.Vector3(
    -Math.sin(yaw), 0, -Math.cos(yaw)
  );

  const right = new THREE.Vector3(
    Math.cos(yaw), 0, -Math.sin(yaw)
  );

  const movement = new THREE.Vector3();

  if (keys.KeyW) movement.add(forward);
  if (keys.KeyS) movement.sub(forward);
  if (keys.KeyD) movement.add(right);
  if (keys.KeyA) movement.sub(right);

  if (movement.lengthSq() > 0) {
    movement.normalize();

    const speed = keys.Space ? 13 : 7;
    user.position.addScaledVector(movement, speed * dt);

    user.rotation.y = Math.atan2(
      movement.x, movement.z
    );

    user.userData.speed = speed;
  } else {
    user.userData.speed = 0;
  }

  user.position.x = THREE.MathUtils.clamp(user.position.x, -25, 25);
  user.position.z = THREE.MathUtils.clamp(user.position.z, -53, 53);

  // Player animations
  const t = performance.now() * 0.012;

  for (const player of players) {
    const speed = player === user ? user.userData.speed : 2;
    const swing = Math.sin(t * speed * 0.5) * 0.5;

    player.userData.legs[0].rotation.x = swing;
    player.userData.legs[1].rotation.x = -swing;

    player.children[5].rotation.x = -swing;
    player.children[6].rotation.x = swing;
  }

  // Football follows QB
  if (ballHeld) {
    ball.position.set(
      user.position.x + 0.35,
      2,
      user.position.z - 0.35
    );
  } else {
    ball.position.addScaledVector(ballVelocity, dt);
    ballVelocity.y -= 9.8 * dt;
    ball.rotation.x += dt * 9;
  }

  // Defenders pursue the player
  for (let i = 0; i < defenders.length; i++) {
    const defender = defenders[i];

    const target = user.position.clone();
    target.x += (i % 2 === 0 ? -2 : 2);

    const direction = target.sub(defender.position);

    if (direction.length() > 1.8) {
      direction.normalize();
      defender.position.addScaledVector(direction, 2.5 * dt);
      defender.rotation.y = Math.atan2(
        direction.x, direction.z
      );
    }
  }

  // Camera follows QB
  const cameraOffset = new THREE.Vector3(
    Math.sin(yaw) * 13,
    7 - pitch * 3,
    Math.cos(yaw) * 13
  );

  camera.position.lerp(
    user.position.clone().add(cameraOffset),
    0.09
  );

  camera.lookAt(
    user.position.x,
    user.position.y + 1.4,
    user.position.z
  );

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();

