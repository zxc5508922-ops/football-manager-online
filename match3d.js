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
    const bootMat = mat(home ? 0xf1f5f9 : 0x38bdf8, 0.36, 0.12);
    const skinMat = mat(skinTones[(number * 3 + team) % skinTones.length], 0.76);
    const hairMat = mat([0x1c1714, 0x332218, 0x141414, 0x563c27][number % 4], 0.88);

    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.38, 20),
      new THREE.MeshBasicMaterial({ color: 0x050e07, transparent: true, opacity: 0.36, depthWrite: false })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.02;
    root.add(shadowDisc);

    const upperBody = new THREE.Group();
    upperBody.position.set(0, 0.94, 0);
    upperBody.rotation.x = 0.1;
    root.add(upperBody);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.205, 0.44, 6, 12), shirtMat);
    torso.position.y = 0.34;
    torso.scale.set(1.12, 1.0, 0.74);
    torso.castShadow = true;
    upperBody.add(torso);

    for (const s of [-1, 1]) {
      const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.09), trimMat);
      sideStripe.position.set(s * 0.215, 0.34, 0);
      upperBody.add(sideStripe);
    }

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.128, 16, 14), skinMat);
    head.scale.set(0.88, 1.08, 0.94);
    head.position.set(0, 0.78, 0.03);
    head.castShadow = true;
    upperBody.add(head);

    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.133, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
      hairMat
    );
    hairCap.position.set(0, 0.81, 0.025);
    upperBody.add(hairCap);

    const shortsMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.24, 16), shortsMat);
    shortsMesh.position.y = 0.86;
    shortsMesh.castShadow = true;
    root.add(shortsMesh);

    const limbs = [];
    for (const side of [-1, 1]) {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.25, 0.54, 0);
      upperBody.add(armPivot);

      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.33, 5, 8), sleeveMat);
      arm.position.set(side * 0.015, -0.18, 0.02);
      arm.castShadow = true;
      armPivot.add(arm);

      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.16, 4, 8), skinMat);
      forearm.position.set(side * 0.015, -0.37, 0.06);
      forearm.rotation.x = -0.35;
      armPivot.add(forearm);

      const legPivot = new THREE.Group();
      legPivot.position.set(side * 0.105, 0.78, 0);
      root.add(legPivot);

      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.22, 5, 10), skinMat);
      thigh.position.y = -0.14;
      thigh.castShadow = true;
      legPivot.add(thigh);

      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.066, 10, 8), skinMat);
      knee.position.set(0, -0.28, 0.01);
      legPivot.add(knee);

      const calfSock = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.34, 12), sockMat);
      calfSock.position.y = -0.46;
      calfSock.castShadow = true;
      legPivot.add(calfSock);

      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.085, 0.25), bootMat);
      boot.position.set(0, -0.65, 0.06);
      boot.castShadow = true;
      legPivot.add(boot);

      limbs.push({ armPivot, legPivot });
    }

    return {
      root,
      upperBody,
      limbs,
      baseX: x,
      baseZ: z,
      role,
      phase: number * 1.3 + team * 1.7,
      team,
      keeper,
      sentOff: false,
      targetX: x,
      targetZ: z,
      walkCycle: 0
    };
  }

  const defaultPreset = [
    [-30, 0, 'GK'],
    [-22, -13, 'LB'], [-22, -4.5, 'CB'], [-22, 4.5, 'CB'], [-22, 13, 'RB'],
    [-9, -13, 'LMF'], [-9, -4.5, 'CMF'], [-9, 4.5, 'CMF'], [-9, 13, 'RMF'],
    [5, -5.5, 'CF'], [5, 5.5, 'CF']
  ];
  const homePlayers = defaultPreset.map((p, i) => makePlayer(0, p[0], p[1], i + 1, p[2], i === 0));
  const awayPlayers = defaultPreset.map((p, i) => makePlayer(1, -p[0], -p[1], i + 1, p[2], i === 0));
  const players = [...homePlayers, ...awayPlayers];

  const BALL_RADIUS = 0.32;
  const ballGroup = new THREE.Group();
  scene.add(ballGroup);
  const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(BALL_RADIUS, 20, 16), mat(0xf7f6f2, 0.35, 0.04));
  ballMesh.castShadow = true;
  ballGroup.add(ballMesh);
  ballGroup.position.set(0, BALL_RADIUS, 0);

  let matchPhase = 'first_half'; // 'first_half' | 'halftime' | 'second_half' | 'full_time'

  // ฟิสิกส์ของลูกบอลแบบตรงไปตรงมา: ล็อกจุดส่งครั้งเดียว ลดความเร็วปลายทาง (easeOut) และบุกเข้าเขตโทษก่อนยิง
  const sim = {
    phase: 'play', // 'play' | 'pass' | 'attack_build' | 'shot' | 'goal_celebrate' | 'kickoff_setup'
    phaseTimer: 0,
    possessingTeam: 0,
    nextKickoffTeam: 1,
    carrier: homePlayers[7],
    passTarget: null,
    passFrom: new THREE.Vector3(0, BALL_RADIUS, 0),
    passTo: new THREE.Vector3(0, BALL_RADIUS, 0),
    passProgress: 0,
    passDuration: 0.75,
    dribbleTimer: 1.8,
    pendingShotSide: 0,
    pendingShotIsGoal: false,
    shotSide: 0,
    shotStart: new THREE.Vector3(0, BALL_RADIUS, 0),
    shotEnd: new THREE.Vector3(0, BALL_RADIUS, 0)
  };

  function activeTeam(team) {
    return (team === 0 ? homePlayers : awayPlayers).filter(p => !p.sentOff && p.root.visible);
  }

  function startKickoffFormation(team) {
    sim.possessingTeam = team;
    const dir = team === 0 ? 1 : -1;
    players.forEach((p) => {
      if (p.sentOff || !p.root.visible) return;
      const pDir = p.team === 0 ? 1 : -1;
      if (p.keeper) {
        p.targetX = p.baseX;
        p.targetZ = 0;
      } else {
        const rawX = p.baseX * 0.85;
        p.targetX = p.team === team
          ? Math.max(-22, Math.min(-2, rawX * pDir)) * pDir
          : Math.sign(rawX) * Math.max(4, Math.abs(rawX));
        p.targetZ = p.baseZ * 0.85;
      }
    });
    const list = activeTeam(team).filter(p => !p.keeper);
    const centerPlayer = list[Math.floor(list.length / 2)] || list[0];
    if (centerPlayer) {
      centerPlayer.targetX = -dir * 1.2;
      centerPlayer.targetZ = 0;
      sim.carrier = centerPlayer;
    }
    ballGroup.position.set(0, BALL_RADIUS, 0);
  }

  function startPass(fromPlayer, toPlayer) {
    if (!fromPlayer || !toPlayer || fromPlayer === toPlayer) return;
    const dir = sim.possessingTeam === 0 ? 1 : -1;
    // ล็อกจุดส่งจากตำแหน่งปัจจุบันของเพื่อนร่วมทีม + ระยะก้าวสั้นๆ ไม่เปลี่ยนทิศกลางคัน
    const destX = Math.max(-29, Math.min(29, toPlayer.root.position.x + dir * 1.1));
    const destZ = Math.max(-18.5, Math.min(18.5, toPlayer.root.position.z));

    sim.phase = 'pass';
    sim.passTarget = toPlayer;
    sim.carrier = null;
    sim.passFrom.set(ballGroup.position.x, BALL_RADIUS, ballGroup.position.z);
    sim.passTo.set(destX, BALL_RADIUS, destZ);

    const dist = Math.hypot(sim.passTo.x - sim.passFrom.x, sim.passTo.z - sim.passFrom.z);
    // ความเร็วส่งบอลสมจริง (~16.5 หน่วย/วิ)
    sim.passDuration = Math.max(0.45, Math.min(1.25, dist / 16.5));
    sim.passProgress = 0;
  }

  function executeShotFromAttack(side, isGoal) {
    sim.shotSide = side;
    sim.carrier = null;
    sim.passTarget = null;
    sim.phase = isGoal ? 'goal_celebrate' : 'shot';
    sim.phaseTimer = 0;
    const dir = side === 0 ? 1 : -1;
    sim.shotStart.set(ballGroup.position.x, BALL_RADIUS, ballGroup.position.z);
    if (isGoal) {
      sim.shotEnd.set(dir * 34.3, 0.72, (Math.random() - 0.5) * 3.8);
      sim.nextKickoffTeam = side === 0 ? 1 : 0;
    } else {
      const zMiss = Math.random() < 0.5 ? (Math.random() - 0.5) * 4.8 : (Math.random() < 0.5 ? -4.5 : 4.5);
      sim.shotEnd.set(dir * 32.6, BALL_RADIUS, zMiss);
    }
  }

  function queueAttackThenShot(side, isGoal) {
    if (matchPhase === 'halftime' || matchPhase === 'full_time') return;
    sim.possessingTeam = side;
    const dir = side === 0 ? 1 : -1;
    const attackers = activeTeam(side).filter(p => !p.keeper);
    const shooter = attackers.find(p => ['CF', 'LWF', 'RWF', 'AMF'].includes(p.role)) || attackers[0];

    if (shooter) {
      // พาบอลขึ้นไปหน้ากรอบเขตโทษก่อนแล้วยิง
      shooter.targetX = dir * 19.5;
      shooter.targetZ = (Math.random() - 0.5) * 9.0;
      sim.carrier = shooter;
    }
    sim.pendingShotSide = side;
    sim.pendingShotIsGoal = isGoal;
    sim.phase = 'attack_build';
    sim.phaseTimer = 0;
  }

  function setCustomPositions(team, listOrCoords) {
    if (!Array.isArray(listOrCoords) || listOrCoords.length < 11) return;
    const teamList = team === 0 ? homePlayers : awayPlayers;
    const sign = team === 0 ? 1 : -1;
    teamList.forEach((p, i) => {
      if (p.sentOff || !listOrCoords[i]) return;
      const fieldX = (listOrCoords[i].x - 0.5) * 62;
      const fieldZ = (listOrCoords[i].y - 0.5) * 40;
      p.baseX = fieldX * sign;
      p.baseZ = fieldZ * sign;
      if (listOrCoords[i].role) p.role = listOrCoords[i].role;
    });
  }

  function setRedCards(homeRedCount = 0, awayRedCount = 0) {
    const applyTeamRed = (list, count) => {
      list.slice(1).forEach((p, idx) => {
        const sentOff = idx < count;
        p.sentOff = sentOff;
        p.root.visible = !sentOff;
      });
    };
    applyTeamRed(homePlayers, Math.min(4, Math.max(0, homeRedCount)));
    applyTeamRed(awayPlayers, Math.min(4, Math.max(0, awayRedCount)));

    if (sim.carrier && sim.carrier.sentOff) {
      const outfield = activeTeam(sim.carrier.team).filter(p => !p.keeper);
      sim.carrier = outfield[0] || activeTeam(sim.carrier.team)[0] || null;
    }
  }

  function setMatchPhase(phase) {
    matchPhase = phase || 'first_half';
    if (matchPhase === 'halftime' || matchPhase === 'full_time') {
      sim.phase = 'kickoff_setup';
      sim.carrier = null;
      sim.passTarget = null;
      ballGroup.position.set(0, BALL_RADIUS, 0);
      players.forEach((p) => {
        if (p.sentOff || !p.root.visible) return;
        const pDir = p.team === 0 ? 1 : -1;
        p.targetX = p.keeper ? p.baseX : -pDir * Math.max(8, Math.min(24, Math.abs(p.baseX)));
        p.targetZ = p.baseZ * 0.85;
      });
    } else if (matchPhase === 'second_half') {
      sim.phase = 'kickoff_setup';
      sim.phaseTimer = 0;
      startKickoffFormation(1);
    }
  }

  function triggerEvent(type, side, possessionHome = 50) {
    if (matchPhase === 'halftime' || matchPhase === 'full_time') return;
    if (type === 'goal') {
      queueAttackThenShot(side, true);
    } else if (type === 'shot') {
      queueAttackThenShot(side, false);
    } else if (sim.phase === 'play') {
      sim.possessingTeam = Math.random() * 100 < possessionHome ? 0 : 1;
    }
  }

  const clock = new THREE.Clock();
  let raf = 0;
  let dead = false;

  function resize() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  function frame() {
    if (dead) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, clock.getDelta());

    if (matchPhase === 'first_half' || matchPhase === 'second_half') {
      if (!sim.carrier && sim.phase !== 'pass' && sim.phase !== 'shot' && sim.phase !== 'goal_celebrate' && sim.phase !== 'kickoff_setup') {
        const outfield = activeTeam(sim.possessingTeam).filter(p => !p.keeper);
        sim.carrier = outfield[0] || activeTeam(sim.possessingTeam)[0] || null;
      }

      if (sim.phase === 'goal_celebrate') {
        sim.phaseTimer += dt;
        const rawP = Math.min(1, sim.phaseTimer / 0.65);
        // ชะลอปลายทางตามกฎแรงเสียดทาน/ตาข่าย
        const easedP = 1 - Math.pow(1 - rawP, 2);
        ballGroup.position.lerpVectors(sim.shotStart, sim.shotEnd, easedP);
        ballGroup.position.y = BALL_RADIUS + Math.sin(rawP * Math.PI) * 0.65;
        ballMesh.rotation.x += dt * 14 * (1 - rawP * 0.6);

        if (sim.phaseTimer >= 1.65) {
          sim.phase = 'kickoff_setup';
          sim.phaseTimer = 0;
          startKickoffFormation(sim.nextKickoffTeam);
        }
      } else if (sim.phase === 'kickoff_setup') {
        sim.phaseTimer += dt;
        ballGroup.position.set(0, BALL_RADIUS, 0);
        if (sim.phaseTimer >= 0.85) {
          sim.phase = 'play';
          sim.dribbleTimer = 1.4;
        }
      } else if (sim.phase === 'shot') {
        sim.phaseTimer += dt;
        const rawP = Math.min(1, sim.phaseTimer / 0.65);
        const easedP = 1 - Math.pow(1 - rawP, 2);
        ballGroup.position.lerpVectors(sim.shotStart, sim.shotEnd, easedP);
        ballGroup.position.y = BALL_RADIUS + Math.sin(rawP * Math.PI) * 0.14;
        ballMesh.rotation.x += dt * 14 * (1 - rawP * 0.6);

        if (sim.phaseTimer >= 1.2) {
          const opp = sim.shotSide === 0 ? 1 : 0;
          sim.possessingTeam = opp;
          const gk = activeTeam(opp).find(pl => pl.keeper) || activeTeam(opp)[0];
          sim.carrier = gk;
          if (gk) {
            ballGroup.position.set(gk.root.position.x + (opp === 0 ? 0.6 : -0.6), BALL_RADIUS, gk.root.position.z);
          }
          sim.phase = 'play';
          sim.dribbleTimer = 1.1;
        }
      } else if (sim.phase === 'pass' && sim.passTarget && !sim.passTarget.sentOff) {
        sim.passProgress += dt / sim.passDuration;
        const rawP = Math.min(1, sim.passProgress);
        // เคลื่อนที่แบบตรงไปที่จุดหมายที่ล็อกไว้แล้วชะลอปลายทางเล็กน้อย (ไม่มีการหักโค้งกลางคัน)
        const easedP = 1 - Math.pow(1 - rawP, 1.6);
        const prevX = ballGroup.position.x;
        const prevZ = ballGroup.position.z;

        ballGroup.position.lerpVectors(sim.passFrom, sim.passTo, easedP);
        ballGroup.position.y = BALL_RADIUS;

        const moveDist = Math.hypot(ballGroup.position.x - prevX, ballGroup.position.z - prevZ);
        ballMesh.rotation.z -= (ballGroup.position.x - prevX) * 1.9;
        ballMesh.rotation.x += (ballGroup.position.z - prevZ) * 1.9;

        if (rawP >= 1 || moveDist < 0.001 && rawP > 0.85) {
          sim.carrier = sim.passTarget;
          sim.passTarget = null;
          sim.phase = 'play';
          sim.dribbleTimer = 1.3 + Math.random() * 0.9;
        }
      } else if (sim.phase === 'attack_build') {
        sim.phaseTimer += dt;
        if (sim.carrier) {
          const dir = sim.possessingTeam === 0 ? 1 : -1;
          const footX = sim.carrier.root.position.x + dir * 0.45;
          const footZ = sim.carrier.root.position.z;
          const dx = footX - ballGroup.position.x;
          const dz = footZ - ballGroup.position.z;
          ballGroup.position.x += dx * Math.min(1, dt * 14);
          ballGroup.position.z += dz * Math.min(1, dt * 14);
          ballGroup.position.y = BALL_RADIUS;
          ballMesh.rotation.z -= dx * 2.0;
          ballMesh.rotation.x += dz * 2.0;

          const distToGoalArea = Math.abs(sim.carrier.root.position.x - dir * 19.5);
          if (distToGoalArea < 2.2 || sim.phaseTimer >= 1.1) {
            executeShotFromAttack(sim.pendingShotSide, sim.pendingShotIsGoal);
          }
        } else {
          executeShotFromAttack(sim.pendingShotSide, sim.pendingShotIsGoal);
        }
      } else {
        // โหมดเลี้ยงบอลและตัดสินใจส่งบอลแบบเป็นธรรมชาติ
        sim.dribbleTimer -= dt;
        if (sim.carrier) {
          const dir = sim.possessingTeam === 0 ? 1 : -1;
          const footX = sim.carrier.root.position.x + dir * 0.45;
          const footZ = sim.carrier.root.position.z;
          const dx = footX - ballGroup.position.x;
          const dz = footZ - ballGroup.position.z;
          ballGroup.position.x += dx * Math.min(1, dt * 14);
          ballGroup.position.z += dz * Math.min(1, dt * 14);
          ballGroup.position.y = BALL_RADIUS;
          ballMesh.rotation.z -= dx * 2.0;
          ballMesh.rotation.x += dz * 2.0;

          if (sim.dribbleTimer <= 0) {
            if (Math.random() < 0.18) {
              const oppTeam = sim.possessingTeam === 0 ? 1 : 0;
              const oppList = activeTeam(oppTeam).filter(p => !p.keeper);
              if (oppList.length) {
                sim.possessingTeam = oppTeam;
                sim.carrier = oppList[Math.floor(Math.random() * oppList.length)];
              }
              sim.dribbleTimer = 1.4 + Math.random() * 1.0;
            } else {
              const mates = activeTeam(sim.possessingTeam).filter(p => !p.keeper && p !== sim.carrier);
              if (mates.length) {
                const forward = mates.filter(m => (m.root.position.x - sim.carrier.root.position.x) * dir > -5);
                const pool = forward.length ? forward : mates;
                const chosen = pool[Math.floor(Math.random() * pool.length)];
                startPass(sim.carrier, chosen);
              } else {
                sim.dribbleTimer = 1.3;
              }
            }
          }
        }
      }
    }

    const defTeam = sim.possessingTeam === 0 ? 1 : 0;
    const defOutfield = activeTeam(defTeam).filter(p => !p.keeper);
    let presser = null;
    let bestD = Infinity;
    for (const dp of defOutfield) {
      const d = Math.hypot(dp.root.position.x - ballGroup.position.x, dp.root.position.z - ballGroup.position.z);
      if (d < bestD) {
        bestD = d;
        presser = dp;
      }
    }

    players.forEach((p) => {
      if (p.sentOff || !p.root.visible) return;

      const dir = p.team === 0 ? 1 : -1;
      const hasBallTeam = p.team === sim.possessingTeam;

      if (matchPhase === 'halftime' || matchPhase === 'full_time' || sim.phase === 'kickoff_setup' || (sim.phase === 'attack_build' && p === sim.carrier)) {
        // รักษาเป้าหมายที่ตั้งไว้แล้ว
      } else if (p.keeper) {
        p.targetX = p.baseX + (hasBallTeam ? dir * 0.8 : -dir * 0.3);
        p.targetZ = Math.max(-2.8, Math.min(2.8, ballGroup.position.z * 0.22));
      } else if (p === sim.carrier) {
        p.targetX = Math.max(-27, Math.min(27, p.root.position.x + dir * 2.5));
        p.targetZ = Math.max(-17.5, Math.min(17.5, p.root.position.z));
      } else if (p === sim.passTarget) {
        p.targetX = Math.max(-28, Math.min(28, p.baseX + dir * 3.8));
        p.targetZ = Math.max(-18, Math.min(18, p.baseZ));
      } else if (p === presser && sim.phase !== 'goal_celebrate') {
        p.targetX = Math.max(-29, Math.min(29, ballGroup.position.x - dir * 1.3));
        p.targetZ = Math.max(-18.5, Math.min(18.5, ballGroup.position.z));
      } else {
        const shiftX = ballGroup.position.x * 0.18;
        const roleShift = hasBallTeam
          ? (['CF', 'LWF', 'RWF', 'AMF'].includes(p.role) ? dir * 4.2 : ['CMF', 'LMF', 'RMF'].includes(p.role) ? dir * 2.0 : dir * 0.7)
          : (['CF', 'LWF', 'RWF'].includes(p.role) ? -dir * 1.0 : -dir * 2.5);
        p.targetX = Math.max(-30, Math.min(30, p.baseX + shiftX + roleShift));
        p.targetZ = Math.max(-19.5, Math.min(19.5, p.baseZ + ballGroup.position.z * 0.12));
      }

      const dx = p.targetX - p.root.position.x;
      const dz = p.targetZ - p.root.position.z;
      const dist = Math.hypot(dx, dz);

      const speed = (p === sim.carrier || p === presser || p === sim.passTarget) ? 4.8 : 3.2;
      if (dist > 0.08) {
        const step = Math.min(dist, speed * dt);
        p.root.position.x += (dx / dist) * step;
        p.root.position.z += (dz / dist) * step;
        p.walkCycle += step * 1.8;
      }

      const lookX = (matchPhase === 'halftime' || matchPhase === 'full_time' || sim.phase === 'kickoff_setup') ? 0 : ballGroup.position.x;
      const lookZ = (matchPhase === 'halftime' || matchPhase === 'full_time' || sim.phase === 'kickoff_setup') ? 0 : ballGroup.position.z;
      p.root.rotation.y = Math.atan2(lookX - p.root.position.x, lookZ - p.root.position.z);

      if (sim.phase === 'goal_celebrate' && p.team === sim.shotSide && !p.keeper) {
        p.root.position.y = Math.abs(Math.sin(sim.phaseTimer * 8 + p.phase)) * 0.22;
        p.upperBody.rotation.x = -0.1;
        p.limbs.forEach((limb) => {
          limb.armPivot.rotation.x = Math.PI * 0.6;
          limb.legPivot.rotation.x = 0;
        });
      } else {
        p.root.position.y = 0;
        const moving = dist > 0.12;
        const swing = moving ? 0.5 : 0.05;
        p.upperBody.rotation.x = moving ? 0.12 : 0.06;
        p.limbs.forEach((limb, j) => {
          const phase = p.walkCycle + j * Math.PI;
          limb.legPivot.rotation.x = Math.sin(phase) * swing;
          limb.armPivot.rotation.x = -Math.sin(phase) * (swing * 0.65);
        });
      }
    });

    controls.update();
    renderer.render(scene, camera);
  }
  frame();

  return {
    resize,
    setCustomPositions,
    setRedCards,
    setMatchPhase,
    triggerEvent,
    resetCamera() {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      controls.dispose();
      renderer.dispose();
      container.replaceChildren();
    }
  };
}
