/* =====================================================================
   SCHNEEKUGELN (Kachel in „Meine Welt“): 3D-Schneekugeln, vereist bis zum erreichten Ziel. Eine (Tanne) ist von Anfang an offen.
   Alle Ziele hängen am Üben und zählen erst ab dem ersten Start dieser Funktion (KG_ZIELE; S.kugel.base = Zählerstände von damals).
   Zustand: S.kugel = { base:{ziel-id: Zahl}, done:{id: Zeit = Ziel erreicht}, open:{id: Zeit = Eis weggewischt} } → Backup und Abgleich laufen mit S.
   Die selbst gebauten Kugeln (Bilder) liegen in einer eigenen Datenbank „dz_kugeln“ und kommen über kgBackup() mit in die Sicherungsdatei.
   Der 3D-Teil (vendor_kugel.js) steht als Text in der Seite und wird erst beim Öffnen gelesen; so startet die App nicht langsamer.
   Fotos: aus, bis Eltern sie unter „Funktionen“ einschalten (S.cfg.kgFoto). Zeitregeln gelten wie in jedem Bereich von „Meine Welt“.
   ===================================================================== */
const KG_DB = 'dz_kugeln' + SFX;
const kgTests = () => (S.tests || []).filter(t => t.score / t.total >= 2 / 3 && t.ts > (S.kugel.start || 0)).length;
const KG_ZIELE = [
  { id: 'tanne', motiv: 'tanne', ring: 'gold', sockel: 'nussbaum', text: 'Frohes Fest', von: 0, ziel: 'Diese Kugel gehört dir schon.' },
  { id: 'schneemann', motiv: 'schneemann', ring: 'silber', sockel: 'blau', text: 'Winterzauber', von: 25, n: () => S.stats.c, ziel: 'Löse 25 Aufgaben gleich beim ersten Versuch' },
  { id: 'fuchs', motiv: 'fuchs', ring: 'schwarz', sockel: 'marmor', flocken: 'sterne', text: 'Schlauer Fuchs', von: 3, n: () => S.stats.blocks, ziel: 'Schaffe 3 Stufen in „Meine Hefte“' },
  { id: 'leuchtturm', motiv: 'leuchtturm', ring: 'silber', sockel: 'eiche', text: 'Fehler-Finder', von: 5, n: () => S.stats.fixed, ziel: 'Verbessere 5 Aufgaben aus dem Fehler-Heft' },
  { id: 'haus', motiv: 'haus', ring: 'kupfer', sockel: 'nussbaum', text: 'Drangeblieben', von: 3, n: () => S.stats.goalDays, ziel: 'Erreiche an 3 Tagen dein Tagesziel' },
  { id: 'flugzeug', motiv: 'flugzeug', ring: 'rot', sockel: 'marmor', text: 'Test-Profi', von: 1, n: kgTests, roh: 1, ziel: 'Schaffe einen Mini-Test mit mindestens 10 von 15' },
  { id: 'ballon', motiv: 'ballon', ring: 'kupfer', sockel: 'gruen', flocken: 'gold', text: 'Hoch hinaus', von: 100, n: () => S.stats.c, ziel: 'Löse 100 Aufgaben gleich beim ersten Versuch' },
  { id: 'koffer', motiv: 'koffer', ring: 'gold', sockel: 'eiche', flocken: 'konfetti', text: 'Alles geschafft', von: 1, n: () => S.stats.decks, ziel: 'Löse alle 30 Aufgaben einer Gruppe' },
  { id: 'malen', von: 50, n: () => S.stats.c, ziel: 'Eigene Figur malen: Löse 50 Aufgaben gleich beim ersten Versuch' },
  { id: 'foto', von: 150, n: () => S.stats.c, ziel: 'Eigenes Foto: Löse 150 Aufgaben gleich beim ersten Versuch' }
];
function kgS() {
  const k = isObj(S.kugel) ? S.kugel : (S.kugel = {});
  ['base', 'done', 'open'].forEach(x => { if (!isObj(k[x])) k[x] = {}; });
  if (!k.start) k.start = Date.now();
  if (!k.open.tanne) k.done.tanne = k.open.tanne = k.start;
  KG_ZIELE.forEach(z => { if (z.n && !z.roh && k.base[z.id] === undefined) k.base[z.id] = z.n() || 0; });
  return k;
}
const kgStand = z => { const k = kgS(); return !z.n || k.done[z.id] ? z.von : Math.max(0, Math.min(z.von, (z.n() || 0) - (z.roh ? 0 : k.base[z.id]))); };
const kgFiguren = () => KG_ZIELE.filter(z => z.motiv);
const kgReif = () => kgFiguren().filter(z => kgS().done[z.id] && !kgS().open[z.id]);
function kgCheck() {
  const neu = !isObj(S.kugel) || !S.kugel.start, k = kgS(); let ch = neu;
  KG_ZIELE.forEach(z => {
    if (k.done[z.id] || kgStand(z) < z.von) return;
    k.done[z.id] = Date.now(); ch = true;
    if (z.motiv) toast('❄️', '<b>Geschafft!</b> Eine Schneekugel taut auf. Du findest sie in „Meine Welt“.');
    else if (z.id === 'malen') toast('❄️', '<b>Geschafft!</b> Du kannst jetzt eigene Figuren für deine Schneekugeln malen.');
    else if (S.cfg.kgFoto) toast('❄️', '<b>Geschafft!</b> Du kannst jetzt eigene Fotos in deine Schneekugeln setzen.');
  });
  if (ch) save();
}

/* ---------- 3D-Teil laden (einmal, beim ersten Öffnen) ---------- */
function kgLade() {
  if (!window.Schneekugel) { const t = document.getElementById('kugelSrc'); if (!t) return null; const s = document.createElement('script'); s.textContent = t.textContent; document.head.appendChild(s); s.remove(); }
  return window.Schneekugel || null;
}
let kgLay = null;
function kgZu() { const l = kgLay; if (!l) return; kgLay = null; document.body.classList.remove('kg-on'); try { window.Schneekugel.schliessen(); } catch (e) { } l.remove(); }
function kgAuf() {
  if (!$('#kgHost')) return kgZu();                       // Bereich ist gerade gesperrt oder die Zeit ist um
  if (kgLay) return;
  const SK = kgLade(); if (!SK) return;
  const lay = kgLay = document.createElement('div'); lay.className = 'kg-lay'; document.body.appendChild(lay); document.body.classList.add('kg-on');
  const k = kgS();
  SK.oeffnen({
    ziel: lay, speicher: KG_DB, ohneFoto: !S.cfg.kgFoto,
    aufgaben: KG_ZIELE.filter(z => z.id !== 'foto' || S.cfg.kgFoto).map(z => ({ id: z.id, motiv: z.motiv, ring: z.ring, sockel: z.sockel, flocken: z.flocken, text: z.text, ziel: z.ziel, von: z.von, stand: kgStand(z), erreicht: ADMIN || !!k.done[z.id], offen: !!k.open[z.id] })),
    onFrei: id => { const q = kgS(); q.done[id] = q.done[id] || Date.now(); q.open[id] = Date.now(); save(); },
    onSchliessen: () => { if (kgLay !== lay) return; kgZu(); ACT.back('rewards'); }
  }).catch(e => { console.error(e); });
}

/* ---------- Selbst gebaute Kugeln in der Sicherungsdatei ---------- */
async function kgBackup() { try { const SK = kgLade(); if (!SK) return null; const d = await SK.sichern(KG_DB); return d.kugeln.length ? d : null; } catch (e) { return null; } }
async function kgRestore(txt) { try { const o = JSON.parse(txt); if (o && o.kugelBilder) { const SK = kgLade(); if (SK) await SK.wiederherstellen(o.kugelBilder, KG_DB); } } catch (e) { console.error(e); } }

const KG_ART = '<svg viewBox="0 0 64 52" aria-hidden="true" focusable="false"><path d="M17 43h30l4 6H13Z" fill="#8e5962" stroke="#52676c" stroke-width="2.6" stroke-linejoin="round"/><circle cx="32" cy="23" r="20" fill="#e3eef0" stroke="#52676c" stroke-width="2.6"/><path d="M14.500 33c5-4 11-1 17-2s12-3 18 1a20 20 0 0 1-35 1Z" fill="#fff"/><path d="m32 9 9 13h-5l7 10H21l7-10h-5Z" fill="#7da58a" stroke="#52676c" stroke-width="2.200" stroke-linejoin="round"/><g fill="#fff"><circle cx="20" cy="16" r="1.800"/><circle cx="44" cy="14" r="1.800"/><circle cx="47" cy="24" r="1.600"/><circle cx="17" cy="25" r="1.600"/></g></svg>';
const kgSub = () => { const n = kgReif().length; return n ? (n === 1 ? 'Eine Kugel taut auf!' : `${n} Kugeln tauen auf!`) : `${kgFiguren().filter(z => kgS().open[z.id]).length} von ${kgFiguren().length} frei`; };
registerFeature({
  id: 'kugel', title: 'Schneekugeln', group: 'world', order: 40, view: 'kugel', sub: kgSub, check: kgCheck, leave: kgZu, after: kgAuf,
  views: { kugel: () => topBar('Schneekugeln', 'rewards') + '<div id="kgHost" class="card"><p class="mute">Die Schneekugeln werden geholt …</p></div>' },
  acts: { kgFotoT: () => { S.cfg.kgFoto = !S.cfg.kgFoto; save(); render(); } }
});
DZ_LABEL.kugel = 'Schneekugeln';
