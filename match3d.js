import * as THREE from 'https://esm.sh/three@0.180.0';
import { OrbitControls } from 'https://esm.sh/three@0.180.0/examples/jsm/controls/OrbitControls.js';

export async function create3DMatch(container, options = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x7c9eb2);
  scene.fog = new THREE.FogExp2(0x7c9eb2, 0.0042);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 320);
  camera.position.set(0, 44, 56);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x7c9eb2);

  container.replaceChildren(renderer.domElement);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.target.set(0, 0, 0);
  controls.minDistance = 26;
  controls.maxDistance = 100;
  controls.maxPolarAngle = Math.PI * 0.465;
  controls.minPolarAngle = 0.22;

  // แสงนุ่มนวลและสมดุล
  scene.add(new THREE.HemisphereLight(0xdcebf7, 0x1e3322, 1.45));
  const sun = new THREE.DirectionalLight(0xfff5e4, 2.2);
  sun.position.set(-34, 58, 26);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -56; sun.shadow.camera.right = 56;
  sun.shadow.camera.top = 56; sun.shadow.camera.bottom = -56;
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.025;
  scene.add(sun);

  const mat = (color, roughness = 0.85, metalness = 0.05) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

  // พื้นรอบสนามสีเขียวเข้มกลมกลืนกับหญ้า
  const surroundGround = new THREE.Mesh(new THREE.PlaneGeometry(260, 220), mat(0x1b3324, 0.96, 0));
  surroundGround.rotation.x = -Math.PI / 2;
  surroundGround.position.y = -0.15;
  surroundGround.receiveShadow = true;
  scene.add(surroundGround);

  // สนามหญ้าหลักและแถบตัดหญ้า
  const pitch = new THREE.Group();
  scene.add(pitch);
  const grassBase = new THREE.Mesh(new THREE.PlaneGeometry(68, 46), mat(0x236939, 0.88, 0));
  grassBase.rotation.x = -Math.PI / 2;
  grassBase.receiveShadow = true;
  pitch.add(grassBase);

  for (let i = 0; i < 10; i++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 46), mat(i % 2 ? 0x297540 : 0x1f5e32, 0.88, 0));
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(-30.6 + i * 6.8, 0.01, 0);
    stripe.receiveShadow = true;
    pitch.add(stripe);
  }

  // เส้นสนาม
  const whiteLineMat = new THREE.MeshStandardMaterial({ color: 0xf2f5f0, roughness: 0.65 });
  function line(x1, z1, x2, z2, width = 0.08) {
    const dx = x2 - x1, dz = z2 - z1;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(dx, dz), 0.02, width), whiteLineMat);
    mesh.rotation.y = -Math.atan2(dz, dx);
    mesh.position.set((x1 + x2) / 2, 0.025, (z1 + z2) / 2);
    pitch.add(mesh);
  }
  function rect(x1, z1, x2, z2) { line(x1, z1, x2, z1); line(x2, z1, x2, z2); line(x2, z2, x1, z2); line(x1, z2, x1, z1); }
  rect(-33.7, -22.7, 33.7, 22.7);
  line(0, -22.7, 0, 22.7);
  const centerCircle = new THREE.Mesh(new THREE.RingGeometry(9.08, 9.18, 96), whiteLineMat);
  centerCircle.rotation.x = -Math.PI / 2;
  centerCircle.position.y = 0.028;
  pitch.add(centerCircle);
  for (const [x, z] of [[0, 0], [-27, 0], [27, 0]]) {
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), whiteLineMat);
    dot.rotation.x = -Math.PI / 2;
    dot.position.set(x, 0.03, z);
    pitch.add(dot);
  }
  rect(-33.7, -9.2, -22.5, 9.2);
  rect(22.5, -9.2, 33.7, 9.2);
  rect(-33.7, -4.1, -28.1, 4.1);
  rect(28.1, -4.1, 33.7, 4.1);
  for (const side of [-1, 1]) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(9.15, 0.045, 6, 64, Math.PI * 0.72), whiteLineMat);
    arc.rotation.x = Math.PI / 2;
    arc.rotation.z = side === -1 ? Math.PI * 0.14 : Math.PI + Math.PI * 0.14;
    arc.position.set(side * 27, 0.028, 0);
    pitch.add(arc);
  }

  // ป้ายโฆษณาข้างสนาม
  const adColors = [0x17293d, 0x7a1f2b, 0x1d4b36, 0x2b3445];
  for (const zSide of [-24.2, 24.2]) {
    for (let i = -3; i <= 3; i++) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.85, 0.35), mat(adColors[Math.abs(i) % adColors.length], 0.5, 0.15));
      board.position.set(i * 9.2, 0.42, zSide);
      board.castShadow = true;
      scene.add(board);
    }
  }

  // ประตูและตาข่าย
  const goalPostMat = mat(0xf7f8f5, 0.3, 0.25);
  for (const gx of [-34.05, 34.05]) {
    const inward = gx < 0 ? 1 : -1;
    for (const z of [-3.66, 3.66]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 2.44, 16), goalPostMat);
      post.position.set(gx, 1.22, z); post.castShadow = true; scene.add(post);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 7.32, 16), goalPostMat);
    bar.rotation.x = Math.PI / 2; bar.position.set(gx, 2.44, 0); bar.castShadow = true; scene.add(bar);

    const netMat = new THREE.LineBasicMaterial({ color: 0xeef3ee, transparent: true, opacity: 0.48 });
    const points = [];
    for (let y = 0.12; y <= 2.42; y += 0.24) points.push(new THREE.Vector3(gx + inward * 2.15, y, -3.66), new THREE.Vector3(gx + inward * 2.15, y, 3.66));
    for (let z = -3.66; z <= 3.67; z += 0.36) points.push(new THREE.Vector3(gx + inward * 2.15, 0.12, z), new THREE.Vector3(gx + inward * 2.15, 2.42, z));
    for (const z of [-3.66, 3.66]) points.push(new THREE.Vector3(gx, 0.12, z), new THREE.Vector3(gx + inward * 2.15, 0.12, z), new THREE.Vector3(gx, 2.42, z), new THREE.Vector3(gx + inward * 2.15, 2.42, z));
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points), netMat));
  }

  // อัฒจันทร์โทนสีผู้ดีขึ้น
  const concrete = mat(0x4b5861, 0.92);
  const darkConcrete = mat(0x28333a, 0.92);
  const seatMats = [0x223847, 0x2c4657, 0x5d2c31, 0x2b4a3a].map(c => mat(c, 0.9));
  function stand(x, z, sx, rotation = 0) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotation;
    scene.add(group);
    for (let tier = 0; tier < 4; tier++) {
      const depth = 4.0, height = 1.25, y = 1.0 + tier * 1.45, back = tier * 2.05;
      const step = new THREE.Mesh(new THREE.BoxGeometry(sx, height, depth), tier % 2 ? concrete : darkConcrete);
      step.position.set(0, y, -back); step.castShadow = true; step.receiveShadow = true; group.add(step);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(sx - 1, 0.42, depth - 0.7), seatMats[tier % seatMats.length]);
      seat.position.set(0, y + 0.7, -back); group.add(seat);
    }
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(sx + 0.8, 0.65, 0.7), mat(0x162127, 0.75, 0.1));
    fascia.position.set(0, 7.1, -7.4);
    group.add(fascia);
  }
  stand(0, -28.5, 78, 0);
  stand(0, 28.5, 78, Math.PI);
  stand(-38.5, 0, 56, Math.PI / 2);
  stand(38.5, 0, 56, -Math.PI / 2);

  // ผู้ชมบนอัฒจันทร์
  const crowdGeo = new THREE.BoxGeometry(0.18, 0.24, 0.15);
  const crowdColors = [0xcfd6dc, 0x243b59, 0x6e3136, 0x2d5442, 0x5c6773, 0xe2dfd7];
  const crowd = new THREE.InstancedMesh(crowdGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), 2200);
  const dummy = new THREE.Object3D(); const color = new THREE.Color(); let crowdIdx = 0;
  let seed = 4242; const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const zones = [
    { x: -35, z: -34.5, w: 68, d: 1.4 },
    { x: -35, z: 34.5, w: 68, d: 1.4 },
    { x: -42.5, z: -24, w: 1.4, d: 48 },
    { x: 42.5, z: -24, w: 1.4, d: 48 }
  ];
  for (const zc of zones) {
    for (let i = 0; i < 550; i++) {
      dummy.position.set(zc.x + (rand() - 0.5) * zc.w, 2.8 + rand() * 4.6, zc.z + (rand() - 0.5) * zc.d);
      dummy.rotation.y = rand() * Math.PI * 2;
      const sc = 0.65 + rand() * 0.55;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      crowd.setMatrixAt(crowdIdx, dummy.matrix);
      color.setHex(crowdColors[Math.floor(rand() * crowdColors.length)]);
      crowd.setColorAt(crowdIdx, color);
      crowdIdx++;
    }
  }
  crowd.count = crowdIdx;
  crowd.instanceMatrix.needsUpdate = true;
  if (crowd.instanceColor) crowd.instanceColor.needsUpdate = true;
  scene.add(crowd);

  // เสาไฟสนาม
  const floodMat = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0xcfe7ff, emissiveIntensity: 1.8 });
  for (const [fx, fz] of [[-45, -31.5], [45, -31.5], [-45, 31.5], [45, 31.5]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 18.5, 10), darkConcrete);
    pole.position.set(fx, 9.25, fz); pole.castShadow = true; scene.add(pole);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.75, 0.3), floodMat);
    panel.position.set(fx, 18.5, fz); scene.add(panel);
  }

  // ชุดแข่ง
  const kitProfiles = {
    arsenal: { shirt: 0xb51f32, sleeve: 0xf2f0e9, shorts: 0xf2f0e9, socks: 0xb51f32, pattern: 'solid', trim: 0xb51f32, away: { shirt: 0xe9dfc8, sleeve: 0xe9dfc8, shorts: 0x243c61, socks: 0xe9dfc8, pattern: 'solid', trim: 0x243c61 } },
    liverpool: { shirt: 0xb5122b, sleeve: 0xb5122b, shorts: 0xb5122b, socks: 0xb5122b, pattern: 'geometric', trim: 0xf2eee7, away: { shirt: 0xe9e5d9, sleeve: 0xe9e5d9, shorts: 0x20252b, socks: 0xe9e5d9, pattern: 'geometric', trim: 0xb5122b } },
    mancity: { shirt: 0x65bde5, sleeve: 0x65bde5, shorts: 0xf5f5f0, socks: 0x65bde5, pattern: 'gradient', trim: 0xb8e5f6, away: { shirt: 0x222b42, sleeve: 0x222b42, shorts: 0x222b42, socks: 0x222b42, pattern: 'solid', trim: 0x65bde5 } },
    manutd: { shirt: 0xc71932, sleeve: 0xc71932, shorts: 0xf4f2ec, socks: 0x17191c, pattern: 'solid', trim: 0xf4f2ec, away: { shirt: 0x234a91, sleeve: 0x234a91, shorts: 0x234a91, socks: 0x234a91, pattern: 'stripes', trim: 0xc71932 } },
    realmadrid: { shirt: 0xf5f3ed, sleeve: 0xf5f3ed, shorts: 0xf5f3ed, socks: 0xf5f3ed, pattern: 'solid', trim: 0xb7a16a, away: { shirt: 0x26334c, sleeve: 0x26334c, shorts: 0x26334c, socks: 0x26334c, pattern: 'solid', trim: 0xf5f3ed } },
    barcelona: { shirt: 0x182b5a, sleeve: 0x182b5a, shorts: 0x182b5a, socks: 0x8f1837, pattern: 'stripes', trim: 0x8f1837, away: { shirt: 0xe9c94a, sleeve: 0xe9c94a, shorts: 0x182b5a, socks: 0xe9c94a, pattern: 'solid', trim: 0x182b5a } },
    atletico: { shirt: 0xe8e6df, sleeve: 0xe8e6df, shorts: 0x1e315e, socks: 0xe8e6df, pattern: 'stripes', trim: 0xc51d36, away: { shirt: 0x17243e, sleeve: 0x17243e, shorts: 0x17243e, socks: 0x17243e, pattern: 'solid', trim: 0xe8e6df } },
    inter: { shirt: 0x122b67, sleeve: 0x122b67, shorts: 0x101d43, socks: 0x122b67, pattern: 'stripes', trim: 0x1599d0, away: { shirt: 0xe9e7df, sleeve: 0xe9e7df, shorts: 0x122b67, socks: 0xe9e7df, pattern: 'solid', trim: 0x122b67 } },
    juventus: { shirt: 0xf0eee7, sleeve: 0xf0eee7, shorts: 0x17191c, socks: 0xf0eee7, pattern: 'stripes', trim: 0x17191c, away: { shirt: 0x202b45, sleeve: 0x202b45, shorts: 0x202b45, socks: 0x202b45, pattern: 'solid', trim: 0xf0eee7 } },
    milan: { shirt: 0x17191c, sleeve: 0x17191c, shorts: 0x17191c, socks: 0x17191c, pattern: 'stripes', trim: 0xc51d36, away: { shirt: 0xf0eee7, sleeve: 0xf0eee7, shorts: 0xf0eee7, socks: 0xf0eee7, pattern: 'solid', trim: 0xc51d36 } },
    bayern: { shirt: 0xb81731, sleeve: 0xb81731, shorts: 0xb81731, socks: 0xb81731, pattern: 'geometric', trim: 0xf0eee7, away: { shirt: 0xf0eee7, sleeve: 0xf0eee7, shorts: 0xf0eee7, socks: 0xf0eee7, pattern: 'solid', trim: 0xb81731 } },
    dortmund: { shirt: 0xf2d21b, sleeve: 0xf2d21b, shorts: 0x17191c, socks: 0xf2d21b, pattern: 'solid', trim: 0x17191c, away: { shirt: 0x17191c, sleeve: 0x17191c, shorts: 0x17191c, socks: 0x17191c, pattern: 'solid', trim: 0xf2d21b } },
    psg: { shirt: 0x183d85, sleeve: 0x183d85, shorts: 0x183d85, socks: 0x183d85, pattern: 'center', trim: 0xd51f43, away: { shirt: 0xf1efe9, sleeve: 0xf1efe9, shorts: 0xf1efe9, socks: 0xf1efe9, pattern: 'center', trim: 0x183d85 } },
    marseille: { shirt: 0xf0eee7, sleeve: 0xf0eee7, shorts: 0xf0eee7, socks: 0xf0eee7, pattern: 'solid', trim: 0x4d9ed1, away: { shirt: 0x183d70, sleeve: 0x183d70, shorts: 0x183d70, socks: 0x183d70, pattern: 'solid', trim: 0xf0eee7 } }
  };

  function kitTexture(kit) {
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 256;
    const c = canvas.getContext('2d'); const hex = n => '#' + n.toString(16).padStart(6, '0');
    c.fillStyle = hex(kit.shirt); c.fillRect(0, 0, 256, 256);
    if (kit.pattern === 'gradient') { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#287fb8'); g.addColorStop(1, hex(kit.shirt)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }
    if (kit.pattern === 'stripes') { c.fillStyle = hex(kit.trim); for (let x = 0; x < 256; x += 48) c.fillRect(x, 0, 19, 256); }
    if (kit.pattern === 'center') { c.fillStyle = hex(kit.trim); c.fillRect(91, 0, 74, 256); c.fillStyle = '#f3f2ed'; c.fillRect(82, 0, 8, 256); c.fillRect(166, 0, 8, 256); }
    if (kit.pattern === 'geometric') { c.strokeStyle = hex(kit.trim); c.globalAlpha = .22; c.lineWidth = 7; for (let y = -256; y < 512; y += 42) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y + 256); c.stroke(); } c.globalAlpha = 1; }
    c.fillStyle = hex(kit.trim); c.fillRect(0, 8, 256, 5); c.fillRect(0, 243, 256, 5);
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; return tex;
  }

  function selectedKit(team) {
    const key = String(team === 0 ? options.homeClub || 'arsenal' : options.awayClub || 'realmadrid').toLowerCase();
    const profile = kitProfiles[key] || kitProfiles[team === 0 ? 'arsenal' : 'realmadrid'];
    return team === 1 ? profile.away : profile;
  }

  // โมเดลนักเตะที่ปรับสัดส่วนให้สมดุลขึ้น (หัวเล็กลง ลำตัวและช่วงขาสมส่วนเหมือนนักกีฬา)
  const skinTones = [0x8b573d, 0xb97954, 0xd39a72, 0x6d4434, 0xe0b08b];
  function makePlayer(team, x, z, number, keeper = false) {
    const root = new THREE.Group();
    root.position.set(x, 0, z);
    scene.add(root);

    const home = team === 0;
    const kit = selectedKit(team);
    const shirtColor = keeper ? (home ? 0xffc928 : 0x8ee4e9) : kit.shirt;
    const shortsColor = keeper ? shirtColor : kit.shorts;
    const sockColor = keeper ? shirtColor : kit.socks;

    const shirtMat = keeper ? mat(shirtColor, 0.7) : new THREE.MeshStandardMaterial({ map: kitTexture(kit), roughness: 0.7 });
    const sleeveMat = mat(keeper ? shirtColor : kit.sleeve, 0.74);
    const shortsMat = mat(shortsColor, 0.8);
    const sockMat = mat(sockColor, 0.82);
    const bootMat = mat(0x14181d, 0.45);
    const skinMat = mat(skinTones[(number * 3 + team) % skinTones.length], 0.86);
    const hairMat = mat([0x211b17, 0x3a261b, 0x171717, 0x62442c][number % 4], 0.92);

    // เงาใต้เท้า
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.42, 20),
      new THREE.MeshBasicMaterial({ color: 0x07120a, transparent: true, opacity: 0.35, depthWrite: false })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.02;
    root.add(shadowDisc);

    // ลำตัวและไหล่
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.52, 6, 12), shirtMat);
    torso.position.y = 1.38;
    torso.scale.set(1.12, 1.0, 0.84);
    torso.castShadow = true;
    root.add(torso);

    // กางเกง
    const shortsMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.3, 16), shortsMat);
    shortsMesh.position.y = 0.92;
    shortsMesh.scale.set(1.08, 1.0, 0.9);
    shortsMesh.castShadow = true;
    root.add(shortsMesh);

    // คอและศีรษะที่สมส่วนขึ้น
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.14, 10), skinMat);
    neck.position.y = 1.73;
    root.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 14), skinMat);
    head.scale.set(0.9, 1.08, 0.95);
    head.position.y = 1.92;
    head.castShadow = true;
    root.add(head);

    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
    hairCap.position.y = 1.97;
    root.add(hairCap);

    // แขนและขา
    const limbs = [];
    for (const side of [-1, 1]) {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.32, 1.58, 0);
      root.add(armPivot);

      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.38, 5, 10), sleeveMat);
      arm.position.set(side * 0.02, -0.22, 0);
      arm.rotation.z = side * -0.1;
      arm.castShadow = true;
      armPivot.add(arm);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.064, 10, 8), skinMat);
      hand.position.set(side * 0.03, -0.45, 0);
      armPivot.add(hand);

      const legPivot = new THREE.Group();
      legPivot.position.set(side * 0.13, 0.82, 0);
      root.add(legPivot);

      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.26, 4, 9), skinMat);
      thigh.position.y = -0.18;
      thigh.castShadow = true;
      legPivot.add(thigh);

      const sockMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.36, 12), sockMat);
      sockMesh.position.y = -0.47;
      sockMesh.castShadow = true;
      legPivot.add(sockMesh);

      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.1, 0.27), bootMat);
      boot.position.set(0, -0.68, 0.065);
      boot.castShadow = true;
      legPivot.add(boot);

      limbs.push({ armPivot, legPivot });
    }

    // หมายเลขด้านหลังเสื้อ
    const numberCanvas = document.createElement('canvas');
    numberCanvas.width = 128; numberCanvas.height = 128;
    const nctx = numberCanvas.getContext('2d');
    nctx.clearRect(0, 0, 128, 128);
    nctx.font = 'bold 84px Arial';
    nctx.textAlign = 'center';
    nctx.textBaseline = 'middle';
    nctx.fillStyle = home ? '#f7f4eb' : '#1b2028';
    nctx.fillText(String(number), 64, 66);
    const numTex = new THREE.CanvasTexture(numberCanvas);
    numTex.colorSpace = THREE.SRGBColorSpace;
    const backNum = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.28), new THREE.MeshBasicMaterial({ map: numTex, transparent: true, depthWrite: false }));
    backNum.position.set(0, 1.44, -0.24);
    backNum.rotation.y = Math.PI;
    root.add(backNum);

    return { root, limbs, baseX: x, baseZ: z, phase: number * 1.65 + team * 2.1, team, keeper, sentOff: false };
  }

  const defaultCoords = [[-29, 0], [-23, -15], [-23, -5], [-23, 5], [-23, 15], [-10, -15], [-10, -5], [-10, 5], [-10, 15], [4, -6], [4, 6]];
  const homePlayers = defaultCoords.map((p, i) => makePlayer(0, p[0], p[1], i + 1, i === 0));
  const awayPlayers = defaultCoords.map((p, i) => makePlayer(1, -p[0], -p[1], i + 1, i === 0));
  const players = [...homePlayers, ...awayPlayers];

  // ลูกบอลกลิ้งติดพื้น
  const BALL_RADIUS = 0.34;
  const ballGroup = new THREE.Group();
  scene.add(ballGroup);
  const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(BALL_RADIUS, 24, 18), mat(0xf7f5ee, 0.35, 0.05));
  ballMesh.castShadow = true;
  ballGroup.add(ballMesh);

  const panelMat = new THREE.MeshStandardMaterial({ color: 0x1d2329, roughness: 0.7 });
  for (let i = 0; i < 5; i++) {
    const panel = new THREE.Mesh(new THREE.CircleGeometry(0.1, 5), panelMat);
    panel.position.set(Math.cos((i * Math.PI * 2) / 5) * 0.19, Math.sin((i * Math.PI * 2) / 5) * 0.19, 0.285);
    panel.lookAt(panel.position.clone().multiplyScalar(2));
    ballGroup.add(panel);
  }
  ballGroup.position.set(0, BALL_RADIUS, 0);

  let animState = {
    mode: 'play', // 'play' | 'goal' | 'shot'
    side: 0,
    timer: 0,
    ballStart: new THREE.Vector3(0, BALL_RADIUS, 0),
    ballEnd: new THREE.Vector3(0, BALL_RADIUS, 0),
    possessionBias: 0
  };

  function setCustomPositions(team, normCoords) {
    if (!Array.isArray(normCoords) || normCoords.length < 11) return;
    const list = team === 0 ? homePlayers : awayPlayers;
    const sign = team === 0 ? 1 : -1;
    list.forEach((p, i) => {
      if (p.sentOff) return;
      const fieldX = (normCoords[i].x - 0.5) * 64;
      const fieldZ = (normCoords[i].y - 0.5) * 42;
      p.baseX = fieldX * sign;
      p.baseZ = fieldZ * sign;
    });
  }

  // ถอดนักเตะออกจากสนามเมื่อโดนใบแดง
  function setRedCards(homeRedCount = 0, awayRedCount = 0) {
    const applyTeamRed = (list, count) => {
      // เลือกถอดเฉพาะผู้เล่นเอาท์ฟิลด์ (index 1..10) ตามจำนวนใบแดง
      const outfield = list.slice(1);
      outfield.forEach((p, idx) => {
        const shouldBeSentOff = idx < count;
        p.sentOff = shouldBeSentOff;
        p.root.visible = !shouldBeSentOff;
      });
    };
    applyTeamRed(homePlayers, Math.min(4, Math.max(0, homeRedCount)));
    applyTeamRed(awayPlayers, Math.min(4, Math.max(0, awayRedCount)));
  }

  function triggerEvent(type, side, possessionHome = 50) {
    animState.possessionBias = (possessionHome - 50) / 35;
    if (type === 'goal' || type === 'shot') {
      animState.mode = type;
      animState.side = side;
      animState.timer = 0;
      const dir = side === 0 ? 1 : -1;
      const startZ = (Math.random() - 0.5) * 9;
      animState.ballStart.set(dir * 18, BALL_RADIUS, startZ);
      if (type === 'goal') {
        // ยิงเข้ากรอบประตูฝั่งตรงข้ามอย่างชัดเจน
        animState.ballEnd.set(dir * 34.5, 0.95, (Math.random() - 0.5) * 5.0);
      } else {
        // ยิงไปทิศหน้าประตู (ติดเซฟหรือหลุดกรอบข้างเสา)
        const endZ = Math.random() < 0.5 ? (Math.random() - 0.5) * 6.5 : (Math.random() < 0.5 ? -5.2 : 5.2);
        animState.ballEnd.set(dir * 32.5, BALL_RADIUS, endZ);
      }
    }
  }

  const clock = new THREE.Clock();
  let raf = 0, dead = false;

  function resize() {
    const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight);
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
    const t = clock.getElapsedTime();

    if (animState.mode === 'goal' || animState.mode === 'shot') {
      animState.timer += dt;
      const progress = Math.min(1, animState.timer / 0.65);
      ballGroup.position.lerpVectors(animState.ballStart, animState.ballEnd, progress);
      // ยิงประตูให้โค้งเข้ากรอบ ส่วนลูกยิงปกติให้กลิ้ง/เด้งเตี้ยๆ ติดพื้น
      const arcHeight = animState.mode === 'goal' ? Math.sin(progress * Math.PI) * 1.15 : Math.sin(progress * Math.PI) * 0.25;
      ballGroup.position.y = BALL_RADIUS + arcHeight;
      ballMesh.rotation.x += dt * 22;

      if (animState.timer > 2.2) {
        animState.mode = 'play';
        ballGroup.position.set(0, BALL_RADIUS, 0);
      }
    } else {
      // ลูกบอลกลิ้งติดพื้นตามทิศทางการครองบอลและส่งบอล
      const shiftX = animState.possessionBias * 14;
      const targetX = shiftX + Math.sin(t * 0.85) * 8.5;
      const targetZ = Math.sin(t * 1.25) * 10.5;
      const vx = (targetX - ballGroup.position.x) * 0.05;
      const vz = (targetZ - ballGroup.position.z) * 0.05;

      ballGroup.position.x += vx;
      ballGroup.position.z += vz;
      ballGroup.position.y = BALL_RADIUS; // ยึดติดพื้นหญ้าเสมอ ไม่ลอยเคว้ง
      ballMesh.rotation.z -= vx * 1.8;
      ballMesh.rotation.x += vz * 1.8;
    }

    players.forEach((p) => {
      if (p.sentOff || !p.root.visible) return;

      let tx = p.baseX;
      let tz = p.baseZ;

      if (!p.keeper) {
        tx += ballGroup.position.x * 0.22 + Math.sin(t * 0.75 + p.phase) * 0.65;
        tz += ballGroup.position.z * 0.18 + Math.cos(t * 0.95 + p.phase) * 0.65;
        tx = Math.max(-32, Math.min(32, tx));
        tz = Math.max(-21, Math.min(21, tz));
      } else {
        tz = Math.max(-3.1, Math.min(3.1, p.baseZ + ballGroup.position.z * 0.22));
      }

      const dx = tx - p.root.position.x;
      const dz = tz - p.root.position.z;
      const dist = Math.hypot(dx, dz);

      p.root.position.x += dx * 0.075;
      p.root.position.z += dz * 0.075;

      // หันหน้าเข้าหาบอลตามทิศทางจริง
      const yaw = Math.atan2(ballGroup.position.x - p.root.position.x, ballGroup.position.z - p.root.position.z);
      p.root.rotation.y = yaw;

      if (animState.mode === 'goal' && p.team === animState.side && !p.keeper) {
        p.root.position.y = Math.abs(Math.sin(t * 10 + p.phase)) * 0.35;
        p.limbs.forEach(limb => { limb.armPivot.rotation.x = Math.PI * 0.8; });
      } else {
        p.root.position.y = 0;
        const swing = Math.min(0.65, dist * 3.5 + 0.14);
        p.limbs.forEach((limb, j) => {
          limb.legPivot.rotation.x = Math.sin(t * 8 + p.phase + j * Math.PI) * swing;
          limb.armPivot.rotation.x = Math.sin(t * 8 + p.phase + j * Math.PI + Math.PI) * (swing * 0.65);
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
    triggerEvent,
    resetCamera() { camera.position.set(0, 44, 56); controls.target.set(0, 0, 0); controls.update(); },
    dispose() { dead = true; cancelAnimationFrame(raf); observer.disconnect(); controls.dispose(); renderer.dispose(); container.replaceChildren(); }
  };
}
