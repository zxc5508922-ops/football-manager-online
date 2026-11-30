import { create3DMatch } from './match3d.js';

const HALF_REAL_SECONDS = 3.5 * 60;      // 210 วินาที = ครึ่งละ 3.5 นาที
const HALFTIME_REAL_SECONDS = 1.5 * 60;  // 90 วินาที = พักครึ่ง 1.5 นาที

const CLUBS = [
  { id: 'arsenal', name: 'Arsenal', league: 'EPL', att: 87, mid: 87, def: 86 },
  { id: 'liverpool', name: 'Liverpool', league: 'EPL', att: 88, mid: 86, def: 85 },
  { id: 'mancity', name: 'Manchester City', league: 'EPL', att: 90, mid: 89, def: 86 },
  { id: 'manutd', name: 'Manchester United', league: 'EPL', att: 83, mid: 82, def: 81 },
  { id: 'realmadrid', name: 'Real Madrid', league: 'LALIGA', att: 90, mid: 88, def: 86 },
  { id: 'barcelona', name: 'Barcelona', league: 'LALIGA', att: 89, mid: 87, def: 83 },
  { id: 'bayern', name: 'Bayern Munich', league: 'BUNDESLIGA', att: 89, mid: 87, def: 85 },
  { id: 'dortmund', name: 'Borussia Dortmund', league: 'BUNDESLIGA', att: 85, mid: 84, def: 82 },
  { id: 'psg', name: 'Paris Saint-Germain', league: 'LIGUE1', att: 88, mid: 86, def: 83 },
  { id: 'inter', name: 'Inter Milan', league: 'SERIEA', att: 87, mid: 87, def: 86 },
  { id: 'milan', name: 'AC Milan', league: 'SERIEA', att: 85, mid: 84, def: 83 },
  { id: 'juventus', name: 'Juventus', league: 'SERIEA', att: 84, mid: 83, def: 85 }
];

const PRESETS = {
  '4-4-2': [
    { label: '1', role: 'GK', x: 0.08, y: 0.5 },
    { label: '2', role: 'LB', x: 0.24, y: 0.18 },
    { label: '3', role: 'CB', x: 0.22, y: 0.38 },
    { label: '4', role: 'CB', x: 0.22, y: 0.62 },
    { label: '5', role: 'RB', x: 0.24, y: 0.82 },
    { label: '6', role: 'LMF', x: 0.48, y: 0.18 },
    { label: '7', role: 'CMF', x: 0.46, y: 0.38 },
    { label: '8', role: 'CMF', x: 0.46, y: 0.62 },
    { label: '9', role: 'RMF', x: 0.48, y: 0.82 },
    { label: '10', role: 'CF', x: 0.72, y: 0.36 },
    { label: '11', role: 'CF', x: 0.72, y: 0.64 }
  ],
  '4-3-3': [
    { label: '1', role: 'GK', x: 0.08, y: 0.5 },
    { label: '2', role: 'LB', x: 0.24, y: 0.18 },
    { label: '3', role: 'CB', x: 0.22, y: 0.38 },
    { label: '4', role: 'CB', x: 0.22, y: 0.62 },
    { label: '5', role: 'RB', x: 0.24, y: 0.82 },
    { label: '6', role: 'DMF', x: 0.40, y: 0.50 },
    { label: '7', role: 'CMF', x: 0.52, y: 0.30 },
    { label: '8', role: 'CMF', x: 0.52, y: 0.70 },
    { label: '9', role: 'LWF', x: 0.74, y: 0.20 },
    { label: '10', role: 'CF', x: 0.78, y: 0.50 },
    { label: '11', role: 'RWF', x: 0.74, y: 0.80 }
  ],
  '5-3-2': [
    { label: '1', role: 'GK', x: 0.08, y: 0.5 },
    { label: '2', role: 'LWB', x: 0.28, y: 0.15 },
    { label: '3', role: 'CB', x: 0.20, y: 0.32 },
    { label: '4', role: 'CB', x: 0.19, y: 0.50 },
    { label: '5', role: 'CB', x: 0.20, y: 0.68 },
    { label: '6', role: 'RWB', x: 0.28, y: 0.85 },
    { label: '7', role: 'CMF', x: 0.48, y: 0.30 },
    { label: '8', role: 'CMF', x: 0.46, y: 0.50 },
    { label: '9', role: 'CMF', x: 0.48, y: 0.70 },
    { label: '10', role: 'CF', x: 0.73, y: 0.36 },
    { label: '11', role: 'CF', x: 0.73, y: 0.64 }
  ],
  '4-2-3-1': [
    { label: '1', role: 'GK', x: 0.08, y: 0.5 },
    { label: '2', role: 'LB', x: 0.24, y: 0.18 },
    { label: '3', role: 'CB', x: 0.22, y: 0.38 },
    { label: '4', role: 'CB', x: 0.22, y: 0.62 },
    { label: '5', role: 'RB', x: 0.24, y: 0.82 },
    { label: '6', role: 'DMF', x: 0.39, y: 0.36 },
    { label: '7', role: 'DMF', x: 0.39, y: 0.64 },
    { label: '8', role: 'LMF', x: 0.58, y: 0.22 },
    { label: '9', role: 'AMF', x: 0.58, y: 0.50 },
    { label: '10', role: 'RMF', x: 0.58, y: 0.78 },
    { label: '11', role: 'CF', x: 0.77, y: 0.50 }
  ],
  '3-2-5': [
    { label: '1', role: 'GK', x: 0.08, y: 0.5 },
    { label: '2', role: 'CB', x: 0.22, y: 0.28 },
    { label: '3', role: 'CB', x: 0.21, y: 0.50 },
    { label: '4', role: 'CB', x: 0.22, y: 0.72 },
    { label: '5', role: 'DMF', x: 0.40, y: 0.36 },
    { label: '6', role: 'DMF', x: 0.40, y: 0.64 },
    { label: '7', role: 'LWF', x: 0.72, y: 0.16 },
    { label: '8', role: 'AMF', x: 0.64, y: 0.34 },
    { label: '9', role: 'CF', x: 0.80, y: 0.50 },
    { label: '10', role: 'AMF', x: 0.64, y: 0.66 },
    { label: '11', role: 'RWF', x: 0.72, y: 0.84 }
  ]
};

const ROLES = ['GK', 'CB', 'LB', 'RB', 'LWB', 'RWB', 'DMF', 'CMF', 'LMF', 'RMF', 'AMF', 'LWF', 'RWF', 'CF'];

const el = (id) => document.getElementById(id);

function showNotice(msg) {
  const box = el('notice');
  if (!box) return;
  box.textContent = msg;
  box.classList.remove('hidden');
}

function appendLog(text) {
  const log = el('eventLog');
  if (!log) return;
  const line = document.createElement('div');
  line.textContent = text;
  log.prepend(line);
}

function formatMMSS(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function populateClubs() {
  const filter = el('leagueFilter');
  const clubSelect = el('club');
  if (!filter || !clubSelect) return;

  const renderOptions = () => {
    const league = filter.value;
    const list = league === 'ALL' ? CLUBS : CLUBS.filter(c => c.league === league);
    clubSelect.innerHTML = list
      .map(c => `<option value="${c.id}">${c.name} (${c.league})</option>`)
      .join('');
    updateRosterPreview();
  };

  filter.addEventListener('change', renderOptions);
  clubSelect.addEventListener('change', updateRosterPreview);
  renderOptions();
}

function updateRosterPreview() {
  const preview = el('clubRosterPreview');
  const clubId = el('club')?.value || 'arsenal';
  const club = CLUBS.find(c => c.id === clubId) || CLUBS[0];
  if (!preview) return;
  preview.textContent = `${club.name} · พลังรุก ${club.att} · คุมกลาง ${club.mid} · เกมรับ ${club.def} · กติกาเวลา: ครึ่งละ 3.5 นาที พักครึ่ง 1.5 นาที (รวม 90 นาทีในเกม)`;
}

let scene3d = null;
let selectedSlot = 0;
let startingXI = PRESETS['4-4-2'].map(p => ({ ...p }));
let benchSquad = [
  { label: '12', role: 'CMF', x: 0.45, y: 0.5 },
  { label: '13', role: 'CF', x: 0.75, y: 0.5 },
  { label: '14', role: 'CB', x: 0.22, y: 0.5 },
  { label: '15', role: 'AMF', x: 0.58, y: 0.5 },
  { label: '16', role: 'LB', x: 0.25, y: 0.2 }
];

const matchState = {
  phase: 'first_half', // 'first_half' | 'halftime' | 'second_half' | 'full_time'
  phaseElapsed: 0,
  lastWholeMinute: 0,
  paused: false,
  speed: 1,
  homeScore: 0,
  awayScore: 0,
  homeShots: 0,
  awayShots: 0,
  homePossessionTicks: 0,
  totalPossessionTicks: 0,
  homeYellow: 0,
  homeRed: 0,
  awayYellow: 0,
  awayRed: 0,
  homeClub: CLUBS[0],
  awayClub: CLUBS[4]
};

function updateHUD() {
  if (el('scorePill')) el('scorePill').textContent = `${matchState.homeScore} - ${matchState.awayScore}`;
  if (el('shotsStat')) el('shotsStat').textContent = `${matchState.homeShots} - ${matchState.awayShots}`;
  const homePos = matchState.totalPossessionTicks > 0
    ? Math.round((matchState.homePossessionTicks / matchState.totalPossessionTicks) * 100)
    : 50;
  if (el('possessionStat')) el('possessionStat').textContent = `${homePos}% - ${100 - homePos}%`;
  if (el('cardsStat')) {
    el('cardsStat').textContent = `${matchState.homeYellow}/${matchState.homeRed} - ${matchState.awayYellow}/${matchState.awayRed}`;
  }
}

function renderTacticsBoard() {
  const board = el('pitchBoard');
  const xiList = el('startingXIList');
  const benchList = el('benchList');
  const roleButtons = el('roleButtons');
  if (!board) return;

  board.querySelectorAll('.player-pin').forEach(n => n.remove());

  startingXI.forEach((p, idx) => {
    const pin = document.createElement('div');
    pin.className = `player-pin ${p.role === 'GK' ? 'gk' : ''} ${idx === selectedSlot ? 'selected' : ''}`;
    pin.style.left = `${p.x * 100}%`;
    pin.style.top = `${p.y * 100}%`;
    pin.textContent = p.label;

    const tag = document.createElement('span');
    tag.className = 'pos-tag';
    tag.textContent = p.role;
    pin.appendChild(tag);

    pin.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      selectedSlot = idx;
      pin.classList.add('dragging');
      pin.setPointerCapture(e.pointerId);
      renderTacticsBoard();

      const onMove = (ev) => {
        const rect = board.getBoundingClientRect();
        p.x = Math.max(0.05, Math.min(0.95, (ev.clientX - rect.left) / rect.width));
        p.y = Math.max(0.06, Math.min(0.94, (ev.clientY - rect.top) / rect.height));
        pin.style.left = `${p.x * 100}%`;
        pin.style.top = `${p.y * 100}%`;
      };

      const onUp = () => {
        pin.classList.remove('dragging');
        pin.removeEventListener('pointermove', onMove);
        pin.removeEventListener('pointerup', onUp);
        scene3d?.setCustomPositions(0, startingXI);
        renderTacticsBoard();
      };

      pin.addEventListener('pointermove', onMove);
      pin.addEventListener('pointerup', onUp);
    });

    board.appendChild(pin);
  });

  const cur = startingXI[selectedSlot] || startingXI[0];
  if (el('selectedPlayerLabel')) {
    el('selectedPlayerLabel').textContent = `ตัวจริง #${cur.label} · ตำแหน่ง: ${cur.role}`;
  }

  if (roleButtons) {
    roleButtons.innerHTML = ROLES
      .map(r => `<button type="button" class="secondary sm ${cur.role === r ? 'active-pos' : ''}" data-role="${r}">${r}</button>`)
      .join('');
    roleButtons.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        cur.role = btn.dataset.role;
        scene3d?.setCustomPositions(0, startingXI);
        renderTacticsBoard();
      });
    });
  }

  if (xiList) {
    xiList.innerHTML = startingXI
      .map((p, idx) => `
        <div class="squad-item ${idx === selectedSlot ? 'active' : ''}" data-xi="${idx}">
          <span><b class="squad-pos">${p.role}</b> #${p.label}</span>
          <span class="muted">เลือก</span>
        </div>`)
      .join('');
    xiList.querySelectorAll('.squad-item').forEach(item => {
      item.addEventListener('click', () => {
        selectedSlot = Number(item.dataset.xi);
        renderTacticsBoard();
      });
    });
  }

  if (benchList) {
    benchList.innerHTML = benchSquad
      .map((b, idx) => `
        <div class="squad-item" data-bench="${idx}">
          <span><b class="squad-pos">${b.role}</b> #${b.label}</span>
          <span class="muted">เปลี่ยนลง</span>
        </div>`)
      .join('');
    benchList.querySelectorAll('.squad-item').forEach(item => {
      item.addEventListener('click', () => {
        const bIdx = Number(item.dataset.bench);
        const sub = benchSquad[bIdx];
        if (!sub) return;
        const outgoing = startingXI[selectedSlot];
        startingXI[selectedSlot] = {
          label: sub.label,
          role: sub.role,
          x: outgoing.x,
          y: outgoing.y
        };
        benchSquad[bIdx] = {
          label: outgoing.label,
          role: outgoing.role,
          x: 0.5,
          y: 0.5
        };
        scene3d?.setCustomPositions(0, startingXI);
        appendLog(`เปลี่ยนตัว: ส่ง #${sub.label} (${sub.role}) แทน #${outgoing.label} (${outgoing.role})`);
        renderTacticsBoard();
      });
    });
  }

  const mentality = el('tacticMentality')?.value || 'balanced';
  const mBonus = mentality === 'attack' ? { att: 4, mid: 1, def: -3 }
    : mentality === 'defensive' ? { att: -3, mid: 1, def: 4 }
      : { att: 0, mid: 0, def: 0 };

  if (el('effAtt')) el('effAtt').textContent = String(matchState.homeClub.att + mBonus.att);
  if (el('effMid')) el('effMid').textContent = String(matchState.homeClub.mid + mBonus.mid);
  if (el('effDef')) el('effDef').textContent = String(matchState.homeClub.def + mBonus.def);
}

function simulateMinuteEvents(gameMinute) {
  const mentality = el('tacticMentality')?.value || 'balanced';
  const homeAttFactor = (matchState.homeClub.att - matchState.awayClub.def) * 0.008 + (mentality === 'attack' ? 0.08 : mentality === 'defensive' ? -0.06 : 0);
  const homeChance = Math.max(0.28, Math.min(0.72, 0.5 + homeAttFactor));
  const side = Math.random() < homeChance ? 0 : 1;

  matchState.totalPossessionTicks += 1;
  if (side === 0) matchState.homePossessionTicks += 1;

  const posPct = Math.round((matchState.homePossessionTicks / matchState.totalPossessionTicks) * 100);
  scene3d?.triggerEvent('possession', side, posPct);

  // โอกาสเกิดจังหวะยิงในแต่ละนาทีในเกม
  if (Math.random() < 0.22) {
    if (side === 0) matchState.homeShots += 1;
    else matchState.awayShots += 1;

    const isGoal = Math.random() < 0.26;
    const teamName = side === 0 ? matchState.homeClub.name : matchState.awayClub.name;

    if (isGoal) {
      if (side === 0) matchState.homeScore += 1;
      else matchState.awayScore += 1;
      scene3d?.triggerEvent('goal', side, posPct);
      appendLog(`${gameMinute}' ประตู!! ${teamName} ยิงเข้าประตู (${matchState.homeScore} - ${matchState.awayScore})`);
    } else {
      scene3d?.triggerEvent('shot', side, posPct);
      appendLog(`${gameMinute}' ${teamName} ได้ลุ้นยิงแต่ไม่ผ่านแนวรับ/ผู้รักษาประตู`);
    }
    updateHUD();
  }

  // โอกาสใบเหลือง / ใบแดง
  if (Math.random() < 0.025) {
    const isRed = Math.random() < 0.14;
    const teamName = side === 0 ? matchState.homeClub.name : matchState.awayClub.name;
    if (side === 0) {
      if (isRed) matchState.homeRed = Math.min(4, matchState.homeRed + 1);
      else matchState.homeYellow += 1;
    } else {
      if (isRed) matchState.awayRed = Math.min(4, matchState.awayRed + 1);
      else matchState.awayYellow += 1;
    }
    scene3d?.setRedCards(matchState.homeRed, matchState.awayRed);
    appendLog(`${gameMinute}' ${isRed ? 'ใบแดง!' : 'ใบเหลือง'} ให้กับ ${teamName}`);
    updateHUD();
  }
}

let simInterval = null;
let lastTickMs = performance.now();

function startMatchLoop() {
  stopMatchLoop();
  lastTickMs = performance.now();

  simInterval = setInterval(() => {
    const now = performance.now();
    const dt = Math.min(0.25, (now - lastTickMs) / 1000);
    lastTickMs = now;

    if (matchState.paused || matchState.phase === 'full_time') return;

    matchState.phaseElapsed += dt * matchState.speed;

    if (matchState.phase === 'first_half') {
      const p = Math.min(1, matchState.phaseElapsed / HALF_REAL_SECONDS);
      const gameSec = p * 45 * 60;
      if (el('matchClock')) el('matchClock').textContent = formatMMSS(gameSec);

      const curMin = Math.floor(gameSec / 60);
      if (curMin > matchState.lastWholeMinute) {
        matchState.lastWholeMinute = curMin;
        simulateMinuteEvents(curMin);
      }

      if (matchState.phaseElapsed >= HALF_REAL_SECONDS) {
        matchState.phase = 'halftime';
        matchState.phaseElapsed = 0;
        if (el('matchClock')) el('matchClock').textContent = '45:00 (HT 01:30)';
        scene3d?.setMatchPhase?.('halftime');
        appendLog('หมดเวลาครึ่งแรก (45:00) — พักครึ่ง 1.5 นาที');
      }
    } else if (matchState.phase === 'halftime') {
      const remain = Math.max(0, HALFTIME_REAL_SECONDS - matchState.phaseElapsed);
      if (el('matchClock')) el('matchClock').textContent = `HT ${formatMMSS(remain)}`;

      if (matchState.phaseElapsed >= HALFTIME_REAL_SECONDS) {
        matchState.phase = 'second_half';
        matchState.phaseElapsed = 0;
        matchState.lastWholeMinute = 45;
        if (el('matchClock')) el('matchClock').textContent = '45:00';
        scene3d?.setMatchPhase?.('second_half');
        appendLog('เริ่มครึ่งหลังแล้ว (45:00 - 90:00)');
      }
    } else if (matchState.phase === 'second_half') {
      const p = Math.min(1, matchState.phaseElapsed / HALF_REAL_SECONDS);
      const gameSec = (45 + p * 45) * 60;
      if (el('matchClock')) el('matchClock').textContent = formatMMSS(gameSec);

      const curMin = Math.floor(gameSec / 60);
      if (curMin > matchState.lastWholeMinute) {
        matchState.lastWholeMinute = curMin;
        simulateMinuteEvents(curMin);
      }

      if (matchState.phaseElapsed >= HALF_REAL_SECONDS) {
        matchState.phase = 'full_time';
        if (el('matchClock')) el('matchClock').textContent = '90:00 (FT)';
        scene3d?.setMatchPhase?.('full_time');
        appendLog(`หมดเวลาการแข่งขัน! สกอร์สุดท้าย ${matchState.homeClub.name} ${matchState.homeScore} - ${matchState.awayScore} ${matchState.awayClub.name}`);
      }
    }
  }, 100);
}

function stopMatchLoop() {
  if (simInterval) {
    clearInterval(simInterval);
    simInterval = null;
  }
}

function resetMatchState() {
  matchState.phase = 'first_half';
  matchState.phaseElapsed = 0;
  matchState.lastWholeMinute = 0;
  matchState.paused = false;
  matchState.homeScore = 0;
  matchState.awayScore = 0;
  matchState.homeShots = 0;
  matchState.awayShots = 0;
  matchState.homePossessionTicks = 0;
  matchState.totalPossessionTicks = 0;
  matchState.homeYellow = 0;
  matchState.homeRed = 0;
  matchState.awayYellow = 0;
  matchState.awayRed = 0;

  if (el('eventLog')) el('eventLog').innerHTML = '';
  if (el('matchClock')) el('matchClock').textContent = '00:00';
  if (el('pauseMatch')) el('pauseMatch').textContent = 'พักการแข่งขัน';
  updateHUD();
}

async function openSoloMatch() {
  const chosenId = el('club')?.value || 'arsenal';
  matchState.homeClub = CLUBS.find(c => c.id === chosenId) || CLUBS[0];
  const pool = CLUBS.filter(c => c.id !== matchState.homeClub.id);
  matchState.awayClub = pool[Math.floor(Math.random() * pool.length)] || CLUBS[4];

  el('lobby')?.classList.add('hidden');
  el('currentRoom')?.classList.add('hidden');
  el('matchStage')?.classList.remove('hidden');
  el('exitSolo')?.classList.remove('hidden');

  if (el('matchTitle')) {
    el('matchTitle').textContent = `${matchState.homeClub.name} vs ${matchState.awayClub.name}`;
  }
  if (el('matchSub')) {
    el('matchSub').textContent = 'ครึ่งละ 3.5 นาที · พักครึ่ง 1.5 นาที · เตะ 90 นาทีในเกม';
  }

  resetMatchState();
  renderTacticsBoard();

  scene3d?.dispose();
  scene3d = await create3DMatch(el('matchCanvas'), {
    homeClub: matchState.homeClub.id,
    awayClub: matchState.awayClub.id
  });
  scene3d.setCustomPositions(0, startingXI);
  startMatchLoop();
}

function bindEvents() {
  populateClubs();

  el('soloPlay')?.addEventListener('click', () => {
    openSoloMatch().catch(err => showNotice(`เปิดสนามไม่สำเร็จ: ${err.message}`));
  });

  el('exitSolo')?.addEventListener('click', () => {
    stopMatchLoop();
    scene3d?.dispose();
    scene3d = null;
    el('matchStage')?.classList.add('hidden');
    el('lobby')?.classList.remove('hidden');
  });

  el('resetCamera')?.addEventListener('click', () => scene3d?.resetCamera());

  el('pauseMatch')?.addEventListener('click', () => {
    matchState.paused = !matchState.paused;
    el('pauseMatch').textContent = matchState.paused ? 'เล่นต่อ' : 'พักการแข่งขัน';
  });

  el('speedMatch')?.addEventListener('click', () => {
    matchState.speed = matchState.speed === 1 ? 2 : matchState.speed === 2 ? 4 : 1;
    el('speedMatch').textContent = `ความเร็ว x${matchState.speed}`;
  });

  el('restartMatch')?.addEventListener('click', () => {
    resetMatchState();
    scene3d?.setRedCards(0, 0);
    scene3d?.setMatchPhase?.('second_half');
    matchState.phase = 'first_half';
    startMatchLoop();
    appendLog('เริ่มแข่งขันใหม่อีกครั้ง (00:00)');
  });

  el('tacticMentality')?.addEventListener('change', renderTacticsBoard);

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.preset;
      if (PRESETS[key]) {
        startingXI = PRESETS[key].map(p => ({ ...p }));
        selectedSlot = 0;
        scene3d?.setCustomPositions(0, startingXI);
        renderTacticsBoard();
      }
    });
  });

  // หากยังไม่มีระบบล็อกอินในเครื่องทดสอบ ให้เปิดล็อบบี้พร้อมใช้งานทันที
  if (el('auth') && el('lobby') && el('lobby').classList.contains('hidden')) {
    el('auth').classList.add('hidden');
    el('lobby').classList.remove('hidden');
  }
}

bindEvents();
