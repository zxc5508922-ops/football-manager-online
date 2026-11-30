import * as THREE from 'https://esm.sh/three@0.169.0';

const CLUB_COLORS = {
  mancity: [0x6cabdd, 0x1c2c5b],
  arsenal: [0xef0107, 0xffffff],
  liverpool: [0xc8102e, 0xf6eb61],
  chelsea: [0x034694, 0xffffff],
  manutd: [0xda291c, 0xfbe122],
  tottenham: [0xffffff, 0x132257],
  realmadrid: [0xfefefe, 0x00529f],
  barcelona: [0xa50044, 0x004d98],
  atletico: [0xcb3524, 0x272e61],
  inter: [0x0068a8, 0x111111],
  milan: [0xfb090b, 0x111111],
  juventus: [0xffffff, 0x111111],
  napoli: [0x12a0d7, 0x0b2545],
  bayern: [0xdc052d, 0x0066b2],
  dortmund: [0xfde100, 0x111111],
  leverkusen: [0xe32221, 0x111111],
  psg: [0x004170, 0xda291c],
  marseille: [0x2fa7e0, 0xffffff],
  monaco: [0xe11d48, 0xfefefe]
};

function getColors(clubId, fallbackPrimary, fallbackSecondary) {
  const pair = CLUB_COLORS[clubId];
  if (pair) return pair;
  let hash = 0;
  const str = String(clubId || 'club');
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  const hue = hash % 360;
  const primary = new THREE.Color(`hsl(${hue}, 72%, 48%)`).getHex();
  const secondary = new THREE.Color(`hsl(${(hue + 150) % 360}, 65%, 85%)`).getHex();
  return [primary, secondary] || [fallbackPrimary, fallbackSecondary];
}

export async function create3DMatch(container, options = {}) {
  const host = container instanceof HTMLElement ? container : document.getElementById('matchCanvas') || document.body;
  host.innerHTML = '';

  const width = Math.max(320, host.clientWidth || 800);
  const height = Math.max(240, host.clientHeight || 460);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1720);

  const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 300);
  const defaultCamTarget = new THREE.Vector3(0, 0, 0);
  let yaw = 0;
  let pitchAngle = 0.68;
  let camDist = 72;

  const applyCamera = () => {
    const clampedPitch = Math.max(0.22, Math.min(1.25, pitchAngle));
    const horiz = Math.cos(clampedPitch) * camDist;
    camera.position.set(
      Math.sin(yaw) * horiz,
      Math.sin(clampedPitch) * camDist,
      Math.cos(yaw) * horiz
    );
    camera.lookAt(defaultCamTarget);
  };
  applyCamera();

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  host.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambient);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
  dirLight.position.set(25, 55, 30);
  scene.add(dirLight);

  const pitchW = 84;
  const pitchD = 54;

  const pitchGeo = new THREE.BoxGeometry(pitchW + 8, 1.2, pitchD + 8);
  const pitchMat = new THREE.MeshStandardMaterial({ color: 0x1e6b34, roughness: 0.85 });
  const pitchMesh = new THREE.Mesh(pitchGeo, pitchMat);
  pitchMesh.position.y = -0.6;
  scene.add(pitchMesh);

  const lineMat = new THREE.LineBasicMaterial({ color: 0xe8f5e9 });
  const borderPts = [
    new THREE.Vector3(-pitchW / 2, 0.06, -pitchD / 2),
    new THREE.Vector3(pitchW / 2, 0.06, -pitchD / 2),
    new THREE.Vector3(pitchW / 2, 0.06, pitchD / 2),
    new THREE.Vector3(-pitchW / 2, 0.06, pitchD / 2),
    new THREE.Vector3(-pitchW / 2, 0.06, -pitchD / 2)
  ];
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(borderPts), lineMat));

  const halfLinePts = [
    new THREE.Vector3(0, 0.06, -pitchD / 2),
    new THREE.Vector3(0, 0.06, pitchD / 2)
  ];
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(halfLinePts), lineMat));

  const goalMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.3, roughness: 0.4 });
  const goalGeo = new THREE.BoxGeometry(2.2, 2.8, 7.2);
  const leftGoal = new THREE.Mesh(goalGeo, goalMat);
  leftGoal.position.set(-pitchW / 2 - 1.1, 1.4, 0);
  const rightGoal = new THREE.Mesh(goalGeo, goalMat);
  rightGoal.position.set(pitchW / 2 + 1.1, 1.4, 0);
  scene.add(leftGoal, rightGoal);

  const ballGeo = new THREE.SphereGeometry(0.85, 18, 18);
  const ballMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  const ballMesh = new THREE.Mesh(ballGeo, ballMat);
  ballMesh.position.set(0, 0.85, 0);
  scene.add(ballMesh);

  const [homeColor] = getColors(options.homeClub, 0x38bdf8, 0xffffff);
  const [awayColor] = getColors(options.awayClub, 0xf97316, 0x111111);

  const playerGeo = new THREE.CapsuleGeometry(0.95, 1.8, 6, 12);
  const gkGeo = new THREE.CapsuleGeometry(1.0, 1.8, 6, 12);
  const homeMat = new THREE.MeshStandardMaterial({ color: homeColor, roughness: 0.5 });
  const awayMat = new THREE.MeshStandardMaterial({ color: awayColor, roughness: 0.5 });
  const homeGkMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });
  const awayGkMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });

  // โซนฐานของทีมเหย้า (ฝั่งซ้าย -0.86 ถึง +0.28)
  // ทีมเยือนจะสะท้อนฝั่งขวาอัตโนมัติ (บุกไปทางซ้าย -X)
  const homeBaseFormation = [
    { x: -0.86, z: 0.0, role: 'GK' },
    { x: -0.58, z: -0.66, role: 'LB' },
    { x: -0.62, z: -0.22, role: 'CB' },
    { x: -0.62, z: 0.22, role: 'CB' },
    { x: -0.58, z: 0.66, role: 'RB' },
    { x: -0.24, z: -0.64, role: 'LMF' },
    { x: -0.28, z: -0.22, role: 'CMF' },
    { x: -0.28, z: 0.22, role: 'CMF' },
    { x: -0.24, z: 0.64, role: 'RMF' },
    { x: 0.16, z: -0.26, role: 'CF' },
    { x: 0.16, z: 0.26, role: 'CF' }
  ];

  const players = [];

  for (let team = 0; team < 2; team++) {
    const sideSign = team === 0 ? 1 : -1; // ทีม 0 อยู่ฝั่งซ้าย (ค่า x ลบ), ทีม 1 อยู่ฝั่งขวา (ค่า x บวก)
    for (let i = 0; i < 11; i++) {
      const f = homeBaseFormation[i];
      const isGK = i === 0;
      const mat = team === 0 ? (isGK ? homeGkMat : homeMat) : (isGK ? awayGkMat : awayMat);
      const mesh = new THREE.Mesh(isGK ? gkGeo : playerGeo, mat);

      const baseNormX = f.x * sideSign;
      const baseNormZ = f.z * sideSign;
      mesh.position.set(baseNormX * (pitchW * 0.45), 1.85, baseNormZ * (pitchD * 0.44));
      scene.add(mesh);

      players.push({
        team,
        index: i,
        isGK,
        role: f.role,
        baseNormX,
        baseNormZ,
        seed: i * 1.618 + team * 3.14,
        speed: isGK ? 2.4 : 3.4 + (i % 4) * 0.3,
        mesh
      });
    }
  }

  let isDraggingCam = false;
  let prevPointer = { x: 0, y: 0 };

  renderer.domElement.addEventListener('pointerdown', (e) => {
    isDraggingCam = true;
    prevPointer = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDraggingCam) return;
    const dx = e.clientX - prevPointer.x;
    const dy = e.clientY - prevPointer.y;
    prevPointer = { x: e.clientX, y: e.clientY };
    yaw -= dx * 0.006;
    pitchAngle += dy * 0.005;
    applyCamera();
  });

  window.addEventListener('pointerup', () => {
    isDraggingCam = false;
  });

  renderer.domElement.addEventListener('wheel', (e) => {
    e.preventDefault();
    camDist = Math.max(26, Math.min(115, camDist + e.deltaY * 0.04));
    applyCamera();
  }, { passive: false });

  const onResize = () => {
    if (!host.clientWidth || !host.clientHeight) return;
    camera.aspect = host.clientWidth / host.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(host.clientWidth, host.clientHeight);
  };
  window.addEventListener('resize', onResize);

  const matchSim = {
    possessionSide: 0,
    ballTarget: new THREE.Vector3(0, 0.85, 0),
    phase: 'first_half',
    elapsed: 0,
    goalFlashTimer: 0
  };

  let rafId = null;
  let lastTime = performance.now();

  const animate = (now) => {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (matchSim.phase !== 'halftime') {
      matchSim.elapsed += dt;
    }

    if (matchSim.phase === 'halftime') {
      matchSim.ballTarget.set(0, 0.85, 0);
    } else {
      const bx = Math.sin(matchSim.elapsed * 0.65) * (pitchW * 0.30);
      const bz = Math.cos(matchSim.elapsed * 0.88 + 0.6) * (pitchD * 0.34);
      matchSim.ballTarget.set(
        Math.max(-pitchW * 0.42, Math.min(pitchW * 0.42, bx)),
        0.85 + Math.max(0, Math.sin(matchSim.elapsed * 2.8) * 1.3),
        Math.max(-pitchD * 0.42, Math.min(pitchD * 0.42, bz))
      );
    }

    ballMesh.position.lerp(matchSim.ballTarget, Math.min(1, dt * 4.2));
    ballMesh.position.y = Math.max(0.85, ballMesh.position.y);

    const ballNormX = ballMesh.position.x / (pitchW * 0.5);
    const ballNormZ = ballMesh.position.z / (pitchD * 0.5);

    for (const p of players) {
      const isHome = p.team === 0;
      const sideSign = isHome ? 1 : -1; // ทีมเหย้าอยู่ซ้าย (-), ทีมเยือนอยู่ขวา (+)
      const hasBall = (isHome && matchSim.possessionSide === 0) || (!isHome && matchSim.possessionSide === 1);
      const t = matchSim.elapsed;
      const s = p.seed;

      let targetNormX;
      let targetNormZ;

      if (matchSim.phase === 'halftime') {
        targetNormX = p.baseNormX * 0.55;
        targetNormZ = p.baseNormZ * 0.55;
      } else if (p.isGK) {
        // โกลฝั่งซ้ายอยู่ราว -0.86, โกลฝั่งขวาอยู่ราว +0.86
        targetNormX = -sideSign * 0.86 + Math.sin(t * 1.4 + s) * 0.02;
        targetNormZ = Math.max(-0.20, Math.min(0.20, ballNormZ * 0.3 + Math.cos(t * 1.1 + s) * 0.04));
      } else {
        const shiftX = hasBall ? sideSign * 0.14 : -sideSign * 0.08;
        const roamX = Math.sin(t * 1.1 + s) * 0.09 + Math.cos(t * 0.5 + s * 1.5) * 0.05;
        const roamZ = Math.cos(t * 1.3 + s * 1.1) * 0.12 + Math.sin(t * 0.65 + s) * 0.06;

        targetNormX = p.baseNormX * 0.72 + ballNormX * 0.24 + shiftX + roamX;
        targetNormZ = p.baseNormZ * 0.72 + ballNormZ * 0.28 + roamZ;

        // กันไม่ให้แนวของแต่ละฝั่งล้ำข้ามไปกองรวมกันฝั่งเดียว
        if (isHome) {
          targetNormX = Math.max(-0.78, Math.min(0.58, targetNormX));
        } else {
          targetNormX = Math.max(-0.58, Math.min(0.78, targetNormX));
        }
        targetNormZ = Math.max(-0.86, Math.min(0.86, targetNormZ));
      }

      const desiredX = targetNormX * (pitchW * 0.46);
      const desiredZ = targetNormZ * (pitchD * 0.45);

      const prevX = p.mesh.position.x;
      const prevZ = p.mesh.position.z;
      const alpha = Math.min(1, dt * p.speed);

      p.mesh.position.x += (desiredX - prevX) * alpha;
      p.mesh.position.z += (desiredZ - prevZ) * alpha;

      const vx = p.mesh.position.x - prevX;
      const vz = p.mesh.position.z - prevZ;
      if (vx * vx + vz * vz > 0.00005) {
        p.mesh.rotation.y = Math.atan2(vx, vz);
      }
    }

    if (matchSim.goalFlashTimer > 0) {
      matchSim.goalFlashTimer -= dt;
      pitchMat.color.setHex(matchSim.goalFlashTimer > 0 ? 0x2ea043 : 0x1e6b34);
    }

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(animate);

  return {
    setCustomPositions(teamIndex, xiArray) {
      if (!Array.isArray(xiArray)) return;
      const sideSign = teamIndex === 0 ? 1 : -1;
      for (const p of players) {
        if (p.team !== teamIndex) continue;
        const slotData = xiArray[p.index];
        if (!slotData) continue;
        // แปลง x (0..1) เป็นโซนซ้าย-ขวาของฝั่งนั้นๆ โดยไม่ให้ล้ำข้ามแดนกลาง
        const rawX = (slotData.x ?? 0.5) * 2 - 1; // -1..+1
        const zonedX = teamIndex === 0
          ? -0.82 + Math.max(0, Math.min(1, slotData.x ?? 0.5)) * 1.15
          : 0.82 - Math.max(0, Math.min(1, slotData.x ?? 0.5)) * 1.15;
        const normZ = ((slotData.y ?? 0.5) * 2 - 1) * sideSign;
        p.baseNormX = Math.max(-0.82, Math.min(0.82, p.index === 0 ? -sideSign * 0.86 : zonedX || rawX * 0.6));
        p.baseNormZ = Math.max(-0.84, Math.min(0.84, p.index === 0 ? 0 : normZ));
        p.isGK = slotData.role === 'GK' || p.index === 0;
      }
    },
    triggerEvent(type, side) {
      matchSim.possessionSide = side === 1 ? 1 : 0;
      if (type === 'goal') {
        matchSim.goalFlashTimer = 1.4;
        const goalX = side === 0 ? pitchW * 0.48 : -pitchW * 0.48;
        ballMesh.position.set(goalX, 1.3, (Math.random() - 0.5) * 4);
      } else if (type === 'shot') {
        const goalX = side === 0 ? pitchW * 0.44 : -pitchW * 0.44;
        matchSim.ballTarget.set(goalX, 1.2, (Math.random() - 0.5) * 8);
      }
    },
    setRedCards() {},
    setMatchPhase(phase) {
      matchSim.phase = phase || 'first_half';
    },
    resetCamera() {
      yaw = 0;
      pitchAngle = 0.68;
      camDist = 72;
      applyCamera();
    },
    dispose() {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      host.innerHTML = '';
    }
  };
}
