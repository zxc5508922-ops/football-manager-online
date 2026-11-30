import { create3DMatch } from './match3d.js';

const HALF_REAL_SECONDS = 3.5 * 60;      // 210 วินาที = ครึ่งละ 3.5 นาที
const HALFTIME_REAL_SECONDS = 1.5 * 60;  // 90 วินาที = พักครึ่ง 1.5 นาที

const BASE_SQUAD_TEMPLATES = [
  {
    gk: ['A. Becker', 'D. Raya', 'G. Vicario', 'M. Carnesecchi', 'L. Chevalier', 'R. Sanchez', 'A. Onana', 'G. Kobel', 'U. Simon', 'M. Maignan'],
    def: ['V. van Dijk', 'W. Saliba', 'R. Dias', 'C. Romero', 'M. Guehi', 'J. Gvardiol', 'P. Torres', 'M. van de Ven', 'J. Timber', 'A. Robinson', 'S. Botman', 'E. Konsa'],
    mid: ['M. Odegaard', 'R. Hernandez', 'A. Mac Allister', 'D. Rice', 'B. Fernandes', 'P. Foden', 'C. Palmer', 'M. Caicedo', 'B. Guimaraes', 'J. Maddison', 'Y. Tielemans', 'S. Tonali'],
    att: ['E. Haaland', 'M. Salah', 'B. Saka', 'A. Isak', 'O. Watkins', 'K. Havertz', 'J. Bowen', 'M. Cunha', 'C. Gakpo', 'N. Jackson']
  },
  {
    gk: ['T. Courtois', 'J. Garcia', 'J. Oblak', 'A. Remiro', 'D. Soria', 'F. Jorgensen', 'L. Junior', 'G. Mamardashvili', 'K. Casteels', 'O. Batalla'],
    def: ['A. Rudiger', 'P. Cubarsi', 'J. Kounde', 'R. Le Normand', 'D. Hancko', 'M. Gutierrez', 'A. Vivian', 'I. Martinez', 'J. Gimenez', 'C. Starfelt', 'N. Molina', 'A. Balde'],
    mid: ['J. Bellingham', 'Pedri Gonzalez', 'F. Valverde', 'Gavi Paez', 'F. de Jong', 'O. Sancet', 'A. Baena', 'I. Gundogan', 'L. Modric', 'Koke Resurreccion', 'M. Zubimendi', 'R. De Paul'],
    att: ['K. Mbappe', 'V. Junior', 'L. Yamal', 'R. Lewandowski', 'J. Alvarez', 'N. Williams', 'A. Griezmann', 'R. Raphinha', 'S. Samu', 'I. Aspas']
  },
  {
    gk: ['Y. Sommer', 'M. Carnesecchi', 'M. Di Gregorio', 'A. Meret', 'L. Skorupski', 'I. Provedel', 'V. Milinkovic', 'M. Svilar', 'W. Falcone', 'E. Caprile'],
    def: ['A. Bastoni', 'B. Pavard', 'G. Bremer', 'A. Buongiorno', 'F. Dimarco', 'T. Hernandez', 'M. Mancini', 'R. Calafiori', 'P. Kalulu', 'S. Lucumi', 'D. Dumfries', 'E. Ndicka'],
    mid: ['N. Barella', 'H. Calhanoglu', 'T. Reijnders', 'K. Thuram', 'S. McTominay', 'E. Ederson', 'M. Locatelli', 'L. Pellegrini', 'R. Orsolini', 'M. Zaccagni', 'K. Koopmeiners', 'A. Lookman'],
    att: ['L. Martinez', 'R. Leao', 'M. Thuram', 'M. Retegui', 'D. Vlahovic', 'K. Kvaratskhelia', 'P. Dybala', 'C. Pulisic', 'A. Dovbyk', 'F. Thuram']
  },
  {
    gk: ['G. Kobel', 'M. Neuer', 'P. Gulacsi', 'K. Casteels', 'O. Baumann', 'N. Atubolu', 'R. Zentner', 'M. Schwabe', 'L. Hradecky', 'F. Ronnow'],
    def: ['N. Schlotterbeck', 'D. Upamecano', 'J. Tah', 'W. Orban', 'P. Hincapie', 'J. Frimpong', 'A. Davies', 'E. Tapsoba', 'M. Simakan', 'M. Mittelstadt', 'K. Kim', 'S. Schlotterbeck'],
    mid: ['J. Kimmich', 'F. Wirtz', 'J. Musiala', 'X. Simons', 'A. Stiller', 'J. Brandt', 'E. Palacios', 'G. Xhaka', 'K. Adeyemi', 'D. Undav', 'A. Pavlovic', 'M. Sabitzer'],
    att: ['H. Kane', 'S. Guirassy', 'L. Openda', 'B. Sesko', 'V. Boniface', 'M. Beier', 'T. Kleindienst', 'L. Sane', 'M. Olise', 'J. Burkardt']
  },
  {
    gk: ['L. Chevalier', 'G. Donnarumma', 'G. Rulli', 'M. Bulka', 'L. Perri', 'E. Mvogo', 'S. Mandanda', 'B. Samba', 'J. Veloso', 'R. Restes'],
    def: ['A. Hakimi', 'Marquinhos Correa', 'L. Balerdi', 'A. Santos', 'M. Diakite', 'N. Mendes', 'W. Pacho', 'D. Caleta-Car', 'M. Niakhate', 'J. Todibo', 'B. Beraldo', 'M. Gudmundsson'],
    mid: ['V. Ferreira', 'J. Neves', 'E. Camara', 'A. Gomes', 'C. Tolisso', 'H. Bouaddi', 'P. Hojbjerg', 'M. Akliouche', 'R. Cherki', 'T. Almada', 'W. Zaire-Emery', 'K. Thuram'],
    att: ['B. Barcola', 'J. David', 'M. Greenwood', 'L. Mikautadze', 'E. Guessand', 'O. Dembele', 'G. Ramos', 'A. Gouiri', 'M. Terrier', 'D. Doue']
  }
];

function buildSquadForClub(clubId, index, att, mid, def) {
  const tpl = BASE_SQUAD_TEMPLATES[index % BASE_SQUAD_TEMPLATES.length];
  const pick = (arr, idx, fallback) => arr[(idx + index * 3) % arr.length] || fallback;

  const xiRoles = [
    { role: 'GK', rating: def },
    { role: 'LB', rating: def - 1 },
    { role: 'CB', rating: def + 1 },
    { role: 'CB', rating: def },
    { role: 'RB', rating: def - 1 },
    { role: 'LMF', rating: mid },
    { role: 'CMF', rating: mid + 1 },
    { role: 'CMF', rating: mid },
    { role: 'RMF', rating: mid },
    { role: 'CF', rating: att + 1 },
    { role: 'CF', rating: att }
  ];

  const starting = xiRoles.map((item, i) => {
    let name = pick(tpl.mid, i, `Player ${i + 1}`);
    if (item.role === 'GK') name = pick(tpl.gk, i, 'GK Player');
    else if (['LB', 'CB', 'RB'].includes(item.role)) name = pick(tpl.def, i, 'DEF Player');
    else if (['CF', 'LWF', 'RWF'].includes(item.role)) name = pick(tpl.att, i, 'ATT Player');

    return {
      number: i + 1,
      name,
      role: item.role,
      rating: Math.max(68, Math.min(94, item.rating + ((i % 3) - 1)))
    };
  });

  const benchRoles = ['GK', 'CB', 'CMF', 'AMF', 'CF'];
  const bench = benchRoles.map((role, bIdx) => {
    const pool = role === 'GK' ? tpl.gk : role === 'CB' ? tpl.def : role === 'CF' ? tpl.att : tpl.mid;
    return {
      number: 12 + bIdx,
      name: pick(pool, bIdx + 4, `Sub ${bIdx + 1}`),
      role,
      rating: Math.max(66, Math.min(90, mid - 2 + bIdx))
    };
  });

  return { clubId, starting, bench };
}

const RAW_CLUBS_BY_LEAGUE = {
  EPL: [
    ['mancity', 'Manchester City', 90, 89, 86],
    ['arsenal', 'Arsenal', 87, 87, 86],
    ['liverpool', 'Liverpool', 88, 86, 85],
    ['chelsea', 'Chelsea', 84, 84, 81],
    ['manutd', 'Manchester United', 83, 82, 81],
    ['tottenham', 'Tottenham Hotspur', 84, 83, 80],
    ['newcastle', 'Newcastle United', 83, 82, 81],
    ['astonvilla', 'Aston Villa', 83, 83, 81],
    ['brighton', 'Brighton & Hove Albion', 80, 81, 79],
    ['westham', 'West Ham United', 80, 79, 78],
    ['fulham', 'Fulham', 79, 79, 78],
    ['bournemouth', 'Bournemouth', 79, 78, 77],
    ['brentford', 'Brentford', 79, 78, 77],
    ['crystalpalace', 'Crystal Palace', 78, 78, 78],
    ['everton', 'Everton', 76, 76, 78],
    ['nottingham', 'Nottingham Forest', 78, 77, 78],
    ['wolves', 'Wolverhampton', 77, 77, 76],
    ['leicester', 'Leicester City', 76, 76, 75],
    ['ipswich', 'Ipswich Town', 75, 75, 74],
    ['southampton', 'Southampton', 75, 75, 74]
  ],
  LALIGA: [
    ['realmadrid', 'Real Madrid', 90, 88, 86],
    ['barcelona', 'Barcelona', 89, 87, 83],
    ['atletico', 'Atletico Madrid', 85, 84, 84],
    ['athletic', 'Athletic Bilbao', 82, 82, 81],
    ['realsociedad', 'Real Sociedad', 81, 82, 80],
    ['villarreal', 'Villarreal', 81, 80, 78],
    ['betis', 'Real Betis', 80, 80, 78],
    ['girona', 'Girona', 80, 80, 77],
    ['sevilla', 'Sevilla', 78, 78, 78],
    ['valencia', 'Valencia', 77, 77, 77],
    ['celta', 'Celta Vigo', 77, 77, 76],
    ['osasuna', 'Osasuna', 76, 76, 77],
    ['mallorca', 'Mallorca', 75, 76, 77],
    ['getafe', 'Getafe', 74, 75, 77],
    ['rayo', 'Rayo Vallecano', 75, 76, 75],
    ['alaves', 'Deportivo Alaves', 75, 75, 75],
    ['laspalmas', 'Las Palmas', 75, 76, 74],
    ['espanyol', 'Espanyol', 74, 74, 74],
    ['leganes', 'Leganes', 73, 74, 74],
    ['valladolid', 'Real Valladolid', 73, 73, 73]
  ],
  SERIEA: [
    ['inter', 'Inter Milan', 87, 87, 86],
    ['napoli', 'Napoli', 85, 84, 83],
    ['milan', 'AC Milan', 85, 84, 83],
    ['juventus', 'Juventus', 84, 83, 85],
    ['atalanta', 'Atalanta', 84, 83, 81],
    ['roma', 'AS Roma', 82, 81, 81],
    ['lazio', 'Lazio', 81, 81, 80],
    ['fiorentina', 'Fiorentina', 80, 80, 79],
    ['bologna', 'Bologna', 79, 80, 79],
    ['torino', 'Torino', 78, 78, 79],
    ['como', 'Como 1907', 76, 77, 75],
    ['udinese', 'Udinese', 76, 76, 76],
    ['genoa', 'Genoa', 76, 76, 76],
    ['empoli', 'Empoli', 75, 75, 75],
    ['parma', 'Parma', 75, 75, 74],
    ['cagliari', 'Cagliari', 75, 75, 75],
    ['verona', 'Hellas Verona', 74, 74, 74],
    ['lecce', 'Lecce', 74, 74, 74],
    ['monza', 'Monza', 74, 75, 74],
    ['venezia', 'Venezia', 73, 73, 73]
  ],
  BUNDESLIGA: [
    ['bayern', 'Bayern Munich', 89, 87, 85],
    ['leverkusen', 'Bayer Leverkusen', 86, 86, 84],
    ['dortmund', 'Borussia Dortmund', 85, 84, 82],
    ['leipzig', 'RB Leipzig', 84, 83, 82],
    ['stuttgart', 'VfB Stuttgart', 82, 82, 80],
    ['frankfurt', 'Eintracht Frankfurt', 81, 80, 79],
    ['freiburg', 'SC Freiburg', 78, 79, 79],
    ['hoffenheim', 'TSG Hoffenheim', 78, 77, 76],
    ['wolfsburg', 'VfL Wolfsburg', 78, 78, 77],
    ['gladbach', 'Borussia Monchengladbach', 77, 77, 76],
    ['mainz', '1. FSV Mainz 05', 76, 77, 77],
    ['werder', 'Werder Bremen', 76, 76, 76],
    ['augsburg', 'FC Augsburg', 75, 75, 76],
    ['unionberlin', '1. FC Union Berlin', 75, 75, 77],
    ['bochum', 'VfL Bochum', 73, 73, 73],
    ['heidenheim', '1. FC Heidenheim', 74, 74, 74],
    ['stpauli', 'FC St. Pauli', 73, 74, 74],
    ['holstein', 'Holstein Kiel', 73, 73, 72],
    ['cologne', '1. FC Koln', 75, 75, 74],
    ['hamburg', 'Hamburger SV', 76, 75, 75]
  ],
  LIGUE1: [
    ['psg', 'Paris Saint-Germain', 88, 86, 83],
    ['marseille', 'Olympique de Marseille', 82, 81, 79],
    ['monaco', 'AS Monaco', 82, 81, 80],
    ['lille', 'LOSC Lille', 80, 80, 79],
    ['lyon', 'Olympique Lyonnais', 80, 80, 78],
    ['nice', 'OGC Nice', 79, 79, 79],
    ['lens', 'RC Lens', 78, 78, 79],
    ['rennes', 'Stade Rennais', 78, 78, 77],
    ['brest', 'Stade Brestois', 77, 77, 77],
    ['strasbourg', 'RC Strasbourg', 76, 76, 75],
    ['reims', 'Stade de Reims', 76, 76, 76],
    ['toulouse', 'Toulouse FC', 75, 75, 75],
    ['nantes', 'FC Nantes', 74, 74, 75],
    ['auxerre', 'AJ Auxerre', 74, 74, 74],
    ['angers', 'Angers SCO', 73, 73, 73],
    ['lehavre', 'Le Havre AC', 73, 73, 73]
  ]
};

const CLUBS = [];
const SQUADS_BY_CLUB = {};

let globalClubIdx = 0;
for (const [league, rows] of Object.entries(RAW_CLUBS_BY_LEAGUE)) {
  for (const [id, name, att, mid, def] of rows) {
    CLUBS.push({ id, name, league, att, mid, def });
    SQUADS_BY_CLUB[id] = buildSquadForClub(id, globalClubIdx, att, mid, def);
    globalClubIdx++;
  }
}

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

let scene3d = null;
let selectedSlot = 0;
let startingXI = [];
let benchSquad = [];

const matchState = {
  phase: 'first_half',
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
  awayClub: CLUBS[20]
};

function loadClubSquadIntoTactics(clubId, presetKey = '4-4-2') {
  const sq = SQUADS_BY_CLUB[clubId] || SQUADS_BY_CLUB.mancity;
  const coords = PRESETS[presetKey] || PRESETS['4-4-2'];

  startingXI = sq.starting.map((p, idx) => {
    const c = coords[idx] || coords[coords.length - 1];
    return {
      slot: idx,
      number: p.number,
      name: p.name,
      role: p.role,
      rating: p.rating,
      label: String(p.number),
      x: c.x,
      y: c.y
    };
  });

  benchSquad = sq.bench.map((b, idx) => ({
    slot: idx,
    number: b.number,
    name: b.name,
    role: b.role,
    rating: b.rating,
    label: String(b.number),
    x: 0.5,
    y: 0.5
  }));

  selectedSlot = 0;
}

function updateRosterPreview() {
  const preview = el('clubRosterPreview');
  const clubId = el('club')?.value || 'mancity';
  const club = CLUBS.find(c => c.id === clubId) || CLUBS[0];
  const sq = SQUADS_BY_CLUB[club.id];
  if (!preview) return;

  const topNames = sq ? sq.starting.slice(0, 6).map(p => `#${p.number} ${p.name} (${p.role})`).join(', ') : '';
  preview.textContent = `${club.name} [${club.league}] · ATT ${club.att} · MID ${club.mid} · DEF ${club.def} · ตัวจริง: ${topNames} · ฐานข้อมูลทั้งหมด ${CLUBS.length} ทีม (5 ลีกใหญ่)`;
}

function populateClubs() {
  const filter = el('leagueFilter');
  const clubSelect = el('club');
  if (!filter || !clubSelect) return;

  const renderOptions = () => {
    const league = filter.value || 'ALL';
    const list = league === 'ALL' ? CLUBS : CLUBS.filter(c => c.league === league);
    clubSelect.innerHTML = list
      .map((c, idx) => `<option value="${c.id}">${idx + 1}. ${c.name} (${c.league})</option>`)
      .join('');
    if (list.length > 0) {
      loadClubSquadIntoTactics(list[0].id);
      renderTacticsBoard();
    }
    updateRosterPreview();
  };

  filter.addEventListener('change', renderOptions);
  clubSelect.addEventListener('change', () => {
    loadClubSquadIntoTactics(clubSelect.value);
    renderTacticsBoard();
    updateRosterPreview();
  });

  renderOptions();
}

function updateHUD() {
  if (el('scorePill')) el('scorePill').textContent = `${matchState.homeScore} - ${matchState.awayScore}`;
  if (el('shotsStat')) el('shotsStat').textContent = `${matchState.homeShots} - ${matchState.awayShots}`;
  const homePos = matchState.totalPossessionTicks > 0
    ? Math.round((matchState.homePoss
