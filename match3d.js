import * as THREE from 'https://esm.sh/three@0.180.0';
import { OrbitControls } from 'https://esm.sh/three@0.180.0/examples/jsm/controls/OrbitControls.js';

export async function create3DMatch(container, options = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8aa8bd);
  scene.fog = new THREE.FogExp2(0x8aa8bd, 0.0026);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 360);
  const defaultCamPos = new THREE.Vector3(-12, 34, 46);
  const defaultTarget = new THREE.Vector3(4, 0.5, 0);
  camera.position.copy(defaultCamPos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.setClearColor(0x8aa8bd);

  container.replaceChildren(renderer.domElement);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.target.copy(defaultTarget);
  controls.minDistance = 22;
  controls.maxDistance = 95;
  controls.maxPolarAngle = Math.PI * 0.45;
  controls.minPolarAngle = 0.24;

  scene.add(new THREE.HemisphereLight(0xe6f1fa, 0x223826, 1.45));
  const sun = new THREE.DirectionalLight(0xfff6e5, 2.35);
  sun.position.set(-28, 52, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -52;
  sun.shadow.camera.right = 52;
  sun.shadow.camera.top = 52;
  sun.shadow.camera.bottom = -52;
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.025;
  scene.add(sun);

  const mat = (color, roughness = 0.78, metalness = 0.04) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const surroundGround = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 200),
    mat(0x173152, 0.92, 0.05)
  );
  surroundGround.rotation.x = -Math.PI / 2;
  surroundGround.position.y = -0.14;
  surroundGround.receiveShadow = true;
  scene.add(surroundGround);

  const runOff = new THREE.Mesh(
    new THREE.BoxGeometry(78, 0.14, 55),
    mat(0x1c3d69, 0.88, 0.05)
  );
  runOff.position.set(0, -0.06, 0);
  runOff.receiveShadow = true;
  scene.add(runOff);

  const pitch = new THREE.Group();
  scene.add(pitch);

  const grassBase = new THREE.Mesh(new THREE.PlaneGeometry(68, 46), mat(0x2d763c, 0.86, 0));
  grassBase.rotation.x = -Math.PI / 2;
  grassBase.receiveShadow = true;
  pitch.add(grassBase);

  for (let i = 0; i < 12; i++) {
    const stripe = new THREE.Mesh(
      new THREE.PlaneGeometry(68 / 12, 46),
      mat(i % 2 === 0 ? 0x348244 : 0x296e37, 0.86, 0)
    );
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(-34 + (68 / 12) * (i + 0.5), 0.012, 0);
    stripe.receiveShadow = true;
    pitch.add(stripe);
  }

  const whiteLineMat = new THREE.MeshStandardMaterial({ color: 0xf4f7f4, roughness: 0.6 });
  function line(x1, z1, x2, z2, width = 0.09) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(dx, dz), 0.025, width), whiteLineMat);
    mesh.rotation.y = -Math.atan2(dz, dx);
    mesh.position.set((x1 + x2) / 2, 0.028, (z1 + z2) / 2);
    pitch.add(mesh);
  }
  function rect(x1, z1, x2, z2) {
    line(x1, z1, x2, z1);
    line(x2, z1, x2, z2);
    line(x2, z2, x1, z2);
    line(x1, z2, x1, z1);
  }

  rect(-33.7, -22.7, 33.7, 22.7);
  line(0, -22.7, 0, 22.7);

  const centerCircle = new THREE.Mesh(new THREE.RingGeometry(9.08, 9.2, 96), whiteLineMat);
  centerCircle.rotation.x = -Math.PI / 2;
  centerCircle.position.y = 0.03;
  pitch.add(centerCircle);

  for (const [x, z] of [[0, 0], [-27, 0], [27, 0]]) {
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), whiteLineMat);
    dot.rotation.x = -Math.PI / 2;
    dot.position.set(x, 0.032, z);
    pitch.add(dot);
  }

  rect(-33.7, -9.2, -22.5, 9.2);
  rect(22.5, -9.2, 33.7, 9.2);
  rect(-33.7, -4.1, -28.1, 4.1);
  rect(28.1, -4.1, 33.7, 4.1);

  for (const side of [-1, 1]) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(9.15, 0.05, 6, 64, Math.PI * 0.72), whiteLineMat);
    arc.rotation.x = Math.PI / 2;
    arc.rotation.z = side === -1 ? Math.PI * 0.14 : Math.PI + Math.PI * 0.14;
    arc.position.set(side * 27, 0.03, 0);
    pitch.add(arc);
  }

  const boardPalette = [0x6d35d9, 0x182b49, 0x204d78, 0x5628b8];
  for (const zSide of [-24.4, 24.4]) {
    for (let i = -3; i <= 3; i++) {
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(9.2, 0.9, 0.36),
        mat(boardPalette[(Math.abs(i) + (zSide < 0 ? 0 : 1)) % boardPalette.length], 0.42, 0.18)
      );
      board.position.set(i * 9.8, 0.45, zSide);
      board.castShadow = true;
      scene.add(board);
    }
  }
  for (const xSide of [-35.4, 35.4]) {
    for (let i = -2; i <= 2; i++) {
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.9, 9.4),
        mat(boardPalette[(Math.abs(i) + 1) % boardPalette.length], 0.42, 0.18)
      );
      board.position.set(xSide, 0.45, i * 9.8);
      board.castShadow = true;
      scene.add(board);
    }
  }

  const goalPostMat = mat(0xf8faf8, 0.28, 0.25);
  for (const gx of [-34.05, 34.05]) {
    const inward = gx < 0 ? 1 : -1;
    for (const z of [-3.66, 3.66]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 2.44, 16), goalPostMat);
      post.position.set(gx, 1.22, z);
      post.castShadow = true;
      scene.add(post);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 7.32, 16), goalPostMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(gx, 2.44, 0);
    bar.castShadow = true;
    scene.add(bar);

    const netMat = new THREE.LineBasicMaterial({ color: 0xf4f7f5, transparent: true, opacity: 0.55 });
    const points = [];
    for (let y = 0.12; y <= 2.42; y += 0.24) {
      points.push(new THREE.Vector3(gx + inward * 2.15, y, -3.66), new THREE.Vector3(gx + inward * 2.15, y, 3.66));
    }
    for (let z = -3.66; z <= 3.67; z += 0.36) {
      points.push(new THREE.Vector3(gx + inward * 2.15, 0.12, z), new THREE.Vector3(gx + inward * 2.15, 2.42, z));
    }
    for (const z of [-3.66, 3.66]) {
      points.push(
        new THREE.Vector3(gx, 0.12, z), new THREE.Vector3(gx + inward * 2.15, 0.12, z),
        new THREE.Vector3(gx, 2.42, z), new THREE.Vector3(gx + inward * 2.15, 2.42, z)
      );
    }
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points), netMat));
  }

  const tierBaseMat = mat(0x283542, 0.9);
  const tierTrimMat = mat(0x1b3f6e, 0.82);
  const seatRowMats = [0x213a59, 0x2a4b73, 0xc9a227, 0x335a87, 0xd8d5cc].map(c => mat(c, 0.88));

  function buildTieredStand(x, z, width, rotationY) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;
    scene.add(group);

    for (let tier = 0; tier < 6; tier++) {
      const y = 0.9 + tier * 1.15;
      const backZ = -tier * 1.65;
      const step = new THREE.Mesh(new THREE.BoxGeometry(width, 1.05, 3.2), tierBaseMat);
      step.position.set(0, y, backZ);
      step.castShadow = true;
      step.receiveShadow = true;
      group.add(step);

      const seatStrip = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.6, 0.35, 1.35),
        seatRowMats[tier % seatRowMats.length]
      );
      seatStrip.position.set(0, y + 0.62, backZ);
      group.add(seatStrip);
    }

    const fascia = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.7, 0.55), tierTrimMat);
    fascia.position.set(0, 7.1, -9.2);
    group.add(fascia);
  }

  buildTieredStand(0, -28.8, 82, 0);
  buildTieredStand(0, 28.8, 82, Math.PI);
  buildTieredStand(-39.5, 0, 58, Math.PI / 2);
  buildTieredStand(39.5, 0, 58, -Math.PI / 2);

  const crowdGeo = new THREE.BoxGeometry(0.18, 0.25, 0.16);
  const crowdPalette = [0xe6e3da, 0x244675, 0xc8a028, 0x3b699e, 0x2b3642, 0xb83743];
  const crowd = new THREE.InstancedMesh(
    crowdGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 }),
    3200
  );
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let crowdIdx = 0;
  let seed = 9091;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const standZones = [
    { x: -37, z: -36.5, w: 74, d: 7.5 },
    { x: -37, z: 36.5, w: 74, d: 7.5 },
    { x: -46.5, z: -26, w: 7.5, d: 52 },
    { x: 46.5, z: -26, w: 7.5, d: 52 }
  ];

  for (const zc of standZones) {
    for (let i = 0; i < 800; i++) {
      const u = rand();
      const v = rand();
      dummy.position.set(
        zc.x + u * zc.w,
        1.7 + v * 5.2,
        zc.z + v * zc.d
      );
      dummy.rotation.y = rand() * Math.PI * 2;
      const sc = 0.68 + rand() * 0.5;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      crowd.setMatrixAt(crowdIdx, dummy.matrix);
      color.setHex(crowdPalette[Math.floor(rand() * crowdPalette.length)]);
      crowd.setColorAt(crowdIdx, color);
      crowdIdx++;
    }
  }
  crowd.count = crowdIdx;
  crowd.instanceMatrix.needsUpdate = true;
  if (crowd.instanceColor) crowd.instanceColor.needsUpdate = true;
  scene.add(crowd);

  const floodMat = new THREE.MeshStandardMaterial({ color: 0xf4f9ff, emissive: 0xdbeeff, emissiveIntensity: 1.7 });
  for (const [fx, fz] of [[-46, -32], [46, -32], [-46, 32], [46, 32]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 18, 10), tierBaseMat);
    pole.position.set(fx, 9, fz);
    pole.castShadow = true;
    scene.add(pole);

    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 0.3), floodMat);
    lightBar.position.set(fx, 18, fz);
    scene.add(lightBar);
  }

  const kitProfiles = {
    arsenal: { shirt: 0xb51f32, sleeve: 0xf2f0e9, shorts: 0xf2f0e9, socks: 0xb51f32, trim: 0xd9a441, away: { shirt: 0xe9dfc8, sleeve: 0xe9dfc8, shorts: 0x243c61, socks: 0xe9dfc8, trim: 0xb51f32 } },
    liverpool: { shirt: 0xb5122b, sleeve: 0xb5122b, shorts: 0xb5122b, socks: 0xb5122b, trim: 0xf2eee7, away: { shirt: 0xe9e5d9, sleeve: 0xe9e5d9, shorts: 0x20252b, socks: 0xe9e5d9, trim: 0xb5122b } },
    mancity: { shirt: 0x65bde5, sleeve: 0x65bde5, shorts: 0xf5f5f0, socks: 0x65bde5, trim: 0x1e3a5f, away: { shirt: 0x222b42, sleeve: 0x222b42, shorts: 0x222b42, socks: 0x222b42, trim: 0x65bde5 } },
    manutd: { shirt: 0xc71932, sleeve: 0xc71932, shorts: 0xf4f2ec, socks: 0x17191c, trim: 0xf4f2ec, away: { shirt: 0x234a91, sleeve: 0x234a91, shorts: 0x234a91, socks: 0x234a91, trim: 0xc71932 } },
    realmadrid: { shirt: 0xf5f3ed, sleeve: 0xf5f3ed, shorts: 0xf5f3ed, socks: 0xf5f3ed, trim: 0xb7a16a, away: { shirt: 0x26334c, sleeve: 0x26334c, shorts: 0x26334c, socks: 0x26334c, trim: 0xf5f3ed } },
    barcelona: { shirt: 0x182b5a, sleeve: 0x182b5a, shorts: 0x182b5a, socks: 0x8f1837, trim: 0xd9a441, away: { shirt: 0xe9c94a, sleeve: 0xe9c94a, shorts: 0x182b5a, socks: 0xe9c94a, trim: 0x182b5a } },
    bayern: { shirt: 0xb81731, sleeve: 0xb81731, shorts: 0xb81731, socks: 0xb81731, trim: 0xf0eee7, away: { shirt: 0xf0eee7, sleeve: 0xf0eee7, shorts: 0xf0eee7, socks: 0xf0eee7, trim: 0xb81731 } },
    dortmund: { shirt: 0xf2d21b, sleeve: 0xf2d21b, shorts: 0x17191c, socks: 0xf2d21b, trim: 0x17191c, away: { shirt: 0x17191c, sleeve: 0x17191c, shorts: 0x17191c, socks: 0x17191c, trim: 0xf2d21b } },
    psg: { shirt: 0x2b3342, sleeve: 0x2b3342, shorts: 0x2b3342, socks: 0x2b3342, trim: 0xc84b5a, away: { shirt: 0xf1efe9, sleeve: 0xf1efe9, shorts: 0xf1efe9, socks: 0xf1efe9, trim: 0x183d85 } },
    inter: { shirt: 0x122b67, sleeve: 0x122b67, shorts: 0x101d43, socks: 0x122b67, trim: 0x1599d0, away: { shirt: 0xe9e7df, sleeve: 0xe9e7df, shorts: 0x122b67, socks: 0xe9e7df, trim: 0x122b67 } },
    milan: { shirt: 0x17191c, sleeve: 0x17191c, shorts: 0x17191c, socks: 0x17191c, trim: 0xc51d36, away: { shirt: 0xf0eee7, sleeve: 0xf0eee7, shorts: 0xf0eee7, socks: 0xf0eee7, trim: 0xc51d36 } },
    juventus: { shirt: 0xf0eee7, sleeve: 0xf0eee7, shorts: 0x17191c, socks: 0xf0eee7, trim: 0x17191c, away: { shirt: 0x202b45, sleeve: 0x202b45, shorts: 0x202b45, socks: 0x202b45, trim: 0xf0eee7 } }
  };

  function selectedKit(team) {
    const key = String(team === 0 ? options.homeClub || 'arsenal' : options.awayClub || 'realmadrid').toLowerCase();
    const profile = kitProfiles[key] || (team === 0
      ? { shirt: 0x2b6cb0, sleeve: 0x2b6cb0, shorts: 0xf4f5f7, socks: 0x2b6cb0, trim: 0x93c5fd }
      : { shirt: 0xf4f5f7, sleeve: 0xf4f5f7, shorts: 0x1f2937, socks: 0xf4f5f7, trim: 0x9ca3af });
    return team === 1 && profile.away ? profile.away : profile;
  }

  const skinTones = [0x7d4c34, 0xb1714d, 0xcf936b, 0x623c2d, 0xdca983];
  function makePlayer(team, x, z, number, role = 'CMF', keeper = false) {
    const root = new THREE.Group();
    root.position.set(x, 0, z);
    scene.add(root);

    const home = team === 0;
    const kit = selectedKit(team);
    const shirtColor = keeper ? (home ? 0x2299c9 : 0xeab308) : kit.shirt;
    const shortsColor = keeper ? 0x1e293b : kit.shorts;
    const sockColor = keeper ? shirtColor : kit.socks;
    const trimColor = kit.trim || 0xffffff;

    const shirtMat = mat(shirtColor, 0.68);
    const sleeveMat = mat(keeper ? shirtColor : kit.sleeve, 0.7);
    const shortsMat = mat(shortsColor, 0.76);
    const sockMat = mat(sockColor, 0.78);
    const trimMat = mat(trimColor, 0.65);
    const bootMat = mat(home ? 0xf1f5f9 : 0x38bdf8, 0.36,
