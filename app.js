import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { create3DMatch } from './match3d.js';

const SUPABASE_URL = 'https://ciumqxoapdbrjyfkzikk.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_B4Lq3CgbJ6BPJJk_tkrtsQ_ScyugyjV';
const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const $ = id => document.getElementById(id);

let user = null, roomId = null, channel = null, me = null, match3d = null, match3dKey = null;
let isRoomHost = false, selectedPinIndex = 1;

const clubData = {
  mancity: { name: 'Manchester City', att: 91, mid: 91, def: 88 },
  realmadrid: { name: 'Real Madrid', att: 92, mid: 90, def: 87 },
  arsenal: { name: 'Arsenal', att: 87, mid: 88, def: 89 },
  liverpool: { name: 'Liverpool', att: 89, mid: 87, def: 86 },
  bayern: { name: 'Bayern Munich', att: 90, mid: 88, def: 85 },
  barcelona: { name: 'Barcelona', att: 88, mid: 89, def: 85 },
  inter: { name: 'Inter', att: 86, mid: 87, def: 87 },
  psg: { name: 'PSG', att: 88, mid: 86, def: 84 },
  atletico: { name: 'Atlético Madrid', att: 84, mid: 85, def: 88 },
  juventus: { name: 'Juventus', att: 83, mid: 84, def: 86 },
  milan: { name: 'AC Milan', att: 85, mid: 84, def: 83 },
  dortmund: { name: 'Borussia Dortmund', att: 85, mid: 84, def: 82 },
  manutd: { name: 'Manchester United', att: 83, mid: 84, def: 82 },
  marseille: { name: 'Marseille', att: 80, mid: 80, def: 79 }
};

// พิกัดมาตรฐานของแต่ละตำแหน่งบนกระดาน (x: 0..1 ซ้าย->ขวา, y: 0..1 บน->ล่าง)
const roleSlots = {
  GK:  { x: 0.06, y: 0.50, zone: 'GK' },
  LB:  { x: 0.22, y: 0.16, zone: 'DEF' },
  CB:  { x: 0.20, y: 0.50, zone: 'DEF' },
  RB:  { x: 0.22, y: 0.84, zone: 'DEF' },
  DMF: { x: 0.34, y: 0.50, zone: 'MID' },
  LMF: { x: 0.46, y: 0.16, zone: 'MID' },
  CMF: { x: 0.46, y: 0.50, zone: 'MID' },
  RMF: { x: 0.46, y: 0.84, zone: 'MID' },
  AMF: { x: 0.59, y: 0.50, zone: 'MID' },
  LWF: { x: 0.74, y: 0.18, zone: 'ATT' },
  CF:  { x: 0.79, y: 0.50, zone: 'ATT' },
  RWF: { x: 0.74, y: 0.82, zone: 'ATT' }
};

const outfieldRoleChoices = ['CB', 'LB', 'RB', 'DMF', 'CMF', 'AMF', 'LMF', 'RMF', 'LWF', 'CF', 'RWF'];

const formationPresets = {
  '4-4-2': [
    { x: 0.06, y: 0.50, role: 'GK' },
    { x: 0.22, y: 0.15, role: 'LB' }, { x: 0.20, y: 0.38, role: 'CB' }, { x: 0.20, y: 0.62, role: 'CB' }, { x: 0.22, y: 0.85, role: 'RB' },
    { x: 0.46, y: 0.15, role: 'LMF' }, { x: 0.46, y: 0.38, role: 'CMF' }, { x: 0.46, y: 0.62, role: 'CMF' }, { x: 0.46, y: 0.85, role: 'RMF' },
    { x: 0.76, y: 0.36, role: 'CF' }, { x: 0.76, y: 0.64, role: 'CF' }
  ],
  '4-3-3': [
    { x: 0.06, y: 0.50, role: 'GK' },
    { x: 0.22, y: 0.15, role: 'LB' }, { x: 0.20, y: 0.38, role: 'CB' }, { x: 0.20, y: 0.62, role: 'CB' }, { x: 0.22, y: 0.85, role: 'RB' },
    { x: 0.36, y: 0.50, role: 'DMF' }, { x: 0.48, y: 0.30, role: 'CMF' }, { x: 0.48, y: 0.70, role: 'CMF' },
    { x: 0.74, y: 0.18, role: 'LWF' }, { x: 0.80, y: 0.50, role: 'CF' }, { x: 0.74, y: 0.82, role: 'RWF' }
  ],
  '5-3-2': [
    { x: 0.06, y: 0.50, role: 'GK' },
    { x: 0.24, y: 0.12, role: 'LB' }, { x: 0.19, y: 0.31, role: 'CB' }, { x: 0.18, y: 0.50, role: 'CB' }, { x: 0.19, y: 0.69, role: 'CB' }, { x: 0.24, y: 0.88, role: 'RB' },
    { x: 0.36, y: 0.50, role: 'DMF' }, { x: 0.48, y: 0.32, role: 'CMF' }, { x: 0.48, y: 0.68, role: 'CMF' },
    { x: 0.76, y: 0.36, role: 'CF' }, { x: 0.76, y: 0.64, role: 'CF' }
  ],
  '4-2-3-1': [
    { x: 0.06, y: 0.50, role: 'GK' },
    { x: 0.22, y: 0.15, role: 'LB' }, { x: 0.20, y: 0.38, role: 'CB' }, { x: 0.20, y: 0.62, role: 'CB' }, { x: 0.22, y: 0.85, role: 'RB' },
    { x: 0.35, y: 0.36, role: 'DMF' }, { x: 0.35, y: 0.64, role: 'DMF' },
    { x: 0.54, y: 0.18, role: 'LMF' }, { x: 0.59, y: 0.50, role: 'AMF' }, { x: 0.54, y: 0.82, role: 'RMF' },
    { x: 0.80, y: 0.50, role: 'CF' }
  ],
  '3-2-5': [
    { x: 0.06, y: 0.50, role: 'GK' },
    { x: 0.20, y: 0.25, role: 'CB' }, { x: 0.18, y: 0.50, role: 'CB' }, { x: 0.20, y: 0.75, role: 'CB' },
    { x: 0.38, y: 0.35, role: 'DMF' }, { x: 0.38, y: 0.65, role: 'DMF' },
    { x: 0.74, y: 0.12, role: 'LWF' }, { x: 0.76, y: 0.31, role: 'CF' }, { x: 0.80, y: 0.50, role: 'CF' }, { x: 0.76, y: 0.69, role: 'CF' }, { x: 0.74, y: 0.88, role: 'RWF' }
  ]
};

const cloneCoords = list => list.map(p => ({ x: p.x, y: p.y, role: p.role }));

// คำนวณชื่อตำแหน่งอัตโนมัติตามพิกัด (x, y) เมื่อลากตัวผู้เล่น
function detectRoleFromXY(x, y, index) {
  if (index === 0) return 'GK';
  if (x < 0.29) {
    if (y < 0.26) return 'LB';
    if (y > 0.74) return 'RB';
    return 'CB';
  }
  if (x < 0.65) {
    if (x < 0.40 && y >= 0.28 && y <= 0.72) return 'DMF';
    if (x > 0.54 && y >= 0.28 && y <= 0.72) return 'AMF';
    if (y < 0.24) return 'LMF';
    if (y > 0.76) return 'RMF';
    return 'CMF';
  }
  if (y < 0.26) return 'LWF';
  if (y > 0.74) return 'RWF';
  return 'CF';
}

function getZoneOfRole(role) {
  if (role === 'GK') return 'GK';
  if (['CB', 'LB', 'RB'].includes(role)) return 'DEF';
  if (['DMF', 'CMF', 'AMF', 'LMF', 'RMF'].includes(role)) return 'MID';
  return 'ATT';
}

let teamPlans = [
  { coords: cloneCoords(formationPresets['4-4-2']), mentality: 'balanced' },
  { coords: cloneCoords(formationPresets['4-4-2']), mentality: 'balanced' }
];

function note(s, bad = false) {
  const n = $('notice');
  n.textContent = s;
  n.classList.remove('hidden');
  n.style.borderColor = bad ? '#d65b5b' : 'var(--line)';
}
function hideNote() { $('notice').classList.add('hidden'); }

async function action(id, fn) {
  const b = $(id);
  b.disabled = true;
  hideNote();
  try { await fn(); }
  catch (e) { note(e?.message || String(e), true); }
  finally { b.disabled = false; }
}

function showAuth() {
  $('auth').classList.toggle('hidden', !!user);
  $('lobby').classList.toggle('hidden', !user);
  if (!user) $('currentRoom').classList.add('hidden');
}

async function ensureProfile() {
  let r = await sb.from('profiles').select('id,display_name').eq('id', user.id).maybeSingle();
  if (r.error) throw r.error;
  if (!r.data) {
    let x = await sb.from('profiles').insert({
      id: user.id,
      display_name: $('displayName').value.trim() || user.email.split('@')[0]
    });
    if (x.error && x.error.code !== '23505') throw x.error;
  }
}

async function onSession(session) {
  user = session?.user || null;
  showAuth();
  if (user) {
    await ensureProfile();
    $('who').textContent = user.email;
    await refreshRooms();
  }
}

async function refreshRooms() {
  let r = await sb.from('game_rooms').select('id,room_code,room_name').eq('status', 'waiting').order('created_at', { ascending: false }).limit(20);
  if (r.error) throw r.error;
  const el = $('rooms');
  el.replaceChildren();
  if (!r.data.length) { el.textContent = 'ยังไม่มีห้องเปิดอยู่'; return; }
  for (const x of r.data) {
    const d = document.createElement('div');
    d.className = 'room';
    const t = document.createElement('span');
    t.textContent = `${x.room_name} · ${x.room_code}`;
    const b = document.createElement('button');
    b.className = 'secondary';
    b.textContent = 'เข้าร่วม';
    b.onclick = () => { $('roomCode').value = x.room_code; $('join').click(); };
    d.append(t, b);
    el.append(d);
  }
}

// --- TACTICS & ROLE EDITOR ---
let matchTimer = null, matchState = null, matchSpeed = 1, matchPaused = false, matchSolo = false;

function getMyTeamIndex() {
  return (matchSolo || isRoomHost) ? 0 : 1;
}

function analyzeCoords(coords, clubId, mentality) {
  const base = clubData[clubId] || { att: 82, mid: 82, def: 82 };
  let defCount = 0, midCount = 0, attCount = 0;

  for (let i = 1; i < coords.length; i++) {
    const role = coords[i].role || detectRoleFromXY(coords[i].x, coords[i].y, i);
    const zone = getZoneOfRole(role);
    if (zone === 'DEF') defCount++;
    else if (zone === 'MID') midCount++;
    else attCount++;
  }

  let attBonus = (attCount - 2) * 3.8;
  let midBonus = (midCount - 4) * 3.0;
  let defBonus = (defCount - 4) * 3.8;

  if (mentality === 'attack') { attBonus += 6; defBonus -= 5; }
  if (mentality === 'defensive') { attBonus -= 5; defBonus += 6; }

  return {
    shape: `${defCount} - ${midCount} - ${attCount}`,
    att: Math.round(Math.max(50, Math.min(99, base.att + attBonus))),
    mid: Math.round(Math.max(50, Math.min(99, base.mid + midBonus))),
    def: Math.round(Math.max(50, Math.min(99, base.def + defBonus)))
  };
}

function renderRoleEditorUI() {
  const idx = getMyTeamIndex();
  const pt = teamPlans[idx].coords[selectedPinIndex] || teamPlans[idx].coords[1];
  const currentRole = pt.role || detectRoleFromXY(pt.x, pt.y, selectedPinIndex);

  $('selectedPlayerLabel').textContent = `ผู้เล่นหมายเลข ${selectedPinIndex + 1} · ตำแหน่ง: ${currentRole}`;
  const container = $('roleButtons');
  container.replaceChildren();

  if (selectedPinIndex === 0) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'secondary sm active-pos';
    b.textContent = 'GK (ผู้รักษาประตู)';
    container.append(b);
    return;
  }

  for (const rName of outfieldRoleChoices) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'secondary sm' + (currentRole === rName ? ' active-pos' : '');
    btn.textContent = rName;
    btn.onclick = () => {
      const slot = roleSlots[rName];
      if (!slot) return;
      teamPlans[idx].coords[selectedPinIndex] = { x: slot.x, y: slot.y, role: rName };
      renderPinsFromCurrentPlan();
      renderRoleEditorUI();
      syncMyPlanTo3DAndNetwork(true);
    };
    container.append(btn);
  }
}

function updateTacticSummaryUI() {
  const idx = getMyTeamIndex();
  const plan = teamPlans[idx];
  const clubId = matchState?.clubs?.[idx] || $('club').value || 'arsenal';
  const stats = analyzeCoords(plan.coords, clubId, plan.mentality);

  $('detectedShape').textContent = stats.shape;
  $('effAtt').textContent = stats.att;
  $('effMid').textContent = stats.mid;
  $('effDef').textContent = stats.def;
}

function syncMyPlanTo3DAndNetwork(announce = false) {
  const idx = getMyTeamIndex();
  const plan = teamPlans[idx];

  updateTacticSummaryUI();
  match3d?.setCustomPositions(idx, plan.coords);

  if (!matchSolo && channel && matchState && !matchState.finished) {
    if (isRoomHost) {
      if (announce) {
        const shape = $('detectedShape').textContent;
        logEvent(`📋 ${matchState.names[0]} ปรับแผน ${shape} (${plan.mentality})`, true);
      }
    } else {
      channel.send({
        type: 'broadcast',
        event: 'guest_plan',
        payload: { coords: plan.coords, mentality: plan.mentality, announce }
      });
    }
  } else if (matchSolo && announce && matchState && !matchState.finished) {
    const shape = $('detectedShape').textContent;
    logEvent(`📋 คุณอัปเดตแผนเป็น ${shape}`);
  }
}

function initTacticalBoard() {
  const board = $('pitchBoard');
  board.querySelectorAll('.player-pin').forEach(el => el.remove());

  const idx = getMyTeamIndex();
  const coords = teamPlans[idx].coords;

  coords.forEach((pt, i) => {
    const pin = document.createElement('div');
    pin.className = 'player-pin' + (i === 0 ? ' gk' : '') + (i === selectedPinIndex ? ' selected' : '');
    pin.textContent = i + 1;
    pin.style.left = (pt.x * 100) + '%';
    pin.style.top = (pt.y * 100) + '%';

    const tag = document.createElement('span');
    tag.className = 'pos-tag';
    tag.textContent = pt.role || detectRoleFromXY(pt.x, pt.y, i);
    pin.append(tag);

    pin.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      selectedPinIndex = i;
      board.querySelectorAll('.player-pin').forEach((el, k) => el.classList.toggle('selected', k === i));
      renderRoleEditorUI();

      pin.setPointerCapture(e.pointerId);
      pin.classList.add('dragging');
    });

    pin.addEventListener('pointermove', (e) => {
      if (!pin.hasPointerCapture(e.pointerId)) return;
      const rect = board.getBoundingClientRect();
      let nx = (e.clientX - rect.left) / rect.width;
      let ny = (e.clientY - rect.top) / rect.height;

      if (i === 0) {
        nx = Math.max(0.03, Math.min(0.15, nx));
        ny = Math.max(0.26, Math.min(0.74, ny));
      } else {
        nx = Math.max(0.11, Math.min(0.94, nx));
        ny = Math.max(0.08, Math.min(0.92, ny));
      }

      const newRole = detectRoleFromXY(nx, ny, i);
      teamPlans[idx].coords[i] = { x: nx, y: ny, role: newRole };
      pin.style.left = (nx * 100) + '%';
      pin.style.top = (ny * 100) + '%';
      tag.textContent = newRole;

      renderRoleEditorUI();
      updateTacticSummaryUI();
      match3d?.setCustomPositions(idx, teamPlans[idx].coords);
    });

    const endDrag = (e) => {
      if (pin.hasPointerCapture(e.pointerId)) {
        pin.releasePointerCapture(e.pointerId);
      }
      if (pin.classList.contains('dragging')) {
        pin.classList.remove('dragging');
        syncMyPlanTo3DAndNetwork(true);
      }
    };

    pin.addEventListener('pointerup', endDrag);
    pin.addEventListener('pointercancel', endDrag);

    board.append(pin);
  });

  renderRoleEditorUI();
  updateTacticSummaryUI();
}

function renderPinsFromCurrentPlan() {
  const board = $('pitchBoard');
  const idx = getMyTeamIndex();
  const coords = teamPlans[idx].coords;
  const pins = board.querySelectorAll('.player-pin');

  pins.forEach((pin, i) => {
    const pt = coords[i];
    if (!pt) return;
    pin.classList.toggle('selected', i === selectedPinIndex);
    pin.style.left = (pt.x * 100) + '%';
    pin.style.top = (pt.y * 100) + '%';
    const tag = pin.querySelector('.pos-tag');
    if (tag) tag.textContent = pt.role || detectRoleFromXY(pt.x, pt.y, i);
  });
}

document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.onclick = () => {
    const preset = formationPresets[btn.dataset.preset];
    if (!preset) return;
    const idx = getMyTeamIndex();
    teamPlans[idx].coords = cloneCoords(preset);
    renderPinsFromCurrentPlan();
    renderRoleEditorUI();
    syncMyPlanTo3DAndNetwork(true);
  };
});

$('tacticMentality').onchange = () => {
  const idx = getMyTeamIndex();
  teamPlans[idx].mentality = $('tacticMentality').value;
  syncMyPlanTo3DAndNetwork(true);
};

// --- MATCH ENGINE ---
function logEvent(text, broadcast = false) {
  const log = $('eventLog');
  const row = document.createElement('div');
  row.textContent = text;
  log.prepend(row);
  while (log.children.length > 25) log.lastChild.remove();

  if (broadcast && channel && isRoomHost && !matchSolo) {
    channel.send({ type: 'broadcast', event: 'match_log', payload: { text } });
  }
}

function updateMatchUI() {
  if (!matchState) return;
  $('matchClock').textContent = String(matchState.minute).padStart(2, '0') + ':00';
  $('scorePill').textContent = `${matchState.names[0]} ${matchState.goals[0]} - ${matchState.goals[1]} ${matchState.names[1]}`;
  $('shotsStat').textContent = `${matchState.shots[0]} - ${matchState.shots[1]}`;
  $('possessionStat').textContent = `${matchState.possession[0]}% - ${matchState.possession[1]}%`;
  $('cardsStat').textContent = `${matchState.yellow[0]}/${matchState.red[0]} - ${matchState.yellow[1]}/${matchState.red[1]}`;
  match3d?.setRedCards(matchState.red[0], matchState.red[1]);
}

function stopMatch() {
  if (matchTimer) { clearInterval(matchTimer); matchTimer = null; }
}

function getEffectiveStats(side) {
  const clubId = matchState.clubs[side];
  const plan = teamPlans[side];
  const stats = analyzeCoords(plan.coords, clubId, plan.mentality);
  const redPenalty = matchState.red[side] * 12;

  return {
    att: Math.max(45, stats.att - redPenalty),
    mid: Math.max(45, stats.mid - redPenalty),
    def: Math.max(45, stats.def - redPenalty)
  };
}

function resetMatchSimulation(clubs = ['arsenal', 'realmadrid']) {
  stopMatch();
  matchPaused = false;
  matchSpeed = 1;

  matchState = {
    minute: 0,
    clubs,
    names: [clubData[clubs[0]]?.name || 'เจ้าบ้าน', clubData[clubs[1]]?.name || 'ทีมเยือน'],
    goals: [0, 0],
    shots: [0, 0],
    yellow: [0, 0],
    red: [0, 0],
    possession: [50, 50],
    finished: false
  };

  $('pauseMatch').textContent = 'พักการแข่งขัน';
  $('speedMatch').textContent = 'ความเร็ว x1';
  $('eventLog').replaceChildren();
  initTacticalBoard();
  match3d?.setRedCards(0, 0);
  match3d?.setCustomPositions(0, teamPlans[0].coords);
  match3d?.setCustomPositions(1, teamPlans[1].coords);

  logEvent('0\' 📣 เริ่มการแข่งขัน — ผู้ตัดสินเป่านกหวีด!', true);
  updateMatchUI();
  runMatchClock();
}

function runMatchClock() {
  stopMatch();
  if (!matchSolo && !isRoomHost) return;

  matchTimer = setInterval(() => {
    if (matchPaused || !matchState || matchState.finished) return;
    matchState.minute += matchSpeed;
    const m = matchState.minute;

    if (matchSolo && m === 65 && matchState.goals[1] < matchState.goals[0]) {
      teamPlans[1].coords = cloneCoords(formationPresets['3-2-5']);
      teamPlans[1].mentality = 'attack';
      match3d?.setCustomPositions(1, teamPlans[1].coords);
      logEvent("65' 🤖 บอทปรับแผนเป็น 3-2-5 บุกเต็มรูปแบบ!");
    }

    const s0 = getEffectiveStats(0);
    const s1 = getEffectiveStats(1);

    const midRatio = s0.mid / (s0.mid + s1.mid);
    const targetPoss = midRatio * 100;
    const currentPoss = matchState.possession[0] + (targetPoss - matchState.possession[0]) * 0.25 + (Math.random() * 6 - 3);
    const p0 = Math.round(Math.max(22, Math.min(78, currentPoss)));
    matchState.possession = [p0, 100 - p0];

    const totalAttack = (s0.att + s1.att) / 165;
    if (Math.random() < 0.19 * totalAttack) {
      const side = Math.random() < (s0.att / (s0.att + s1.att)) ? 0 : 1;
      const opp = side === 0 ? 1 : 0;
      const atkStat = side === 0 ? s0.att : s1.att;
      const defStat = opp === 0 ? s0.def : s1.def;

      matchState.shots[side]++;
      const onTarget = Math.random() < 0.43;

      if (onTarget) {
        const goalChance = 0.23 * (atkStat / defStat);
        if (Math.random() < goalChance) {
          matchState.goals[side]++;
          match3d?.triggerEvent('goal', side, p0);
          if (!matchSolo && isRoomHost && channel) channel.send({ type: 'broadcast', event: 'match_3d', payload: { type: 'goal', side, p0 } });
          logEvent(`${m}' ⚽ GOAL!! ${matchState.names[side]} ยิงประตูสำเร็จ!`, true);
        } else {
          match3d?.triggerEvent('shot', side, p0);
          if (!matchSolo && isRoomHost && channel) channel.send({ type: 'broadcast', event: 'match_3d', payload: { type: 'shot', side, p0 } });
          logEvent(`${m}' 🧤 ผู้รักษาประตู${matchState.names[opp]} เซฟลูกยิงไว้ได้!`, true);
        }
      } else {
        match3d?.triggerEvent('shot', side, p0);
        logEvent(`${m}' 💨 ลูกยิงของ ${matchState.names[side]} ไม่ตรงกรอบ`, true);
      }
    } else {
      match3d?.triggerEvent('play', 0, p0);
    }

    if (Math.random() < 0.024) {
      const side = Math.random() < 0.5 ? 0 : 1;
      matchState.yellow[side]++;
      logEvent(`${m}' 🟨 ใบเหลือง — ${matchState.names[side]}`, true);
    }
    if (Math.random() < 0.006 && matchState.red[0] + matchState.red[1] < 4) {
      const side = Math.random() < 0.5 ? 0 : 1;
      matchState.red[side]++;
      match3d?.setRedCards(matchState.red[0], matchState.red[1]);
      logEvent(`${m}' 🟥 ใบแดง! ${matchState.names[side]} เหลือผู้เล่นในสนาม ${11 - matchState.red[side]} คน`, true);
    }

    if (m >= 90) {
      matchState.minute = 90;
      matchState.finished = true;
      stopMatch();
      logEvent(`90' 🏁 หมดเวลา — ${matchState.names[0]} ${matchState.goals[0]} - ${matchState.goals[1]} ${matchState.names[1]}`, true);
    }

    updateMatchUI();

    if (!matchSolo && isRoomHost && channel) {
      channel.send({ type: 'broadcast', event: 'match_sync', payload: matchState });
    }
  }, 1000);
}

async function showMatch(members = [], solo = false) {
  $('matchStage').classList.remove('hidden');
  matchSolo = solo;

  const homeClub = members[0]?.club_id || $('club').value || 'arsenal';
  const awayClub = members[1]?.club_id || 'realmadrid';
  const key = homeClub + '|' + awayClub;

  $('matchTitle').textContent = solo ? 'แมตช์ทดลอง: คุณพบกับบอท' : 'สนามแข่งขันออนไลน์ (LIVE)';
  $('matchSub').textContent = solo
    ? 'ลากหรือคลิกเลือกผู้เล่นเพื่อปรับตำแหน่ง (DMF/CMF/AMF) ได้ตลอดเวลา'
    : (isRoomHost ? 'คุณคือเจ้าบ้าน (Host) · จัดแผนและคุมเวลาได้' : 'คุณคือทีมเยือน (Guest) · จัดแผนแก้เกมได้ตลอดเวลา');

  $('exitSolo').classList.toggle('hidden', !solo);
  $('hostControls').classList.toggle('hidden', !solo && !isRoomHost);
  $('restartMatch').classList.toggle('hidden', !solo);

  if (match3d && match3dKey !== key) {
    match3d.dispose();
    match3d = null;
  }
  if (!match3d) {
    match3d = await create3DMatch($('matchCanvas'), { homeClub, awayClub });
    match3dKey = key;
    $('resetCamera').onclick = () => match3d?.resetCamera();
  } else {
    match3d.resize();
  }

  teamPlans = [
    { coords: cloneCoords(formationPresets['4-4-2']), mentality: 'balanced' },
    { coords: cloneCoords(formationPresets['4-4-2']), mentality: 'balanced' }
  ];
  selectedPinIndex = 1;
  $('tacticMentality').value = 'balanced';

  if (solo || isRoomHost) {
    resetMatchSimulation([homeClub, awayClub]);
  } else {
    matchState = {
      minute: 0,
      clubs: [homeClub, awayClub],
      names: [clubData[homeClub]?.name || 'เจ้าบ้าน', clubData[awayClub]?.name || 'ทีมเยือน'],
      goals: [0, 0], shots: [0, 0], yellow: [0, 0], red: [0, 0], possession: [50, 50], finished: false
    };
    initTacticalBoard();
    $('eventLog').replaceChildren();
    logEvent('กำลังเชื่อมต่อสัญญาณถ่ายทอดสดจากเจ้าบ้าน...');
  }
}

async function renderRoom() {
  if (!roomId) return;
  let r = await sb.from('game_rooms').select('*').eq('id', roomId).single();
  if (r.error) throw r.error;
  const room = r.data;

  let m = await sb.from('room_members').select('*').eq('room_id', roomId).order('joined_at');
  if (m.error) throw m.error;

  me = m.data.find(x => x.user_id === user.id);
  isRoomHost = (room.host_id === user.id);

  $('roomTitle').textContent = room.room_name;
  $('shownCode').textContent = room.room_code;
  $('members').replaceChildren();

  for (const x of m.data) {
    const d = document.createElement('div');
    d.className = 'member';
    const cName = clubData[x.club_id]?.name || x.club_id;
    d.textContent = `${x.user_id === user.id ? 'คุณ' : 'ผู้เล่น ' + x.user_id.slice(0, 6)} · ${cName} · ${x.is_ready ? '✅ พร้อมแล้ว' : '⏳ ยังไม่พร้อม'}`;
    $('members').append(d);
  }

  $('ready').textContent = me?.is_ready ? 'ยกเลิกความพร้อม' : '✓ พร้อมแข่งขัน';
  $('ready').disabled = !me || room.status !== 'waiting';
  $('start').classList.toggle('hidden', !isRoomHost || room.status !== 'waiting');
  $('start').disabled = m.data.length < 2 || !m.data.every(x => x.is_ready);
  $('started').classList.toggle('hidden', room.status !== 'in_progress');

  if (room.status === 'in_progress') {
    if (!matchState || matchState.finished) {
      try { await showMatch(m.data, false); }
      catch (e) { note('เปิดสนาม 3 มิติไม่สำเร็จ: ' + e.message, true); }
    }
  } else {
    $('matchStage').classList.add('hidden');
  }
}

async function enterRoom(id) {
  if (channel) await sb.removeChannel(channel);
  roomId = id;
  matchState = null;
  $('currentRoom').classList.remove('hidden');

  channel = sb.channel('fm-room-' + id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'room_members', filter: 'room_id=eq.' + id }, () => renderRoom().catch(e => note(e.message, true)))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'game_rooms', filter: 'id=eq.' + id }, () => renderRoom().catch(e => note(e.message, true)))
    .on('broadcast', { event: 'match_sync' }, ({ payload }) => {
      if (!isRoomHost) {
        matchState = payload;
        updateMatchUI();
      }
    })
    .on('broadcast', { event: 'match_log' }, ({ payload }) => {
      if (!isRoomHost) {
        logEvent(payload.text, false);
      }
    })
    .on('broadcast', { event: 'guest_plan' }, ({ payload }) => {
      if (isRoomHost && matchState && !matchState.finished) {
        teamPlans[1] = { coords: payload.coords, mentality: payload.mentality };
        match3d?.setCustomPositions(1, payload.coords);
        if (payload.announce) {
          const stats = analyzeCoords(payload.coords, matchState.clubs[1], payload.mentality);
          logEvent(`📋 ${matchState.names[1]} ปรับแผน ${stats.shape} (${payload.mentality})`, true);
        }
      }
    })
    .on('broadcast', { event: 'match_3d' }, ({ payload }) => {
      if (!isRoomHost) {
        match3d?.triggerEvent(payload.type, payload.side, payload.p0);
      }
    })
    .subscribe();

  await renderRoom();
  $('currentRoom').scrollIntoView({ behavior: 'smooth' });
}

$('pauseMatch').onclick = () => {
  if (!matchState || matchState.finished) return;
  matchPaused = !matchPaused;
  $('pauseMatch').textContent = matchPaused ? 'เล่นต่อ' : 'พักการแข่งขัน';
};
$('speedMatch').onclick = () => {
  matchSpeed = matchSpeed === 1 ? 2 : matchSpeed === 2 ? 4 : 1;
  $('speedMatch').textContent = 'ความเร็ว x' + matchSpeed;
};
$('restartMatch').onclick = () => {
  if (!matchSolo) return;
  resetMatchSimulation(matchState.clubs);
};

$('signup').onclick = () => action('signup', async () => {
  const email = $('email').value.trim(), password = $('password').value;
  if (!email || password.length < 6) throw Error('กรอกอีเมลและรหัสผ่านอย่างน้อย 6 ตัวอักษร');
  let r = await sb.auth.signUp({ email, password, options: { data: { display_name: $('displayName').value.trim() } } });
  if (r.error) throw r.error;
  if (r.data.session) { await onSession(r.data.session); note('สมัครสมาชิกสำเร็จ'); }
  else note('สมัครแล้ว กรุณาตรวจอีเมลและกดยืนยันก่อนเข้าสู่ระบบ');
});

$('login').onclick = () => action('login', async () => {
  const email = $('email').value.trim(), password = $('password').value;
  if (!email || !password) throw Error('กรุณากรอกอีเมลและรหัสผ่าน');
  let r = await sb.auth.signInWithPassword({ email, password });
  if (r.error) throw r.error;
  await onSession(r.data.session);
  note('เข้าสู่ระบบสำเร็จ');
});

$('logout').onclick = () => action('logout', async () => {
  if (channel) await sb.removeChannel(channel);
  stopMatch();
  if (match3d) { match3d.dispose(); match3d = null; match3dKey = null; }
  await sb.auth.signOut();
  user = null; roomId = null; matchState = null;
  showAuth();
  $('matchStage').classList.add('hidden');
  note('ออกจากระบบแล้ว');
});

$('soloPlay').onclick = () => action('soloPlay', async () => {
  const home = $('club').value;
  const botPool = Object.keys(clubData).filter(x => x !== home);
  const bot = botPool[Math.floor(Math.random() * botPool.length)] || 'realmadrid';
  $('currentRoom').classList.add('hidden');
  await showMatch([{ club_id: home }, { club_id: bot }], true);
  $('matchStage').scrollIntoView({ behavior: 'smooth' });
  note('เริ่มสนามทดลองแล้ว ลองลากตัวผู้เล่นหรือคลิกเลือก DMF/CMF/AMF ได้เลย!');
});

$('exitSolo').onclick = () => {
  stopMatch();
  if (match3d) { match3d.dispose(); match3d = null; match3dKey = null; }
  matchState = null;
  $('matchStage').classList.add('hidden');
  $('lobby').scrollIntoView({ behavior: 'smooth' });
};

$('create').onclick = () => action('create', async () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', bytes = crypto.getRandomValues(new Uint8Array(6));
  const code = Array.from(bytes, n => alphabet[n % alphabet.length]).join('');
  let r = await sb.from('game_rooms').insert({
    room_code: code,
    room_name: $('roomName').value || 'Football Manager Room',
    host_id: user.id,
    mode: 'duel',
    max_players: 2
  }).select('id').single();
  if (r.error) throw r.error;
  let m = await sb.from('room_members').insert({
    room_id: r.data.id,
    user_id: user.id,
    club_id: $('club').value,
    member_role: 'host'
  });
  if (m.error) throw m.error;
  await enterRoom(r.data.id);
  await refreshRooms();
  note('สร้างห้องสำเร็จ ส่งรหัสให้เพื่อนได้เลย');
});

$('join').onclick = () => action('join', async () => {
  const code = $('roomCode').value.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) throw Error('กรุณากรอกรหัส 6 ตัว');
  let r = await sb.rpc('join_room_by_code', { p_room_code: code, p_club_id: $('club').value });
  if (r.error) throw r.error;
  await enterRoom(r.data);
  note('เข้าห้องสำเร็จ');
});

$('refresh').onclick = () => action('refresh', refreshRooms);

$('ready').onclick = () => action('ready', async () => {
  let r = await sb.rpc('set_room_ready', { p_room_id: roomId, p_is_ready: !me.is_ready });
  if (r.error) throw r.error;
  await renderRoom();
});

$('start').onclick = () => action('start', async () => {
  let m = await sb.from('room_members').select('is_ready').eq('room_id', roomId);
  if (m.error) throw m.error;
  if (m.data.length < 2 || !m.data.every(x => x.is_ready)) throw Error('ต้องมีผู้เล่นอย่างน้อย 2 คนและทุกคนต้องพร้อม');
  let r = await sb.from('game_rooms').update({ status: 'in_progress', started_at: new Date().toISOString() }).eq('id', roomId).eq('host_id', user.id);
  if (r.error) throw r.error;
  await renderRoom();
});

$('leave').onclick = () => action('leave', async () => {
  if (channel) await sb.removeChannel(channel);
  stopMatch();
  if (match3d) { match3d.dispose(); match3d = null; match3dKey = null; }
  let r = await sb.from('room_members').delete().eq('room_id', roomId).eq('user_id', user.id);
  if (r.error) throw r.error;
  roomId = null; matchState = null;
  $('currentRoom').classList.add('hidden');
  $('matchStage').classList.add('hidden');
  await refreshRooms();
  note('ออกจากห้องแล้ว');
});

$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('shownCode').textContent); note('คัดลอกรหัสห้องแล้ว'); }
  catch { note('รหัสห้อง: ' + $('shownCode').textContent); }
};

$('roomCode').addEventListener('input', e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6));

sb.auth.getSession().then(({ data, error }) => error ? note(error.message, true) : onSession(data.session)).catch(e => note(e.message, true));
sb.auth.onAuthStateChange((event, session) => {
  if (['SIGNED_IN', 'SIGNED_OUT', 'TOKEN_REFRESHED'].includes(event)) onSession(session).catch(e => note(e.message, true));
});
