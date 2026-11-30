function updateFreeMovement(players, ballPos, possessionSide, elapsed, dt) {
  const pitchHalfW = 48; // ปรับตามขนาดความกว้างสนามจริงใน match3d.js
  const pitchHalfD = 32; // ปรับตามขนาดความยาวสนามจริงใน match3d.js

  players.forEach((p, idx) => {
    const isHome = p.team === 0;
    const hasBall = (isHome && possessionSide === 0) || (!isHome && possessionSide === 1);
    const seed = p.seed ?? (idx * 1.37 + (isHome ? 0.4 : 2.1));

    // โซนตั้งต้นของนักเตะแต่ละคน (ค่า normalized -1 ถึง 1)
    const homeBaseX = p.homeNormX ?? (((idx % 4) - 1.5) * 0.45);
    const homeBaseZ = p.homeNormZ ?? ((((idx * 3) % 5) - 2) * 0.35);

    // ทิศทางบุก: ทีมเหย้าบุกไปทาง +X, ทีมเยือนบุกไปทาง -X
    const attackDir = isHome ? 1 : -1;
    const ballNormX = Math.max(-1, Math.min(1, ballPos.x / pitchHalfW));
    const ballNormZ = Math.max(-1, Math.min(1, ballPos.z / pitchHalfD));

    // อิทธิพลของลูกบอลตามบทบาท (GK ขยับน้อย, แนวรุก/กลางขยับตามเกมมากขึ้น)
    const roleWeight = p.isGK ? 0.18 : 0.55;
    const shiftX = hasBall ? attackDir * 0.16 : -attackDir * 0.12;

    // การวิ่งอิสระแบบโค้ง/ทแยง (ไม่ล็อกแค่แกนเดียว)
    const roamX = Math.sin(elapsed * 1.15 + seed) * 0.11 + Math.cos(elapsed * 0.55 + seed * 1.7) * 0.06;
    const roamZ = Math.cos(elapsed * 1.35 + seed * 1.2) * 0.14 + Math.sin(elapsed * 0.7 + seed) * 0.07;

    let targetNormX = homeBaseX * (1 - roleWeight * 0.45) + ballNormX * roleWeight + shiftX + roamX;
    let targetNormZ = homeBaseZ * (1 - roleWeight * 0.4) + ballNormZ * (roleWeight * 0.75) + roamZ;

    if (p.isGK) {
      targetNormX = attackDir * 0.88 + Math.sin(elapsed * 1.4 + seed) * 0.03;
      targetNormZ = Math.max(-0.22, Math.min(0.22, ballNormZ * 0.35 + roamZ * 0.25));
    }

    targetNormX = Math.max(-0.94, Math.min(0.94, targetNormX));
    targetNormZ = Math.max(-0.92, Math.min(0.92, targetNormZ));

    const targetX = targetNormX * pitchHalfW;
    const targetZ = targetNormZ * pitchHalfD;

    const prevX = p.mesh.position.x;
    const prevZ = p.mesh.position.z;
    const smooth = Math.min(1, dt * (p.speed ?? 3.6));

    p.mesh.position.x += (targetX - prevX) * smooth;
    p.mesh.position.z += (targetZ - prevZ) * smooth;

    const dx = p.mesh.position.x - prevX;
    const dz = p.mesh.position.z - prevZ;
    if (dx * dx + dz * dz > 0.0001) {
      p.mesh.rotation.y = Math.atan2(dx, dz);
    }
  });
}
