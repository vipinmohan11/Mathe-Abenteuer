/* =====================================================================
   BONBON-LISTE (in Meine Welt, nur vom 04.12. bis 10.12.2026): 40 Komplimente für die Adventskalender-Bonbons der Klasse.
   Jede Zeile hat ein Häkchen („erledigt“). Ab dem 11.12.2026 (Gerätedatum) ist die Kachel weg.
   Zählt NICHT zur Nutzungszeit und ist nie gesperrt: 'bonbon' steht in HW_FREE (feat_zeit.js).
   Zustand bewusst getrennt vom Spielstand: localStorage 'dz_bonbon_2026' = { '0': true, … } (keine Münzen, kein Sync).
   ===================================================================== */
const BB_KEY = 'dz_bonbon_2026', BB_LAST = '2026-12-10';
const BB_LIST = [
  'Du hast ein Herz so warm wie heißer Kakao.', 'Dein Lachen ist ansteckend – einfach toll!', 'Du bist ein richtig guter Freund.', 'Du leuchtest heller als jede Adventskerze.',
  'Du bist mutig, auch wenn etwas schwierig ist.', 'Deine Ideen sind einfach genial.', 'Mit dir macht alles mehr Spaß.', 'Du bist hilfsbereit – das merkt jeder.',
  'Du bist einzigartig, wie eine Schneeflocke.', 'Du hast eine tolle Fantasie.', 'Du kannst super gut zuhören.', 'Du bist süßer als jedes Plätzchen.',
  'Du gibst niemals auf – stark!', 'Du bist ein echter Sonnenschein, auch im Winter.', 'Du bist freundlich zu allen – das ist etwas Besonderes.', 'Du bist richtig clever.',
  'Deine gute Laune macht alle froh.', 'Du bist ein Stern in unserer Klasse.', 'Du bist kreativ und voller Ideen.', 'Du teilst gerne – das ist wunderbar.',
  'Du bist ehrlich, und darauf kann man sich verlassen.', 'Du bist ein echtes Geschenk für deine Freunde.', 'Du bist neugierig und lernst schnell.', 'Du hast ein großes Herz.',
  'Du bringst andere zum Lachen.', 'Du bist geduldig – das kann nicht jeder.', 'Du funkelst wie der Weihnachtsbaum.', 'Du bist ein tolles Teammitglied.',
  'Du bist stärker, als du denkst.', 'Du bist witzig und klug zugleich.', 'Du tröstest andere, wenn sie traurig sind.', 'Du hast tolle Ideen beim Spielen.',
  'Du bist aufmerksam und nett.', 'Du bist mutig genug, Neues auszuprobieren.', 'Du machst die Welt ein bisschen schöner.', 'Du bist so wertvoll wie ein Schatz.',
  'Du bist fleißig und gibst dir Mühe.', 'Du bist ein echter Weihnachtsengel.', 'Du bist großartig, genau so wie du bist.', 'Du bist wunderbar – frohe Adventszeit!'
];
const bbActive = () => ymd() <= BB_LAST;
const bbGet = () => { try { return JSON.parse(localStorage.getItem(BB_KEY) || '{}') || {}; } catch (e) { return {}; } };
const bbSet = d => { try { localStorage.setItem(BB_KEY, JSON.stringify(d)); } catch (e) { } };
const bbDone = () => Object.keys(bbGet()).filter(k => bbGet()[k]).length;
const BB_ART = '<svg viewBox="0 0 64 52" aria-hidden="true" focusable="false"><path d="M14 26 3 16v20Z" fill="#e9d9da" stroke="#52676c" stroke-width="2.6" stroke-linejoin="round"/><path d="M50 26l11-10v20Z" fill="#e9d9da" stroke="#52676c" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="32" cy="26" rx="19" ry="13" fill="#f1e4b6" stroke="#52676c" stroke-width="2.6"/><path d="M22 15c4 6 4 16 0 22M32 13c4 7 4 19 0 26M42 15c4 6 4 16 0 22" fill="none" stroke="#8e5962" stroke-width="2.4" stroke-linecap="round"/></svg>';
const bbTile = cls => dzTile({ cls, html: BB_ART, title: 'Bonbon-Liste', sub: `${bbDone()} von ${BB_LIST.length} erledigt`, act: 'bonbon' });

VIEWS.bonbon = () => {
  if (!bbActive()) return topBar('Bonbon-Liste', 'rewards') + `<div class="card"><p>Die Bonbon-Liste ist vorbei. Frohe Adventszeit!</p></div>`;
  const d = bbGet(), n = bbDone();
  return topBar('Bonbon-Liste', 'rewards') +
    dzHero('Adventskalender', '🍬 Bonbon-Komplimente', `${n} von ${BB_LIST.length} erledigt. Tippe eine Zeile an, wenn das Bonbon fertig ist.`, '', 'sm') +
    `<ol class="bb-list">${BB_LIST.map((t, i) => `<li><button class="bb-row${d[i] ? ' on' : ''}" data-act="bbTog" data-arg="${i}" role="checkbox" aria-checked="${d[i] ? 'true' : 'false'}"><span class="bb-box">${d[i] ? '✓' : ''}</span><span class="bb-n">${i + 1}.</span><span class="bb-t">${esc(t)}</span></button></li>`).join('')}</ol>` +
    `<p class="bb-note">Diese Liste verschwindet am 11.12. von selbst. Sie zählt nicht zur Zeit.</p>`;
};
Object.assign(ACT, {
  bonbon: () => go('bonbon'),
  bbTog: a => { const d = bbGet(), i = +a; if (d[i]) delete d[i]; else d[i] = true; bbSet(d); render(); }
});
DZ_LABEL.bonbon = 'Bonbon-Liste';
