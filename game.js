// 畫面：HD-2D 像素足球場動畫、記分板、戰術板、文字轉播、比賽數據、球員名單、賽制規則（中文 / English）
// The page: the HD-2D pixel pitch, scoreboard, playbook, play-by-play, box score, rosters and the rules of each format.
(function () {
'use strict';
const { FORMATS, TACTICS, POS_NAME, Game, makeMatch, addStars, parseForm, slotSpot, newStats, ovr } = SOCCER;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;

// ---------------- text ----------------
const TX = {
  zh: {
    title: '像素足球', subtitle: '依球員能力與戰術全自動模擬的足球比賽', speed: '速度', play: '▶ 開球', pause: '⏸ 暫停', resume: '▶ 繼續',
    sim: '⏭ 直接模擬到結束', next: '下一場 ▶', newTeams: '🔄 重新組隊', lang: 'English', fx: on => '✨ HD-2D 特效：' + (on ? '開' : '關'), format: '賽制',
    tabLog: '文字轉播', tabBox: '比賽數據', tabRoster: '球員名單', tabRules: '賽制規則',
    period: (n, F) => F.periods === 4 ? '第 ' + n + ' 節' : (n === 1 ? '上半場' : '下半場'), final: '全場結束', half: '中場休息',
    rec: (w, d, l) => w + ' 勝 ' + d + ' 和 ' + l + ' 敗', onBall: '持球', marking: '防守中',
    rt: { pac: '速度', sho: '射門', pas: '傳球', dri: '盤帶', def: '防守', phy: '身體', gk: '撲救', sta: '體力' },
    today: '本場', energy: '體力', total: '全隊', player: '球員', pos: '位', ovr: '總評',
    playbook: '戰術板', playLabel: '戰術', playRun: '戰術：', pbWait: '開球後，這裡會畫出每一波進攻的戰術路線。',
    pbLegend: '虛線＝傳球　實線＝盤帶　點線＝無球跑動　紅線＝射門　金色＝射手', formation: '陣型', press: { high: '高位逼搶', mid: '中場防守', low: '低位防守' },
    stats: { POS: '控球率', SH: '射門', SOT: '射正', CK: '角球', FL: '犯規', OFF: '越位', YC: '黃牌', RC: '紅牌', PA: '傳球成功率', XG: '預期進球 xG' },
    popup: { goal: '進球！', save: '撲救！', offside: '越位', foul: '犯規', clear: '解圍', corner: '角球', post: '中柱！', block: '封阻', buildout: '建構線！', tackle: '搶斷', intercept: '抄截', yellow: '黃牌', red: '紅牌' },
    kids: '兒童賽制', everyone: '輪流上場，每個人都能踢',
    mode: on => on ? '🎓 戰術教學中（回到比賽）' : '🎓 戰術教學', edit: '✏️ 編輯球隊', view: v => v === 'tv' ? '🎥 轉播視角' : '🛰 高空視角', lines: on => '✏️ 戰術線：' + (on ? '開' : '關'), full: '⛶ 全螢幕',
    teachTitle: '戰術教學', tAttack: '進攻方', tTactic: '戰術', tResult: '跑法', clean: ['理想跑完（不失誤、射門進球）', '真實（依球員能力，可能失誤）'],
    tPrev: '⏮ 上一步', tReplay: '↺ 重播', tNext: '下一步 ⏭', tNew: '🎲 換一種跑法', tLoop: '循環播放', jobsTitle: '全隊任務（此刻每個人要做什麼）', jobsWait: '播放戰術時，這裡會列出每一位球員當下的任務。', jNext: '接下來：', jDef: '球場上也標出防守方', jobsHint: '點名單或球場上的球員，可以盯著他一個人看。', steps: '分解步驟', stepsWait: '播放時，這裡會一步一步列出誰把球傳給誰。',
    st: {
      pass: { short: '回傳 / 橫傳給', pass: '傳給', long: '長傳給', switch: '轉移長傳給', through: '直塞給', wall: '一腳回做給', cross: '傳中給' },
      dribble: '帶球推進', run: '無球前插，準備接球', shot: { header: '頭球攻門', penalty: '主罰十二碼', freekick: '自由球直接射門', other: '射門' },
      res: { goal: '進球！', save: '被守門員撲出', wide: '射偏', post: '擊中門柱', block: '被封阻' },
      intercept: '被抄截', tackle: '被搶斷', clear: '被解圍', offside: '越位', foul: '被犯規', out: '球出界',
      kind: { kickoff: '開球', goalkick: '球門球', keeper: '守門員持球', throw: '界外球', corner: '角球', freekick: '自由球', penalty: '十二碼罰球', turnover: '搶回球權', offside: '越位後的自由球' }, start: '開始：', setup: '站位：', offball: '無球跑位：'
    },
    ed: {
      title: '✏️ 編輯球隊', team: n => '隊伍 ' + n, tname: '隊名', city: '城市 / 學校', colors: '球衣', main: '主色', alt: '副色', form: '陣型', press: '防守方式',
      lineup: '先發與站位', lineupHelp: '點一個位置，再點右邊名單裡的球員就能換上場；拖曳圓點可以把位置移到任何地方。', resetSpots: '重設站位',
      roster: '球員名單', add: '＋ 新增球員', del: '刪除這位球員', num: '背號', name: '名字', pos: '位置', hgt: '身高', ovr: '總評', starter: '先發', bench: '板凳',
      player: '球員', overall: '整體能力', overallHelp: '拉這條會依位置重新設定全部能力', look: '外型', skin: '膚色', hair: '髮色', style: '髮型', band: '頭帶', beard: '鬍子', goggles: '護目鏡', boots: '球鞋',
      none: '無', teamCol: '隊色', yes: '有', apply: '✔ 套用並開始新比賽', cancel: '取消', export: '⬇ 匯出球隊', import: '⬆ 匯入球隊', random: '🎲 隨機一隊',
      hint: '球隊會存在這台電腦的瀏覽器裡；匯出成檔案可以帶到別台電腦或分享給其他教練。', minPlayers: n => '至少要有 ' + n + ' 位球員', badFile: '這個檔案不是像素足球的球隊檔',
      fmtWarn: (a, b) => '這個檔案是 ' + a + ' 的球隊，目前賽制是 ' + b + '。要切換到 ' + a + ' 嗎？', confirmNew: '重新組隊會取代你編輯的球隊（可以先匯出）。確定嗎？',
      styles: { short: '短髮', buzz: '平頭', afro: '爆炸頭', spiky: '刺蝟頭', bun: '包頭', mohawk: '莫霍克', bald: '光頭', long: '長髮', rows: '辮子' }, newName: '新球員'
    },
    ev: {
      goal: (p, e) => '⚽ ' + p + ' 進球！' + (e.type === 'penalty' ? '（十二碼）' : e.type === 'header' ? '（頭球）' : e.type === 'freekick' ? '（自由球直接破門）' : '') + (e.ast ? '（' + e.ast + ' 助攻）' : ''),
      save: (p, e) => e.by + ' 撲出 ' + p + ' 的射門！', blocked: p => p + ' 的射門被擋下', clear: (p, e) => e.by + ' 解圍，化解 ' + p + ' 的威脅',
      wide: p => p + ' 射門偏出', post: p => p + ' 的射門擊中門柱！', corner: () => '角球', out: p => p + ' 把球踢出界外',
      intercept: (p, e) => e.by + ' 抄截 ' + p + ' 的傳球', tackle: (p, e) => e.by + ' 從 ' + p + ' 腳下把球搶走',
      foul: (p, e) => p + ' 對 ' + e.on + ' 犯規', pen: p => '十二碼！' + p + ' 在禁區內被侵犯', yellow: p => '🟨 ' + p + ' 吃到黃牌', red: p => '🟥 ' + p + ' 被紅牌罰下！',
      offside: p => p + ' 越位', buildout: () => '守門員持球，對手退到建構線後', sub: (p, e) => '換人：' + e.innName + ' 上場，' + e.outName + ' 下場'
    }
  },
  en: {
    title: 'Pixel Soccer', subtitle: 'an automatic soccer sim driven by player ratings and tactics', speed: 'Speed', play: '▶ Kick off', pause: '⏸ Pause', resume: '▶ Resume',
    sim: '⏭ Sim to the end', next: 'Next match ▶', newTeams: '🔄 New teams', lang: '中文', fx: on => '✨ HD-2D FX: ' + (on ? 'on' : 'off'), format: 'Format',
    tabLog: 'Play-by-play', tabBox: 'Box score', tabRoster: 'Rosters', tabRules: 'Rules',
    period: (n, F) => F.periods === 4 ? 'Q' + n : (n === 1 ? '1st half' : '2nd half'), final: 'Full time', half: 'Half time',
    rec: (w, d, l) => w + '-' + d + '-' + l, onBall: 'On the ball', marking: 'Marking',
    rt: { pac: 'Pace', sho: 'Shoot', pas: 'Pass', dri: 'Dribble', def: 'Defend', phy: 'Physical', gk: 'Keeping', sta: 'Stamina' },
    today: 'Today', energy: 'Energy', total: 'Team', player: 'Player', pos: 'Pos', ovr: 'OVR',
    playbook: 'Playbook', playLabel: 'TACTIC', playRun: 'Tactic: ', pbWait: 'Once the match kicks off, every attack’s tactic is drawn here.',
    pbLegend: 'dashed = pass · solid = dribble · dotted = run off the ball · red = shot · gold = the shooter', formation: 'Formation', press: { high: 'High press', mid: 'Mid block', low: 'Low block' },
    stats: { POS: 'Possession', SH: 'Shots', SOT: 'On target', CK: 'Corners', FL: 'Fouls', OFF: 'Offsides', YC: 'Yellow', RC: 'Red', PA: 'Pass accuracy', XG: 'Expected goals' },
    popup: { goal: 'GOAL!', save: 'SAVE!', offside: 'OFFSIDE', foul: 'FOUL', clear: 'CLEARED', corner: 'CORNER', post: 'POST!', block: 'BLOCKED', buildout: 'BUILD-OUT!', tackle: 'TACKLE', intercept: 'INTERCEPTED', yellow: 'YELLOW', red: 'RED' },
    kids: 'Youth format', everyone: 'Rolling subs: everyone plays',
    mode: on => on ? '🎓 Tactics board on (back to match)' : '🎓 Tactics board', edit: '✏️ Edit teams', view: v => v === 'tv' ? '🎥 TV view' : '🛰 High view', lines: on => '✏️ Lines: ' + (on ? 'on' : 'off'), full: '⛶ Full screen',
    teachTitle: 'Tactics board', tAttack: 'Attacking', tTactic: 'Tactic', tResult: 'Run it', clean: ['Ideal (no mistakes, the shot goes in)', 'Real (by player ratings, mistakes happen)'],
    tPrev: '⏮ Back a step', tReplay: '↺ Replay', tNext: 'Next step ⏭', tNew: '🎲 Another version', tLoop: 'Loop', jobsTitle: "Everyone's job, right now", jobsWait: "While a tactic plays, every player's job is listed here.", jNext: 'Next: ', jDef: "Show the defenders' jobs on the pitch", jobsHint: 'Click a player here or on the pitch to follow just him.', steps: 'Step by step', stepsWait: 'While it plays, every pass and run is listed here, step by step.',
    st: {
      pass: { short: 'plays it back / across to', pass: 'passes to', long: 'plays a long ball to', switch: 'switches play to', through: 'slips a through ball to', wall: 'lays it straight back to', cross: 'crosses to' },
      dribble: 'carries the ball forward', run: 'runs in behind to receive', shot: { header: 'heads at goal', penalty: 'takes the penalty', freekick: 'shoots from the free kick', other: 'shoots' },
      res: { goal: 'GOAL!', save: 'saved by the keeper', wide: 'wide', post: 'off the post', block: 'blocked' },
      intercept: 'intercepted', tackle: 'tackled', clear: 'cleared', offside: 'offside', foul: 'fouled', out: 'out of play',
      kind: { kickoff: 'kick-off', goalkick: 'goal kick', keeper: 'the keeper has the ball', throw: 'throw-in', corner: 'corner kick', freekick: 'free kick', penalty: 'penalty kick', turnover: 'ball won back', offside: 'free kick after offside' }, start: 'Start: ', setup: 'Positions: ', offball: 'Off the ball: '
    },
    ed: {
      title: '✏️ Edit teams', team: n => 'Team ' + n, tname: 'Name', city: 'Town / school', colors: 'Kit', main: 'Main', alt: 'Second', form: 'Formation', press: 'Defending',
      lineup: 'Starting line-up and positions', lineupHelp: 'Click a position, then a player in the list to put him there; drag a dot to move that position anywhere.', resetSpots: 'Reset positions',
      roster: 'Squad', add: '+ Add a player', del: 'Delete this player', num: 'No.', name: 'Name', pos: 'Pos', hgt: 'Height', ovr: 'OVR', starter: 'Starting', bench: 'Bench',
      player: 'Player', overall: 'Overall', overallHelp: 'Moving this resets every rating for the position', look: 'Look', skin: 'Skin', hair: 'Hair colour', style: 'Hair', band: 'Headband', beard: 'Beard', goggles: 'Goggles', boots: 'Boots',
      none: 'none', teamCol: 'team colour', yes: 'yes', apply: '✔ Apply and start a new match', cancel: 'Cancel', export: '⬇ Export teams', import: '⬆ Import teams', random: '🎲 Random team',
      hint: 'Teams are kept in this browser; export them to a file to use on another computer or share with other coaches.', minPlayers: n => 'A team needs at least ' + n + ' players', badFile: 'That file is not a Pixel Soccer team file',
      fmtWarn: (a, b) => 'These are ' + a + ' teams and the format is ' + b + '. Switch to ' + a + '?', confirmNew: 'New teams replace the teams you edited (you can export them first). Go ahead?',
      styles: { short: 'short', buzz: 'buzz cut', afro: 'afro', spiky: 'spiky', bun: 'bun', mohawk: 'mohawk', bald: 'bald', long: 'long', rows: 'braids' }, newName: 'New player'
    },
    ev: {
      goal: (p, e) => '⚽ GOAL! ' + p + (e.type === 'penalty' ? ' from the spot' : e.type === 'header' ? ' with a header' : e.type === 'freekick' ? ' straight from the free kick' : '') + (e.ast ? ' (assist ' + e.ast + ')' : ''),
      save: (p, e) => e.by + ' saves from ' + p + '!', blocked: p => p + '’s shot is blocked', clear: (p, e) => e.by + ' clears the danger from ' + p,
      wide: p => p + ' shoots wide', post: p => p + ' hits the post!', corner: () => 'Corner kick', out: p => p + ' puts it out of play',
      intercept: (p, e) => e.by + ' intercepts ' + p + '’s pass', tackle: (p, e) => e.by + ' wins the ball from ' + p,
      foul: (p, e) => 'Foul by ' + p + ' on ' + e.on, pen: p => 'PENALTY! ' + p + ' is brought down in the box', yellow: p => '🟨 Yellow card for ' + p, red: p => '🟥 ' + p + ' is sent off!',
      offside: p => p + ' is offside', buildout: () => 'Keeper’s ball: the opponents drop behind the build-out line', sub: (p, e) => 'Sub: ' + e.innName + ' on for ' + e.outName
    }
  }
};
const RULES = {
  zh: {
    '11v11': ['每隊 11 人上場（含守門員），名單 18 人，最多換 5 人', '球場約 105 × 68 公尺，球門 7.32 × 2.44 公尺', '上下半場各 45 分鐘＋傷停補時', '越位規則：全場適用', '可以頭球；黃牌、紅牌（兩黃變一紅）', '禁區內犯規判十二碼'],
    '9v9': ['每隊 9 人上場（含守門員）、適合 U11–U12', '球場約 73 × 46 公尺，球門 6.4 × 2.1 公尺', '上下半場各 30 分鐘', '建構線：守門員拿球或球門球時，對手要退到建構線後面，等球被傳出再上前', '越位規則：全場適用', '輪流換人，每個孩子都有上場時間'],
    '7v7': ['每隊 7 人上場（含守門員）、適合 U9–U10', '球場約 60 × 40 公尺，球門 5.5 × 1.8 公尺', '上下半場各 25 分鐘', '建構線：守門員拿球或球門球時，對手要退到建構線後', '越位只在建構線到底線之間判', '不能故意頭球（10 歲以下），頭球判間接自由球', '輪流換人，每個孩子都有上場時間'],
    '6v6': ['每隊 6 人上場（含守門員）、適合 U8–U9', '球場約 50 × 30 公尺，小球門 4.5 × 1.8 公尺', '四節各 12 分鐘', '沒有越位', '不能頭球', '輪流換人，每節都換'],
    '5v5': ['每隊 5 人上場（含守門員）、適合 U6–U8', '球場約 40 × 25 公尺，小球門 4 × 1.8 公尺', '四節各 10 分鐘', '沒有越位、不能頭球', '輪流換人，大家輪流踢、開心最重要']
  },
  en: {
    '11v11': ['11 players a side including the goalkeeper, 18 in the squad, up to 5 substitutions', 'Pitch about 105 × 68 m, goals 7.32 × 2.44 m', 'Two 45-minute halves plus stoppage time', 'Offside everywhere', 'Headers allowed; yellow and red cards (two yellows make a red)', 'A foul in the penalty box is a penalty kick'],
    '9v9': ['9 a side including the goalkeeper — for U11–U12', 'Pitch about 73 × 46 m, goals 6.4 × 2.1 m', 'Two 30-minute halves', 'Build-out line: on a goal kick or when the keeper has the ball, opponents must drop behind the build-out line until the ball is played', 'Offside everywhere', 'Rolling substitutions so every kid gets minutes'],
    '7v7': ['7 a side including the goalkeeper — for U9–U10', 'Pitch about 60 × 40 m, goals 5.5 × 1.8 m', 'Two 25-minute halves', 'Build-out line: on a goal kick or when the keeper has the ball, opponents drop behind the build-out line', 'Offside only between the build-out line and the goal line', 'No deliberate heading under 11 — an indirect free kick instead', 'Rolling substitutions so every kid gets minutes'],
    '6v6': ['6 a side including the goalkeeper — for U8–U9', 'Pitch about 50 × 30 m, small goals 4.5 × 1.8 m', 'Four 12-minute quarters', 'No offside', 'No heading', 'Rolling substitutions every quarter'],
    '5v5': ['5 a side including the goalkeeper — for U6–U8', 'Pitch about 40 × 25 m, small goals 4 × 1.8 m', 'Four 10-minute quarters', 'No offside, no heading', 'Rolling substitutions — everybody plays, fun comes first']
  }
};
let lang = 'zh';
try { const q = (typeof location !== 'undefined' && (location.search.match(/[?&]lang=(zh|en)(?![a-z])/) || [])[1]); if (q) localStorage.setItem('soccer.lang', q); const l = q || localStorage.getItem('soccer.lang'); if (l === 'en' || l === 'zh') lang = l; else if (!/^zh/i.test(navigator.language || 'zh')) lang = 'en'; } catch (e) { /* private mode */ }
const T = k => TX[lang][k];
const nm = p => (p.name[lang] || p.name.zh);
const tn = t => { const c = t.city ? (t.city[lang] || t.city.zh || '') : '', n = t.name[lang] || t.name.zh || ''; return c ? c + (lang === 'en' ? ' ' : '') + n : n; };
const star = p => p.star ? ' <span class="star">★</span>' : '';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------- teams (saved per format so records carry over) ----------------
let fmtKey = '11v11';
try { const f = localStorage.getItem('soccer.fmt'); if (FORMATS[f]) fmtKey = f; } catch (e) { /* ignore */ }
const KEYS = ['name', 'main', 'alt', 'trim', 'city', 'W', 'D', 'L', 'form', 'fmt', 'press', 'custom', 'spots'];
const PKEYS = ['id', 'name', 'num', 'pos', 'hgt', 'r', 's', 'star', 'lk'];
function saveTeams() { try { localStorage.setItem('soccer.teams.' + fmtKey, JSON.stringify(teams.map(t => Object.assign(Object.fromEntries(KEYS.map(k => [k, t[k]])), { roster: t.roster.map(p => Object.fromEntries(PKEYS.map(k => [k, p[k]]))) })))); } catch (e) { /* ignore */ } }
function loadTeams() {
  try {
    const d = JSON.parse(localStorage.getItem('soccer.teams.' + fmtKey));
    if (!d || d.length !== 2) return null;
    return addStars(d.map(td => { const t = Object.assign({}, td); t.roster = td.roster.map(pd => { SOCCER.seenId(pd.id); return Object.assign({}, pd, { team: t, g: newStats(), s: Object.assign(newStats(), pd.s) }); }); return t; }));
  } catch (e) { return null; }
}

let teams = null, game = null, cur = null, pt = 0, playing = false, speed = 8, logShown = 0;
let pos = {}, ball = { x: 52, y: 34, z: 0, holder: null }, popups = [], F = FORMATS[fmtKey];

// ---------------- the pitch: an HD-2D diorama, the camera high above the near touchline ----------------
const cv = $('court'), g = cv.getContext('2d');
const S = 4, W = 320, H = 200;
let CAM = null, CC = 0, CS = 0, U = 1, PZ = 0.72, TZ = 0.72;        // U: meters per "hoops foot" (the framing is the same for every pitch size)
// two cameras: the TV view from the stand, and a high tactics view; both are zoomed so the pitch fills the picture
const VIEWS = { tv: { th: 47, h: 80, back: 34, top: 50 }, high: { th: 66, h: 95, back: 20, top: 16 } };
let view = 'tv';
try { if (VIEWS[localStorage.getItem('soccer.view')]) view = localStorage.getItem('soccer.view'); } catch (e) { /* ignore */ }
function setCamera() {
  U = F.W / 50;
  const V = VIEWS[view];
  CAM = { th: V.th * Math.PI / 180, h: V.h * U, back: V.back * U, foc: 1, cx: 160, cy: 0 };
  CC = Math.cos(CAM.th); CS = Math.sin(CAM.th);
  const rel = (x, y) => { const rF = F.W - y + CAM.back, rZ = -CAM.h, d = rF * CC - rZ * CS, up = rF * CS + rZ * CC; return { x: (x - F.L / 2) / d, y: -up / d }; };
  const near = rel(-2, F.W + 1), far = rel(0, -1), bottom = 194;
  CAM.foc = Math.min(152 / -near.x, (bottom - V.top) / (near.y - far.y));
  CAM.cy = bottom - CAM.foc * near.y;
  const mid = rel(F.L / 2 + 1, F.W / 2);
  PZ = 0.18 * (CAM.foc * mid.x * U) / 2.62;                // players grow with the zoom (2.62 px per unit was the old framing), kept small so the runs read
  TZ = 0.36 * (CAM.foc * mid.x * U) / 2.62;                // labels and rings keep a readable size
}
function P(x, y, z) {                     // pitch meters (x along, y 0 far touchline – W near, z up) → logical px; s = px per meter
  const rF = F.W - y + CAM.back, rZ = (z || 0) - CAM.h, d = rF * CC - rZ * CS, up = rF * CS + rZ * CC;
  return { x: CAM.cx + CAM.foc * (x - F.L / 2) / d, y: CAM.cy - CAM.foc * up / d, s: CAM.foc / d };
}
function floorY(Y) { const q = (CAM.cy - Y) / CAM.foc; return F.W + CAM.back + CAM.h * (CC + q * CS) / (q * CC - CS); }
g.imageSmoothingEnabled = false;
const canFilter = typeof g.filter === 'string';
let fxOn = canFilter;
try { if (localStorage.getItem('soccer.fx') === 'off') fxOn = false; } catch (e) { /* ignore */ }
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f));
  return '#' + c.map(v => ('0' + v.toString(16)).slice(-2)).join('');
}
function poly(a, pts, col) { a.fillStyle = col; a.beginPath(); pts.forEach((q, i) => i ? a.lineTo(q.x, q.y) : a.moveTo(q.x, q.y)); a.closePath(); a.fill(); }
function seg(a, b, col, lw) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }

// the grass and the markings, painted flat in meters, then laid into perspective row by row
let TEX, TX0, TY0, TXW, TYH;
function pitchTexture() {
  TX0 = -0.2 * F.L; TY0 = -0.2 * F.W; TXW = F.L * 1.4; TYH = F.W * 1.5; TEX = Math.max(6, 900 / F.W);
  const c = document.createElement('canvas'); c.width = Math.round(TXW * TEX); c.height = Math.round(TYH * TEX);
  const f = c.getContext('2d'), r = rng(31), park = F.venue !== 'stadium';
  f.setTransform(TEX, 0, 0, TEX, -TX0 * TEX, -TY0 * TEX);
  f.fillStyle = park ? '#4f9a3c' : '#3f8f3a'; f.fillRect(TX0, TY0, TXW, TYH);
  const stripes = F.n >= 9 ? 14 : 10, sw = F.L / stripes;                     // mowing stripes
  for (let i = -3; i < stripes + 3; i++) { f.fillStyle = i % 2 ? (park ? '#57a443' : '#47993f') : (park ? '#4a9238' : '#3c8836'); f.fillRect(i * sw, TY0, sw, TYH); }
  for (let i = 0; i < 4000; i++) { f.fillStyle = r() < 0.5 ? 'rgba(20,60,10,0.18)' : 'rgba(180,230,120,0.14)'; f.fillRect(TX0 + r() * TXW, TY0 + r() * TYH, 0.12 + r() * 0.25, 0.06); }
  if (park) {                                                                   // worn patches in the goalmouths and the middle
    [[0.03, 0.5], [0.97, 0.5], [0.5, 0.5]].forEach(([a, b]) => { f.fillStyle = 'rgba(150,120,70,0.35)'; f.beginPath(); f.ellipse(a * F.L, b * F.W, F.L * 0.04, F.W * 0.12, 0, 0, Math.PI * 2); f.fill(); });
  }
  const lw = Math.max(0.12, F.W / 450);
  f.strokeStyle = '#f4f8f2'; f.lineWidth = lw;
  const line = (x1, y1, x2, y2) => { f.beginPath(); f.moveTo(x1, y1); f.lineTo(x2, y2); f.stroke(); };
  f.strokeRect(0, 0, F.L, F.W); line(F.L / 2, 0, F.L / 2, F.W);
  const circle = F.n >= 11 ? 9.15 : F.n >= 9 ? 7.3 : F.n >= 7 ? 5.5 : 4.5;
  f.beginPath(); f.arc(F.L / 2, F.W / 2, circle, 0, Math.PI * 2); f.stroke();
  f.fillStyle = '#f4f8f2'; f.beginPath(); f.arc(F.L / 2, F.W / 2, lw * 1.6, 0, Math.PI * 2); f.fill();
  [0, 1].forEach(side => {
    const gx = side ? F.L : 0, dir = side ? -1 : 1;
    f.strokeRect(Math.min(gx, gx + dir * F.box[0]), F.W / 2 - F.box[1] / 2, F.box[0], F.box[1]);
    f.strokeRect(Math.min(gx, gx + dir * F.six[0]), F.W / 2 - F.six[1] / 2, F.six[0], F.six[1]);
    f.beginPath(); f.arc(gx + dir * F.spot, F.W / 2, lw * 1.6, 0, Math.PI * 2); f.fill();
    if (F.n >= 9) { const a = Math.acos(clamp((F.box[0] - F.spot) / circle, -1, 1)); f.beginPath(); if (side) f.arc(gx + dir * F.spot, F.W / 2, circle, Math.PI - a, Math.PI + a); else f.arc(gx + dir * F.spot, F.W / 2, circle, -a, a); f.stroke(); }
    [0, F.W].forEach(cy => { f.beginPath(); f.arc(gx, cy, Math.max(0.8, F.W / 70), cy ? (side ? Math.PI : -Math.PI / 2) : (side ? Math.PI / 2 : 0), cy ? (side ? Math.PI * 1.5 : 0) : (side ? Math.PI : Math.PI / 2)); f.stroke(); });
    if (F.buildOut) {                                                           // the build-out lines (dashed)
      f.save(); f.setLineDash([F.W / 40, F.W / 50]); f.strokeStyle = 'rgba(255,240,160,0.95)';
      line(gx + dir * F.buildOut, 0, gx + dir * F.buildOut, F.W); f.restore();
    }
  });
  return c;
}
function projectFloor() {
  const tex = pitchTexture(), c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
  const a = c.getContext('2d'); a.imageSmoothingEnabled = true;
  for (let row = Math.max(0, Math.floor(P(F.L / 2, TY0, 0).y * S)); row < H * S; row++) {
    const y0 = floorY(row / S), y1 = floorY((row + 1) / S), ym = (y0 + y1) / 2;
    if (y0 > TY0 + TYH) break;
    const l = P(TX0, ym, 0), r = P(TX0 + TXW, ym, 0);
    a.drawImage(tex, 0, Math.max(0, (y0 - TY0) * TEX), tex.width, Math.max(0.5, (y1 - y0) * TEX), l.x * S, row, (r.x - l.x) * S, 1);
  }
  if (F.venue === 'stadium') {                                                  // floodlight pools
    a.globalCompositeOperation = 'source-atop';
    [[0.25, 0.5], [0.75, 0.5]].forEach(([u, v]) => {
      const q = P(u * F.L, v * F.W, 0), rx = F.L * 0.5 * q.s * S;
      a.save(); a.translate(q.x * S, q.y * S); a.scale(1, 0.55);
      const gr = a.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, 'rgba(255,255,230,0.16)'); gr.addColorStop(1, 'rgba(255,255,230,0)');
      a.fillStyle = gr; a.fillRect(-rx, -rx, rx * 2, rx * 2); a.restore();
    });
  }
  return c;
}

// ---- the venue: a night stadium (11v11), a school field with bleachers (9v9), a park with parents and tents (7v7 and smaller) ----
const SKINS = ['#f6d3b3', '#eab68c', '#cf9566', '#a06842', '#6f4529'];
const HAIRS = ['#1b1410', '#3a2414', '#6a3e1e', '#c8962e', '#a4381c', '#e8e2d8'];
const FAN = ['#e8e8e8', '#30343c', '#c03a3a', '#3a6ac0', '#e0b030', '#5a9a4a', '#8a4ac0', '#f08aa0'];
function fan(a, x, y, z, r, cheer, home, away, sit) {
  const v = [r(), r(), r(), r(), r(), r(), r(), r()];
  const b = P(x, y, z), s = b.s * U;
  if (v[0] < 0.08 && !sit) { a.fillStyle = '#2c2446'; a.fillRect(b.x - 0.7 * s, b.y - 1.4 * s, 1.4 * s, 1.4 * s); return; }
  const shirt = v[1] < 0.42 ? home.main : v[1] < 0.62 ? away.main : v[1] < 0.7 ? home.alt : FAN[Math.floor(v[2] * FAN.length)];
  const skin = SKINS[Math.floor(v[3] * SKINS.length)], hair = HAIRS[Math.floor(v[4] * 5)];
  const up = cheer && v[5] < 0.8 ? (0.3 + v[6] * 0.5) * s : 0, arms = cheer && v[7] < 0.75;
  const tw = 1.5 * s, th = (sit ? 1.6 : 2.6) * s, hr = 0.58 * s, by = b.y - up;
  if (sit) { a.fillStyle = '#3a5a8a'; a.fillRect(b.x - tw * 0.7, b.y - 1.1 * s, tw * 1.4, 1.1 * s); a.fillStyle = '#2a2a30'; a.fillRect(b.x - tw * 0.7, b.y - 1.1 * s, 0.2 * s, 1.1 * s); a.fillRect(b.x + tw * 0.6, b.y - 1.1 * s, 0.2 * s, 1.1 * s); }
  a.fillStyle = shirt; a.fillRect(b.x - tw / 2, by - th, tw, th * (sit ? 0.75 : 0.62));
  if (!sit) { a.fillStyle = '#3a4058'; a.fillRect(b.x - tw / 2, by - th * 0.38, tw * 0.42, th * 0.38); a.fillRect(b.x + tw * 0.08, by - th * 0.38, tw * 0.42, th * 0.38); }
  if (arms) { a.fillStyle = skin; a.fillRect(b.x - tw / 2 - 0.3 * s, by - th - 1.2 * s, 0.4 * s, 1.4 * s); a.fillRect(b.x + tw / 2 - 0.1 * s, by - th - 1.2 * s, 0.4 * s, 1.4 * s); }
  a.fillStyle = skin; a.beginPath(); a.arc(b.x, by - th - hr * 0.8, hr, 0, Math.PI * 2); a.fill();
  a.fillStyle = hair; a.fillRect(b.x - hr, by - th - hr * 1.8, hr * 2, hr * 0.75);
}
function tree(a, x, y, k, r) {
  const b = P(x, y, 0), s = b.s * U * k, h = 9 * s;
  a.fillStyle = '#5a3a20'; a.fillRect(b.x - 0.6 * s, b.y - h * 0.55, 1.2 * s, h * 0.55);
  [[0, -h * 0.75, 3.6], [-2.2, -h * 0.6, 2.8], [2.2, -h * 0.6, 2.8], [0, -h * 0.98, 2.6]].forEach(([dx, dy, rad], i) => {
    a.fillStyle = ['#2f7a34', '#3a8a3e', '#286c2e', '#46984a'][i]; a.beginPath(); a.arc(b.x + dx * s, b.y + dy, rad * s, 0, Math.PI * 2); a.fill();
  });
}
function tent(a, x, y, col) {
  const s = P(x, y, 0).s * U, q = P(x, y, 0), w = 6 * s, h = 5 * s;
  a.fillStyle = '#d8d8d8'; a.fillRect(q.x - w / 2, q.y - h, 0.3 * s, h); a.fillRect(q.x + w / 2 - 0.3 * s, q.y - h, 0.3 * s, h);
  a.fillStyle = col; a.beginPath(); a.moveTo(q.x - w / 2 - s, q.y - h); a.lineTo(q.x, q.y - h - 2 * s); a.lineTo(q.x + w / 2 + s, q.y - h); a.closePath(); a.fill();
  a.fillStyle = shade(col, -0.3); a.fillRect(q.x - w / 2 - s, q.y - h, w + 2 * s, 0.8 * s);
}
let floorProj = null, arenaImgs = null, cheerUntil = 0;
function buildArena(cheer) {
  const c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
  const a = c.getContext('2d'), home = teams[1], away = teams[0], r = rng(77), night = F.venue === 'stadium';
  const bg = a.createLinearGradient(0, 0, 0, H * S);
  if (night) { bg.addColorStop(0, '#060818'); bg.addColorStop(0.45, '#1a1840'); bg.addColorStop(1, '#0c0a16'); }
  else { bg.addColorStop(0, '#5aa8ec'); bg.addColorStop(0.42, '#bfe2ff'); bg.addColorStop(1, '#9ccf88'); }
  a.fillStyle = bg; a.fillRect(0, 0, W * S, H * S);
  a.setTransform(S, 0, 0, S, 0, 0);
  const quad = (pts, col) => poly(a, pts, col), x0 = -0.17 * F.L, x1 = 1.17 * F.L;
  if (night) {
    for (let i = 14; i >= 0; i--) {                                             // big stands along the far touchline
      const yr = -(9 + i * 2.4) * U, zr = (1.2 + i * 1.7) * U;
      quad([P(x0, yr + 1.2 * U, zr - 1.7 * U), P(x1, yr + 1.2 * U, zr - 1.7 * U), P(x1, yr + 1.2 * U, zr), P(x0, yr + 1.2 * U, zr)], '#120e1e');
      quad([P(x0, yr + 1.2 * U, zr), P(x1, yr + 1.2 * U, zr), P(x1, yr - 1.2 * U, zr), P(x0, yr - 1.2 * U, zr)], i % 2 ? '#241c3a' : '#1e1832');
      for (let x = x0 + U; x < x1; x += 2.1 * U) fan(a, x + (r() - 0.5) * 0.5 * U, yr, zr, r, cheer, home, away);
    }
    [-1, 1].forEach(sd => {                                                     // and behind both goals
      for (let j = 10; j >= 0; j--) {
        const xr = sd < 0 ? -(14 + j * 2.4) * U : F.L + (14 + j * 2.4) * U, zr = (1.2 + j * 1.7) * U, xf = xr - sd * 1.2 * U, xb = xr + sd * 1.2 * U, ya = -9 * U, yb = F.W + 12 * U;
        quad([P(xf, ya, zr - 1.7 * U), P(xf, yb, zr - 1.7 * U), P(xf, yb, zr), P(xf, ya, zr)], '#120e1e');
        quad([P(xf, ya, zr), P(xf, yb, zr), P(xb, yb, zr), P(xb, ya, zr)], j % 2 ? '#241c3a' : '#1e1832');
        for (let y = ya + U; y < yb; y += 2.1 * U) fan(a, xr, y + (r() - 0.5) * 0.5 * U, zr, r, cheer, home, away);
      }
    });
    a.fillStyle = 'rgba(10,8,25,0.32)'; a.fillRect(0, 0, W, H);
  } else {
    // a school building or hills far away, then trees, then the families along the far touchline
    a.fillStyle = '#7ab0c8'; a.beginPath(); a.moveTo(0, 62); for (let x = 0; x <= W; x += 8) a.lineTo(x, 58 - Math.sin(x / 37) * 7 - Math.sin(x / 13) * 2); a.lineTo(W, 80); a.lineTo(0, 80); a.fill();
    if (F.venue === 'school') { const b = P(F.L * 0.3, -26 * U, 0), e = P(F.L * 0.75, -26 * U, 0), hh = 7 * b.s * U; a.fillStyle = '#c8a07a'; a.fillRect(b.x, b.y - hh, e.x - b.x, hh); a.fillStyle = '#8a4a3a'; a.fillRect(b.x - 2, b.y - hh - 2, e.x - b.x + 4, 2.5); for (let x = b.x + 3; x < e.x - 3; x += 6) { a.fillStyle = '#5a7aa8'; a.fillRect(x, b.y - hh * 0.75, 3, hh * 0.3); } }
    for (let i = 0; i < 26; i++) tree(a, x0 + (x1 - x0) * (i + r() * 0.5) / 26, -(15 + r() * 8) * U, 0.9 + r() * 0.5, r);
    [-1, 1].forEach(sd => { for (let i = 0; i < 6; i++) tree(a, sd < 0 ? -(10 + r() * 6) * U : F.L + (10 + r() * 6) * U, (i / 5) * F.W * 1.1 - 6 * U, 0.9 + r() * 0.4, r); });
    if (F.venue === 'school') {                                                  // aluminium bleachers
      for (let i = 4; i >= 0; i--) {
        const yr = -(8 + i * 1.6) * U, zr = (0.6 + i * 0.9) * U, bx0 = F.L * 0.2, bx1 = F.L * 0.8;
        quad([P(bx0, yr + 0.8 * U, zr - 0.9 * U), P(bx1, yr + 0.8 * U, zr - 0.9 * U), P(bx1, yr + 0.8 * U, zr), P(bx0, yr + 0.8 * U, zr)], '#8a929e');
        quad([P(bx0, yr + 0.8 * U, zr), P(bx1, yr + 0.8 * U, zr), P(bx1, yr - 0.8 * U, zr), P(bx0, yr - 0.8 * U, zr)], i % 2 ? '#c8d0da' : '#b4bcc8');
        for (let x = bx0 + U; x < bx1; x += 2.4 * U) if (r() < 0.7) fan(a, x, yr, zr, r, cheer, home, away);
      }
    } else {
      [0.18, 0.36, 0.64, 0.82].forEach((u, i) => tent(a, F.L * u, -9 * U, [home.main, away.main, home.alt, away.main][i]));
      for (let x = F.L * 0.08; x < F.L * 0.92; x += 2.2 * U) if (r() < 0.75) fan(a, x + (r() - 0.5) * U, -(5 + r() * 3) * U, 0, r, cheer, home, away, r() < 0.6);
    }
  }
  a.drawImage(floorProj, 0, 0, W, H);
  if (night) {                                                                   // LED boards and floodlights
    const lb = P(-0.1 * F.L, -6 * U, 0), lt = P(1.1 * F.L, -6 * U, 2 * U), lh = lb.y - lt.y;
    a.fillStyle = '#06060c'; a.fillRect(lb.x, lt.y, lt.x - lb.x, lh);
    a.save(); a.beginPath(); a.rect(lb.x, lt.y + 0.3, lt.x - lb.x, lh - 0.6); a.clip();
    a.font = 'bold ' + (lh * 0.62) + 'px sans-serif'; a.textBaseline = 'middle'; a.textAlign = 'left';
    const words = ['PIXEL SOCCER', '★', tn(home), '⚽', 'FAIR PLAY', '★', tn(away), '⚽'];
    for (let x = lb.x + 1, k = 0; x < lt.x; k++) { const w = words[k % words.length]; a.fillStyle = k % 4 === 2 ? shade(home.main, 0.35) : k % 4 === 0 ? '#ffd23a' : k % 4 === 3 ? shade(away.main, 0.35) : '#ffffff'; a.fillText(w, x, lt.y + lh / 2); x += a.measureText(w).width + lh * 0.8; }
    a.restore();
    a.globalCompositeOperation = 'lighter';
    [20, 300].forEach(x => { [[-1, 0]].forEach(() => {
      const gr = a.createRadialGradient(x, 6, 0, x, 6, 14); gr.addColorStop(0, 'rgba(255,255,240,0.95)'); gr.addColorStop(1, 'rgba(255,255,240,0)'); a.fillStyle = gr; a.fillRect(x - 14, -8, 28, 28);
      const gb = a.createLinearGradient(0, 6, 0, 150); gb.addColorStop(0, 'rgba(255,255,230,0.12)'); gb.addColorStop(1, 'rgba(255,255,230,0)'); a.fillStyle = gb;
      a.beginPath(); a.moveTo(x - 3, 6); a.lineTo(x + 3, 6); a.lineTo(160 + (x - 160) * 0.2 + 60, 150); a.lineTo(160 + (x - 160) * 0.2 - 60, 150); a.closePath(); a.fill(); }); });
    a.globalCompositeOperation = 'source-over';
  }
  // the benches (dugouts) on the far touchline
  [0, 1].forEach(sd => {
    const xs = sd ? F.L * 0.56 : F.L * 0.3, xe = xs + F.L * 0.14, yb = -3.4 * U;
    quad([P(xs, yb, 0), P(xe, yb, 0), P(xe, yb, 2.6 * U), P(xs, yb, 2.6 * U)], night ? shade(teams[sd].main, -0.45) : 'rgba(255,255,255,0)');
    quad([P(xs, yb + 0.2 * U, 0.9 * U), P(xe, yb + 0.2 * U, 0.9 * U), P(xe, yb + 1.2 * U, 0.9 * U), P(xs, yb + 1.2 * U, 0.9 * U)], teams[sd].main);
  });
  return c;
}

// ---- post-processing for the HD-2D look (same as Pixel Hoops) ----
const bufs = {};
function buf(name, w, h) { const b = bufs[name] || (bufs[name] = document.createElement('canvas')); if (b.width !== w || b.height !== h) { b.width = w; b.height = h; b.dirty = true; } return b; }
function tiltShift() {
  const w = cv.width, h = cv.height, sm = buf('dof', w / 4, h / 4), sg = sm.getContext('2d');
  sg.filter = 'blur(1.6px)'; sg.clearRect(0, 0, sm.width, sm.height); sg.drawImage(cv, 0, 0, sm.width, sm.height); sg.filter = 'none';
  const m = buf('dofmask', w, h);
  if (m.dirty) { const mg = m.getContext('2d'), gr = mg.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.2, 'rgba(0,0,0,0.7)'); gr.addColorStop(0.3, 'rgba(0,0,0,0)'); gr.addColorStop(0.9, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.85)'); mg.fillStyle = gr; mg.fillRect(0, 0, w, h); m.dirty = false; }
  const big = buf('dofbig', w, h), bg = big.getContext('2d');
  bg.globalCompositeOperation = 'source-over'; bg.clearRect(0, 0, w, h); bg.imageSmoothingEnabled = true; bg.drawImage(sm, 0, 0, w, h);
  bg.globalCompositeOperation = 'destination-in'; bg.drawImage(m, 0, 0); bg.globalCompositeOperation = 'source-over';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(big, 0, 0); g.restore();
}
function glow() {
  const w = cv.width, h = cv.height, b = buf('bloom', w / 4, h / 4), bl = b.getContext('2d'), night = F.venue === 'stadium';
  bl.filter = 'brightness(0.7) contrast(3) saturate(1.4) blur(3px)'; bl.clearRect(0, 0, b.width, b.height); bl.drawImage(cv, 0, 0, b.width, b.height); bl.filter = 'none';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true;
  g.globalCompositeOperation = 'screen'; g.globalAlpha = night ? 0.34 : 0.18; g.drawImage(b, 0, 0, w, h);
  g.globalAlpha = 1; g.globalCompositeOperation = 'soft-light'; g.fillStyle = night ? 'rgba(120,150,255,0.12)' : 'rgba(255,200,120,0.12)'; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  const v = buf('vig', w, h);
  if (v.dirty) { const vg = v.getContext('2d'), gr = vg.createRadialGradient(w / 2, h * 0.58, h * 0.35, w / 2, h * 0.58, w * 0.7); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(6,4,18,0.5)'); vg.fillStyle = gr; vg.fillRect(0, 0, w, h); v.dirty = false; }
  g.drawImage(v, 0, 0); g.restore();
}

// ---------------- players: big-headed pixel sprites in soccer kits ----------------
const STYLES = ['short', 'buzz', 'afro', 'spiky', 'bun', 'mohawk', 'bald', 'long', 'rows'];
const BOOTS = ['#f4f4f4', '#202020', '#e03030', '#2f6fde', '#30c060', '#f0a020', '#ff7ab8'];
const STAR_LOOK = {
  'Josh Chen': { skin: 1, hair: 1, style: 'short', band: '#2e9e44' }, 'Jasper Chen': { skin: 1, hair: 0, style: 'spiky', band: null },
  'Jeff Chen': { skin: 1, hair: 0, style: 'short', beard: true, goggles: true, band: null }, 'Erin Lai': { skin: 0, hair: 1, style: 'bun', band: '#ff7aa0', beard: false }
};
function look(p) {
  if (p.look) return p.look;
  let seed = (p.id * 2654435761) % 2147483647 || 7;
  const r = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const kid = F.n < 11;
  const L = { skin: Math.floor(r() * SKINS.length), hair: r() < 0.92 ? Math.floor(r() * 5) : 5, style: STYLES[Math.floor(r() * STYLES.length)], beard: !kid && r() < 0.2, band: r() < 0.2 ? 'team' : null, goggles: r() < 0.05, boots: BOOTS[Math.floor(r() * BOOTS.length)] };
  if (p.star) Object.assign(L, { beard: false, goggles: false }, STAR_LOOK[p.name.en] || {}, { boots: '#ffd23a' });
  if (kid && p.star && p.name.en === 'Jeff Chen') L.beard = true;
  if (p.lk) Object.assign(L, p.lk);                          // the coach's own choices
  return (p.look = L);
}
const DIGITS = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '011', '001', '111'],
  4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'],
  8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };
const GK_KITS = ['#c6f02a', '#ff8a1a', '#9a5ae0', '#2ad0c0', '#f0f0f0'];
function kitOf(p, team) {
  if (p.pos !== 'GK') return { shirt: team.main, shorts: team.alt, socks: team.main, trim: team.trim, num: team.alt };
  const other = (teams || []).find(t => t !== team && t.main !== team.main), k = GK_KITS.find(c => c !== team.main && (!other || c !== other.main)) || '#c6f02a';
  return { shirt: k, shorts: '#202028', socks: k, trim: '#202028', num: '#202028', gloves: true };
}
const spriteCache = {};
function sprite(p, team, frame) {
  const kit = kitOf(p, team), key = p.id + '|' + kit.shirt + '|' + frame;
  if (spriteCache[key]) return spriteCache[key];
  const L = look(p), skin = SKINS[L.skin], skinD = shade(skin, -0.18), hair = HAIRS[L.hair], hairD = shade(hair, -0.35);
  const Wd = 22, hx = 5, hy = 5, ty = hy + 12, sy = ty + 8, ly = sy + 4, legH = 5, Ht = ly + legH + 3;
  const c = document.createElement('canvas'); c.width = Wd; c.height = Ht;
  const x = c.getContext('2d'), R = (a, b, w, h, col) => { if (!col) return; x.fillStyle = col; x.fillRect(a, b, w, h); };
  const band = L.band === 'team' ? team.alt : L.band, step = frame % 2;
  if (L.style === 'afro') { x.fillStyle = hair; x.beginPath(); x.ellipse(hx + 6, hy + 3, 8.5, 6.5, 0, 0, Math.PI * 2); x.fill(); }
  if (L.style === 'long') { R(hx - 1, hy + 2, 3, 10, hairD); R(hx + 10, hy + 2, 3, 10, hairD); }
  if (L.style === 'bun') { x.fillStyle = hair; x.beginPath(); x.arc(hx + 6, hy - 2, 2.6, 0, Math.PI * 2); x.fill(); R(hx + 4, hy - 1, 4, 1, band || hairD); }
  R(3, ty + 1, 3, 4, kit.shirt); R(16, ty + 1, 3, 4, kit.shirt);                                     // sleeves
  R(3, ty + 5, 3, 3, skin); R(16, ty + 5, 3, 3, skinD);
  R(3, ty + 7 + (step ? 0 : 1), 3, 2, kit.gloves ? '#f4f4f4' : skin); R(16, ty + 7 + (step ? 1 : 0), 3, 2, kit.gloves ? '#f4f4f4' : skinD);
  R(5, ty, 12, 8, kit.shirt); R(5, ty, 12, 1, kit.trim); R(10, ty, 2, 2, kit.trim);                  // shirt with collar
  const num = String(p.num), dw = num.length * 4 - 1, dx = 11 - Math.floor(dw / 2);
  num.split('').forEach((d, i) => DIGITS[d].forEach((row, yy) => row.split('').forEach((b, xx) => { if (b === '1') R(dx + i * 4 + xx, ty + 2 + yy, 1, 1, kit.num); })));
  R(5, sy, 12, 4, kit.shorts); R(5, sy, 12, 1, shade(kit.shorts, -0.25)); x.clearRect(10, sy + 3, 2, 1);
  const l1 = step ? 1 : 0, l2 = step ? 0 : 1;                                                         // knees, socks, boots
  R(6, ly, 3, 1, skin); R(13, ly, 3, 1, skinD);
  R(6, ly + 1, 3, legH - 1 - l1, kit.socks); R(13, ly + 1, 3, legH - 1 - l2, kit.socks);
  R(6, ly + 1, 3, 1, shade(kit.socks, 0.4)); R(13, ly + 1, 3, 1, shade(kit.socks, 0.4));
  R(5, ly + legH - l1, 5, 2, L.boots); R(12, ly + legH - l2, 5, 2, L.boots);
  R(5, ly + legH - l1 + 1, 5, 1, shade(L.boots, -0.4)); R(12, ly + legH - l2 + 1, 5, 1, shade(L.boots, -0.4));
  R(hx, hy + 1, 12, 9, skin); R(hx + 1, hy, 10, 11, skin);                                             // the big head
  R(hx - 1, hy + 5, 1, 2, skin); R(hx + 12, hy + 5, 1, 2, skinD); R(hx + 1, hy + 10, 10, 1, skinD);
  if (L.style === 'short' || L.style === 'spiky' || L.style === 'bun' || L.style === 'long') { R(hx, hy, 12, 3, hair); R(hx + 1, hy - 1, 10, 1, hair); R(hx, hy + 3, 1, 2, hair); R(hx + 11, hy + 3, 1, 2, hair); R(hx + 2, hy, 3, 1, shade(hair, 0.25)); }
  if (L.style === 'spiky') for (let k = 0; k < 4; k++) { R(hx + 1 + k * 3, hy - 2, 2, 1, hair); R(hx + 2 + k * 3, hy - 3, 1, 1, hair); }
  if (L.style === 'buzz') { R(hx + 1, hy, 10, 2, hairD); R(hx, hy + 1, 12, 1, hairD); }
  if (L.style === 'rows') { R(hx, hy, 12, 3, hair); for (let k = 1; k < 12; k += 2) R(hx + k, hy, 1, 3, hairD); }
  if (L.style === 'mohawk') { R(hx + 4, hy - 3, 4, 6, hair); R(hx + 5, hy - 3, 1, 5, shade(hair, 0.3)); }
  if (L.style === 'afro') R(hx + 1, hy + 3, 10, 1, hair);
  if (L.style === 'bald') R(hx + 3, hy + 1, 2, 1, shade(skin, 0.45));
  if (band) { R(hx, hy + 3, 12, 1, band); R(hx + 11, hy + 3, 2, 2, band); }
  R(hx + 2, hy + 4, 3, 1, hairD); R(hx + 7, hy + 4, 3, 1, hairD);
  if (L.goggles) { R(hx + 1, hy + 4, 10, 4, '#2a2a34'); R(hx + 2, hy + 5, 3, 2, '#9ad8ff'); R(hx + 7, hy + 5, 3, 2, '#9ad8ff'); }
  R(hx + 3, hy + 5, 2, 2, '#1a1420'); R(hx + 7, hy + 5, 2, 2, '#1a1420'); R(hx + 3, hy + 5, 1, 1, '#ffffff'); R(hx + 7, hy + 5, 1, 1, '#ffffff');
  R(hx + 1, hy + 7, 2, 1, 'rgba(255,110,120,0.45)'); R(hx + 9, hy + 7, 2, 1, 'rgba(255,110,120,0.45)');
  if (L.beard) { R(hx, hy + 6, 1, 4, hair); R(hx + 11, hy + 6, 1, 4, hair); R(hx + 1, hy + 8, 10, 3, hair); R(hx + 4, hy + 8, 4, 1, skin); }
  R(hx + 5, hy + 8, 2, 1, L.beard ? '#e8a0a0' : '#8a3a3a');
  const id = x.getImageData(0, 0, Wd, Ht), d = id.data, src = new Uint8ClampedArray(d);
  for (let yy = 0; yy < Ht; yy++) for (let xx = 0; xx < Wd; xx++) {
    const i = (yy * Wd + xx) * 4; if (src[i + 3] > 40) continue;
    if ((xx > 0 && src[i - 1] > 40) || (xx < Wd - 1 && src[i + 7] > 40) || (yy > 0 && src[i - Wd * 4 + 3] > 40) || (yy < Ht - 1 && src[i + Wd * 4 + 3] > 40)) { d[i] = 20; d[i + 1] = 16; d[i + 2] = 24; d[i + 3] = 255; }
  }
  x.putImageData(id, 0, 0);
  return (spriteCache[key] = c);
}
const overlays = [];
function drawPlayer(p, team, at, hasBall) {
  const step = at.moving ? Math.floor(performance.now() / 110) % 2 + 1 : 0;
  const img = sprite(p, team, step), w = img.width * PZ, h = img.height * PZ, k = PZ * 2, kt = TZ * 2;
  const f = P(at.x, at.y, 0), fx = Math.round(f.x * S) / S, fy = Math.round(f.y * S) / S;
  const focus = linesOn && cur && teach, key = focus && keyIds(cur).has(p.id), atk = focus && jobSide(p) === cur.off, mine = focusId === p.id;
  g.fillStyle = p.star ? 'rgba(255,210,60,0.55)' : 'rgba(0,0,0,0.32)';
  g.beginPath(); g.ellipse(fx, fy + 0.3, (p.star ? 5.5 : 4.5) * k, 1.8 * k, 0, 0, Math.PI * 2); g.fill();
  if (key) {                                   // the players in the move stand in a ring; the rest step back
    g.strokeStyle = '#000'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(fx, fy + 0.3, 4.5 * kt, 1.8 * kt, 0, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#ffd23a'; g.lineWidth = 0.7; g.stroke();
  }
  if (mine) {                                  // the player the coach picked: a pulsing white ring
    const pr = 1 + 0.15 * Math.sin(performance.now() / 160);
    g.strokeStyle = '#000'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(fx, fy + 0.3, 6 * kt * pr, 2.4 * kt * pr, 0, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 0.8; g.stroke();
  }
  if (focus && (atk || showDef || mine)) {     // every attacker wears his job above his head (defenders too, if asked)
    const r = jobFor(p);
    if (r) overlays.push(() => {
      const col = KCOL[JOB[r.j.key].k], fs = (mine ? 3.8 : 3) * kt;
      g.font = `bold ${fs}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const label = '#' + p.num + (hasBall || mine ? ' ' + (lang === 'en' ? p.name.en.split(' ').pop() : p.name.zh) : '') + ' ' + jobText(r.j);
      const tw = g.measureText(label).width + 2 * kt, y = fy - h - fs * 0.55 - (hasBall ? 3 * kt : 0);
      g.globalAlpha = r.next ? 0.6 : 1;
      g.fillStyle = atk ? 'rgba(10,10,20,0.8)' : 'rgba(60,10,16,0.8)'; g.fillRect(fx - tw / 2, y - fs * 0.6, tw, fs * 1.2);
      g.fillStyle = col; g.fillRect(fx - tw / 2, y - fs * 0.6, 0.8 * kt, fs * 1.2);
      g.fillStyle = mine ? '#ffffff' : col; g.fillText(label, fx + 0.4 * kt, y + 0.2);
      g.globalAlpha = 1;
    });
  }
  if (focus && !atk && !mine && !(showDef && pressIds.has(p.id))) g.globalAlpha = showDef ? 0.8 : 0.55;
  if (at.dive) { g.save(); g.translate(fx, fy - h * 0.35); g.rotate(at.dive); g.drawImage(img, -w / 2, -h * 0.65, w, h); g.restore(); }
  else g.drawImage(img, fx - w / 2, fy - h + 1, w, h);
  g.globalAlpha = 1;
  const head = fy - h + 1;
  if (p.star) { const q = kt * 0.5; g.fillStyle = '#ffd23a'; g.fillRect(fx - 0.5 * q, head - 3 * q, q, q); g.fillRect(fx - 1.5 * q, head - 2 * q, 3 * q, q); g.fillRect(fx - 0.5 * q, head - q, q, q); }
  if (hasBall && !(linesOn && cur && teach && (atk || showDef))) overlays.push(() => {
    g.fillStyle = '#ffe14a'; g.beginPath(); g.moveTo(fx - 2 * kt, head - 6 * kt); g.lineTo(fx + 2 * kt, head - 6 * kt); g.lineTo(fx, head - 3.5 * kt); g.fill();
    const label = lang === 'en' ? p.name.en.split(' ').pop() : p.name.zh;
    g.font = `bold ${4 * kt}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'bottom';
    const tw = g.measureText(label).width + 3 * kt;
    g.fillStyle = 'rgba(10,10,20,0.75)'; g.fillRect(fx - tw / 2, head - 11 * kt, tw, 5 * kt);
    g.fillStyle = p.star ? '#ffd23a' : '#ffffff'; g.fillText(label, fx, head - 6.4 * kt);
  });
}
function drawBenches() {
  [0, 1].forEach(sd => {
    const T2 = game.ts[sd], on = new Set(T2.on.map(p => p.id)), xs = sd ? F.L * 0.56 : F.L * 0.3;
    teams[sd].roster.filter(p => !on.has(p.id)).slice(0, 8).forEach((p, i) => {
      const img = sprite(p, teams[sd], 0), q = P(xs + (i + 0.5) * F.L * 0.14 / 8, -2.6 * U, 0.9 * U), w = img.width * PZ, hh = 28 * PZ;
      g.drawImage(img, 0, 0, img.width, 28, Math.round((q.x - w / 2) * S) / S, Math.round((q.y - hh) * S) / S, w, hh);
    });
  });
}
// the goals: posts, crossbar and net; the far half draws before the players, the near post after
function goal(side, front) {
  const gx = side ? F.L : 0, dir = side ? 1 : -1, y0 = F.W / 2 - F.goalW / 2, y1 = F.W / 2 + F.goalW / 2, Hh = F.goalH, D = Math.max(1, F.goalW * 0.22), Wp = Math.max(0.6, F.W / 120);
  if (!front) {
    g.strokeStyle = 'rgba(235,240,245,0.55)'; g.lineWidth = 0.3; g.beginPath();
    for (let i = 0; i <= 8; i++) { const y = lerp(y0, y1, i / 8), a = P(gx, y, Hh), b = P(gx + dir * D, y, Hh * 0.7), c2 = P(gx + dir * D, y, 0); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c2.x, c2.y); }
    for (let j = 0; j <= 4; j++) { const z = Hh * 0.7 * j / 4, a = P(gx + dir * D, y0, z), b = P(gx + dir * D, y1, z); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); }
    [y0, y1].forEach(y => { const a = P(gx, y, Hh), b = P(gx + dir * D, y, Hh * 0.7), c2 = P(gx + dir * D, y, 0), d = P(gx, y, 0); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c2.x, c2.y); g.lineTo(d.x, d.y); });
    g.stroke();
    seg(P(gx, y0, 0), P(gx, y0, Hh), '#ffffff', Wp); seg(P(gx, y0, Hh), P(gx, y1, Hh), '#ffffff', Wp);
  } else seg(P(gx, y1, 0), P(gx, y1, Hh), '#ffffff', Wp * 1.1);
}
function flag(x, y) { const b = P(x, y, 0), t = P(x, y, 1.6 * U); seg(b, t, '#f4f4f4', 0.4); g.fillStyle = (x < 1 ? teams[0] : teams[1]).main; g.fillRect(t.x, t.y, 2.2, 1.6); }
function drawBall() {
  const sh = P(ball.x, ball.y, 0), b = P(ball.x, ball.y, ball.z), r = Math.max(1.6, 0.42 * U * b.s);
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(sh.x, sh.y, r * 1.1, r * 0.42, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(b.x, b.y, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#1a1a22'; g.lineWidth = 0.35; g.stroke();
  g.fillStyle = '#1a1a22'; const sp = performance.now() / 120; g.fillRect(b.x - r * 0.35 + Math.sin(sp) * r * 0.3, b.y - r * 0.35, r * 0.6, r * 0.6);
}
function scoreBoard() {                    // a hanging screen at the stadium, a little flip board at the park
  const home = teams[1], away = teams[0], sc = liveScore(), night = F.venue === 'stadium';
  const x0 = 124, y0 = night ? 4 : 6, w = 72, h = night ? 26 : 20, hw = w / 2 - 1;
  if (night) { g.fillStyle = '#3a3d4c'; g.fillRect(x0 + 8, -2, 1, y0 + 2); g.fillRect(x0 + w - 9, -2, 1, y0 + 2); }
  else { g.fillStyle = '#6a4a2a'; g.fillRect(x0 + 6, y0 + h, 1.5, 12); g.fillRect(x0 + w - 7.5, y0 + h, 1.5, 12); }
  g.fillStyle = night ? '#1b1c26' : '#204a2c'; g.fillRect(x0 - 2, y0 - 1, w + 4, h + 2);
  [[away, sc[0], x0], [home, sc[1], x0 + w / 2 + 1]].forEach(([t, v, x]) => {
    g.fillStyle = night ? '#05060a' : '#163a22'; g.fillRect(x, y0, hw, h);
    g.fillStyle = t.main; g.fillRect(x, y0, hw, 5);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = t.alt; g.font = 'bold 4px sans-serif'; g.fillText((t.name[lang] || t.name.zh).slice(0, lang === 'en' ? 10 : 2), x + hw / 2, y0 + 2.8);
    g.fillStyle = night ? '#ffcf3a' : '#ffffff'; g.font = 'bold ' + (night ? 13 : 10) + 'px monospace'; g.fillText(String(v), x + hw / 2, y0 + (night ? 16 : 13));
  });
}
function playBanner() {
  if (!cur) return;
  const M = TACTICS[cur.tac], team = teams[cur.off], name = M.name[lang], sub = M.name[lang === 'zh' ? 'en' : 'zh'];
  const head = T('playLabel') + ' · ' + (team.name[lang] || team.name.zh) + ' · ' + team.form;
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.font = 'bold 7px sans-serif'; const w1 = g.measureText(name).width;
  g.font = '4px sans-serif'; const w2 = Math.max(g.measureText(sub).width, g.measureText(head).width);
  const w = Math.max(w1, w2) + 12, x = 5, y = 5;
  g.fillStyle = 'rgba(8,10,22,0.82)'; g.fillRect(x, y, w, 23);
  g.fillStyle = team.main; g.fillRect(x, y, 2, 23);
  g.font = 'bold 4px sans-serif'; g.fillStyle = shade(team.main === '#eeeeea' ? '#9aa0b0' : team.main, 0.45); g.fillText(head, x + 6, y + 6.5);
  g.font = 'bold 7px sans-serif'; g.fillStyle = '#ffd23a'; g.fillText(name, x + 6, y + 14.5);
  g.font = '4px sans-serif'; g.fillStyle = '#b8c0d8'; g.fillText(sub, x + 6, y + 20);
  g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(x + 2, y + 22, w - 2, 1);
  g.fillStyle = team.main; g.fillRect(x + 2, y + 22, (w - 2) * clamp(pt / cur.dur, 0, 1), 1);
}
function draw() {
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (!arenaImgs) { floorProj = projectFloor(); arenaImgs = [buildArena(false), buildArena(true)]; }
  const now = performance.now();
  g.drawImage(arenaImgs[now < cheerUntil && Math.floor(now / 170) % 2 ? 1 : 0], 0, 0);
  g.setTransform(S, 0, 0, S, 0, 0);
  if (cur && linesOn) { drawFloorPlan(); drawTrails(); drawIntents(); }
  overlays.length = 0;
  const list = [];
  [0, 1].forEach(side => list.push({ d: F.W / 2 - F.goalW / 2 - 0.2, f: () => goal(side, false) }, { d: F.W / 2 + F.goalW / 2 + 0.2, f: () => goal(side, true) }));
  [[0, 0], [F.L, 0], [0, F.W], [F.L, F.W]].forEach(([x, y]) => list.push({ d: y, f: () => flag(x, y) }));
  if (game) {
    drawBenches();
    [0, 1].forEach(sd => game.ts[sd].on.forEach(p => { const at = pos[p.id]; if (at && !p.sentOff) list.push({ d: at.y, f: () => drawPlayer(p, teams[sd], at, ball.holder === p.id) }); }));
    list.push({ d: ball.y + 0.05, f: () => { drawComet(); drawBall(); } });
  }
  list.sort((a, b) => a.d - b.d).forEach(o => o.f());
  const fx = fxOn && canFilter;
  if (fx) tiltShift();
  g.setTransform(S, 0, 0, S, 0, 0);
  if (!teach) scoreBoard();
  if (fx) glow();
  g.setTransform(S, 0, 0, S, 0, 0);
  overlays.forEach(o => o());
  playBanner();
  if (cur && linesOn) drawBadges();
  if (teach && cur) { caption(); focusCaption(); }
  g.textAlign = 'center'; g.textBaseline = 'bottom'; g.font = 'bold 7px sans-serif';
  popups.forEach(o => {
    const q = P(o.x, o.y, 0), y = q.y - 30 - o.age * 4;
    g.globalAlpha = clamp(1 - o.age / 1.6, 0, 1);
    if (o.card) { g.fillStyle = o.card; g.fillRect(q.x - 2, y - 14, 4, 6); }
    g.fillStyle = '#000'; g.fillText(o.text, q.x + 0.5, y + 0.5); g.fillStyle = o.color; g.fillText(o.text, q.x, y);
  });
  g.globalAlpha = 1;
}

// ---------------- moving everyone: formation, the tactic's runs, the ball ----------------
function sideDir(side, period) { const second = F.periods === 4 ? period >= 3 : period >= 2; return (side === 0 ? 1 : -1) * (second ? -1 : 1); }
function absPt(side, period, depth, w) { return [sideDir(side, period) > 0 ? depth * F.L : (1 - depth) * F.L, F.W / 2 + clamp(w, -1, 1) * F.W / 2 * 0.9]; }
function depthOf(side, period, x) { return sideDir(side, period) > 0 ? x / F.L : 1 - x / F.L; }
const byId = id => { for (const s of [0, 1]) { const p = game.ts[s].on.find(q => q.id === id); if (p) return p; } return null; };
function ballNow() {                       // where the ball is at time pt of this attack, and who has it
  let st = { x: ball.x, y: ball.y, z: 0, holder: ball.holder };
  for (const e of cur.tl) {
    if (e.t > pt) break;
    const k = e.dur ? clamp((pt - e.t) / e.dur, 0, 1) : 1;
    if (e.k === 'hold') { st.holder = e.p; st.x = e.at[0]; st.y = e.at[1]; st.z = 0; }
    if (e.k === 'pass') { if (k < 1) { st.holder = null; st.x = lerp(e.at0[0], e.at1[0], k); st.y = lerp(e.at0[1], e.at1[1], k); st.z = (e.h || 0) * U * 4 * k * (1 - k); } else { st.holder = e.to; st.x = e.at1[0]; st.y = e.at1[1]; st.z = 0; } }
    if (e.k === 'dribble') { st.holder = e.p; st.x = lerp(e.at0[0], e.at1[0], k); st.y = lerp(e.at0[1], e.at1[1], k); st.z = 0; }
    if (e.k === 'shot') { st.holder = null; st.x = lerp(e.at0[0], e.at1[0], k); st.y = lerp(e.at0[1], e.at1[1], k); st.z = lerp(0.3, e.z || 0, k) + (e.type === 'header' ? 1.8 * (1 - k) : 0) + 1.2 * U * k * (1 - k); }
    if (e.k === 'goal') { const dx = Math.sign(st.x - F.L / 2); st.x = dx > 0 ? F.L + 0.8 : -0.8; st.z = 0.4; }
    if (e.k === 'save' || e.k === 'clear' || e.k === 'intercept' || e.k === 'tackle') st.holder = e.k === 'save' ? e.p : e.by;
    if (e.k === 'out') { st.holder = null; st.y = st.y < F.W / 2 ? -1 : F.W + 1; }
  }
  return st;
}
function computePositions(dtGame) {
  if (!cur || !game) return;
  const off = cur.off, def = 1 - off, per = cur.period, b = ballNow();
  if (b.holder != null) { const hp = pos[b.holder]; if (hp) { const d = sideDir(byId(b.holder) && game.ts[0].on.includes(byId(b.holder)) ? 0 : 1, per); b.x = hp.x + d * 0.6 * U; b.y = hp.y + 0.2; b.z = Math.abs(Math.sin(pt * 6)) * 0.15; } }
  ball = b;
  const bd = depthOf(off, per, b.x), bw = clamp((b.y - F.W / 2) / (F.W / 2), -1, 1);
  const first = cur.tl.find(e => e.k === 'pass' || e.k === 'dribble' || e.k === 'shot'), live = first && pt >= first.t - 0.5;
  const sA = clamp(bd - 0.3, -0.08, 0.42), sD = clamp((1 - bd - 0.5) * 0.5, -0.15, 0.2) - 0.05;
  const target = {}, wob = (i, a) => Math.sin(pt * (0.6 + i * 0.11) + i * 1.7) * a;
  [0, 1].forEach(s => game.ts[s].on.forEach((p, i) => {
    if (p.sentOff) return;
    const slot = game.ts[s].slots[p.slot] || game.ts[s].slots[1], sp = slotSpot(slot);
    let d, w;
    if (p.pos === 'GK' && slot.pos === 'GK') { d = 0.022 + (s === off ? 0.04 * bd : 0); w = clamp(bw * 0.3, -0.25, 0.25) * F.goalW / F.W * 2.2; }
    else { d = sp[0] + (s === off ? sA : sD); w = sp[1] * 0.85 + bw * 0.22; }
    // set pieces while the ball is dead
    if (!live) {
      if (cur.tac === 'corner' && p.pos !== 'GK') { d = s === off ? 0.86 + (i % 4) * 0.025 : 1 - (0.9 + (i % 3) * 0.03); w = ((i * 37) % 9 - 4) / 6 * (F.box[1] / F.W); if (s === off && i > 5) d = 0.62; }
      if (cur.tac === 'penalty' && p.pos !== 'GK') { d = s === off ? Math.min(d, 0.78) : 1 - Math.max(1 - d, 0.8); }
      if (cur.tac === 'freekick' && s === def && p.pos === 'DF' && i <= 3) { const tgt = depthOf(def, per, b.x); d = (1 - tgt) + 0; d = clamp(1 - (bd + 9.15 / F.L * (F.n >= 11 ? 1 : 0.6)), 0.02, 1); w = bw * 0.7 + (i - 2) * 0.04; }
      if (cur.kind === 'kickoff' || !cur.kind) d = Math.min(d, 0.47);
    }
    if (cur.tac === 'buildout' && s === def && F.buildOut && (!live || pt < first.t + first.dur + 0.5)) d = Math.min(d, 1 - F.buildOut / F.L - 0.02);   // stay behind the build-out line
    target[p.id] = absPt(s, per, clamp(d, 0.01, 0.99), w + wob(i + s * 11, 0.03));
  }));
  // everyone's job: off-ball runs for the attackers, the markers stay goal-side of their man
  const JB = jobsOf(cur);
  if (pt < JB.tEnd) {
    game.ts[off].on.forEach((p, i) => {
      const r = jobAt(cur, p.id); if (!r || r.next || !r.j.off) return;
      if (r.j.dyn) { if (b.holder != null && b.holder !== p.id) target[p.id] = [b.x - sideDir(off, per) * 0.09 * F.L, clamp(b.y + (i % 2 ? 1 : -1) * 0.2 * F.W, 1, F.W - 1)]; }
      else if (r.j.at) target[p.id] = [r.j.at[0], r.j.at[1] + wob(i, 0.4)];
    });
    if (live) {
      const DJ = defJobs(cur), gx = sideDir(def, per) > 0 ? 0 : F.L;
      game.ts[def].on.forEach(p => {
        const m = DJ[p.id], a = m && m.man != null ? pos[m.man] : null; if (!a || !target[p.id] || depthOf(def, per, a.x) > 0.45) return;
        const t0 = target[p.id]; target[p.id] = [lerp(t0[0], a.x + Math.sign(gx - a.x) * 1.4 * U, 0.7), lerp(t0[1], a.y + (F.W / 2 - a.y) * 0.1, 0.7)];
      });
    }
  }
  // what the tactic makes people do: receivers run to the pass, runners make their runs, the shooter shoots, the keeper dives
  let goalEv = null;
  for (const e of cur.tl) {
    if (e.k === 'pass' && pt >= e.t - 1.4 && pt <= e.t + e.dur + 0.2) target[e.to] = e.at1;
    if (e.k === 'run' && pt >= e.t && pt <= e.t + e.dur + 1) target[e.p] = [lerp(e.at0[0], e.at1[0], clamp((pt - e.t) / e.dur, 0, 1)), lerp(e.at0[1], e.at1[1], clamp((pt - e.t) / e.dur, 0, 1))];
    if (e.k === 'dribble' && pt >= e.t && pt <= e.t + e.dur) target[e.p] = [lerp(e.at0[0], e.at1[0], (pt - e.t) / e.dur), lerp(e.at0[1], e.at1[1], (pt - e.t) / e.dur)];
    if (e.k === 'shot' && pt >= e.t - 1 && pt <= e.t + e.dur + 0.6) { target[e.p] = e.at0; if (e.res !== 'wide' && e.res !== 'block') { const gk = e.gk; target[gk] = [e.at1[0] - Math.sign(e.at1[0] - F.L / 2) * 0.6, e.at1[1]]; } }
    if (e.k === 'goal' && pt >= e.t) goalEv = e;
  }
  if (b.holder != null && target[b.holder] == null) target[b.holder] = [b.x, b.y];
  // the nearest defenders press the ball
  const hold = b.holder != null ? pos[b.holder] : null;
  pressIds = new Set();
  if (hold && live) {
    const dd = game.ts[def].on.filter(p => !p.sentOff && p.pos !== 'GK').map(p => ({ p, d: pos[p.id] ? Math.hypot(pos[p.id].x - hold.x, pos[p.id].y - hold.y) : 99 })).sort((a, c) => a.d - c.d);
    const gdir = -sideDir(def, per);
    dd.slice(0, 2).forEach((o, k) => { pressIds.add(o.p.id); target[o.p.id] = [hold.x - gdir * (2 + k * 3) * U * 0.6, hold.y + (k ? (o.p.id % 2 ? 2 : -2) * U : 0)]; });
  }
  if (goalEv) {                                                // celebrate in the corner
    const sc = game.ts[goalEv.side], fx = sideDir(goalEv.side, per) > 0 ? F.L - 2 : 2, fy = F.W - 2;
    sc.on.forEach((p, i) => { if (p.pos !== 'GK') target[p.id] = p.id === goalEv.p ? [fx, fy] : [fx - sideDir(goalEv.side, per) * (2 + i % 4) * U, fy - (i % 3) * U]; });
  }
  [0, 1].forEach(s => game.ts[s].on.forEach(p => {
    const to = target[p.id]; if (!to) return;
    const cur2 = pos[p.id] || { x: to[0], y: to[1] }, dx = to[0] - cur2.x, dy = to[1] - cur2.y, dist = Math.hypot(dx, dy);
    const vmax = (4.5 + p.r.pac / 25) * (F.n < 11 ? 0.8 : 1) * dtGame;
    const k = dist > vmax ? vmax / dist : 1;
    const shot = cur.tl.find(e => e.k === 'shot' && e.gk === p.id && pt >= e.t && pt <= e.t + e.dur + 0.8 && (e.res === 'save' || e.res === 'goal'));
    pos[p.id] = { x: cur2.x + dx * k, y: cur2.y + dy * k, moving: dist > 0.15, dive: shot ? (shot.at1[1] > cur2.y ? 1.2 : -1.2) * clamp((pt - shot.t) / 0.4, 0, 1) : 0 };
  }));
  recordTrails();
}
// ---------------- the trails: where the ball and the players in the move actually went ----------------
let trail = { of: null, t: 0, pts: {} };
function keyIds(c) {                           // everyone who passes, receives, dribbles, runs or shoots in this attack
  if (c.keys) return c.keys;
  const s = new Set();
  c.tl.forEach(e => {
    if (e.k === 'pass') { s.add(e.from); s.add(e.to); }
    else if (e.k === 'dribble' || e.k === 'run' || e.k === 'shot') s.add(e.p);
  });
  s.delete(undefined); s.delete(null);
  const JB = jobsOf(c).J;
  Object.keys(JB).forEach(id => { if (JB[id].some(j => j.off && JOB[j.key].k === 'run')) s.add(+id); });
  return (c.keys = s);
}
function recordTrails() {
  if (!cur) return;
  if (trail.of !== cur || pt < trail.t - 1e-6) trail = { of: cur, t: pt, pts: {} };
  trail.t = pt;
  const add = (id, x, y, z, gap) => {
    const L = trail.pts[id] || (trail.pts[id] = []), q = L[L.length - 1];
    if (!q || Math.hypot(q.x - x, q.y - y) + Math.abs(q.z - z) > gap) L.push({ x, y, z, t: pt });
  };
  add('ball', ball.x, ball.y, ball.z || 0, 0.15 * U);
  keyIds(cur).forEach(id => { const a = pos[id]; if (a) add(id, a.x, a.y, 0, 0.9 * U); });   // a coarse sample: the run, not the jiggle
}
function teamOfId(id) { for (let s = 0; s < 2; s++) if (game.ts[s].on.some(p => p.id === id)) return teams[s]; return null; }
function drawTrails() {
  if (!cur || trail.of !== cur) return;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const smooth = (L, last) => {                // a curve through the midpoints, ending where the player stands now
    const Q = L.map(q => P(q.x, q.y, 0)); if (last) Q.push(P(last.x, last.y, 0));
    g.beginPath(); g.moveTo(Q[0].x, Q[0].y);
    for (let i = 1; i < Q.length - 1; i++) g.quadraticCurveTo(Q[i].x, Q[i].y, (Q[i].x + Q[i + 1].x) / 2, (Q[i].y + Q[i + 1].y) / 2);
    g.lineTo(Q[Q.length - 1].x, Q[Q.length - 1].y);
  };
  keyIds(cur).forEach(id => {                  // the players' runs: a ribbon in their kit colour
    const L = trail.pts[id], t = teamOfId(id); if (!L || !L.length || !t) return;
    const now = pos[id]; if (L.length < 2 && !(now && Math.hypot(now.x - L[0].x, now.y - L[0].y) > 0.5 * U)) return;
    g.globalAlpha = 0.85;
    smooth(L, now); g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 2.2; g.stroke();
    smooth(L, now); g.strokeStyle = t.main === '#eeeeea' ? '#ffffff' : shade(t.main, 0.3); g.lineWidth = 1.1; g.stroke();
  });
  g.restore();
}
function drawComet() {
  if (!cur || !linesOn || trail.of !== cur) return;
  g.save(); g.lineCap = 'round';
  const B = (trail.pts.ball || []).filter(q => q.t > pt - 1.2);
  B.push({ x: ball.x, y: ball.y, z: ball.z || 0, t: pt });
  for (let i = 1; i < B.length; i++) {        // the ball: a comet tail that fades over a second
    const a = P(B[i - 1].x, B[i - 1].y, B[i - 1].z), b = P(B[i].x, B[i].y, B[i].z), f = clamp(1 - (pt - B[i].t) / 1.2, 0, 1);
    g.globalAlpha = f; g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 0.8 + 1.8 * f;
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    g.strokeStyle = '#fff6a0'; g.lineWidth = 0.3 + 1.2 * f; g.stroke();
  }
  g.restore();
}
// ---------------- everyone's job: what each player does at every moment of the move ----------------
// kinds: ball (on the ball) · run (a run to make) · sup (support) · def (stay back / defend)
const JOB = {
  hold: { k: 'ball', zh: ['持球', '護住球，抬頭找下一個傳球'], en: ['On the ball', 'Shield it, head up, find the next pass'] },
  pass: { k: 'ball', zh: ['傳球', '把球傳給 {to}'], en: ['Pass', 'Pass to {to}'] },
  recv: { k: 'ball', zh: ['接球', '跑到接球點，接 {from} 的傳球'], en: ['Receive', "Get to the spot for {from}'s pass"] },
  behind: { k: 'run', zh: ['插身後', '從後衛身後啟動，接 {from} 的球'], en: ['In behind', "Spin in behind the defense for {from}'s ball"] },
  dribble: { k: 'ball', zh: ['盤帶', '帶球往前推進，逼防守出來'], en: ['Dribble', 'Carry it forward and commit defenders'] },
  run: { k: 'run', zh: ['前插', '無球前插，準備接球'], en: ['Run', 'Make the run, be ready for the ball'] },
  shoot: { k: 'ball', zh: ['射門', '起腳射門！'], en: ['Shoot', 'Shoot!'] },
  header: { k: 'ball', zh: ['頭槌', '高高跳起，頭球攻門'], en: ['Header', 'Attack the ball, head it at goal'] },
  follow: { k: 'sup', zh: ['跟進', '傳完不要停，跟上去支援'], en: ['Follow', "Don't stop after the pass, follow it up"] },
  near: { k: 'run', zh: ['前門柱', '傳中時衝到前門柱，搶第一落點'], en: ['Near post', 'Attack the near post for the first touch'] },
  far: { k: 'run', zh: ['後門柱', '繞到後門柱，等過頂的球'], en: ['Far post', 'Arrive at the far post for the ball over the top'] },
  spot: { k: 'run', zh: ['罰球點', '到罰球點附近，等倒三角回傳'], en: ['Penalty spot', 'Hold the penalty spot for the pull-back'] },
  edge: { k: 'sup', zh: ['弧頂', '在禁區弧頂等第二落點，隨時補射'], en: ['Edge of box', 'Wait at the edge for the loose ball and the rebound'] },
  decoy: { k: 'run', zh: ['掩護跑位', '斜插把中後衛帶走，替隊友拉出空間'], en: ['Decoy run', 'Run across to drag a centre-back away and open space'] },
  surge: { k: 'run', zh: ['衝刺', '全速往前衝，形成以多打少'], en: ['Sprint', 'Sprint forward to outnumber them'] },
  wide: { k: 'sup', zh: ['拉開', '貼著邊線站，把防守拉開'], en: ['Stay wide', 'Hug the touchline and stretch the defense'] },
  support: { k: 'sup', zh: ['接應', '靠近持球的隊友，給他一個短傳選項'], en: ['Support', 'Get close to the ball, offer a short pass'] },
  pin: { k: 'run', zh: ['牽制', '頂住對方中後衛，讓他不敢上前'], en: ['Pin', "Stay on the centre-backs so they can't step up"] },
  short: { k: 'sup', zh: ['短開', '靠近角旗，準備接短開的角球'], en: ['Short option', 'Stand near the flag for a short corner'] },
  block: { k: 'run', zh: ['擋門將', '站在門將前面，干擾他出擊'], en: ['Screen keeper', 'Stand in front of the keeper and get in his way'] },
  rebound: { k: 'sup', zh: ['補射', '在禁區外等，球一踢出就衝進去補射'], en: ['Rebound', 'Wait outside the box, rush in when it is struck'] },
  rest: { k: 'def', zh: ['留守', '留在後面盯住對方前鋒，防反擊'], en: ['Hold back', 'Stay back on their striker in case of a counter'] },
  shape: { k: 'def', zh: ['補位', '跟著球往前壓，保持和隊友的距離'], en: ['Hold shape', 'Push up with the play and keep the distances'] },
  keeper: { k: 'def', zh: ['守門', '站到禁區前沿，球被斷就出來清道'], en: ['Sweeper keeper', 'Stand high, sweep up if we lose it'] },
  back: { k: 'def', zh: ['回防', '球丟了！馬上回到防守位置'], en: ['Get back', 'We lost it! Get back into position'] },
  dkeep: { k: 'def', zh: ['守門', '跟著球移動，封住射門角度'], en: ['Keep goal', 'Move with the ball, narrow the angle'] },
  press: { k: 'ball', zh: ['壓迫', '上前逼搶持球者，不讓他抬頭'], en: ['Press', "Close down the ball, don't let him look up"] },
  mark: { k: 'def', zh: ['盯人', '盯住 {man}，站在他和球門之間'], en: ['Mark', 'Mark {man}, stay between him and the goal'] },
  zone: { k: 'def', zh: ['守區域', '守住自己的區域，保持防線'], en: ['Zone', 'Hold your zone and the line'] }
};
const KCOL = { ball: '#ffd23a', run: '#ff9a3a', sup: '#7ad8ff', def: '#c8cede' };
const LOST = ['intercept', 'tackle', 'clear', 'out', 'offside', 'foul'];
function jobsOf(c) {
  if (c.jobs) return c.jobs;
  const off = c.off, per = c.period, dir = sideDir(off, per), team = game.ts[off];
  const ev = c.tl.slice().sort((a, b) => a.t - b.t), J = {};
  const add = (id, t, key, o) => (J[id] || (J[id] = [])).push(Object.assign({ t: Math.max(0, t), key }, o || {}));
  const shot = ev.find(e => e.k === 'shot'), lost = ev.find(e => LOST.includes(e.k));
  const passes = ev.filter(e => e.k === 'pass'), ballEv = ev.filter(e => ['pass', 'dribble', 'run', 'shot'].includes(e.k));
  const delivery = shot ? passes.filter(e => e.t < shot.t).pop() : passes[passes.length - 1];
  const tFin = delivery ? delivery.t : shot ? shot.t - 1 : ballEv.length ? ballEv[ballEv.length - 1].t : c.dur * 0.6;
  const tBox = Math.max(0.2, tFin - 2.2), tEnd = lost ? lost.t : c.dur + 1;
  const ref = delivery ? delivery.at0 : shot ? shot.at0 : ballEv.length ? ballEv[0].at0 : [F.L / 2, F.W / 2];
  const side = Math.sign(ref[1] - F.W / 2) || 1;
  // on the ball: straight from the timeline
  const inv = new Set(), last = {}, dead = ['corner', 'freekick', 'penalty'].includes(c.tac);
  const after = (id, t) => { const p = team.on.find(q => q.id === id); if (p) add(id, t, p.pos === 'GK' ? 'keeper' : p.pos === 'DF' ? 'shape' : 'support', p.pos === 'MF' || p.pos === 'FW' ? { dyn: 1, off: 1, quiet: 1 } : {}); };
  let holder = null;
  ev.forEach(e => {
    if (e.k === 'pass') holder = null;
    if (e.k === 'hold') {
      if (holder != null && holder !== e.p) after(holder, e.t);   // handed it to the set-piece taker
      holder = e.p; inv.add(e.p); add(e.p, e.t, 'hold', dead ? { at: e.at, off: 1, quiet: 1 } : {});
    }
    else if (e.k === 'pass') {
      inv.add(e.from); inv.add(e.to); last[e.from] = e;
      add(e.from, e.t - 0.6, 'pass', { to: e.to });
      add(e.to, dead && !passes.indexOf(e) ? 0 : e.t - 1.4, e.kind === 'through' || e.kind === 'long' ? 'behind' : 'recv', Object.assign({ from: e.from, at: e.at1 }, dead && !passes.indexOf(e) ? { off: 1, quiet: 1 } : {}));
      add(e.to, e.t + e.dur, 'hold');
      after(e.from, e.t + 0.4);                  // once it's gone: the keeper goes back to keeping, the rest follow it
    } else if (e.k === 'dribble') { inv.add(e.p); add(e.p, e.t, 'dribble', { at: e.at1 }); last[e.p] = e; }
    else if (e.k === 'run') { inv.add(e.p); add(e.p, e.t - 0.3, 'run', { at: e.at1 }); }
    else if (e.k === 'shot') { inv.add(e.p); add(e.p, e.t - 0.8, e.type === 'header' ? 'header' : 'shoot'); last[e.p] = null; }
  });
  Object.keys(last).forEach(id => {            // after the last touch: follow the play (defenders drop back into shape)
    const e = last[id], p = team.on.find(q => q.id === +id); if (!e || !p || p.pos === 'GK') return;
    const at = e.k === 'pass' ? e.at0 : e.at1, t = e.t + (e.dur || 0) + 0.6;
    if (J[id].some(o => o.t > t && o.key !== 'support' && o.key !== 'shape' && o.key !== 'keeper')) return;
    if (p.pos === 'DF') add(id, t, 'shape');
    else add(id, t, 'follow', { at: [clamp(at[0] + dir * 0.1 * F.L, 1, F.L - 1), lerp(at[1], F.W / 2, 0.3)], off: 1 });
  });
  // off the ball: the tactic hands out the jobs, each to the nearest player who suits it
  const D = (d, w) => absPt(off, per, d, w * side);
  const box = [['near', tBox, 0.95, 0.12, 'FW MF'], ['far', tBox, 0.94, -0.22, 'FW MF'], ['edge', tBox, 0.8, -0.1, 'MF FW']];
  const rest = [['rest', 0, 0.42, -0.3, 'DF'], ['rest', 0, 0.42, 0.3, 'DF']];
  const late = Math.max(0.2, tFin - 2.5);
  const build = [['support', 0, 0, 0, 'MF'], ['wide', 0, 0.62, 0.9, 'DF MF FW'], ['wide', 0, 0.62, -0.9, 'DF MF FW'], ['near', tBox, 0.95, 0.12, 'FW MF'], ['edge', tBox, 0.8, -0.1, 'MF'], ...rest];
  const set = t => [['near', t, 0.955, 0.1, 'FW MF DF'], ['far', t, 0.95, -0.2, 'DF FW MF'], ['spot', t, 0.89, 0, 'FW DF MF'], ['edge', t, 0.8, 0, 'MF FW']];
  const R = {
    wing: [...box, ...rest], overlap: [...box, ...rest], long: [...box, ...rest],
    switch: [['wide', 0, 0.7, -0.9, 'MF FW DF'], ...box, ...rest],
    cutback: [['spot', tBox, 0.885, 0, 'FW MF'], ...box, ...rest],
    through: [['decoy', late, 0.9, -0.45, 'FW MF'], ['far', tBox, 0.93, -0.2, 'FW MF'], ['edge', tBox, 0.8, 0, 'MF'], ...rest],
    counter: [['surge', 0.3, 0.85, 0.55, 'FW MF'], ['surge', 0.3, 0.85, -0.55, 'FW MF'], ['edge', tBox, 0.78, 0, 'MF'], rest[0]],
    build, tiki: build, buildout: build,
    corner: [...set(0), ['block', 0, 0.975, 0, 'FW MF'], ['short', 0, 0.93, 0.85, 'MF FW'], ['rest', 0, 0.5, -0.25, 'DF'], ['rest', 0, 0.5, 0.25, 'DF']],
    freekick: [...set(0), ...rest],
    penalty: [['rebound', 0, 0.8, 0.3, 'FW MF'], ['rebound', 0, 0.8, -0.3, 'FW MF'], ...rest]
  };
  R.onetwo = R.through; R.dribble = R.through;
  const pool = team.on.filter(p => !p.sentOff && !inv.has(p.id) && p.pos !== 'GK');
  const home = p => { const sp = slotSpot(team.slots[p.slot] || team.slots[1]); return [sp[0] + 0.25, sp[1] * 0.85 * side]; };
  (R[c.tac] || build).forEach(([key, t, d, w, prefs]) => {
    if (!pool.length) return;
    const pr = prefs.split(' ');
    let best = null, bs = 1e9;
    pool.forEach(p => {
      const h = home(p), i = pr.indexOf(p.pos), s = Math.hypot((h[0] - d) * 2, h[1] - w) + (i < 0 ? 0.9 : i * 0.3) + (key === 'support' ? Math.abs(h[1]) * 0 : 0);
      if (s < bs) { bs = s; best = p; }
    });
    pool.splice(pool.indexOf(best), 1);
    add(best.id, t, key, key === 'support' ? { dyn: 1, off: 1 } : { at: D(d, w), off: 1 });
  });
  pool.forEach(p => add(p.id, 0, p.pos === 'DF' ? 'shape' : p.pos === 'MF' ? 'support' : 'pin',
    p.pos === 'MF' ? { dyn: 1, off: 1 } : p.pos === 'FW' ? { at: D(0.84, home(p)[1] > 0 ? 0.25 : -0.25), off: 1 } : {}));
  team.on.forEach(p => { if (p.pos === 'GK' && !inv.has(p.id)) add(p.id, 0, 'keeper'); });
  if (lost) team.on.forEach(p => add(p.id, lost.t + 0.3, 'back'));
  Object.values(J).forEach(L => L.sort((a, b) => a.t - b.t));
  return (c.jobs = { J, tEnd, tFin, side });
}
function defJobs(c) {                          // the defenders: the keeper, a man each for the dangerous attackers, the rest hold their zone
  if (c.djobs) return c.djobs;
  const off = c.off, def = 1 - off, A = game.ts[off], Dt = game.ts[def], JB = jobsOf(c), out = {};
  const spot = (t, p, flip) => { const sp = slotSpot(t.slots[p.slot] || t.slots[1]); return flip ? [1 - sp[0] - 0.25, sp[1]] : [sp[0] + 0.25, sp[1]]; };
  const threats = A.on.filter(p => p.pos !== 'GK' && !p.sentOff && (p.pos === 'FW' || (JB.J[p.id] || []).some(j => JOB[j.key].k !== 'def')));
  const ds = Dt.on.filter(p => !p.sentOff).sort((a, b) => slotSpot(Dt.slots[a.slot] || Dt.slots[1])[0] - slotSpot(Dt.slots[b.slot] || Dt.slots[1])[0]);
  const taken = new Set();
  ds.forEach(p => {
    if (p.pos === 'GK') { out[p.id] = { key: 'dkeep' }; return; }
    const h = spot(Dt, p, false); let best = null, bs = 0.55;
    threats.forEach(a => { if (taken.has(a.id)) return; const q = spot(A, a, true), s = Math.hypot((q[0] - h[0]) * 1.6, q[1] - h[1]); if (s < bs) { bs = s; best = a; } });
    if (best) { taken.add(best.id); out[p.id] = { key: 'mark', man: best.id }; } else out[p.id] = { key: 'zone' };
  });
  return (c.djobs = out);
}
let pressIds = new Set(), focusId = null, showDef = false;
function jobAt(c, id) {                        // this player's job now (or, if his part hasn't started, the next one)
  const L = jobsOf(c).J[id];
  if (!L || !L.length) return null;
  let j = null; for (const o of L) if (o.t <= pt + 1e-6) j = o;
  return j ? { j, next: false } : { j: L[0], next: true };
}
function defJobAt(c, id) { if (pressIds.has(id) && pt < jobsOf(c).tEnd) return { j: { key: 'press' }, next: false }; const d = defJobs(c)[id]; return d ? { j: d, next: false } : null; }
function jobText(j, long) {
  const s = JOB[j.key][lang][long ? 1 : 0];
  return long ? s.replace('{to}', who(j.to)).replace('{from}', who(j.from)).replace('{man}', who(j.man)) : s;
}
function jobSide(p) { return game.ts[cur.off].on.includes(p) ? cur.off : 1 - cur.off; }
function jobFor(p) { return jobSide(p) === cur.off ? jobAt(cur, p.id) : defJobAt(cur, p.id); }
// arrows from each attacker to where his job sends him (faint until it is time to go)
function drawIntents() {
  if (!cur || !teach) return;
  g.save(); g.lineCap = 'round';
  game.ts[cur.off].on.forEach(p => {
    const r = jobAt(cur, p.id), a = pos[p.id]; if (!r || !a || !r.j.at || r.j.key === 'back') return;
    const to = r.j.at, dd = Math.hypot(to[0] - a.x, to[1] - a.y); if (dd < 1.2 * U) return;
    const A = P(a.x, a.y, 0), B = P(to[0], to[1], 0), col = KCOL[JOB[r.j.key].k], ang = Math.atan2(B.y - A.y, B.x - A.x);
    g.globalAlpha = r.next ? 0.35 : (focusId == null || focusId === p.id ? 0.95 : 0.4);
    g.setLineDash([1.6, 1.2]); g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
    g.strokeStyle = col; g.lineWidth = 0.7; g.stroke(); g.setLineDash([]);
    g.fillStyle = col; g.beginPath(); g.moveTo(B.x, B.y);
    g.lineTo(B.x - Math.cos(ang - 0.5) * 2.6, B.y - Math.sin(ang - 0.5) * 2.6); g.lineTo(B.x - Math.cos(ang + 0.5) * 2.6, B.y - Math.sin(ang + 0.5) * 2.6); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(B.x, B.y, 1.6, 0.7, 0, 0, Math.PI * 2); g.strokeStyle = col; g.lineWidth = 0.4; g.stroke();
  });
  g.restore();
}
// the job list beside the pitch: every player, what he does right now
let jobsSig = '', jobsTab = 0;
function renderJobs() {
  const box = $('jobs'); if (!box) return;
  if (!teach || !cur) { if (jobsSig !== 'none') { jobsSig = 'none'; $('jobList').innerHTML = '<li class="wait">' + esc(T('jobsWait')) + '</li>'; } return; }
  const sd = jobsTab ? 1 - cur.off : cur.off, team = game.ts[sd];
  const rows = team.on.filter(p => !p.sentOff).map(p => {
    const r = sd === cur.off ? jobAt(cur, p.id) : defJobAt(cur, p.id); return { p, r };
  }).sort((a, b) => (a.p.pos === 'GK' ? -1 : 0) - (b.p.pos === 'GK' ? -1 : 0) || ['GK', 'DF', 'MF', 'FW'].indexOf(a.p.pos) - ['GK', 'DF', 'MF', 'FW'].indexOf(b.p.pos));
  const sig = lang + sd + focusId + '|' + rows.map(o => o.p.id + (o.r ? o.r.j.key + o.r.next + (o.r.j.man || '') + (o.r.j.to || '') : '')).join(',');
  if (sig === jobsSig) return;
  const prev = {}; [].forEach.call($('jobList').children, li => { prev[li.dataset.id] = li.dataset.k; });
  jobsSig = sig;
  $('jobsAtk').textContent = tn(teams[cur.off]); $('jobsDef').textContent = tn(teams[1 - cur.off]);
  $('jobsAtk').classList.toggle('on', !jobsTab); $('jobsDef').classList.toggle('on', !!jobsTab);
  $('jobList').innerHTML = rows.map(({ p, r }) => {
    const k = r ? JOB[r.j.key].k : 'def', key = r ? r.j.key + (r.j.man || '') + (r.j.to || '') : '';
    return '<li data-id="' + p.id + '" data-k="' + key + '" class="' + (r && r.next ? 'next ' : '') + (p.id === focusId ? 'focus ' : '') + (prev[p.id] != null && prev[p.id] !== key ? 'chg' : '') + '">' +
      '<i style="background:' + KCOL[k] + '"></i><b>#' + p.num + '</b><span class="who">' + esc(nm(p)) + '<small>' + POS_NAME[lang][p.pos] + '</small></span>' +
      '<span class="tk">' + (r ? (r.next ? '<em>' + esc(T('jNext')) + '</em>' : '') + '<strong>' + esc(jobText(r.j)) + '</strong> ' + esc(jobText(r.j, true)) : '') + '</span></li>';
  }).join('');
}
function focusCaption() {                      // the chosen player's job, as a line above the subtitle
  if (focusId == null || !cur) return;
  const p = byId(focusId); if (!p) return;
  const r = jobFor(p); if (!r) return;
  const text = '#' + p.num + ' ' + nm(p) + (lang === 'en' ? ': ' : '：') + (r.next ? T('jNext') : '') + jobText(r.j) + ' — ' + jobText(r.j, true);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 5; g.font = 'bold ' + fs + 'px sans-serif';
  while (g.measureText(text).width > 290 && fs > 3.5) { fs -= 0.5; g.font = 'bold ' + fs + 'px sans-serif'; }
  const w = g.measureText(text).width + 10, y = H - 24;
  g.fillStyle = 'rgba(8,10,22,0.86)'; g.fillRect(W / 2 - w / 2, y - fs * 0.9, w, fs * 1.8);
  g.fillStyle = KCOL[JOB[r.j.key].k]; g.fillRect(W / 2 - w / 2, y - fs * 0.9, 1.5, fs * 1.8);
  g.fillStyle = '#ffffff'; g.fillText(text, W / 2, y + 0.3);
  g.restore();
}
function setFocus(id) { focusId = id === focusId ? null : id; jobsSig = ''; if (focusId != null && cur) { const p = byId(focusId); if (p) jobsTab = jobSide(p) === cur.off ? 0 : 1; } }
function placeKickoff() {
  pos = {};
  [0, 1].forEach(s => game.ts[s].on.forEach(p => {
    const sp = slotSpot(game.ts[s].slots[p.slot]), a = absPt(s, game.period, Math.min(sp[0] + 0.05, 0.47), sp[1] * 0.85);
    pos[p.id] = { x: a[0], y: a[1] };
  }));
  ball = { x: F.L / 2, y: F.W / 2, z: 0, holder: null };
}

// ---------------- playing the attacks back ----------------
let shownTl = 0;
function startPhase() {
  if (game.over) return false;
  cur = game.step(); pt = 0; shownTl = 0;
  return !!cur;
}
function liveScore() {
  if (!game) return [0, 0];
  const s = game.score.slice();
  if (cur) cur.tl.forEach(e => { if (e.k === 'goal' && e.t > pt) s[e.side]--; });
  return s;
}
function popup(text, x, y, color, card) { if (popups.length >= 4) popups.shift(); popups.push({ text, x, y, age: 0, color, card }); }
function tick(dt) {
  if (!playing || !game) return;
  if (!cur && !startPhase()) return;
  const dtGame = dt * speed;
  pt += dtGame;
  popups.forEach(o => { o.age += dtGame / 3; }); popups = popups.filter(o => o.age < 1.6);
  const PU = T('popup');
  while (shownTl < cur.tl.length && cur.tl[shownTl].t <= pt) {
    const e = cur.tl[shownTl++], at = e.at || e.at1 || (pos[e.p] ? [pos[e.p].x, pos[e.p].y] : [ball.x, ball.y]);
    if (e.k === 'goal') { popup(PU.goal, ball.x, ball.y, '#ffe14a'); cheerUntil = performance.now() + 2600; }
    if (e.k === 'save') popup(PU.save, at[0], at[1], '#7ae0ff');
    if (e.k === 'offside') popup(PU.offside, at[0], at[1], '#ffb04a');
    if (e.k === 'foul') popup(PU.foul, at[0], at[1], '#ff7a7a');
    if (e.k === 'card') { const p = pos[e.p]; if (p) popup(PU[e.color], p.x, p.y, e.color === 'red' ? '#ff5a5a' : '#ffe14a', e.color === 'red' ? '#e02020' : '#ffd400'); }
    if (e.k === 'clear') popup(PU.clear, at[0], at[1], '#9ad8ff');
    if (e.k === 'shot' && e.res === 'post') popup(PU.post, e.at1[0], e.at1[1], '#ffffff');
    if (e.k === 'phase' && e.tac === 'buildout') popup(PU.buildout, at[0], at[1], '#fff09a');
    if (e.k === 'intercept' || e.k === 'tackle') popup(PU[e.k], at[0], at[1], '#9dffb0');
  }
  if (teach) {
    if (pt >= cur.dur + 0.4) {
      pt = cur.dur + 0.4;
      if ($('tLoop').checked) { if (!loopTimer) loopTimer = setTimeout(() => { loopTimer = 0; if (teach && playing && cur) seek(0); }, 1500); }
      else setPlaying(false);
    }
    return;
  }
  while (logShown < cur.log.length && cur.log[logShown].t != null && cur.log[logShown].t <= pt) showEvent(cur.log[logShown++]);
  if (pt >= cur.dur + 0.4) {
    while (logShown < cur.log.length) showEvent(cur.log[logShown++]);
    const per = cur.period, wasOver = game.over;
    cur = null; logShown = 0;
    if (wasOver) { endGame(); return; }
    if (game.period !== per) placeKickoff();
    renderSide();
  }
}
let last = performance.now();
function frame() {
  const now = performance.now(), dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
  tick(dt);
  if (cur && playing && !(teach && pt >= cur.dur + 0.4)) computePositions(dt * speed);
  if (teach && cur && document.activeElement !== $('tScrub')) $('tScrub').value = Math.round(pt / (cur.dur + 0.4) * 1000);
  drawSteps(); renderJobs();
  draw(); drawPlaybook(); renderBoard();
  requestAnimationFrame(frame);
}

// ---------------- the playbook: the attack drawn on a little tactics board ----------------
const pbc = $('pbBoard'), pg = pbc.getContext('2d');
let pbShown;
function pbText() {
  if (!cur) { $('pbName').textContent = '—'; $('pbDesc').textContent = T('pbWait'); $('pbForm').innerHTML = ''; return; }
  const M = TACTICS[cur.tac], team = teams[cur.off];
  $('pbName').innerHTML = '<span style="color:' + team.main + '">■</span> ' + esc(M.name[lang]) + ' <small>' + esc(M.name[lang === 'zh' ? 'en' : 'zh']) + '</small>';
  $('pbDesc').textContent = M.desc[lang];
  $('pbForm').innerHTML = [0, 1].map(s => '<span><i style="background:' + teams[s].main + '"></i>' + esc(teams[s].name[lang]) + ' · ' + T('formation') + ' ' + teams[s].form + ' · ' + T('press')[teams[s].press] + '</span>').join('');
}
function drawPlaybook() {
  if (!cur && pbShown !== undefined) return;
  if (cur !== pbShown) { pbShown = cur; pbText(); }
  const Wb = pbc.width, Hb = pbc.height, m = 14, sx = (Wb - 2 * m) / F.L, sy = (Hb - 2 * m) / F.W;
  pg.setTransform(1, 0, 0, 1, 0, 0);
  pg.fillStyle = '#2f7a34'; pg.fillRect(0, 0, Wb, Hb);
  for (let i = 0; i < 10; i++) { pg.fillStyle = i % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'; pg.fillRect(m + i * (Wb - 2 * m) / 10, m, (Wb - 2 * m) / 10, Hb - 2 * m); }
  if (!cur) { drawPitchLines(m, sx, sy, Wb, Hb); return; }
  // always attacking left → right on the board
  const off = cur.off, flip = sideDir(off, cur.period) < 0;
  const X = x => m + (flip ? F.L - x : x) * sx, Y = y => m + (flip ? F.W - y : y) * sy;
  drawPitchLines(m, sx, sy, Wb, Hb);
  const team = teams[off], arrow = (x1, y1, x2, y2, col, dash, lw) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    pg.strokeStyle = col; pg.fillStyle = col; pg.lineWidth = lw || 2.2; pg.setLineDash(dash || []);
    pg.beginPath(); pg.moveTo(x1, y1); pg.lineTo(x2 - Math.cos(a) * 5, y2 - Math.sin(a) * 5); pg.stroke(); pg.setLineDash([]);
    pg.beginPath(); pg.moveTo(x2, y2); pg.lineTo(x2 - Math.cos(a - 0.45) * 9, y2 - Math.sin(a - 0.45) * 9); pg.lineTo(x2 - Math.cos(a + 0.45) * 9, y2 - Math.sin(a + 0.45) * 9); pg.closePath(); pg.fill();
  };
  cur.tl.forEach(e => {
    const done = e.t <= pt, col = a => done ? a : 'rgba(255,255,255,0.35)';
    if (e.k === 'pass') arrow(X(e.at0[0]), Y(e.at0[1]), X(e.at1[0]), Y(e.at1[1]), col(e.h > 2 ? '#9ad8ff' : '#ffffff'), [6, 4]);
    if (e.k === 'dribble') arrow(X(e.at0[0]), Y(e.at0[1]), X(e.at1[0]), Y(e.at1[1]), col('#ffe14a'), [], 2.6);
    if (e.k === 'run') arrow(X(e.at0[0]), Y(e.at0[1]), X(e.at1[0]), Y(e.at1[1]), col('#ffd23a'), [2, 3]);
    if (e.k === 'shot') arrow(X(e.at0[0]), Y(e.at0[1]), X(e.at1[0]), Y(e.at1[1]), col('#ff4a4a'), [], 2.8);
  });
  const shooter = (cur.tl.find(e => e.k === 'shot') || {}).p;
  [0, 1].forEach(s => game.ts[s].on.forEach(p => {
    const q = pos[p.id]; if (!q || p.sentOff) return;
    const x = X(q.x), y = Y(q.y);
    if (s === off) { pg.fillStyle = p.id === shooter ? '#ffd23a' : '#ffffff'; pg.strokeStyle = team.main; pg.lineWidth = 2.5; pg.beginPath(); pg.arc(x, y, 7.5, 0, Math.PI * 2); pg.fill(); pg.stroke(); pg.fillStyle = '#111'; pg.font = 'bold 9px sans-serif'; pg.textAlign = 'center'; pg.textBaseline = 'middle'; pg.fillText(String(p.num), x, y + 0.5); }
    else { pg.strokeStyle = teams[s].main === '#eeeeea' ? '#cfd3dc' : teams[s].main; pg.lineWidth = 2.4; pg.beginPath(); pg.moveTo(x - 4, y - 4); pg.lineTo(x + 4, y + 4); pg.moveTo(x + 4, y - 4); pg.lineTo(x - 4, y + 4); pg.stroke(); }
  }));
  pg.fillStyle = '#ffffff'; pg.strokeStyle = '#111'; pg.lineWidth = 1; pg.beginPath(); pg.arc(X(ball.x), Y(ball.y), 4, 0, Math.PI * 2); pg.fill(); pg.stroke();
}
function drawPitchLines(m, sx, sy, Wb, Hb, c) {
  c = c || pg;
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.6;
  c.strokeRect(m, m, Wb - 2 * m, Hb - 2 * m);
  c.beginPath(); c.moveTo(Wb / 2, m); c.lineTo(Wb / 2, Hb - m); c.stroke();
  c.beginPath(); c.arc(Wb / 2, Hb / 2, (F.n >= 11 ? 9.15 : 5) * sx, 0, Math.PI * 2); c.stroke();
  [0, 1].forEach(sd => {
    const x0 = sd ? Wb - m - F.box[0] * sx : m;
    c.strokeRect(x0, Hb / 2 - F.box[1] / 2 * sy, F.box[0] * sx, F.box[1] * sy);
    c.fillStyle = '#ffffff'; c.fillRect(sd ? Wb - m : m - 3, Hb / 2 - F.goalW / 2 * sy, 3, F.goalW * sy);
    if (F.buildOut) { c.save(); c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,240,160,0.9)'; const bx = sd ? Wb - m - F.buildOut * sx : m + F.buildOut * sx; c.beginPath(); c.moveTo(bx, m); c.lineTo(bx, Hb - m); c.stroke(); c.restore(); }
  });
}

// ---------------- play-by-play ----------------
function minuteStr(e) { const c = e.clock || 0, base = F.periods === 4 ? 0 : (e.period || game.period) > 1 ? F.len / 60 : 0, mm = c / 60; return mm >= F.len / 60 && F.stoppage ? Math.floor(base + F.len / 60) + "+" + Math.max(1, Math.ceil(mm - F.len / 60)) + "'" : Math.floor(base + mm) + 1 + "'"; }
function addLog(o) {
  const li = document.createElement('li'); li.className = o.cls || '';
  li.innerHTML = '<span class="tm">' + o.tm + '</span><span>' + o.text + '</span>';
  const ol = $('log'); ol.insertBefore(li, ol.firstChild);
  while (ol.children.length > 500) ol.removeChild(ol.lastChild);
}
function eventText(e) {
  const E = TX[lang].ev;
  if (e.k === 'play') return '<span class="pl">' + T('playRun') + esc(TACTICS[e.tac].name[lang]) + '</span>';
  if (e.k === 'sub') return E.sub(null, { innName: esc(nm(e.inn)) + (e.inn.star ? '★' : ''), outName: esc(nm(e.out)) });
  if (e.k === 'corner' || e.k === 'buildout') return E[e.k]();
  const f = E[e.k]; if (!f || !e.p) return null;
  return f(esc(nm(e.p)) + (e.p.star ? '★' : ''), Object.assign({}, e, { by: e.by && esc(nm(e.by)), ast: e.ast && esc(nm(e.ast)), on: e.on && esc(nm(e.on)) }));
}
function showEvent(e) {
  if (e.k === 'periodEnd') { addLog({ cls: 'period', tm: '', text: T('period')(e.period, F) + ' ' + (lang === 'zh' ? '結束' : 'ends') + '　' + esc(tn(teams[0])) + ' ' + e.score[0] + ' – ' + e.score[1] + ' ' + esc(tn(teams[1])) }); return; }
  if (e.k === 'final') { addLog({ cls: 'period', tm: '', text: T('final') + '：' + (e.winner < 0 ? (lang === 'zh' ? '雙方戰平' : 'a draw') : esc(tn(teams[e.winner])) + (lang === 'zh' ? ' 獲勝！' : ' win!')) }); return; }
  if (e.k === 'play' && !['corner', 'penalty', 'freekick', 'buildout', 'counter'].includes(e.tac) && Math.random() < 0.6) return;    // keep the log readable
  const text = eventText(e); if (!text) return;
  const team = teams[e.side];
  const cls = e.k === 'goal' ? 'big' : e.k === 'sub' ? 'sub' : ['red', 'pen', 'save', 'post'].includes(e.k) ? 'score' : '';
  addLog({ cls, tm: minuteStr(e), text: '<span style="color:' + team.main + '">■</span> ' + text });
}

// ---------------- panels ----------------
function renderBoard() {
  if (!game) return;
  const sc = liveScore(), period = cur ? cur.period : game.period, clock = cur ? cur.clock0 + Math.min(pt, cur.dur) : game.clock;
  const base = F.periods === 4 ? 0 : (period - 1) * F.len, mins = (base + Math.min(clock, F.len)) / 60, extra = F.stoppage && clock > F.len ? Math.ceil((clock - F.len) / 60) : 0;
  const side = s => {
    const t = teams[s], st = game.ts[s].st;
    return '<div class="team' + (s ? ' right' : '') + '"><div class="swatch" style="background:' + t.main + ';border-color:' + t.alt + '"></div><div><div class="tname">' + esc(tn(t)) + '</div>' +
      '<div class="trec">' + T('rec')(t.W, t.D, t.L) + ' · ' + t.form + ' · ' + T('press')[t.press] + (st.RC ? ' · 🟥×' + st.RC : '') + '</div></div><div class="tscore">' + sc[s] + '</div></div>';
  };
  const clockTxt = F.periods === 4 ? Math.floor(clock / 60) + ':' + String(Math.floor(clock % 60)).padStart(2, '0') : Math.floor(mins) + ':' + String(Math.floor((mins * 60) % 60)).padStart(2, '0') + (extra ? ' <small>+' + extra + '</small>' : '');
  const S2 = game.ts.map(T2 => T2.st), totPos = S2[0].POS + S2[1].POS || 1;
  const bar = (k, a, b, fmt) => { const tot = a + b || 1; return '<div class="sbar"><span>' + (fmt ? fmt(a) : a) + '</span><i><b style="width:' + (a / tot * 100) + '%;background:' + teams[0].main + '"></b><b style="width:' + (b / tot * 100) + '%;background:' + teams[1].main + '"></b></i><span>' + (fmt ? fmt(b) : b) + '</span><em>' + T('stats')[k] + '</em></div>'; };
  const stats = bar('POS', S2[0].POS / totPos * 100, S2[1].POS / totPos * 100, v => Math.round(v) + '%') + bar('SH', S2[0].SH, S2[1].SH) + bar('SOT', S2[0].SOT, S2[1].SOT) + bar('CK', S2[0].CK, S2[1].CK) + bar('FL', S2[0].FL, S2[1].FL);
  const html = side(0) + '<div class="mid"><div class="period">' + (game.over && !cur ? T('final') : T('period')(period, F)) + ' · ' + fmtKey + '</div><div class="clock">' + clockTxt + '</div>' + stats + '</div>' + side(1);
  if (html !== renderBoard.last) { $('board').innerHTML = html; renderBoard.last = html; }
  // the player on the ball and the closest opponent
  const off = cur ? cur.off : game.poss, holder = (ball.holder != null && byId(ball.holder)) || game.ts[off].on.find(p => p.pos === 'MF') || game.ts[off].on[1];
  const hs = game.ts[0].on.includes(holder) ? 0 : 1, hp = pos[holder.id];
  const opp = game.ts[1 - hs].on.filter(p => !p.sentOff).map(p => ({ p, d: hp && pos[p.id] ? Math.hypot(pos[p.id].x - hp.x, pos[p.id].y - hp.y) : 99 })).sort((a, c) => a.d - c.d)[0].p;
  const key = holder.id + '|' + opp.id + '|' + lang + '|' + Math.round(holder.e / 5) + '|' + holder.g.GL + '|' + opp.g.TK;
  if (key !== renderBoard.cards) { renderBoard.cards = key; $('cardO').innerHTML = card(holder, T('onBall')); $('cardD').innerHTML = card(opp, T('marking')); }
}
function card(p, role) {
  const t = p.team, keys = p.pos === 'GK' ? ['gk', 'phy', 'pas', 'pac'] : ['pac', 'sho', 'pas', 'dri', 'def', 'phy'];
  return '<h3><span class="chip" style="background:' + t.main + '"></span>#' + p.num + ' ' + esc(nm(p)) + star(p) + ' <span class="role">' + POS_NAME[lang][p.pos] + ' · ' + p.hgt + 'cm · ' + role + '</span></h3>' +
    keys.map(k => '<div class="rt"><span>' + T('rt')[k] + '</span><i><b style="width:' + p.r[k] + '%"></b></i><span>' + p.r[k] + '</span></div>').join('') +
    '<div class="rt"><span>' + T('energy') + '</span><i><b style="width:' + Math.round(p.e) + '%;background:' + (p.e > 60 ? '#4cd07a' : '#ff7a3a') + '"></b></i><span>' + Math.round(p.e) + '</span></div>' +
    '<div class="line">' + T('today') + '：' + p.g.GL + ' G · ' + p.g.A + ' A · ' + p.g.SH + ' SH · ' + p.g.PC + '/' + p.g.PA + ' PAS' + (p.pos === 'GK' ? ' · ' + p.g.SV + ' SV' : ' · ' + p.g.TK + ' TK') + '</div>';
}
function rating(g2, p) {
  const r = 6 + g2.GL * 1.1 + g2.A * 0.7 + g2.SOT * 0.15 + g2.TK * 0.12 + g2.SV * 0.35 + (g2.PA ? (g2.PC / g2.PA - 0.75) * 2 : 0) - g2.YC * 0.4 - g2.RC * 2 - g2.FL * 0.1;
  return clamp(r, 3, 10).toFixed(1);
}
function renderBox() {
  const cols = ['MIN', 'G', 'A', 'SH', 'SOT', 'PAS', 'TK', 'SV', 'FL', '🟨🟥', 'RAT'];
  $('pane-box').innerHTML = [0, 1].map(s => {
    const t = teams[s], on = game.ts[s].on, rows = t.roster.filter(p => p.g.MIN > 0 || on.includes(p)).sort((a, b) => (b.starter - a.starter) || (b.g.MIN - a.g.MIN));
    const st = game.ts[s].st;
    return '<table class="box"><tr><th style="color:' + t.main + '">' + esc(tn(t)) + '</th>' + cols.map(c => '<th>' + c + '</th>').join('') + '</tr>' +
      rows.map(p => { const g2 = p.g; return '<tr class="' + (on.includes(p) && !p.sentOff ? 'on' : '') + '"><td>#' + p.num + ' ' + esc(nm(p)) + star(p) + ' <small style="color:#9aa2bd">' + p.pos + '</small></td><td>' + Math.round(g2.MIN) + '</td><td>' + g2.GL + '</td><td>' + g2.A + '</td><td>' + g2.SH + '</td><td>' + g2.SOT + '</td><td>' + g2.PC + '/' + g2.PA + '</td><td>' + g2.TK + '</td><td>' + g2.SV + '</td><td>' + g2.FL + '</td><td>' + (g2.YC ? '🟨' : '') + (g2.RC ? '🟥' : '') + '</td><td>' + rating(g2, p) + '</td></tr>'; }).join('') +
      '<tr class="total"><td>' + T('total') + '</td><td></td><td>' + rows.reduce((a, p) => a + p.g.GL, 0) + '</td><td>' + rows.reduce((a, p) => a + p.g.A, 0) + '</td><td>' + st.SH + '</td><td>' + st.SOT + '</td><td>' + st.PC + '/' + st.PA + '</td><td></td><td></td><td>' + st.FL + '</td><td>' + (st.YC ? st.YC + '🟨' : '') + (st.RC ? st.RC + '🟥' : '') + '</td><td>xG ' + st.XG.toFixed(1) + '</td></tr></table>';
  }).join('');
}
function renderRoster() {
  const keys = ['pac', 'sho', 'pas', 'dri', 'def', 'phy', 'gk', 'sta'];
  const cell = v => '<td class="' + (v >= 80 ? 'r-hi' : v < 45 ? 'r-lo' : '') + '">' + v + '</td>';
  $('pane-roster').innerHTML = [0, 1].map(s => {
    const t = teams[s];
    return '<table class="box"><tr><th style="color:' + t.main + '">' + esc(tn(t)) + ' <small>' + t.form + '</small></th><th>' + T('pos') + '</th>' + keys.map(k => '<th>' + T('rt')[k] + '</th>').join('') + '<th>' + T('ovr') + '</th><th>G</th></tr>' +
      t.roster.map(p => '<tr><td>#' + p.num + ' ' + esc(nm(p)) + star(p) + '</td><td>' + p.pos + '</td>' + keys.map(k => cell(p.r[k])).join('') + cell(ovr(p)) + '<td>' + p.s.GL + '</td></tr>').join('') + '</table>';
  }).join('');
}
function renderRules() {
  $('pane-rules').innerHTML = '<h3>' + fmtKey + ' · ' + F.age[lang] + (F.n < 11 ? ' · ' + T('kids') : '') + '</h3><ul class="rules">' + RULES[lang][fmtKey].map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>';
}
function renderSide() {
  const tab = document.querySelector('.tabs button.on').dataset.tab;
  if (tab === 'box') renderBox();
  if (tab === 'roster') renderRoster();
  if (tab === 'rules') renderRules();
}
function setPlaying(on) {
  playing = on;
  if (teach) { $('play').textContent = on ? T('pause') : T('play'); $('play').disabled = false; return; }
  $('play').textContent = game && game.over ? T('play') : on ? T('pause') : (cur || (game && game.log.length) ? T('resume') : T('play'));
  $('play').disabled = !!(game && game.over);
}
function renderAll() {
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = T(el.getAttribute('data-t')); });
  document.title = T('title') + ' · ' + (lang === 'zh' ? 'Pixel Soccer' : '像素足球');
  $('sim').textContent = T('sim'); $('next').textContent = T('next'); $('newTeams').textContent = T('newTeams'); $('lang').textContent = T('lang');
  $('fx').textContent = T('fx')(fxOn && canFilter); $('fx').disabled = !canFilter;
  $('mode').textContent = T('mode')(teach); $('mode').classList.toggle('on', teach); $('edit').textContent = T('edit');
  $('view').textContent = T('view')(view); $('lines').textContent = T('lines')(linesOn); $('full').textContent = T('full');
  $('teach').hidden = !teach; $('board').hidden = teach; $('sim').hidden = teach; $('next').hidden = teach; $('jobs').hidden = !teach;
  if (teach) fillTeach();
  stepsShown = null;
  [].forEach.call($('fmt').options, o => { const f = FORMATS[o.value]; o.textContent = o.value + ' · ' + f.age[lang]; });
  setPlaying(playing);
  arenaImgs = null; pbShown = undefined; renderBoard.last = null; renderBoard.cards = null;
  renderSide();
}
function endGame() { setPlaying(false); $('play').disabled = true; $('next').disabled = false; saveTeams(); renderBox(); renderSide(); }
function newGame(fresh) {
  F = FORMATS[fmtKey]; setCamera();
  if (fresh || !teams || teams[0].fmt !== fmtKey) teams = (!fresh && loadTeams()) || makeMatch(fmtKey);
  Object.keys(spriteCache).forEach(k => delete spriteCache[k]);
  teams.forEach(t => t.roster.forEach(p => { delete p.look; }));
  saveTeams();
  game = new Game(teams[0], teams[1], fmtKey);
  cur = null; pt = 0; popups = []; logShown = 0;
  $('log').innerHTML = '';
  addLog({ cls: 'period', tm: '', text: (lang === 'zh' ? '開球 — ' : 'Kick-off — ') + esc(tn(teams[0])) + ' vs ' + esc(tn(teams[1])) + ' · ' + fmtKey });
  setPlaying(false); $('next').disabled = true;
  placeKickoff(); renderAll();
}

// ---------------- the tactics board: pick a tactic, play it at any speed, step through it ----------------
let teach = false, stash = null, tGame = null, loopTimer = 0, stepsShown = null, stepsCur = -2, linesOn = true;
try { if (localStorage.getItem('soccer.lines') === 'off') linesOn = false; } catch (e) { /* ignore */ }
function who(id) { for (const t of game.teams) { const p = t.roster.find(q => q.id === id); if (p) return '#' + p.num + ' ' + nm(p); } return '?'; }
// the attack as numbered steps (passes, dribbles, runs, the shot) with what happened in between
function stepsOf(c) {
  if (c.steps && c.steps.lang === lang) return c.steps;
  const ST = T('st'), E = TX[lang].ev, out = [], ph = c.tl.find(e => e.k === 'phase');
  if (ph) out.push({ t: 0, text: ST.start + (ST.kind[ph.kind] || ph.kind) + ' · ' + TACTICS[c.tac].name[lang], cls: 'kind' });
  let n = 0;
  c.tl.slice().sort((a, b) => a.t - b.t).forEach(e => {
    if (e.k === 'pass') out.push({ t: e.t, n: ++n, e, text: who(e.from) + ' ' + (ST.pass[e.kind] || ST.pass.pass) + ' ' + who(e.to) });
    else if (e.k === 'dribble') out.push({ t: e.t, n: ++n, e, text: who(e.p) + ' ' + ST.dribble });
    else if (e.k === 'run') out.push({ t: e.t, n: ++n, e, text: who(e.p) + ' ' + ST.run });
    else if (e.k === 'shot') {
      out.push({ t: e.t, n: ++n, e, text: who(e.p) + ' ' + (ST.shot[e.type] || ST.shot.other) });
      out.push({ t: e.t + e.dur, text: '→ ' + ST.res[e.res] + (e.res === 'save' ? ' (' + who(e.gk) + ')' : ''), cls: e.res === 'goal' ? 'res' : 'res bad' });
    } else if (e.k === 'intercept' || e.k === 'tackle' || e.k === 'clear') out.push({ t: e.t, text: '→ ' + E[e.k](who(e.p), { by: who(e.by) }), cls: 'res bad' });
    else if (e.k === 'offside') out.push({ t: e.t, text: '→ ' + E.offside(who(e.p)), cls: 'res bad' });
    else if (e.k === 'foul') out.push({ t: e.t, text: '→ ' + E.foul(who(e.p), { on: who(e.on) }), cls: 'res bad' });
    else if (e.k === 'out') out.push({ t: e.t, text: '→ ' + ST.out, cls: 'res bad' });
  });
  const JB = jobsOf(c), grp = {};
  Object.keys(JB.J).forEach(id => JB.J[id].forEach(j => { if (j.off && !j.quiet && j.t < JB.tEnd) { const k = j.t < 0.3 ? '0' : j.t.toFixed(1); (grp[k] || (grp[k] = [])).push('#' + (byIdIn(c, +id) || {}).num + ' ' + jobText(j)); } }));
  Object.keys(grp).forEach(t => out.push({ t: +t + 0.001, text: (+t < 0.3 ? ST.setup : ST.offball) + grp[t].join('、'), cls: 'job' }));
  out.sort((a, b) => a.t - b.t);
  out.lang = lang;
  return (c.steps = out);
}
function byIdIn(c, id) { return game.ts[c.off].on.find(p => p.id === id); }
function curStep(L) { let k = -1; L.forEach((o, i) => { if (o.t <= pt + 1e-6) k = i; }); return k; }
function drawSteps() {
  const ol = $('pbSteps');
  if (!cur) { if (stepsShown === null) { stepsShown = 'wait'; ol.innerHTML = '<li>' + esc(T('stepsWait')) + '</li>'; } return; }
  const L = stepsOf(cur);
  if (stepsShown !== cur) {
    stepsShown = cur; stepsCur = -2;
    ol.innerHTML = L.map(o => '<li class="' + (o.cls || '') + '"><b>' + (o.n || '·') + '</b><span>' + esc(o.text) + '</span></li>').join('');
  }
  const k = curStep(L);
  if (k !== stepsCur) {
    stepsCur = k;
    [].forEach.call(ol.children, (li, i) => { li.classList.toggle('done', i <= k); li.classList.toggle('on', i === k); });
    const on = ol.children[k]; if (on) ol.scrollTop = Math.max(0, on.offsetTop - ol.clientHeight / 2);
  }
}
const STEP_COL = e => e.k === 'pass' ? (e.h > 2 ? '#9ad8ff' : '#ffffff') : e.k === 'dribble' ? '#ffe14a' : e.k === 'run' ? '#ffb43a' : '#ff4a4a';
// the tactic drawn on the grass itself: dashed passes (lofted ones curve up), solid dribbles, dotted runs, the shot in red
function drawFloorPlan() {
  const L = stepsOf(cur);
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  L.forEach(o => {
    if (!o.n) return;
    const e = o.e, a = P(e.at0[0], e.at0[1], 0), b = P(e.at1[0], e.at1[1], 0), lofted = e.k === 'pass' && e.h > 0;
    const c = lofted ? P((e.at0[0] + e.at1[0]) / 2, (e.at0[1] + e.at1[1]) / 2, e.h * U * 2) : null;
    g.globalAlpha = e.t <= pt ? 1 : 0.5;
    g.setLineDash(e.k === 'pass' ? [3.4, 2] : e.k === 'run' ? [0.6, 2] : []);
    [['rgba(0,0,0,0.6)', 2.5], [STEP_COL(e), 1.3]].forEach(([col, lw]) => {
      g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(a.x, a.y);
      if (c) g.quadraticCurveTo(c.x, c.y, b.x, b.y); else g.lineTo(b.x, b.y);
      g.stroke();
    });
    g.setLineDash([]);
    const from = c || a, ang = Math.atan2(b.y - from.y, b.x - from.x), hl = 4.6;
    g.fillStyle = STEP_COL(e); g.beginPath(); g.moveTo(b.x, b.y);
    g.lineTo(b.x - Math.cos(ang - 0.45) * hl, b.y - Math.sin(ang - 0.45) * hl); g.lineTo(b.x - Math.cos(ang + 0.45) * hl, b.y - Math.sin(ang + 0.45) * hl); g.closePath(); g.fill();
  });
  g.restore();
}
function drawBadges() {                       // the step numbers, a third of the way along each line
  const L = stepsOf(cur), k = curStep(L);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 5px sans-serif';
  L.forEach((o, i) => {
    if (!o.n) return;
    const e = o.e, q = P(lerp(e.at0[0], e.at1[0], 0.3), lerp(e.at0[1], e.at1[1], 0.3), 0), done = e.t <= pt;
    g.globalAlpha = done ? 1 : 0.6;
    g.fillStyle = i === k ? '#ffd23a' : done ? '#ffffff' : '#1c2234'; g.strokeStyle = '#000'; g.lineWidth = 0.5;
    g.beginPath(); g.arc(q.x, q.y, 3.6, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = i === k || done ? '#111' : '#fff'; g.fillText(String(o.n), q.x, q.y + 0.2);
  });
  g.restore();
}
function caption() {                          // the step being played, as a subtitle under the pitch
  const L = stepsOf(cur), o = L[curStep(L)];
  if (!o) return;
  const text = (o.n ? o.n + '. ' : '') + o.text;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 6.5; g.font = 'bold ' + fs + 'px sans-serif';
  while (g.measureText(text).width > 290 && fs > 4) { fs -= 0.5; g.font = 'bold ' + fs + 'px sans-serif'; }
  const w = g.measureText(text).width + 12, y = H - 9;
  g.fillStyle = 'rgba(8,10,22,0.86)'; g.fillRect(W / 2 - w / 2, y - fs * 0.9, w, fs * 1.8);
  g.fillStyle = o.cls && o.cls.includes('bad') ? '#ff9a9a' : o.cls === 'res' ? '#ffd23a' : '#ffffff';
  g.fillText(text, W / 2, y + 0.3);
  g.restore();
}
function cloneTeam(t) { const c = Object.assign({}, t); c.roster = t.roster.map(p => Object.assign({}, p, { team: c, g: newStats() })); return c; }
function tacticsFor() { return Object.keys(TACTICS).filter(k => k !== 'buildout' || F.buildOut); }
function fillTeach() {
  const keep = { side: $('tSide').value, tac: $('tTac').value, clean: $('tClean').value };
  $('tSide').innerHTML = [0, 1].map(i => '<option value="' + i + '">' + esc(tn(teams[i])) + ' · ' + teams[i].form + '</option>').join('');
  $('tTac').innerHTML = tacticsFor().map(k => '<option value="' + k + '">' + esc(TACTICS[k].name[lang]) + '</option>').join('');
  $('tClean').innerHTML = T('clean').map((x, i) => '<option value="' + i + '">' + esc(x) + '</option>').join('');
  if (keep.side) $('tSide').value = keep.side;
  if (keep.tac && tacticsFor().includes(keep.tac)) $('tTac').value = keep.tac;
  if (keep.clean) $('tClean').value = keep.clean;
}
function seek(t) {                            // replay the attack from the start up to time t (players move as they would have)
  if (!cur) return;
  t = clamp(t, 0, cur.dur + 0.4);
  pos = {}; pt = 0; popups = []; shownTl = 0;
  computePositions(0);
  while (pt < t - 1e-6) { const d = Math.min(1 / 30, t - pt); pt += d; computePositions(d); }
  while (shownTl < cur.tl.length && cur.tl[shownTl].t <= pt) shownTl++;
}
function newDemo(auto) {
  clearTimeout(loopTimer); loopTimer = 0;
  cur = tGame.play(+$('tSide').value || 0, $('tTac').value, $('tClean').value !== '1');
  seek(0); setPlaying(auto !== false);
}
function enterTeach() {
  if (teach || !teams) return;
  stash = { game, cur, pt, pos, ball, logShown, shownTl, speed };
  setPlaying(false);
  teach = true;
  tGame = new Game(cloneTeam(teams[0]), cloneTeam(teams[1]), fmtKey);
  game = tGame; speed = 1; $('speed').value = '1';
  renderAll();
  newDemo(true);
}
function leaveTeach() {
  if (!teach) return;
  teach = false; clearTimeout(loopTimer); loopTimer = 0;
  ({ game, cur, pt, pos, ball, logShown, shownTl } = stash); speed = stash.speed; $('speed').value = String(speed);
  popups = []; stash = null; tGame = null; focusId = null; jobsSig = '';
  setPlaying(false); renderAll();
}
function stepTo(dir) {
  if (!cur) return;
  const L = stepsOf(cur), k = curStep(L);
  setPlaying(false);
  if (dir > 0) { const o = L[k + 1]; seek(o ? o.t + 0.02 : cur.dur + 0.4); }
  else { const o = L[k - 1]; seek(o && k > 0 ? o.t + 0.02 : 0); }
}

// ---------------- the team editor: your own players, names, kits, formation and positions ----------------
const FORMS = {
  11: ['4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '4-1-4-1', '3-4-3', '5-3-2', '4-5-1', '4-3-2-1', '5-4-1', '4-1-2-1-2'],
  9: ['3-2-3', '3-3-2', '2-3-3', '3-1-3-1', '2-4-2', '3-4-1', '4-3-1'], 7: ['2-3-1', '3-2-1', '2-1-2-1', '3-1-2', '2-2-2', '1-3-2'],
  6: ['2-2-1', '3-1-1', '2-1-2', '1-2-2', '1-3-1'], 5: ['2-1-1', '1-2-1', '2-2', '1-1-2', '3-1']
};
const BANDS = [null, 'team', '#ffffff', '#e03030', '#2f6fde', '#2e9e44', '#ff7aa0', '#ffd23a'];
let ed = null, edDrag = null;
const ET = () => T('ed');
function draftOf(t) {
  return { name: Object.assign({}, t.name), city: Object.assign({ zh: '', en: '' }, t.city), main: t.main, alt: t.alt, trim: t.trim || '#ffffff', form: t.form, press: t.press || 'mid',
    spots: t.spots ? t.spots.map(a => a.slice()) : null, W: t.W || 0, D: t.D || 0, L: t.L || 0,
    roster: t.roster.map(p => ({ id: p.id, name: Object.assign({}, p.name), num: p.num, pos: p.pos, hgt: p.hgt, r: Object.assign({}, p.r), s: Object.assign(newStats(), p.s), star: !!p.star, lk: p.lk ? Object.assign({}, p.lk) : null })) };
}
function syncPos(d) { parseForm(d.form).forEach((s, i) => { if (d.roster[i]) d.roster[i].pos = s.pos; }); }
function setOverall(p, v) {
  const pr = SOCCER.PROFILE[p.pos] || {};
  SOCCER.RATINGS.forEach(k => { p.r[k] = Math.round(clamp(v + (pr[k] || 0) * 0.6, 1, 99)); });
  p.r.gk = p.pos === 'GK' ? Math.round(clamp(v + 4, 1, 99)) : Math.round(clamp(v * 0.3, 5, 40));
  p.r.sta = Math.round(clamp(v + 5, 1, 99));
}
function redrawLook(p) { delete p.look; Object.keys(spriteCache).forEach(k => { if (k.startsWith(p.id + '|')) delete spriteCache[k]; }); }
function openEditor(drafts) {
  if (!teams) return;
  ed = { teams: drafts || teams.map(draftOf), ti: 0, slot: null, sel: null };
  ed.sel = ed.teams[0].roster[0].id;
  renderEditor();
  if (!$('editor').open) $('editor').showModal();
}
const edTeam = () => ed.teams[ed.ti];
const edPlayer = () => edTeam().roster.find(p => p.id === ed.sel) || edTeam().roster[0];
const opt = (v, label, cur2) => '<option value="' + esc(v) + '"' + (String(v) === String(cur2) ? ' selected' : '') + '>' + esc(label) + '</option>';
function renderEditor() {
  const E = ET(), d = edTeam(), forms = FORMS[F.n].concat(F.forms, [d.form]).filter((f, i, a) => a.indexOf(f) === i);
  $('editor').innerHTML = '<div class="ed"><div class="ed-head"><h2>' + E.title + ' · ' + fmtKey + '</h2>' +
    ed.teams.map((t, i) => '<button class="tabbtn' + (i === ed.ti ? ' on' : '') + '" data-team="' + i + '"><span style="color:' + t.main + '">■</span> ' + esc(tn(t) || E.team(i + 1)) + '</button>').join('') + '</div>' +
    '<div class="ed-body"><div>' +
    '<fieldset><legend>' + E.team(ed.ti + 1) + '</legend><div class="row"><label>' + E.tname + ' <input type="text" id="eName" maxlength="16" value="' + esc(d.name[lang] || d.name.zh) + '"></label>' +
    '<label>' + E.city + ' <input type="text" id="eCity" maxlength="16" value="' + esc(d.city[lang] || d.city.zh || '') + '"></label></div>' +
    '<div class="row"><label>' + E.colors + ' ' + E.main + ' <input type="color" id="eMain" value="' + d.main + '"></label><label>' + E.alt + ' <input type="color" id="eAlt" value="' + d.alt + '"></label>' +
    '<label>' + E.form + ' <select id="eForm">' + forms.map(f => opt(f, f, d.form)).join('') + '</select></label>' +
    '<label>' + E.press + ' <select id="ePress">' + ['high', 'mid', 'low'].map(k => opt(k, T('press')[k], d.press)).join('') + '</select></label></div></fieldset>' +
    '<fieldset><legend>' + E.lineup + '</legend><canvas id="edPitch" width="560" height="370"></canvas><p class="help" id="eHelp">' + esc(E.lineupHelp) + '</p>' +
    '<div class="row"><button id="eResetSpots">' + E.resetSpots + '</button></div></fieldset></div><div>' +
    '<fieldset><legend>' + E.roster + ' (' + d.roster.length + ')</legend><div class="roster-list"><table id="eList"></table></div><div class="row" style="margin-top:6px"><button id="eAdd">' + E.add + '</button></div></fieldset>' +
    '<fieldset><legend>' + E.player + '</legend><div id="ePlayer"></div></fieldset></div></div>' +
    '<div class="ed-foot"><span class="hint">' + esc(E.hint) + '</span><button id="eExport">' + E.export + '</button><button id="eImport">' + E.import + '</button><button id="eRandom">' + E.random + '</button>' +
    '<button id="eCancel">' + E.cancel + '</button><button id="eApply" class="big">' + E.apply + '</button></div></div>';
  const on = (id, ev, f) => { $(id).addEventListener(ev, f); };
  $('editor').querySelectorAll('[data-team]').forEach(b => { b.onclick = () => { ed.ti = +b.dataset.team; ed.slot = null; ed.sel = edTeam().roster[0].id; renderEditor(); }; });
  on('eName', 'input', e => { d.name = { zh: e.target.value, en: e.target.value }; refreshHead(); });
  on('eCity', 'input', e => { d.city = { zh: e.target.value, en: e.target.value }; refreshHead(); });
  on('eMain', 'input', e => { d.main = e.target.value; refreshHead(); drawEdPitch(); dropKits(d); drawEdSprite(); });
  on('eAlt', 'input', e => { d.alt = e.target.value; d.trim = d.alt.toLowerCase() === '#ffffff' ? '#202020' : '#ffffff'; drawEdPitch(); dropKits(d); drawEdSprite(); });
  on('eForm', 'change', e => { d.form = e.target.value; d.spots = null; syncPos(d); ed.slot = null; renderEditor(); });
  on('ePress', 'change', e => { d.press = e.target.value; });
  on('eResetSpots', 'click', () => { d.spots = null; drawEdPitch(); });
  on('eAdd', 'click', () => { if (d.roster.length >= 30) return; const p = newPlayer(d); d.roster.push(p); ed.sel = p.id; ed.slot = null; renderEditor(); });
  on('eExport', 'click', exportTeams);
  on('eImport', 'click', () => $('importFile').click());
  on('eRandom', 'click', () => {
    const other = ed.teams[1 - ed.ti], styles = SOCCER.TEAMS.filter(t => t.main !== other.main), style = styles[Math.floor(Math.random() * styles.length)];
    const t = SOCCER.makeTeam(style, SOCCER.CITIES[Math.floor(Math.random() * SOCCER.CITIES.length)], fmtKey);
    ed.teams[ed.ti] = draftOf(t); ed.slot = null; ed.sel = ed.teams[ed.ti].roster[0].id; renderEditor();
  });
  on('eCancel', 'click', () => { $('editor').close(); });
  on('eApply', 'click', applyEditor);
  const cv2 = $('edPitch');
  cv2.addEventListener('pointerdown', edDown); cv2.addEventListener('pointermove', edMove); cv2.addEventListener('pointerup', edUp); cv2.addEventListener('pointercancel', edUp);
  renderList(); renderPlayer(); drawEdPitch();
}
function dropKits(d) { d.roster.forEach(redrawLook); }
function refreshHead() { const b = $('editor').querySelector('[data-team="' + ed.ti + '"]'), d = edTeam(); if (b) b.innerHTML = '<span style="color:' + d.main + '">■</span> ' + esc(tn(d) || ET().team(ed.ti + 1)); }
function renderList() {
  const E = ET(), d = edTeam();
  $('eList').innerHTML = '<tr><th>' + E.pos + '</th><th>' + E.num + '</th><th>' + E.name + '</th><th>' + E.ovr + '</th></tr>' +
    d.roster.map((p, i) => '<tr data-i="' + i + '" class="' + (p.id === ed.sel ? 'sel ' : '') + (i >= F.n ? 'bench' : '') + '"><td class="' + (i < F.n ? 'slot' : '') + '">' + (i < F.n ? POS_NAME[lang][p.pos] : E.bench + ' · ' + p.pos) + '</td><td>#' + p.num + '</td><td>' + esc(nm(p)) + (p.star ? ' <span class="star">★</span>' : '') + '</td><td>' + ovr(p) + '</td></tr>').join('');
  $('eList').querySelectorAll('tr[data-i]').forEach(tr => { tr.onclick = () => {
    const i = +tr.dataset.i, R2 = d.roster;
    if (ed.slot != null && ed.slot !== i) {                      // put this player in the chosen position
      const a = ed.slot; [R2[a], R2[i]] = [R2[i], R2[a]]; syncPos(d); ed.sel = R2[a].id; ed.slot = null;
      $('eHelp').textContent = E.lineupHelp;
    } else { ed.sel = R2[i].id; ed.slot = null; }
    renderList(); renderPlayer(); drawEdPitch();
  }; });
}
function renderPlayer() {
  const E = ET(), d = edTeam(), p = edPlayer(), i = d.roster.indexOf(p), starter = i < F.n, L = look(p);
  $('ePlayer').innerHTML = '<div class="pl-edit"><canvas id="edSprite" width="32" height="42"></canvas><div>' +
    '<div class="row"><label>' + E.name + ' <input type="text" id="pName" maxlength="20" value="' + esc(nm(p)) + '"></label><label>' + E.num + ' <input type="number" id="pNum" min="0" max="99" value="' + p.num + '"></label></div>' +
    '<div class="row"><label>' + E.pos + ' <select id="pPos"' + (starter ? ' disabled' : '') + '>' + SOCCER.POS.map(k => opt(k, POS_NAME[lang][k], p.pos)).join('') + '</select></label>' +
    '<label>' + E.hgt + ' <input type="number" id="pHgt" min="90" max="220" value="' + p.hgt + '"> cm</label></div>' +
    '<div class="row"><label title="' + esc(E.overallHelp) + '">' + E.overall + ' <input type="range" id="pOvr" min="20" max="99" value="' + ovr(p) + '"> <b id="pOvrV">' + ovr(p) + '</b></label></div>' +
    '<div class="sliders">' + SOCCER.RATINGS.map(k => '<label>' + T('rt')[k] + '<input type="range" min="1" max="99" data-k="' + k + '" value="' + p.r[k] + '"><span>' + p.r[k] + '</span></label>').join('') + '</div>' +
    '<div class="row" style="margin-top:8px"><label>' + E.skin + ' <select data-lk="skin">' + SKINS.map((c, j) => opt(j, String(j + 1), L.skin)).join('') + '</select></label>' +
    '<label>' + E.hair + ' <select data-lk="hair">' + HAIRS.map((c, j) => opt(j, String(j + 1), L.hair)).join('') + '</select></label>' +
    '<label>' + E.style + ' <select data-lk="style">' + STYLES.map(k => opt(k, E.styles[k], L.style)).join('') + '</select></label></div>' +
    '<div class="row"><label>' + E.band + ' <select data-lk="band">' + BANDS.map(b => opt(b || '', b === null ? E.none : b === 'team' ? E.teamCol : b, L.band || '')).join('') + '</select></label>' +
    '<label>' + E.beard + ' <input type="checkbox" data-lk="beard"' + (L.beard ? ' checked' : '') + '></label>' +
    '<label>' + E.goggles + ' <input type="checkbox" data-lk="goggles"' + (L.goggles ? ' checked' : '') + '></label>' +
    '<label>' + E.boots + ' <input type="color" data-lk="boots" value="' + L.boots + '"></label></div>' +
    '<div class="row"><button id="pDel">' + E.del + '</button></div></div></div>';
  $('pName').oninput = e => { p.name = { zh: e.target.value, en: e.target.value }; renderList(); drawEdPitch(); };
  $('pNum').oninput = e => { p.num = clamp(Math.round(+e.target.value || 0), 0, 99); redrawLook(p); renderList(); drawEdPitch(); drawEdSprite(); };
  $('pPos').onchange = e => { p.pos = e.target.value; redrawLook(p); renderList(); drawEdSprite(); };
  $('pHgt').oninput = e => { p.hgt = clamp(Math.round(+e.target.value || 170), 90, 220); };
  const syncSliders = () => { $('ePlayer').querySelectorAll('[data-k]').forEach(el => { el.value = p.r[el.dataset.k]; el.nextElementSibling.textContent = p.r[el.dataset.k]; }); $('pOvrV').textContent = ovr(p); renderList(); };
  $('pOvr').oninput = e => { setOverall(p, +e.target.value); syncSliders(); };
  $('ePlayer').querySelectorAll('[data-k]').forEach(el => { el.oninput = () => { p.r[el.dataset.k] = +el.value; el.nextElementSibling.textContent = el.value; $('pOvr').value = ovr(p); $('pOvrV').textContent = ovr(p); renderList(); }; });
  $('ePlayer').querySelectorAll('[data-lk]').forEach(el => { el.oninput = el.onchange = () => {
    const k = el.dataset.lk, L0 = look(p);
    p.lk = Object.assign({ skin: L0.skin, hair: L0.hair, style: L0.style, band: L0.band, beard: L0.beard, goggles: L0.goggles, boots: L0.boots }, p.lk);
    p.lk[k] = el.type === 'checkbox' ? el.checked : k === 'skin' || k === 'hair' ? +el.value : k === 'band' ? (el.value || null) : el.value;
    redrawLook(p); drawEdSprite();
  }; });
  $('pDel').onclick = () => {
    if (d.roster.length <= F.n) { alert(E.minPlayers(F.n)); return; }
    d.roster.splice(d.roster.indexOf(p), 1); syncPos(d); ed.sel = d.roster[Math.min(i, d.roster.length - 1)].id; renderEditor();
  };
  drawEdSprite();
}
function drawEdSprite() {
  const c = $('edSprite'); if (!c) return;
  const x = c.getContext('2d'), p = edPlayer(), img = sprite(p, edTeam(), 0);
  x.imageSmoothingEnabled = false; x.clearRect(0, 0, c.width, c.height);
  x.fillStyle = 'rgba(0,0,0,0.3)'; x.beginPath(); x.ellipse(16, 39, 9, 2.5, 0, 0, Math.PI * 2); x.fill();
  x.drawImage(img, Math.round(16 - img.width / 2), Math.round(40 - img.height));
}
function edGeom() { const c = $('edPitch'), m = 16; return { c, m, sx: (c.width - 2 * m) / F.L, sy: (c.height - 2 * m) / F.W }; }
function edSpots(d) { return parseForm(d.form).map((s, i) => d.spots && d.spots[i] ? d.spots[i] : slotSpot(s)); }
function edXY(G, sp) { return [G.m + sp[0] * F.L * G.sx, G.m + (F.W / 2 + clamp(sp[1], -1, 1) * F.W / 2 * 0.9) * G.sy]; }
function drawEdPitch() {
  const G = edGeom(), x = G.c.getContext('2d'), d = edTeam(), Wb = G.c.width, Hb = G.c.height;
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#2f7a34'; x.fillRect(0, 0, Wb, Hb);
  for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'; x.fillRect(G.m + i * (Wb - 2 * G.m) / 10, G.m, (Wb - 2 * G.m) / 10, Hb - 2 * G.m); }
  drawPitchLines(G.m, G.sx, G.sy, Wb, Hb, x);
  x.fillStyle = 'rgba(255,255,255,0.55)'; x.font = '12px sans-serif'; x.textAlign = 'right'; x.textBaseline = 'top'; x.fillText(lang === 'zh' ? '進攻方向 →' : 'attacking →', Wb - G.m - 4, G.m + 4);
  edSpots(d).forEach((sp, i) => {
    const p = d.roster[i]; if (!p) return;
    const [X, Y] = edXY(G, sp), sel = ed.slot === i || (ed.slot == null && p.id === ed.sel);
    x.fillStyle = i === 0 ? '#c6f02a' : d.main; x.strokeStyle = sel ? '#ffd23a' : '#111'; x.lineWidth = sel ? 4 : 2;
    x.beginPath(); x.arc(X, Y, 13, 0, Math.PI * 2); x.fill(); x.stroke();
    x.fillStyle = i === 0 ? '#202028' : d.alt; x.font = 'bold 12px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(p.num), X, Y + 0.5);
    const label = nm(p).slice(0, 8);
    x.font = 'bold 11px sans-serif'; x.textBaseline = 'top'; x.fillStyle = '#000'; x.fillText(label, X + 1, Y + 16); x.fillStyle = '#fff'; x.fillText(label, X, Y + 15);
  });
}
function edPoint(e) { const G = edGeom(), r = G.c.getBoundingClientRect(); return { G, x: (e.clientX - r.left) * G.c.width / r.width, y: (e.clientY - r.top) * G.c.height / r.height }; }
function edDown(e) {
  const q = edPoint(e), d = edTeam(); let hit = -1, best = 18;
  edSpots(d).forEach((sp, i) => { const [X, Y] = edXY(q.G, sp), dist = Math.hypot(X - q.x, Y - q.y); if (dist < best) { best = dist; hit = i; } });
  if (hit < 0) { ed.slot = null; $('eHelp').textContent = ET().lineupHelp; drawEdPitch(); return; }
  ed.slot = hit; ed.sel = d.roster[hit].id; edDrag = { i: hit };
  if (e.target.setPointerCapture) e.target.setPointerCapture(e.pointerId);
  $('eHelp').textContent = lang === 'zh' ? '已選「' + POS_NAME.zh[d.roster[hit].pos] + '」這個位置：點右邊名單裡的球員就會換上來' + (hit ? '，或拖曳圓點移動位置。' : '。')
    : 'Position picked: click a player in the list to put him here' + (hit ? ', or drag the dot to move it.' : '.');
  renderList(); renderPlayer(); drawEdPitch();
}
function edMove(e) {
  if (!edDrag || edDrag.i === 0) return;
  const q = edPoint(e), d = edTeam();
  if (!d.spots) d.spots = edSpots(d).map(a => a.slice());
  d.spots[edDrag.i] = [clamp((q.x - q.G.m) / q.G.sx / F.L, 0.01, 0.6), clamp(((q.y - q.G.m) / q.G.sy - F.W / 2) / (F.W / 2 * 0.9), -1, 1)];
  drawEdPitch();
}
function edUp() { edDrag = null; }
function newPlayer(d) {
  const used = new Set(d.roster.map(p => p.num)); let num = 2; while (used.has(num) && num < 99) num++;
  const n = d.roster.length + 1, p = { id: SOCCER.newId(), name: { zh: TX.zh.ed.newName + ' ' + n, en: TX.en.ed.newName + ' ' + n }, num, pos: 'MF', hgt: F.n < 11 ? 140 : 178, r: {}, s: newStats(), star: false, lk: null };
  setOverall(p, 62);
  return p;
}
function applyEditor() {
  for (const d of ed.teams) if (d.roster.length < F.n) { alert(ET().minPlayers(F.n)); return; }
  const nt = ed.teams.map(d => {
    const t = { name: d.name, city: d.city, main: d.main, alt: d.alt, trim: d.trim, form: d.form, press: d.press, spots: d.spots, W: d.W, D: d.D, L: d.L, fmt: fmtKey, custom: true };
    t.roster = d.roster.map(pd => ({ id: pd.id, name: pd.name, num: pd.num, pos: pd.pos, hgt: pd.hgt, r: pd.r, s: pd.s, star: pd.star, lk: pd.lk, g: newStats(), team: t }));
    syncPos(t);
    return t;
  });
  $('editor').close(); ed = null;
  const wasTeach = teach;
  if (teach) leaveTeach();
  setPlaying(false); cur = null; teams = nt; newGame(false);
  if (wasTeach) enterTeach();
}
function exportTeams() {
  const pickLook = L => ({ skin: L.skin, hair: L.hair, style: L.style, band: L.band, beard: L.beard, goggles: L.goggles, boots: L.boots });
  const data = { app: 'pixel-soccer', v: 1, fmt: fmtKey, teams: ed.teams.map(d => ({ name: d.name, city: d.city, main: d.main, alt: d.alt, trim: d.trim, form: d.form, press: d.press, spots: d.spots,
    roster: d.roster.map(p => ({ name: p.name, num: p.num, pos: p.pos, hgt: p.hgt, r: p.r, star: p.star, lk: p.lk || pickLook(look(p)) })) })) };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
  a.download = ('pixel-soccer-' + fmtKey + '-' + tn(ed.teams[0]) + '-' + tn(ed.teams[1])).replace(/[\\/:*?"<>|\s]+/g, '_') + '.json';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
// a team file from another coach is only data: every field is checked and clamped before use
function readTeams(data, fk) {
  const n = FORMATS[fk].n, str = (v, m) => String(v == null ? '' : v).slice(0, m), col = (v, def) => /^#[0-9a-f]{6}$/i.test(v) ? v : def;
  const num = (v, a, b, def) => v !== '' && v !== null && v !== undefined && Number.isFinite(+v) ? clamp(Math.round(+v), a, b) : def;
  if (!data || data.app !== 'pixel-soccer' || !Array.isArray(data.teams) || data.teams.length !== 2) return null;
  return data.teams.map((t, ti) => {
    if (!t || typeof t !== 'object') t = {};
    const roster = (Array.isArray(t.roster) ? t.roster : []).slice(0, 30).filter(p => p && typeof p === 'object').map(p => {
      const r = {}; SOCCER.RATINGS.forEach(k => { r[k] = num(p.r && p.r[k], 1, 99, 60); });
      const l = p.lk && typeof p.lk === 'object' ? p.lk : null, nmv = p.name && typeof p.name === 'object' ? p.name : { zh: p.name, en: p.name };
      return { id: SOCCER.newId(), name: { zh: str(nmv.zh || nmv.en, 20), en: str(nmv.en || nmv.zh, 20) }, num: num(p.num, 0, 99, 0), pos: SOCCER.POS.includes(p.pos) ? p.pos : 'MF', hgt: num(p.hgt, 90, 220, 170), r, s: newStats(), star: !!p.star,
        lk: l ? { skin: num(l.skin, 0, SKINS.length - 1, 0), hair: num(l.hair, 0, HAIRS.length - 1, 0), style: STYLES.includes(l.style) ? l.style : 'short', band: l.band === 'team' ? 'team' : col(l.band, null), beard: !!l.beard, goggles: !!l.goggles, boots: col(l.boots, '#202020') } : null };
    });
    const formOk = typeof t.form === 'string' && /^\d(-\d){1,4}$/.test(t.form) && t.form.split('-').reduce((a, b) => a + +b, 0) === n - 1;
    const spots = formOk && Array.isArray(t.spots) ? parseForm(t.form).map((s, i) => { const a = t.spots[i]; return Array.isArray(a) && Number.isFinite(+a[0]) && Number.isFinite(+a[1]) ? [clamp(+a[0], 0.01, 0.6), clamp(+a[1], -1, 1)] : slotSpot(s); }) : null;
    const nmT = t.name && typeof t.name === 'object' ? t.name : { zh: t.name, en: t.name }, ct = t.city && typeof t.city === 'object' ? t.city : { zh: t.city, en: t.city };
    const d = { name: { zh: str(nmT.zh || nmT.en || ('Team ' + (ti + 1)), 16), en: str(nmT.en || nmT.zh || ('Team ' + (ti + 1)), 16) }, city: { zh: str(ct.zh || ct.en, 16), en: str(ct.en || ct.zh, 16) },
      main: col(t.main, ti ? '#e0402e' : '#2a5bd7'), alt: col(t.alt, '#ffffff'), trim: col(t.trim, '#ffffff'), form: formOk ? t.form : FORMATS[fk].forms[0], press: ['high', 'mid', 'low'].includes(t.press) ? t.press : 'mid', spots, W: 0, D: 0, L: 0, roster };
    syncPos(d);
    return d;
  });
}
$('importFile').onchange = e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  f.text().then(txt => {
    let data = null; try { data = JSON.parse(txt); } catch (x) { /* not JSON */ }
    let fk = fmtKey;
    if (data && FORMATS[data.fmt] && data.fmt !== fmtKey && confirm(ET().fmtWarn(data.fmt, fmtKey))) fk = data.fmt;
    const drafts = readTeams(data, fk);
    if (!drafts || drafts.some(d => !d.roster.length)) { alert(ET().badFile); return; }
    if (fk !== fmtKey) { $('editor').close(); switchFormat(fk); }
    openEditor(drafts);
  });
};
function switchFormat(fk) {
  if (teach) leaveTeach();
  fmtKey = fk; $('fmt').value = fk;
  try { localStorage.setItem('soccer.fmt', fmtKey); } catch (x) { /* ignore */ }
  setPlaying(false); cur = null; teams = null; newGame(false);
}

// ---------------- controls ----------------
$('play').onclick = () => {
  if (teach) { if (cur && pt >= cur.dur + 0.4) seek(0); setPlaying(!playing); return; }
  if (!game.over) setPlaying(!playing);
};
$('mode').onclick = () => { if (teach) leaveTeach(); else enterTeach(); };
$('edit').onclick = () => { setPlaying(false); openEditor(); };
['tSide', 'tTac', 'tClean'].forEach(id => { $(id).onchange = () => newDemo(true); });
$('tReplay').onclick = () => { seek(0); setPlaying(true); };
$('tNew').onclick = () => newDemo(true);
$('jobList').onclick = e => { const li = e.target.closest('li[data-id]'); if (li) setFocus(+li.dataset.id); };
$('jobsAtk').onclick = () => { jobsTab = 0; jobsSig = ''; };
$('jobsDef').onclick = () => { jobsTab = 1; jobsSig = ''; };
$('jDefChk').onchange = () => { showDef = $('jDefChk').checked; };
cv.addEventListener('click', e => {             // click a player on the pitch to follow him
  if (!teach || !cur || !game) return;
  const rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) / rc.width * W, y = (e.clientY - rc.top) / rc.height * H;
  let best = null, bd = 1e9;
  [0, 1].forEach(sd => game.ts[sd].on.forEach(p => {
    const a = pos[p.id]; if (!a) return;
    const f = P(a.x, a.y, 0), hh = 30 * PZ + 3, dx = Math.abs(x - f.x), dy = f.y - y;
    if (dx < 7 * PZ + 3 && dy > -2 && dy < hh + 2) { const d = dx + Math.abs(dy - hh / 2) * 0.5; if (d < bd) { bd = d; best = p; } }
  }));
  if (best) setFocus(best.id); else if (focusId != null) setFocus(focusId);
});
$('tPrev').onclick = () => stepTo(-1);
$('tNext').onclick = () => stepTo(1);
$('tScrub').oninput = e => { if (!cur) return; setPlaying(false); seek(+e.target.value / 1000 * (cur.dur + 0.4)); };
$('view').onclick = () => { view = view === 'tv' ? 'high' : 'tv'; try { localStorage.setItem('soccer.view', view); } catch (e) { /* ignore */ } setCamera(); arenaImgs = null; renderAll(); };
$('lines').onclick = () => { linesOn = !linesOn; try { localStorage.setItem('soccer.lines', linesOn ? 'on' : 'off'); } catch (e) { /* ignore */ } renderAll(); };
$('full').onclick = () => { const el = $('courtwrap'); if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); };
$('speed').onchange = e => { speed = +e.target.value; };
$('sim').onclick = () => {
  if (game.over) return;
  if (cur) { while (logShown < cur.log.length) showEvent(cur.log[logShown++]); cur = null; }
  let r; while (!game.over && (r = game.step())) { cur = r; r.log.forEach(showEvent); }
  cur = null; placeKickoff(); endGame();
};
$('next').onclick = () => newGame(false);
$('newTeams').onclick = () => {
  const custom = teams && teams.some(t => t.custom), mg = teach ? stash.game : game, live = mg.log.length && !mg.over;
  if (custom ? !confirm(ET().confirmNew) : live && !confirm(lang === 'zh' ? '重新組隊會結束這場比賽，確定嗎？' : 'Make new teams and end this match?')) return;
  const wasTeach = teach; if (teach) leaveTeach();
  setPlaying(false); cur = null; newGame(true);
  if (wasTeach) enterTeach();
};
$('fmt').onchange = e => switchFormat(e.target.value);
$('fx').onclick = () => { fxOn = !fxOn; try { localStorage.setItem('soccer.fx', fxOn ? 'on' : 'off'); } catch (e) { /* ignore */ } $('fx').textContent = T('fx')(fxOn && canFilter); };
$('lang').onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; try { localStorage.setItem('soccer.lang', lang); } catch (e) { /* ignore */ } renderAll(); };
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'pane-' + b.dataset.tab));
  renderSide();
});
setInterval(() => { if (playing) renderSide(); }, 1000);
document.addEventListener('keydown', e => {
  if ($('editor').open) return;
  if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); $('play').click(); }
  if (teach && e.target === document.body && (e.code === 'ArrowRight' || e.code === 'ArrowLeft')) { e.preventDefault(); stepTo(e.code === 'ArrowRight' ? 1 : -1); }
});

const qs = new URLSearchParams(location.search);
if (qs.has('fmt') && FORMATS[qs.get('fmt')]) fmtKey = qs.get('fmt');
$('fmt').value = fmtKey;
if (qs.has('lang')) lang = qs.get('lang') === 'en' ? 'en' : 'zh';
newGame(false);
if (qs.has('speed')) { speed = +qs.get('speed'); $('speed').value = qs.get('speed'); }
if (qs.has('auto')) setPlaying(true);
if (qs.has('teach')) { enterTeach(); if (TACTICS[qs.get('teach')]) { $('tTac').value = qs.get('teach'); newDemo(true); } }
if (qs.has('warp')) { const n = +qs.get('warp') * 60; setPlaying(true); for (let i = 0; i < n; i++) { tick(1 / 60); if (cur) computePositions(speed / 60); } }
requestAnimationFrame(frame);
window.SOCCER_UI = { get game() { return game; }, get cur() { return cur; }, get pt() { return pt; }, get teams() { return teams; }, tick, computePositions, seek, stepTo, openEditor, enterTeach, leaveTeach, readTeams, stepsOf, jobsOf, jobAt, defJobAt, setFocus, get focusId() { return focusId; } };
})();
