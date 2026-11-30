import * as THREE from 'https://esm.sh/three@0.180.0';
import { OrbitControls } from 'https://esm.sh/three@0.180.0/examples/jsm/controls/OrbitControls.js';

export async function create3DMatch(container, options = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9ab4c4);
  scene.fog = new THREE.Fog(0x9ab4c4, 105, 205);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 300);
  camera.position.set(0, 48, 57);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setClearColor(0x9ab4c4);
  container.replaceChildren(renderer.domElement);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.target.set(0, 0, 0);
  controls.minDistance = 30;
  controls.maxDistance = 105;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.minPolarAngle = 0.22;

  scene.add(new THREE.HemisphereLight(0xe7f3ff, 0x263b27, 1.75));
  const sun = new THREE.DirectionalLight(0xfff4df, 2.65);
  sun.position.set(-38, 62, 28);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -58; sun.shadow.camera.right = 58;
  sun.shadow.camera.top = 58; sun.shadow.camera.bottom = -58;
  sun.shadow.bias = -0.00018;
  sun.shadow.normalBias = 0.025;
  scene.add(sun);

  const mat = (color, roughness = 0.82, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(230, 190), mat(0x26392e));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.28; ground.receiveShadow = true; scene.add(ground);

  const pitch = new THREE.Group(); scene.add(pitch);
  const grassBase = new THREE.Mesh(new THREE.PlaneGeometry(68, 46), mat(0x27733d));
  grassBase.rotation.x = -Math.PI / 2; grassBase.receiveShadow = true; pitch.add(grassBase);
  for (let i = 0; i < 10; i++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 46), mat(i % 2 ? 0x2d8045 : 0x236b39));
    stripe.rotation.x = -Math.PI / 2; stripe.position.set(-30.6 + i * 6.8, 0.012, 0); pitch.add(stripe);
  }

  const white = new THREE.MeshStandardMaterial({ color: 0xf4f3e9, roughness: 0.65, emissive: 0x202020 });
  function line(x1, z1, x2, z2, width = 0.075) {
    const dx = x2 - x1, dz = z2 - z1;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(dx, dz), 0.025, width), white);
    mesh.rotation.y = -Math.atan2(dz, dx);
    mesh.position.set((x1 + x2) / 2, 0.035, (z1 + z2) / 2);
    pitch.add(mesh);
  }
  function rect(x1, z1, x2, z2) { line(x1,z1,x2,z1); line(x2,z1,x2,z2); line(x2,z2,x1,z2); line(x1,z2,x1,z1); }
  rect(-33.7, -22.7, 33.7, 22.7);
  line(0, -22.7, 0, 22.7);
  const circle = new THREE.Mesh(new THREE.RingGeometry(9.08, 9.18, 96), white);
  circle.rotation.x = -Math.PI / 2; circle.position.y = 0.04; pitch.add(circle);
  for (const [x,z] of [[0,0],[-27,0],[27,0]]) {
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), white);
    dot.rotation.x = -Math.PI / 2; dot.position.set(x, 0.045, z); pitch.add(dot);
  }
  rect(-33.7,-9.2,-22.5,9.2); rect(22.5,-9.2,33.7,9.2);
  rect(-33.7,-4.1,-28.1,4.1); rect(28.1,-4.1,33.7,4.1);

  for (const side of [-1, 1]) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(9.15, 0.045, 6, 64, Math.PI * 0.72), white);
    arc.rotation.x = Math.PI / 2;
    arc.rotation.z = side === -1 ? Math.PI * 0.14 : Math.PI + Math.PI * 0.14;
    arc.position.set(side * 27, 0.04, 0); pitch.add(arc);
  }

  const goalWhite = mat(0xf6f6f2, 0.35, 0.18);
  for (const gx of [-34.05, 34.05]) {
    const inward = gx < 0 ? 1 : -1;
    for (const z of [-3.66, 3.66]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 2.44, 16), goalWhite);
      post.position.set(gx, 1.22, z); post.castShadow = true; scene.add(post);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 7.32, 16), goalWhite);
    bar.rotation.x = Math.PI / 2; bar.position.set(gx, 2.44, 0); bar.castShadow = true; scene.add(bar);
    const netMat = new THREE.LineBasicMaterial({ color: 0xe9eee9, transparent: true, opacity: 0.42 });
    const points = [];
    for (let y = 0.12; y <= 2.42; y += 0.24) {
      points.push(new THREE.Vector3(gx + inward * 2.2, y, -3.66), new THREE.Vector3(gx + inward * 2.2, y, 3.66));
    }
    for (let z = -3.66; z <= 3.67; z += 0.36) {
      points.push(new THREE.Vector3(gx + inward * 2.2, 0.12, z), new THREE.Vector3(gx + inward * 2.2, 2.42, z));
    }
    for (let z of [-3.66, 3.66]) points.push(new THREE.Vector3(gx, 0.12, z), new THREE.Vector3(gx + inward * 2.2, 0.12, z), new THREE.Vector3(gx, 2.42, z), new THREE.Vector3(gx + inward * 2.2, 2.42, z));
    const netGeo = new THREE.BufferGeometry().setFromPoints(points);
    scene.add(new THREE.LineSegments(netGeo, netMat));
  }

  const concrete = mat(0x68747a, 0.94);
  const darkConcrete = mat(0x35434b, 0.9);
  const seatMats = [0x253f50, 0x304b5b, 0x7a3434, 0x9b813d, 0x536c55].map(c => mat(c, 0.9));
  function stand(x, z, sx, sz, rotation = 0) {
    const group = new THREE.Group(); group.position.set(x, 0, z); group.rotation.y = rotation; scene.add(group);
    for (let tier = 0; tier < 4; tier++) {
      const depth = 4.2, height = 1.35, y = 1.1 + tier * 1.55, back = tier * 2.15;
      const step = new THREE.Mesh(new THREE.BoxGeometry(sx, height, depth), tier % 2 ? concrete : darkConcrete);
      step.position.set(0, y, -back); step.castShadow = true; step.receiveShadow = true; group.add(step);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(sx - 1, 0.48, depth - 0.7), seatMats[tier % seatMats.length]);
      seat.position.set(0, y + 0.75, -back); group.add(seat);
    }
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(sx + 1, 0.75, 0.8), mat(0x17252b, 0.72, 0.15));
    fascia.position.set(0, 7.7, -7.8); group.add(fascia);
  }
  stand(0, -28, 78, 8, 0); stand(0, 28, 78, 8, Math.PI);
  stand(-38, 0, 58, 8, Math.PI / 2); stand(38, 0, 58, 8, -Math.PI / 2);

  const crowdGeo = new THREE.BoxGeometry(0.2, 0.28, 0.16);
  const crowdColors = [0xd8dce0,0x263e67,0x8b3434,0xd0ad55,0x315c48,0x777f89,0xeeeeea];
  const crowd = new THREE.InstancedMesh(crowdGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), 2600);
  const dummy = new THREE.Object3D(); const color = new THREE.Color(); let crowdIndex = 0;
  let seed = 1337; const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const crowdZones = [
    {x:-36,z:-35,w:70,d:1.5},{x:-36,z:35,w:70,d:1.5},
    {x:-43,z:-25,w:1.5,d:50},{x:43,z:-25,w:1.5,d:50}
  ];
  for (const zone of crowdZones) for (let i=0;i<650;i++) {
    const px = zone.x + (rand()-0.5)*zone.w, pz = zone.z + (rand()-0.5)*zone.d;
    dummy.position.set(px, 3.1 + rand()*5.2, pz); dummy.rotation.y = rand()*Math.PI*2;
    const scale = 0.65 + rand()*0.75; dummy.scale.set(scale,scale,scale); dummy.updateMatrix();
    crowd.setMatrixAt(crowdIndex, dummy.matrix); color.setHex(crowdColors[Math.floor(rand()*crowdColors.length)]); crowd.setColorAt(crowdIndex,color); crowdIndex++;
  }
  crowd.count = crowdIndex; crowd.instanceMatrix.needsUpdate = true; if(crowd.instanceColor) crowd.instanceColor.needsUpdate = true; scene.add(crowd);

  const floodMat = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0xd9edff, emissiveIntensity: 2.5 });
  for (const [x,z] of [[-45,-31],[45,-31],[-45,31],[45,31]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.28,19,10), darkConcrete); pole.position.set(x,9.5,z); pole.castShadow=true; scene.add(pole);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.7,0.8,0.35), floodMat); panel.position.set(x,19,z); scene.add(panel);
    const lamp = new THREE.SpotLight(0xe8f3ff, 32, 90, Math.PI/5, 0.6, 1.4); lamp.position.set(x,18.5,z); lamp.target.position.set(0,0,0); scene.add(lamp,lamp.target);
  }

  const kitProfiles = {
    arsenal: { shirt:0xb51f32, sleeve:0xf2f0e9, shorts:0xf2f0e9, socks:0xb51f32, pattern:'solid', trim:0xb51f32, away:{shirt:0xe9dfc8,sleeve:0xe9dfc8,shorts:0x243c61,socks:0xe9dfc8,pattern:'solid',trim:0x243c61} },
    liverpool: { shirt:0xb5122b, sleeve:0xb5122b, shorts:0xb5122b, socks:0xb5122b, pattern:'geometric', trim:0xf2eee7, away:{shirt:0xe9e5d9,sleeve:0xe9e5d9,shorts:0x20252b,socks:0xe9e5d9,pattern:'geometric',trim:0xb5122b} },
    mancity: { shirt:0x65bde5, sleeve:0x65bde5, shorts:0xf5f5f0, socks:0x65bde5, pattern:'gradient', trim:0xb8e5f6, away:{shirt:0x222b42,sleeve:0x222b42,shorts:0x222b42,socks:0x222b42,pattern:'solid',trim:0x65bde5} },
    manutd: { shirt:0xc71932, sleeve:0xc71932, shorts:0xf4f2ec, socks:0x17191c, pattern:'solid', trim:0xf4f2ec, away:{shirt:0x234a91,sleeve:0x234a91,shorts:0x234a91,socks:0x234a91,pattern:'stripes',trim:0xc71932} },
    realmadrid: { shirt:0xf5f3ed, sleeve:0xf5f3ed, shorts:0xf5f3ed, socks:0xf5f3ed, pattern:'solid', trim:0xb7a16a, away:{shirt:0x26334c,sleeve:0x26334c,shorts:0x26334c,socks:0x26334c,pattern:'solid',trim:0xf5f3ed} },
    barcelona: { shirt:0x182b5a, sleeve:0x182b5a, shorts:0x182b5a, socks:0x8f1837, pattern:'stripes', trim:0x8f1837, away:{shirt:0xe9c94a,sleeve:0xe9c94a,shorts:0x182b5a,socks:0xe9c94a,pattern:'solid',trim:0x182b5a} },
    atletico: { shirt:0xe8e6df, sleeve:0xe8e6df, shorts:0x1e315e, socks:0xe8e6df, pattern:'stripes', trim:0xc51d36, away:{shirt:0x17243e,sleeve:0x17243e,shorts:0x17243e,socks:0x17243e,pattern:'solid',trim:0xe8e6df} },
    inter: { shirt:0x122b67, sleeve:0x122b67, shorts:0x101d43, socks:0x122b67, pattern:'stripes', trim:0x1599d0, away:{shirt:0xe9e7df,sleeve:0xe9e7df,shorts:0x122b67,socks:0xe9e7df,pattern:'solid',trim:0x122b67} },
    juventus: { shirt:0xf0eee7, sleeve:0xf0eee7, shorts:0x17191c, socks:0xf0eee7, pattern:'stripes', trim:0x17191c, away:{shirt:0x202b45,sleeve:0x202b45,shorts:0x202b45,socks:0x202b45,pattern:'solid',trim:0xf0eee7} },
    milan: { shirt:0x17191c, sleeve:0x17191c, shorts:0x17191c, socks:0x17191c, pattern:'stripes', trim:0xc51d36, away:{shirt:0xf0eee7,sleeve:0xf0eee7,shorts:0xf0eee7,socks:0xf0eee7,pattern:'solid',trim:0xc51d36} },
    bayern: { shirt:0xb81731, sleeve:0xb81731, shorts:0xb81731, socks:0xb81731, pattern:'geometric', trim:0xf0eee7, away:{shirt:0xf0eee7,sleeve:0xf0eee7,shorts:0xf0eee7,socks:0xf0eee7,pattern:'solid',trim:0xb81731} },
    dortmund: { shirt:0xf2d21b, sleeve:0xf2d21b, shorts:0x17191c, socks:0xf2d21b, pattern:'solid', trim:0x17191c, away:{shirt:0x17191c,sleeve:0x17191c,shorts:0x17191c,socks:0x17191c,pattern:'solid',trim:0xf2d21b} },
    psg: { shirt:0x183d85, sleeve:0x183d85, shorts:0x183d85, socks:0x183d85, pattern:'center', trim:0xd51f43, away:{shirt:0xf1efe9,sleeve:0xf1efe9,shorts:0xf1efe9,socks:0xf1efe9,pattern:'center',trim:0x183d85} },
    marseille: { shirt:0xf0eee7, sleeve:0xf0eee7, shorts:0xf0eee7, socks:0xf0eee7, pattern:'solid', trim:0x4d9ed1, away:{shirt:0x183d70,sleeve:0x183d70,shorts:0x183d70,socks:0x183d70,pattern:'solid',trim:0xf0eee7} }
  };

  function kitTexture(kit) {
    const canvas=document.createElement('canvas'); canvas.width=256; canvas.height=256;
    const c=canvas.getContext('2d'); const hex=n=>'#'+n.toString(16).padStart(6,'0');
    c.fillStyle=hex(kit.shirt); c.fillRect(0,0,256,256);
    if(kit.pattern==='gradient') { const g=c.createLinearGradient(0,0,0,256); g.addColorStop(0,'#287fb8');g.addColorStop(1,hex(kit.shirt));c.fillStyle=g;c.fillRect(0,0,256,256); }
    if(kit.pattern==='stripes') { c.fillStyle=hex(kit.trim); for(let x=0;x<256;x+=48)c.fillRect(x,0,19,256); }
    if(kit.pattern==='center') { c.fillStyle=hex(kit.trim);c.fillRect(91,0,74,256);c.fillStyle='#f3f2ed';c.fillRect(82,0,8,256);c.fillRect(166,0,8,256); }
    if(kit.pattern==='geometric') { c.strokeStyle=hex(kit.trim);c.globalAlpha=.22;c.lineWidth=7;for(let y=-256;y<512;y+=42){c.beginPath();c.moveTo(0,y);c.lineTo(256,y+256);c.stroke();}c.globalAlpha=1; }
    c.fillStyle=hex(kit.trim); c.fillRect(0,8,256,5); c.fillRect(0,243,256,5);
    const tex=new THREE.CanvasTexture(canvas); tex.colorSpace=THREE.SRGBColorSpace; return tex;
  }

  function selectedKit(team) {
    const key=String(team===0?options.homeClub||'arsenal':options.awayClub||'realmadrid').toLowerCase();
    const profile=kitProfiles[key]||kitProfiles[team===0?'arsenal':'realmadrid'];
    return team===1 ? profile.away : profile;
  }

  const skinTones = [0x8b573d,0xb97954,0xd39a72,0x6d4434,0xe0b08b];
  function makePlayer(team, x, z, number, keeper = false) {
    const root = new THREE.Group(); root.position.set(x,0,z); scene.add(root);
    const home = team === 0;
    const kit = selectedKit(team);
    const shirtColor = keeper ? (home ? 0xffc928 : 0x8ee4e9) : kit.shirt;
    const shortsColor = keeper ? shirtColor : kit.shorts;
    const sockColor = keeper ? shirtColor : kit.socks;
    const shirt = keeper ? mat(shirtColor,0.68) : new THREE.MeshStandardMaterial({map:kitTexture(kit),roughness:0.68});
    const sleeve = mat(keeper?shirtColor:kit.sleeve,0.72);
    const shorts = mat(shortsColor,0.78);
    const sock = mat(sockColor,0.8); const bootMat = mat(0x171b20,0.45);
    const skin = mat(skinTones[(number*3+team)%skinTones.length],0.88);
    const hair = mat([0x211b17,0x3a261b,0x171717,0x62442c][number%4],0.95);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.31,0.48,5,12),shirt); torso.position.y=1.43; torso.castShadow=true; root.add(torso);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.105,0.035,6,18),mat(0xd8d8d2)); collar.rotation.x=Math.PI/2; collar.position.y=1.77; root.add(collar);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.075,0.62,0.025),mat(kit.trim)); stripe.position.set(0,1.45,0.303); root.add(stripe);
    const shortsMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.255,0.29,0.32,16),shorts); shortsMesh.position.y=0.94; shortsMesh.castShadow=true; root.add(shortsMesh);
    for (const side of [-1,1]) {
      const shortPiping = new THREE.Mesh(new THREE.BoxGeometry(0.025,0.25,0.018),mat(kit.trim,0.72));
      shortPiping.position.set(side*0.252,0.94,0.12); root.add(shortPiping);
    }
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.11,0.16,10),skin); neck.position.y=1.79; root.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19,16,14),skin); head.scale.set(0.92,1.12,0.95); head.position.y=2.02; head.castShadow=true; root.add(head);
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.195,14,10,0,Math.PI*2,0,Math.PI*0.48),hair); hairCap.position.y=2.095; root.add(hairCap);
    const faceDetails = new THREE.Group(); faceDetails.position.set(0,2.015,0.174); root.add(faceDetails);
    const eyeWhite = mat(0xf1eee7,0.55), eyeDark = mat(0x211d19,0.55);
    for (const side of [-1,1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.047,8,8),skin);
      ear.position.set(side*0.177,0,0); root.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018,8,8),eyeWhite);
      eye.position.set(side*0.061,0.025,0.012); faceDetails.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.009,7,7),eyeDark);
      pupil.position.set(side*0.061,0.025,0.027); faceDetails.add(pupil);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025,8,8),skin);
    nose.scale.set(0.7,0.8,1.1); nose.position.set(0,-0.025,0.025); faceDetails.add(nose);

    const limbs=[];
    for (const side of [-1,1]) {
      const armPivot=new THREE.Group(); armPivot.position.set(side*0.34,1.62,0); root.add(armPivot);
      const arm=new THREE.Mesh(new THREE.CapsuleGeometry(0.082,0.36,5,10),sleeve); arm.position.set(side*0.025,-0.22,0); arm.rotation.z=side*-0.12; arm.castShadow=true; armPivot.add(arm);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.078,0.078,0.055,10),mat(kit.trim,0.72));
      cuff.position.set(side*0.025,-0.405,0); armPivot.add(cuff);
      const hand=new THREE.Mesh(new THREE.SphereGeometry(0.075,10,8),skin); hand.position.set(side*0.04,-0.46,0); armPivot.add(hand);
      const legPivot=new THREE.Group(); legPivot.position.set(side*0.14,0.83,0); root.add(legPivot);
      const upper=new THREE.Mesh(new THREE.CapsuleGeometry(0.105,0.25,4,9),skin); upper.position.y=-0.19; upper.castShadow=true; legPivot.add(upper);
      const sockMesh=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.09,0.37,12),sock); sockMesh.position.y=-0.49; sockMesh.castShadow=true; legPivot.add(sockMesh);
      const sockTop = new THREE.Mesh(new THREE.CylinderGeometry(0.078,0.078,0.055,12),mat(kit.trim,0.78));
      sockTop.position.y=-0.315; legPivot.add(sockTop);
      const shinBand = new THREE.Mesh(new THREE.CylinderGeometry(0.078,0.078,0.035,12),mat(0xf0eee7,0.78));
      shinBand.position.y=-0.43; legPivot.add(shinBand);
      const boot=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.11,0.29),bootMat); boot.position.set(0,-0.69,0.075); boot.castShadow=true; legPivot.add(boot);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.152,0.025,0.292),mat(0x080a0c,0.55));
      sole.position.set(0,-0.746,0.075); legPivot.add(sole);
      limbs.push({armPivot,legPivot});
    }
    const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.16,0.2),new THREE.MeshBasicMaterial({color:home?0x252525:0xffffff}));
    badge.position.set(0.13,1.47,0.318); root.add(badge);
    const numberCanvas = document.createElement('canvas'); numberCanvas.width=128; numberCanvas.height=128;
    const nctx=numberCanvas.getContext('2d'); nctx.clearRect(0,0,128,128);
    nctx.font='bold 86px Arial'; nctx.textAlign='center'; nctx.textBaseline='middle';
    nctx.fillStyle=home?'#f7f4eb':'#20232a'; nctx.fillText(String(number),64,67);
    const numberTexture=new THREE.CanvasTexture(numberCanvas); numberTexture.colorSpace=THREE.SRGBColorSpace;
    const backNumber=new THREE.Mesh(new THREE.PlaneGeometry(0.25,0.31),new THREE.MeshBasicMaterial({map:numberTexture,transparent:true,depthWrite:false}));
    backNumber.position.set(0,1.48,-0.316); backNumber.rotation.y=Math.PI; root.add(backNumber);

    return { root, limbs, baseX: x, baseZ: z, phase: (number * 1.71 + team * 2.4), team, keeper };
  }

  const defaultCoords = [[-29,0],[-23,-15],[-23,-5],[-23,5],[-23,15],[-10,-15],[-10,-5],[-10,5],[-10,15],[4,-6],[4,6]];
  const homePlayers = defaultCoords.map((p, i) => makePlayer(0, p[0], p[1], i + 1, i === 0));
  const awayPlayers = defaultCoords.map((p, i) => makePlayer(1, -p[0], -p[1], i + 1, i === 0));
  const players = [...homePlayers, ...awayPlayers];

  // Ball
  const ballGroup = new THREE.Group(); scene.add(ballGroup);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.34,24,18),mat(0xf6f4e9,0.38)); ball.castShadow=true; ballGroup.add(ball);
  const panelMat = new THREE.MeshStandardMaterial({color:0x20252a,roughness:0.72});
  for(let i=0;i<5;i++) { const panel=new THREE.Mesh(new THREE.CircleGeometry(0.105,5),panelMat); panel.position.set(Math.cos(i*Math.PI*2/5)*0.2,Math.sin(i*Math.PI*2/5)*0.2,0.29); panel.lookAt(panel.position.clone().multiplyScalar(2)); ballGroup.add(panel); }
  ballGroup.position.set(0,0.36,0);

  let animState = {
    mode: 'play',
    side: 0,
    timer: 0,
    ballStart: new THREE.Vector3(0, 0.35, 0),
    ballEnd: new THREE.Vector3(0, 0.35, 0),
    possessionBias: 0
  };

  // รับพิกัดอิสระทั้ง 11 ตัว (normX: 0..1 จากซ้ายไปขวา, normY: 0..1 จากบนลงล่าง)
  function setCustomPositions(team, normCoords) {
    if (!Array.isArray(normCoords) || normCoords.length < 11) return;
    const list = team === 0 ? homePlayers : awayPlayers;
    const sign = team === 0 ? 1 : -1;
    list.forEach((p, i) => {
      // แปลงค่า 0..1 เป็นพิกัดสนาม 3D (-32..+32 ในแกน X, -21..+21 ในแกน Z)
      const fieldX = (normCoords[i].x - 0.5) * 64;
      const fieldZ = (normCoords[i].y - 0.5) * 42;
      p.baseX = fieldX * sign;
      p.baseZ = fieldZ * sign;
    });
  }

  function triggerEvent(type, side, possessionHome = 50) {
    animState.possessionBias = (possessionHome - 50) / 35;

    if (type === 'goal' || type === 'shot') {
      animState.mode = type;
      animState.side = side;
      animState.timer = 0;
      const dir = side === 0 ? 1 : -1;
      animState.ballStart.set(dir * 20, 0.36, (Math.random() - 0.5) * 10);
      if (type === 'goal') {
        animState.ballEnd.set(dir * 34.8, 1.1 + Math.random() * 0.8, (Math.random() - 0.5) * 5.2);
      } else {
        animState.ballEnd.set(dir * 32.5, 0.4 + Math.random() * 1.4, (Math.random() - 0.5) * 9.5);
      }
    }
  }

  const clock = new THREE.Clock(); let raf = 0, dead = false;
  function resize() {
    const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight);
    camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
  }
  const observer = new ResizeObserver(resize); observer.observe(container); resize();

  function frame() {
    if (dead) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.getElapsedTime();

    if (animState.mode === 'goal' || animState.mode === 'shot') {
      animState.timer += dt;
      const progress = Math.min(1, animState.timer / 0.75);
      ballGroup.position.lerpVectors(animState.ballStart, animState.ballEnd, progress);
      ballGroup.position.y += Math.sin(progress * Math.PI) * 1.35;
      ballGroup.rotation.x += dt * 18;

      if (animState.timer > 2.4) {
        animState.mode = 'play';
        ballGroup.position.set(0, 0.36, 0);
      }
    } else {
      const centerShift = animState.possessionBias * 14;
      const targetBX = centerShift + Math.sin(t * 0.85) * 9.5;
      const targetBZ = Math.sin(t * 1.15) * 11.5;
      ballGroup.position.x += (targetBX - ballGroup.position.x) * 0.04;
      ballGroup.position.z += (targetBZ - ballGroup.position.z) * 0.04;
      ballGroup.position.y = 0.35 + Math.abs(Math.sin(t * 4.5)) * 0.14;
      ballGroup.rotation.set(t * 2.2, t * 1.8, t * 1.1);
    }

    players.forEach((p) => {
      let tx = p.baseX;
      let tz = p.baseZ;

      if (!p.keeper) {
        tx += ballGroup.position.x * 0.22 + Math.sin(t * 0.7 + p.phase) * 0.7;
        tz += ballGroup.position.z * 0.18 + Math.cos(t * 0.9 + p.phase) * 0.7;
        tx = Math.max(-32, Math.min(32, tx));
        tz = Math.max(-21, Math.min(21, tz));
      } else {
        tz = Math.max(-3.2, Math.min(3.2, p.baseZ + ballGroup.position.z * 0.22));
      }

      const dx = tx - p.root.position.x;
      const dz = tz - p.root.position.z;
      const speed = Math.hypot(dx, dz);

      p.root.position.x += dx * 0.07;
      p.root.position.z += dz * 0.07;

      const angleToBall = Math.atan2(ballGroup.position.x - p.root.position.x, ballGroup.position.z - p.root.position.z);
      p.root.rotation.y = angleToBall;

      if (animState.mode === 'goal' && p.team === animState.side && !p.keeper) {
        p.root.position.y = Math.abs(Math.sin(t * 10 + p.phase)) * 0.45;
        p.limbs.forEach((limb) => { limb.armPivot.rotation.x = Math.PI * 0.85; });
      } else {
        const stride = Math.min(1, speed * 2.5) * 0.45 + 0.12;
        p.root.position.y = Math.abs(Math.sin(t * 6 + p.phase)) * 0.03;
        p.limbs.forEach((limb, j) => {
          limb.legPivot.rotation.x = Math.sin(t * 7 + p.phase + j * Math.PI) * stride;
          limb.armPivot.rotation.x = Math.sin(t * 7 + p.phase + j * Math.PI + Math.PI) * (stride * 0.6);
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
    triggerEvent,
    resetCamera() { camera.position.set(0, 48, 57); controls.target.set(0, 0, 0); controls.update(); },
    dispose() { dead = true; cancelAnimationFrame(raf); observer.disconnect(); controls.dispose(); renderer.dispose(); container.replaceChildren(); }
  };
}
