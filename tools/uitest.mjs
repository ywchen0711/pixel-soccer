// node tools/uitest.mjs — drives the page in headless Chrome: the team editor, the tactics board and matches with edited teams
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
const page = await browser.newPage(); await page.setViewport({ width: 1440, height: 900 });
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && !m.text().includes('404') && errs.push(m.text()));
page.on('dialog', d => d.accept());
await page.setRequestInterception(true);
page.on('request', req => { const u = new URL(req.url()); if (u.hostname !== 'local.test') return req.respond({ status: 404, body: '' });
  const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return req.respond({ status: 404, body: '' });
  req.respond({ status: 200, body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] }); });
await page.goto('http://local.test/index.html?lang=zh');
await new Promise(r => setTimeout(r, 800));
const ev = (f, ...a) => page.evaluate(f, ...a);
const wait = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };

// 1. a match is running; switch to the tactics board and back: the match is where we left it
await ev(() => { document.getElementById('speed').value = '60'; document.getElementById('speed').dispatchEvent(new Event('change')); document.getElementById('play').click(); });
await wait(1500);
const before = await ev(() => ({ clock: SOCCER_UI.game.clock, log: SOCCER_UI.game.log.length }));
await ev(() => document.getElementById('mode').click());
await wait(300);
let st = await ev(() => ({ teach: !document.getElementById('teach').hidden, speed: document.getElementById('speed').value, tac: SOCCER_UI.cur && SOCCER_UI.cur.tac, board: document.getElementById('board').hidden }));
ok(st.teach && st.speed === '1' && st.board, 'tactics board opens at 1x with the scoreboard hidden (' + JSON.stringify(st) + ')');
for (const tac of ['build', 'tiki', 'wing', 'cutback', 'overlap', 'through', 'onetwo', 'long', 'counter', 'switch', 'dribble', 'corner', 'freekick', 'penalty']) {
  const r = await ev(t => { const s = document.getElementById('tTac'); s.value = t; s.dispatchEvent(new Event('change')); const c = SOCCER_UI.cur, L = SOCCER_UI.stepsOf(c);
    SOCCER_UI.seek(c.dur + 0.4); return { tac: c.tac, steps: L.filter(o => o.n).length, goal: L.some(o => o.cls === 'res'), last: L[L.length - 1].text }; }, tac);
  ok(r.tac === tac && r.steps >= 1 && r.goal, 'tactic ' + tac + ': ' + r.steps + ' steps, ends "' + r.last + '"');
  // everyone on both teams has a job at every moment, and the attackers' list is shown
  const j = await ev(() => {
    const c = SOCCER_UI.cur, U = SOCCER_UI, miss = [], kinds = new Set();
    for (let t = 0; t <= c.dur; t += 0.5) {
      U.seek(t);
      [0, 1].forEach(s => U.game.ts[s].on.forEach(p => { const r = s === c.off ? U.jobAt(c, p.id) : U.defJobAt(c, p.id); if (!r) miss.push(s + ':' + p.num + '@' + t); else if (s === c.off) kinds.add(r.j.key); }));
    }
    U.seek(c.dur * 0.5);
    return { miss: miss.slice(0, 5), kinds: [...kinds].join(' '), rows: document.querySelectorAll('#jobList li[data-id]').length, n: U.game.ts[c.off].on.length };
  });
  ok(!j.miss.length && j.rows === j.n, '  every player has a job (' + j.rows + ' listed): ' + j.kinds + (j.miss.length ? ' MISSING ' + j.miss.join(',') : ''));
}
// click a player in the list: he is followed, and his caption names him
const fc = await ev(() => { const li = document.querySelector('#jobList li[data-id]'); li.click(); return { id: +li.dataset.id, f: SOCCER_UI.focusId }; });
ok(fc.id === fc.f, 'clicking a player in the job list follows him');
await ev(() => SOCCER_UI.setFocus(SOCCER_UI.focusId));
// step forward and back
const sb = await ev(() => { const s = document.getElementById('tTac'); s.value = 'through'; s.dispatchEvent(new Event('change')); SOCCER_UI.seek(0); const a = []; for (let i = 0; i < 4; i++) { SOCCER_UI.stepTo(1); a.push(+SOCCER_UI.pt.toFixed(2)); } SOCCER_UI.stepTo(-1); a.push(+SOCCER_UI.pt.toFixed(2)); return a; });
ok(sb[1] > sb[0] && sb[2] > sb[1] && sb[4] < sb[3], 'step buttons move through the play: ' + sb.join(' → '));
// real mode, both sides
const real = await ev(() => { const c = document.getElementById('tClean'); c.value = '1'; c.dispatchEvent(new Event('change')); const s = document.getElementById('tSide'); s.value = '1'; s.dispatchEvent(new Event('change')); return { off: SOCCER_UI.cur.off, dir: SOCCER_UI.cur.period }; });
ok(real.off === 1, 'the other team can attack (' + JSON.stringify(real) + ')');
await ev(() => document.getElementById('mode').click());
await wait(200);
const after = await ev(() => ({ clock: SOCCER_UI.game.clock, log: SOCCER_UI.game.log.length, teach: !document.getElementById('teach').hidden }));
ok(!after.teach && after.clock === before.clock && after.log === before.log, 'back to the match where it was (' + JSON.stringify([before, after]) + ')');

// 2. the editor: rename, renumber, move a player into another position, drag a spot, add a player, apply
await ev(() => document.getElementById('edit').click());
await wait(200);
const edOpen = await ev(() => document.getElementById('editor').open);
ok(edOpen, 'editor opens');
await ev(() => {
  const set = (id, v, evn) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event(evn || 'input')); };
  set('eName', '小飛俠'); set('eCity', '大安國小'); set('eMain', '#118833');
  set('eForm', '3-5-2', 'change');
  set('pName', '王大明'); set('pNum', '23');
  document.getElementById('eAdd').click();
  set('pName', '李小華'); set('pNum', '77');
});
// pick the striker's position on the pitch, then the new player in the list
const lineup = await page.$('#edPitch');
const box = await lineup.boundingBox();
const spot = await ev(() => { const c = document.getElementById('edPitch'); return { w: c.width, h: c.height }; });
// the last slot is a forward of 3-5-2; find its dot by scanning slot positions through the page's own helpers is not exposed, so click where 3-5-2's first forward stands
const fw = await ev(() => { const F = SOCCER.FORMATS['11v11'], s = SOCCER.parseForm('3-5-2')[9], sp = SOCCER.slotSpot(s), c = document.getElementById('edPitch'), m = 16, sx = (c.width - 2 * m) / F.L, sy = (c.height - 2 * m) / F.W;
  return [m + sp[0] * F.L * sx, m + (F.W / 2 + sp[1] * F.W / 2 * 0.9) * sy]; });
const px = box.x + fw[0] * box.width / spot.w, py = box.y + fw[1] * box.height / spot.h;
await page.mouse.click(px, py);
await wait(100);
await ev(() => { const rows = document.querySelectorAll('#eList tr[data-i]'); rows[rows.length - 1].click(); });
// drag the left centre-back somewhere new
const cb = await ev(() => { const F = SOCCER.FORMATS['11v11'], s = SOCCER.parseForm('3-5-2')[1], sp = SOCCER.slotSpot(s), c = document.getElementById('edPitch'), m = 16, sx = (c.width - 2 * m) / F.L, sy = (c.height - 2 * m) / F.W;
  return [m + sp[0] * F.L * sx, m + (F.W / 2 + sp[1] * F.W / 2 * 0.9) * sy]; });
await page.mouse.move(box.x + cb[0] * box.width / spot.w, box.y + cb[1] * box.height / spot.h);
await page.mouse.down(); await page.mouse.move(box.x + cb[0] * box.width / spot.w + 60, box.y + cb[1] * box.height / spot.h + 30, { steps: 5 }); await page.mouse.up();
await page.screenshot({ path: process.argv[2] || 'C:/Users/ywche/AppData/Local/Temp/claude/s/408432947252/scratchpad/ed2.png' });
const draft = await ev(() => document.getElementById('eList').innerText);
await ev(() => document.getElementById('eApply').click());
await wait(300);
const T0 = await ev(() => { const t = SOCCER_UI.teams[0]; return { name: t.name.zh, city: t.city.zh, main: t.main, form: t.form, custom: t.custom, spots: t.spots && t.spots[1], gk: t.roster[0].name.zh + '#' + t.roster[0].num, fw: t.roster[9].name.zh + ':' + t.roster[9].pos, stars: SOCCER_UI.teams.map(x => x.roster.filter(p => p.star).length) }; });
ok(T0.name === '小飛俠' && T0.city === '大安國小' && T0.main === '#118833' && T0.form === '3-5-2' && T0.custom, 'team edits applied: ' + JSON.stringify(T0));
ok(T0.gk === '王大明#23' && T0.fw === '李小華:FW', 'new player moved into the forward position, renamed keeper kept');
ok(T0.spots && Math.abs(T0.spots[0] - 0.2) > 0.01, 'dragged position saved: ' + JSON.stringify(T0.spots));
// a whole match with the edited teams, then reload: the teams come back from storage
await ev(() => document.getElementById('sim').click());
const fin = await ev(() => ({ over: SOCCER_UI.game.over, score: SOCCER_UI.game.score, rec: SOCCER_UI.teams[0].W + SOCCER_UI.teams[0].D + SOCCER_UI.teams[0].L }));
ok(fin.over && fin.rec === 1, 'match with edited teams finishes: ' + JSON.stringify(fin));
await page.reload(); await wait(800);
const back = await ev(() => ({ name: SOCCER_UI.teams[0].name.zh, n: SOCCER_UI.teams[0].roster.length, stars: SOCCER_UI.teams.map(x => x.roster.filter(p => p.star).length), ids: new Set(SOCCER_UI.teams.flatMap(t => t.roster.map(p => p.id))).size === SOCCER_UI.teams.reduce((a, t) => a + t.roster.length, 0) }));
ok(back.name === '小飛俠' && back.n === 19 && back.ids, 'edited teams saved and reloaded, ids unique: ' + JSON.stringify(back));

// 3. export → import round trip, and a hostile file
const rt = await ev(() => {
  SOCCER_UI.openEditor();
  let blob = null; const orig = URL.createObjectURL; URL.createObjectURL = b => { blob = b; return 'data:,'; };
  const ck = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {}; document.getElementById('eExport').click(); URL.createObjectURL = orig; HTMLAnchorElement.prototype.click = ck;
  return blob.text();
});
const data = JSON.parse(rt);
ok(data.app === 'pixel-soccer' && data.teams[0].roster.length === 19 && data.teams[0].roster[0].lk, 'export has both teams and every look');
const imp = await ev(d => { const t = SOCCER_UI.readTeams(d, '11v11'); return { name: t[0].name.zh, n: t[0].roster.length, form: t[0].form, spot: t[0].spots && t[0].spots[1] }; }, data);
ok(imp.name === '小飛俠' && imp.n === 19 && imp.form === '3-5-2', 'import reads it back: ' + JSON.stringify(imp));
const bad = await ev(() => { const t = SOCCER_UI.readTeams({ app: 'pixel-soccer', teams: [{ name: '<img src=x onerror=alert(1)>', main: 'red;}', form: '9-9-9', roster: [{ name: { zh: '<b>x</b>' }, num: 'abc', r: { pac: 1e9 }, pos: 'XX', lk: { style: 'evil', boots: 'url(x)' } }] }, { roster: 'nope' }] }, '11v11');
  return { main: t[0].main, form: t[0].form, num: t[0].roster[0].num, pac: t[0].roster[0].r.pac, pos: t[0].roster[0].pos, style: t[0].roster[0].lk.style, boots: t[0].roster[0].lk.boots, n2: t[1].roster.length }; });
ok(bad.main === '#2a5bd7' && bad.form === '4-3-3' && bad.num === 0 && bad.pac === 99 && bad.pos === 'GK' && bad.style === 'short' && bad.boots === '#202020' && bad.n2 === 0, 'a bad file is cleaned up: ' + JSON.stringify(bad));
const xss = await ev(() => { SOCCER_UI.openEditor(SOCCER_UI.readTeams({ app: 'pixel-soccer', teams: [{ name: '<img src=x onerror=window.__x=1>', roster: Array.from({ length: 11 }, () => ({ name: '<img src=x onerror=window.__x=1>' })) }, { roster: Array.from({ length: 11 }, () => ({ name: 'b' })) }] }, '11v11'));
  document.getElementById('eApply').click(); return new Promise(r => setTimeout(() => r(!!window.__x), 300)); });
ok(!xss, 'names from a file are shown as text, never run');
await ev(() => { document.getElementById('play').click(); });
await wait(1500);

// 4. every format: tactics board and a full simulated match
for (const f of ['9v9', '7v7', '6v6', '5v5']) {
  const r = await ev(f => { const s = document.getElementById('fmt'); s.value = f; s.dispatchEvent(new Event('change')); document.getElementById('mode').click();
    const n = [...document.getElementById('tTac').options].map(o => o.value); const c = SOCCER_UI.cur; SOCCER_UI.seek(c.dur / 2);
    document.getElementById('view').click(); document.getElementById('mode').click(); document.getElementById('sim').click(); return { tacs: n.length, buildout: n.includes('buildout'), over: SOCCER_UI.game.over }; }, f);
  ok(r.over, f + ': ' + r.tacs + ' tactics on the board (build-out ' + r.buildout + '), match finished');
}
await wait(500);
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
await browser.close();
console.log(fails ? fails + ' FAILED' : 'all passed');
process.exit(fails ? 1 : 0);
