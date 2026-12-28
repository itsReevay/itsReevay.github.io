{
const $ = id => document.getElementById(id), all = q => [...document.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* Language. English sits in the HTML, Arabic beside it in data-ar. */
let ar = false;
const L = (en, a) => ar ? a : en;
const redraw = [];
all('[data-ar]').forEach(e => e.dataset.en = e.innerHTML);
const speak = on => {
  ar = on;
  document.documentElement.lang = on ? 'ar' : 'en';
  document.documentElement.dir = on ? 'rtl' : 'ltr';
  all('[data-ar]').forEach(e => e.innerHTML = on ? e.dataset.ar : e.dataset.en);
  $('lang').textContent = on ? 'English' : 'عربي';
  $('lang').lang = on ? 'en' : 'ar';
  try { localStorage.setItem('lang', on ? 'ar' : 'en'); } catch (e) {}
  redraw.forEach(f => f());
};
$('lang').onclick = () => speak(!ar);

/* 1. The wall. Each row repeats one motif in two colourings. One tile breaks the rule. */
const ROWS = [['arch', 'RYW', 'BYW', 'G'], ['lozenge', 'YRW', 'GRW', 'B'], ['girl', 'BRY', 'GRY', 'R'], ['tri', 'RWK', 'BWK', 'Y'], ['feather', 'GYW', 'RYW', 'B'], ['star', 'BYW', 'RYW', 'G'], ['comb', 'RKW', 'GKW', 'Y'], ['net', 'YBW', 'YGW', 'R'], ['corner', 'BYW', 'RYW', 'G']];
const TURNS = { arch: 180, girl: 180, feather: 180, corner: 90, comb: 180 };
const wall = $('wall'), panel = $('panel');
let odd, shift = 0, cells = [], cols, born, done;
const paintCell = (c, wrong) => {
  const [m, x, y, s] = ROWS[(c.r + shift) % ROWS.length];
  const turn = wrong && TURNS[m];
  c.el.innerHTML = tile(m, (c.c + (wrong && !turn ? 1 : 0)) % 2 ? y : x, turn || 0, s);
};
const build = () => {
  const w = document.documentElement.clientWidth;
  cols = w < 700 ? 6 : w < 1000 ? 10 : 14;
  const size = w / cols, pw = w < 700 ? 6 : w < 1000 ? 8 : 8, pc = w < 700 ? 0 : 1;
  cells.forEach(c => c.el.remove()); cells = [];
  wall.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
  wall.style.gridAutoRows = size + 'px';
  panel.style.gridArea = 'auto';
  panel.firstElementChild.style.width = pw * size + 'px';
  const ph = Math.ceil((panel.firstElementChild.offsetHeight + 4) / size);
  panel.firstElementChild.style.width = '';
  const rows = Math.max(ph + (w < 700 ? 5 : 2), Math.floor((innerHeight - 52) / size));
  const pr = 1;
  panel.style.gridArea = `${pr + 1} / ${pc + 1} / span ${ph} / span ${pw}`;
  const frag = document.createDocumentFragment();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (r >= pr && r < pr + ph && c >= pc && c < pc + pw) continue;
    const el = document.createElement('button');
    el.type = 'button'; el.className = 't'; el.tabIndex = -1;
    el.style.gridArea = `${r + 1} / ${c + 1}`;
    const cell = { r, c, el }; el.cell = cell; cells.push(cell); frag.append(el);
  }
  wall.append(frag);
  if (cells[0]) cells[0].el.tabIndex = 0;
  hide();
};
const label = () => cells.forEach(c => c.el.setAttribute('aria-label', L(`Tile, row ${c.r + 1}, column ${c.c + 1}`, `قطعة، صف ${c.r + 1}، عمود ${c.c + 1}`)));
const hide = () => {
  const has = (r, c) => cells.some(k => k.r === r && k.c === c);
  const ok = cells.filter(k => k.r > 0 && has(k.r, k.c - 1) && has(k.r, k.c + 1) && has(k.r, k.c - 2 < 0 ? k.c + 2 : k.c - 2));
  const near = ok.filter(k => k.el.offsetTop + k.el.offsetHeight < innerHeight - 40);
  const pool = near.length > 3 ? near : ok;
  odd = pool[Math.floor(Math.random() * pool.length)] || cells[5];
  cells.forEach(k => { k.el.classList.remove('yes', 'pop'); paintCell(k, k === odd); });
  label(); done = false; born = Date.now(); tell();
};
let took = 0, shown = false;
const tell = () => {
  $('say').textContent = !done ? L('One tile on this wall is painted wrong. Can you find it?', 'في هذا الجدار قطعة مرسومة غلط. تقدر تلقاها؟')
    : shown ? L('There it is, repainted now. Rasd does this with logins.', 'هذي هي، وانصلحت الحين. رصد يسوي نفس الشي مع عمليات الدخول.')
    : L(`Found it in ${took} second${took > 1 ? 's' : ''}. Rasd does this with logins.`, `لقيتها في ${took === 1 ? 'ثانية' : took === 2 ? 'ثانيتين' : took < 11 ? took + ' ثواني' : took + ' ثانية'}. رصد يسوي نفس الشي مع عمليات الدخول.`);
  $('show').hidden = done; $('again').hidden = !done;
};
const solve = byHelp => {
  if (done) return;
  done = true; shown = byHelp; took = Math.max(1, Math.round((Date.now() - born) / 1000));
  odd.el.classList.add('yes'); tell();
  const from = shift; shift = (shift + 2) % ROWS.length;
  cells.forEach(k => setTimeout(() => {
    if (!done) return;
    k.el.classList.add('pop'); setTimeout(() => done && paintCell(k), calm ? 0 : 190);
    if (k === odd) setTimeout(() => k.el.classList.remove('yes'), 900);
  }, (calm ? 0 : 700) + Math.hypot(k.r - odd.r, k.c - odd.c) * (calm ? 0 : 75)));
};
wall.addEventListener('click', e => {
  const t = e.target.closest('.t'); if (!t || done) return;
  if (t.cell === odd) return solve(false);
  t.classList.remove('no'); void t.offsetWidth; t.classList.add('no');
});
wall.addEventListener('keydown', e => {
  const t = e.target.closest('.t'), d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, ar ? 1 : -1], ArrowRight: [0, ar ? -1 : 1] }[e.key];
  if (!t || !d) return; e.preventDefault();
  let { r, c } = t.cell, n;
  for (let i = 0; i < 12 && !n; i++) { r += d[0]; c += d[1]; n = cells.find(k => k.r === r && k.c === c); }
  if (n) { t.tabIndex = -1; n.el.tabIndex = 0; n.el.focus(); }
});
$('show').onclick = () => { odd.el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); setTimeout(() => solve(true), calm ? 0 : 450); };
$('again').onclick = hide;
let lastW = 0;
const refit = () => { if (document.documentElement.clientWidth !== lastW) { lastW = document.documentElement.clientWidth; build(); $('village').setAttribute('viewBox', lastW < 700 ? '775 0 320 640' : '0 0 1200 640'); } };
addEventListener('resize', refit);
redraw.push(() => { lastW = 0; refit(); });
if (document.fonts) document.fonts.ready.then(() => { lastW = 0; refit(); });

/* Bands between rooms */
const strip = (m, cs, w = 100) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cs.length * 100} 100" width="${cs.length * w}" height="${w}">${cs.map((c, i) => at(i * 100, 0, 100, m, c)).join('')}</svg>`)}")`;
[['tri', ['RYB', 'GYB']], ['lozenge', ['BYW', 'RYW']], ['net', ['RYW', 'GYW']], ['arch', ['RYW', 'BYW']], ['tri', ['BWR', 'YWR']]].forEach((x, i) => all('.stairs li')[i].style.setProperty('--course', strip(x[0], x[1], 36)));
all('.band').forEach(b => {
  b.style.backgroundImage = strip(b.dataset.m, b.dataset.c.split(','));
});

/* 2. Mawhiba: towers as tall as the scores (400 units = 880 points) */
const towers = () => {
  const base = 480, h = s => s / 880 * 400, tx = (x, y, s, w, t, f = C.K, a = 'middle') => `<text x="${x}" y="${y}" font-family="${w > 700 ? 'Kufam' : 'Readex Pro'}" font-size="${s}" font-weight="${w}" text-anchor="${a}" fill="${f}">${t}</text>`;
  const bands = [{ at: .22, m: 'tri', c: ['RYB', 'GYB'], n: 4 }, { at: .56, m: 'lozenge', c: ['BYW', 'RYW'], n: 4 }, { at: .93, m: 'arch', c: ['GRW', 'BRW'], n: 5 }];
  $('towers').innerHTML = `<circle cx="318" cy="150" r="88" fill="${C.W}"/>
  <path d="M-10 480V330L70 270L150 322L250 236L340 316L430 262L520 330L600 276L650 312V480Z" fill="#e28a12"/><path d="M-10 480V400L90 346L190 402L300 340L420 408L540 352L650 402V480Z" fill="#c9600f"/>
  <path d="M0 80H640" stroke="${C.K}" stroke-width="3" stroke-dasharray="3 9"/>
  ${tower(86, base, 176, h(720), { bands, win: [[.32, .5], [.68, .5], [.5, .82]], door: C.G, wall: '#d9b98f', dark: '#7d5a3a' })}
  ${tower(378, base, 176, h(700), { bands: bands.map((b, i) => ({ ...b, m: ['lozenge', 'tri', 'girl'][i], c: [['YRW', 'GRW'], ['BWR', 'YWR'], ['RBY', 'GBY']][i] })), win: [[.32, .5], [.68, .5], [.5, .82]], door: C.R, wall: '#d9b98f', dark: '#7d5a3a' })}
  <path d="M-10 480H650V540H-10Z" fill="${C.K}"/>
  ${[[705, C.R, L('top 2%', 'أعلى 2%')], [500, C.B, L('average', 'المتوسط')]].map(([v, f, t]) => { const y = base - h(v); return `<path d="M10 ${y}H292" stroke="${f}" stroke-width="5"/><path d="M0 ${y - 30}H92V${y + 30}H0Z" fill="${f}"/>${tx(46, y - 4, 26, 700, v, C.W)}${tx(46, y + 20, 20, 600, t, C.W)}`; }).join('')}
  ${tx(174, base - h(720) - 34, 50, 900, '720')}${tx(466, base - h(700) - 34, 50, 900, '700')}
  ${tx(320, 66, 25, 600, L('880, full mark', '880 الدرجة الكاملة'))}
  ${tx(174, 519, 25, 600, L('Grade 6, 2016', 'سادس ابتدائي 2016'), C.W)}${tx(466, 519, 25, 600, L('Grade 9, 2019', 'ثالث متوسط 2019'), C.W)}`;
};

/* Pattern puzzles */
const PZ = [
  { g: (r, c) => [['arch', 'lozenge', 'tri'][r], ['RYW', 'BYW', 'GYW'][c], 0], o: [['tri', 'BYW'], ['lozenge', 'GYW'], ['tri', 'GYW'], ['arch', 'GYW']], a: 2, en: 'Each row keeps its shape and each column keeps its color.', ar: 'كل صف يحافظ على شكله، وكل عمود يحافظ على لونه.' },
  { g: (r, c) => ['corner', ['RYW', 'BYW', 'GYW'][r], 90 * ((r + c) % 4)], o: [['corner', 'GYW', 0], ['corner', 'GYW', 90], ['corner', 'BYW', 0], ['corner', 'GYW', 180]], a: 0, en: 'The corner turns a quarter with every step, across and down.', ar: 'الزاوية تلف ربع لفة مع كل خطوة، بالعرض وبالطول.' },
  { g: (r, c) => [r + c + 1, (r + c) % 2 ? 'YRB' : 'RYW', 0], o: [[5, 'YRB'], [4, 'RYW'], [3, 'RYW'], [5, 'RYW']], a: 3, en: 'One more diamond each step, and the background swaps every time.', ar: 'مع كل خطوة يزيد معيّن، والخلفية تتبدل كل مرة.' }];
let pi = 0, pdone = false;
const puzzle = () => {
  const p = PZ[pi], cell = a => tile(a[0], a[1], a[2] || 0);
  let h = ''; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) h += r + c === 4 && !pdone ? '<div class="gap">?</div>' : `<div>${cell(p.g(r, c))}</div>`;
  $('matrix').innerHTML = h;
  $('options').innerHTML = p.o.map((o, i) => `<button type="button" data-i="${i}" aria-label="${L('Option', 'خيار')} ${i + 1}" ${pdone ? 'disabled' : ''}>${cell(o)}</button>`).join('');
  $('psay').textContent = pdone ? L('Right. ', 'صح. ') + L(p.en, p.ar) : L(`Puzzle ${pi + 1} of 3`, `اللغز ${pi + 1} من 3`);
  $('pnext').hidden = !pdone; $('pnext').textContent = pi < 2 ? L('Next puzzle', 'اللغز الجاي') : L('Start again', 'من البداية');
};
$('options').onclick = e => {
  const b = e.target.closest('button'); if (!b || pdone) return;
  if (+b.dataset.i === PZ[pi].a) { pdone = true; puzzle(); $('pnext').focus({ preventScroll: true }); }
  else { b.classList.add('no'); $('psay').textContent = L('Not that one. Look across the row, then down the column.', 'مو هذي. شوف الصف بالعرض، وبعدها العمود بالطول.'); }
};
$('pnext').onclick = () => { pi = (pi + 1) % 3; pdone = false; puzzle(); };

/* 3. Rasd: a small wall of logins with an alert line */
const SIG = { dev: [30, 'New device for this person', 'جهاز جديد على الموظف'], hour: [22, 'Outside usual hours', 'خارج أوقاته المعتادة'], dest: [28, 'Server never opened before', 'سيرفر ما قد فتحه'], tick: [24, 'Rare service ticket', 'تذكرة خدمة نادرة'], team: [18, 'Unlike the rest of the team', 'مختلف عن باقي الفريق'] };
const STAFF = [['Sara', 'سارة', 'lozenge', 'YRW'], ['Omar', 'عمر', 'arch', 'RYW'], ['Noura', 'نورة', 'star', 'GYW'], ['Fahad', 'فهد', 'tri', 'YRW'], ['Lina', 'لينا', 'girl', 'RYW'], ['Yousef', 'يوسف', 'net', 'YGW'], ['Huda', 'هدى', 'feather', 'GWY'], ['Majed', 'ماجد', 'comb', 'RKW']];
const ODDS = { '1-5': ['dev hour dest', 1, 'A stolen password, used at 03:14.', 'كلمة سر مسروقة، انستخدمت الساعة 03:14.'], '4-2': ['dest tick team', 1, 'Someone moving between servers with a stolen account.', 'شخص يتنقل بين السيرفرات بحساب مسروق.'], '6-6': ['dev tick team', 1, 'A stolen account asking for service tickets.', 'حساب مسروق يطلب تذاكر خدمة.'], '3-1': ['dest team', 1, 'A quiet insider. Below the line, so a high line misses it.', 'موظف يسيء استخدام صلاحياته بهدوء. الخط العالي يفوّته.'], '0-3': ['dev', 0, 'Innocent. She got a new laptop.', 'بريئة. استلمت لابتوب جديد.'], '2-4': ['hour', 0, 'Innocent. She worked late before a deadline.', 'بريئة. سهرت على موعد تسليم.'], '5-0': ['dev hour', 0, 'Innocent. He was travelling.', 'بريء. كان مسافر.'], '7-3': ['dest hour', 0, 'Innocent. First night on a new project.', 'بريء. أول ليلة له في مشروع جديد.'], '5-6': ['tick', 0, 'Innocent. A one-off report.', 'بريء. تقرير لمرة وحدة.'] };
const DAYS = [['Sunday', 'الأحد'], ['Monday', 'الاثنين'], ['Tuesday', 'الثلاثاء'], ['Wednesday', 'الأربعاء'], ['Thursday', 'الخميس'], ['Sunday', 'الأحد'], ['Monday', 'الاثنين'], ['Tuesday', 'الثلاثاء']];
const LOG = STAFF.flatMap((s, r) => DAYS.map((d, c) => {
  const o = ODDS[r + '-' + c], sig = o ? o[0].split(' ') : [], lowBase = 4 + (r * 5 + c * 3) % 6;
  let [, , m, k] = s;
  if (sig.includes('dest') || sig.includes('tick')) m = m === 'corner' ? 'net' : 'corner';
  if (sig.includes('dev')) k = k[0] === 'B' ? 'OYW' : 'BYW';
  if (sig.includes('hour')) k = k.slice(0, 2) + 'K';
  return { r, c, sig, m, k, bad: o ? o[1] : 0, o, score: lowBase + sig.reduce((a, x) => a + SIG[x][0], 0) };
}));
let pick = 1 * 8 + 5;
const drawLog = () => {
  $('logins').innerHTML = STAFF.map((s, r) => `<span>${L(s[0], s[1])}</span>` + LOG.slice(r * 8, r * 8 + 8).map((x, c) => `<button type="button" data-i="${r * 8 + c}">${tile(x.m, x.k)}</button>`).join('')).join('');
  judge();
};
const judge = () => {
  const line = +$('line').value; $('lineval').textContent = line;
  const f = LOG.filter(x => x.score >= line), hit = f.filter(x => x.bad).length, inn = f.length - hit;
  all('#logins button').forEach((b, i) => {
    const x = LOG[i], on = x.score >= line;
    b.classList.toggle('flag', on); b.setAttribute('aria-pressed', i === pick);
    b.setAttribute('aria-label', `${L(...STAFF[x.r])}, ${L(...DAYS[x.c])}, ${L('score', 'الدرجة')} ${x.score}${on ? L(', flagged', '، عليه تنبيه') : ''}`);
  });
  $('caught').textContent = L(`${hit} of 4`, `${hit} من 4`); $('blamed').textContent = inn;
  $('verdict').textContent = inn > 0 ? L('Too low. Real people get questioned for a new laptop or a late night.', 'الخط منخفض. ناس أبرياء ينسألون عشان لابتوب جديد أو سهرة شغل.')
    : hit < 3 ? L('Too high. Nobody is bothered, and most attacks walk through.', 'الخط عالي زيادة. ما أحد انزعج، بس أغلب الهجمات تعدي.')
    : L('This is the side I chose: a high line, so innocent people are not suspects, and I accept that a quiet case can slip by until testing says otherwise.', 'هذا اللي اخترته: خط عالي عشان ما نشك في بريء، وأقبل إن حالة هادية ممكن تفوت لين يثبت الاختبار غير كذا.');
  const x = LOG[pick];
  $('why').innerHTML = `<h4>${L(...STAFF[x.r])}, ${L(...DAYS[x.c])}. ${L('Score', 'الدرجة')} ${x.score}</h4>` + (x.sig.length ? `<ul>${x.sig.map(k => `<li><span>${L(SIG[k][1], SIG[k][2])}</span><b dir="ltr">+${SIG[k][0]}</b></li>`).join('')}</ul><p>${L(x.o[2], x.o[3])}</p>` : `<p>${L('Same device, same hours, same servers as always. This is what normal looks like for this person.', 'نفس الجهاز ونفس الأوقات ونفس السيرفرات. هذا الطبيعي لهذا الموظف.')}</p>`);
};
$('line').oninput = judge;
$('logins').onclick = e => { const b = e.target.closest('button'); if (b) { pick = +b.dataset.i; judge(); } };

/* 4. Movie recommender: item-based, cosine similarity, deviations from each film's average */
const FILMS = [['The Lighthouse Keeper', 'حارس المنارة', [5, 4, 1, 0, 2, 5]], ['Letters from Abha', 'رسائل من أبها', [4, 5, 2, 1, 1, 4]], ['Engine Room Zero', 'غرفة المحركات', [1, 2, 5, 4, 5, 1]], ['Race to Yanbu', 'سباق ينبع', [2, 1, 4, 5, 4, 0]], ['The Quiet Orchard', 'البستان الهادي', [5, 5, 1, 2, 0, 4]], ['Orbit Thieves', 'لصوص المدار', [0, 1, 5, 5, 4, 2]]];
let mine = [5, 0, 1, 0, 0, 0];
const avg = v => { const k = v.filter(Boolean); return k.reduce((a, b) => a + b, 0) / k.length; };
const cos = (a, b) => { let d = 0, x = 0, y = 0; a.forEach((v, i) => { d += v * b[i]; x += v * v; y += b[i] * b[i]; }); return d / Math.sqrt(x * y); };
const guess = i => { let n = 0, d = 0; mine.forEach((r, j) => { if (r && j !== i) { const s = cos(FILMS[i][2], FILMS[j][2]) ** 3; n += s * (r - avg(FILMS[j][2])); d += s; } }); return Math.min(5, Math.max(1, avg(FILMS[i][2]) + (d ? n / d : 0))); };
const drawFilms = () => {
  $('films').innerHTML = FILMS.map((f, i) => {
    const r = mine[i], g = r || guess(i);
    return `<div class="film"><strong>${L(f[0], f[1])}</strong><small>${r ? L('You rated it', 'تقييمك') : L(`Its guess: ${g.toFixed(1)}`, `توقعه: ${g.toFixed(1)}`)}</small><div class="d" role="group" aria-label="${L(f[0], f[1])}">${[1, 2, 3, 4, 5].map(n => { const k = Math.min(1, Math.max(0, g - n + 1)); return `<button type="button" data-f="${i}" data-n="${n}" aria-label="${n}" aria-pressed="${r === n}"><svg viewBox="0 0 40 40"><defs><clipPath id="k${i}${n}"><rect width="${40 * k}" height="40"/></clipPath></defs><path d="M20 3L37 20L20 37L3 20Z" fill="${C.W}" stroke="${C.K}" stroke-width="3"/><path clip-path="url(#k${i}${n})" d="M20 3L37 20L20 37L3 20Z" fill="${r ? C.R : C.Y}" stroke="${C.K}" stroke-width="3"/></svg></button>`; }).join('')}</div></div>`;
  }).join('');
};
$('films').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.f, n = +b.dataset.n; mine[i] = mine[i] === n ? 0 : n; drawFilms(); $('films').querySelector(`[data-f="${i}"][data-n="${n}"]`).focus({ preventScroll: true }); };

/* 5. Study agents */
const TOPIC = [
  { t: ['TCP handshake', 'مصافحة TCP'], l: ['Before two computers exchange data over TCP they agree to talk. The client sends SYN with a starting number. The server replies with SYN-ACK, confirming that number and sending its own. The client answers with ACK, and the connection is open.', 'قبل ما يتبادل جهازين البيانات عبر TCP لازم يتفقون. العميل يرسل SYN ومعه رقم بداية. السيرفر يرد بـ SYN-ACK يأكد الرقم ويرسل رقمه. العميل يرد بـ ACK، وينفتح الاتصال.'], s: [['Three messages open a connection', 'Each side picks a starting number', 'Data moves only after the last ACK'], ['ثلاث رسائل تفتح الاتصال', 'كل طرف يختار رقم بداية', 'البيانات تتحرك بعد آخر ACK']], q: ['Which message does the server send?', 'أي رسالة يرسلها السيرفر؟'], o: [['SYN', 'SYN-ACK', 'ACK'], ['SYN', 'SYN-ACK', 'ACK']], a: 1 },
  { t: ['Page replacement', 'استبدال الصفحات'], l: ['Memory holds a limited number of pages. When it is full and a new page is needed, the system must remove one. LRU removes the page that has gone unused for the longest time, betting that recent pages will be needed again soon.', 'الذاكرة تتسع لعدد محدود من الصفحات. إذا امتلأت واحتجنا صفحة جديدة، لازم النظام يشيل وحدة. طريقة LRU تشيل الصفحة اللي ما انستخدمت من أطول فترة، على أساس إن الصفحات القريبة بترجع نحتاجها.'], s: [['Memory is limited, so pages take turns', 'LRU looks at the past to guess the future', 'It removes the longest unused page'], ['الذاكرة محدودة، فالصفحات تتناوب', 'LRU يشوف الماضي ويتوقع الجاي', 'يشيل الصفحة المهجورة من أطول فترة']], q: ['Pages were used in the order A, B, C, A. Which one does LRU remove?', 'الصفحات انستخدمت بالترتيب A ثم B ثم C ثم A. أي وحدة يشيلها LRU؟'], o: [['A', 'B', 'C'], ['A', 'B', 'C']], a: 1 },
  { t: ['Isolation Forest', 'Isolation Forest'], l: ['Most methods learn what normal looks like. Isolation Forest does the reverse: it cuts the data at random until each point stands alone. A point that is far from the others is separated in a few cuts, so a short path means an anomaly.', 'أغلب الطرق تتعلم شكل الطبيعي. Isolation Forest يسوي العكس: يقص البيانات عشوائياً لين كل نقطة تصير لحالها. النقطة البعيدة عن الباقي تنفصل بقصّات قليلة، فالمسار القصير يعني حالة شاذة.'], s: [['Random cuts isolate each point', 'Odd points need fewer cuts', 'No labelled attacks are required'], ['قصّات عشوائية تعزل كل نقطة', 'النقاط الغريبة تحتاج قصّات أقل', 'ما يحتاج هجمات مصنفة مسبقاً']], q: ['A login is isolated after two cuts. It is probably', 'دخول انعزل بعد قصتين. غالباً هو'], o: [['Unusual', 'Normal', 'Missing data'], ['غريب', 'طبيعي', 'بيانات ناقصة']], a: 0 }];
let topic = 0, ans = -1;
const drawAgents = run => {
  const p = TOPIC[topic], k = ar ? 1 : 0;
  $('topics').innerHTML = TOPIC.map((t, i) => `<button type="button" data-i="${i}" aria-pressed="${i === topic}">${t.t[k]}</button>`).join('');
  $('flow').innerHTML = `<article><h3>${L('The lecture', 'المحاضرة')}</h3><p>${p.l[k]}</p></article><article><h3>${L('The summary agent', 'وكيل التلخيص')}</h3><ul>${p.s[k].map(x => `<li>${x}</li>`).join('')}</ul></article><article><h3>${L('The quiz agent', 'وكيل الاختبار')}</h3><p>${p.q[k]}</p>${p.o[k].map((x, i) => `<button type="button" data-i="${i}" class="${ans < 0 ? '' : i === p.a ? 'ok' : i === ans ? 'bad' : ''}">${x}</button>`).join('')}<p aria-live="polite">${ans < 0 ? '' : ans === p.a ? L('Correct.', 'صح.') : L('The green one is right.', 'الصح هو الأخضر.')}</p></article>`;
  $('flow').classList.remove('run'); if (run) { void $('flow').offsetWidth; $('flow').classList.add('run'); }
};
$('topics').onclick = e => { const b = e.target.closest('button'); if (b) { topic = +b.dataset.i; ans = -1; drawAgents(true); $('topics').children[topic].focus({ preventScroll: true }); } };
$('flow').onclick = e => { const b = e.target.closest('button'); if (b) { ans = +b.dataset.i; drawAgents(); } };

/* 6. Personas, painted */
const p2 = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const FACE = [
  `<svg viewBox="0 0 240 240" aria-hidden="true"><g stroke="${C.K}" stroke-width="5" stroke-linejoin="round">${p2('M-5-5H245V245H-5Z', C.Y)}${[0, 1, 2, 3].map(i => at(i * 60, 0, 60, 'tri', i % 2 ? 'ROY' : 'BOY')).join('')}${p2('M30 245L58 190L120 172L182 190L210 245Z', C.W)}${p2('M104 180L120 245L136 180Z', '#e9e6dc')}${p2('M80 96L120 82L160 96L156 160L120 194L84 160Z', '#c98b54')}${p2('M120 40L64 74L44 206L84 188L86 104L120 92L154 104L156 188L196 206L176 74Z', C.W)}${p2('M70 78L120 60L170 78L168 94L120 76L72 94Z', C.K)}${p2('M88 112H115V134H88ZM125 112H152V134H125Z', C.W)}${p2('M115 120H125', 'none')}${p2('M97 120h8v8h-8ZM134 120h8v8h-8Z', C.K)}${p2('M92 158L120 146L148 158L120 166Z', C.K)}</g></svg>`,
  `<svg viewBox="0 0 240 240" aria-hidden="true"><g stroke="${C.K}" stroke-width="5" stroke-linejoin="round">${p2('M-5-5H245V245H-5Z', C.O)}${[0, 1, 2, 3].map(i => at(i * 60, 0, 60, 'lozenge', i % 2 ? 'YBO' : 'GBO')).join('')}${p2('M24 245L56 186L120 170L184 186L216 245Z', C.B)}${p2('M92 178L120 208L148 178L138 168H102Z', C.W)}${p2('M82 92H158L154 152L120 186L86 152Z', '#b87a48')}${p2('M72 112L66 70L94 74L104 50L128 66L152 48L156 74L178 74L168 112L156 92L132 100L110 90L86 98Z', C.K)}${p2('M62 98H84V138H62ZM156 98H178V138H156Z', C.R)}${p2('M96 114h12v12H96ZM132 114h12v12h-12Z', C.K)}${p2('M102 150L120 158L140 146', 'none')}${p2('M164 176L206 164L216 226L174 236Z', C.K)}${p2('M172 184L200 176L207 218L179 226Z', C.Y)}</g></svg>`];
const WHO = [
  { n: ['Salem, 54', 'سالم، 54'], w: ['An accountant looking for a used car for his son, on a desktop.', 'محاسب يدور سيارة مستعملة لولده، من كمبيوتر مكتبي.'], q: ['“I want to filter out cars with high mileage without reading every offer.”', '«أبغى أستبعد السيارات اللي ممشاها عالي بدون ما أقرأ كل إعلان.»'], s: [['He filters by make, model and year and skips the nested categories.', 'He adds price, mileage and city, and only the cars that fit stay.', 'He compares two cars side by side in the image grid.'], ['يفلتر بالشركة والموديل والسنة ويتجاوز التصنيفات المتداخلة.', 'يضيف السعر والممشى والمدينة، وما يبقى إلا المناسب.', 'يقارن سيارتين جنب بعض في شبكة الصور.']] },
  { n: ['Mazin, 19', 'مازن، 19'], w: ['A student looking for a used iPad for his lectures, only on his phone.', 'طالب يدور آيباد مستعمل لمحاضراته، من جواله بس.'], q: ['“I don’t buy anything without seeing clear photos of it first.”', '«ما أشتري شي قبل أشوف له صور واضحة.»'], s: [['He types “iPad Pro” and lands on a grid of tablets.', 'Large photos let him judge the condition without opening each ad.', 'He sees the city on the card and contacts the seller from there.'], ['يكتب iPad Pro وتطلع له شبكة أجهزة على طول.', 'الصور الكبيرة توريه الحالة بدون ما يفتح كل إعلان.', 'يشوف المدينة على البطاقة ويتواصل مع البائع من مكانه.']] }];
let who = 0;
const drawWho = () => {
  const k = ar ? 1 : 0, p = WHO[who];
  $('faces').innerHTML = WHO.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${i === who}">${FACE[i]}<span>${x.n[k]}</span></button>`).join('');
  $('persona').innerHTML = `<p>${p.w[k]}</p><blockquote>${p.q[k]}</blockquote><ol>${p.s[k].map(x => `<li>${x}</li>`).join('')}</ol><p class="note">${L('Fictional personas from the study.', 'شخصيات خيالية من الدراسة.')}</p>`;
};
$('faces').onclick = e => { const b = e.target.closest('button'); if (b) { who = +b.dataset.i; drawWho(); $('faces').children[who].focus({ preventScroll: true }); } };

/* 7. The fiber */
const ward = (x, id, n) => `<g id="${id}"><path d="M${x} 250V${70}H${x + 170}V250Z" fill="${C.W}" stroke="${C.K}" stroke-width="5"/><path d="M${x + 112} 73V248H${x + 168}V73Z" fill="#dcd8cc"/><path d="M${x - 8} 58h186v16h-186Z" fill="${C.K}"/>${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect class="w" x="${x + 16 + c * 38}" y="${90 + r * 40}" width="24" height="24" fill="${C.Y}" stroke="${C.K}" stroke-width="4"/>`).join('')).join('')}<path d="M${x + 68} 250v-34h34v34Z" fill="${C.R}" stroke="${C.K}" stroke-width="4"/><path d="M${x + 76} 20h18v-14h-18ZM${x + 78} 24h14v32h-14Z" fill="none"/><path d="M${x + 78} 14h14v14h14v14h-14v14h-14v-14h-14v-14h14Z" fill="${C.R}" stroke="${C.K}" stroke-width="4"/></g>`;
$('fiber').innerHTML = `<path d="M0 250H640V300H0Z" fill="${C.K}"/>${ward(24, 'ha')}${ward(446, 'hb')}<path d="M194 232C250 232 236 280 320 280S390 232 446 232" fill="none" stroke="${C.K}" stroke-width="16"/><path d="M194 232C250 232 236 280 320 280S390 232 446 232" fill="none" stroke="${C.W}" stroke-width="7"/><path id="beam" d="M194 232C250 232 236 280 320 280S390 232 446 232" fill="none" stroke="${C.R}" stroke-width="9" stroke-linecap="round"/>`;
let ft; $('light').onclick = () => { const f = $('fiber'); clearTimeout(ft); f.classList.remove('go', 'on'); void f.getBoundingClientRect(); f.classList.add('go'); ft = setTimeout(() => f.classList.add('on'), calm ? 0 : 950); };

/* 8. Certificates */
const CERTS = [
  ['Mawhiba giftedness test, passed twice', 'اختبار موهبة، اجتياز مرتين', 'Mawhiba. 720 of 880 (top 2%) and 700 of 880', 'موهبة. 720 من 880 (أعلى 2%) و700 من 880', '2016, 2019', '', 'star', 'RYW'],
  ['Introductory Cybersecurity Training, 40 hours', 'التدريب التمهيدي في الأمن السيبراني، 40 ساعة', 'KAUST Academy with the National Cybersecurity Authority', 'أكاديمية كاوست مع الهيئة الوطنية للأمن السيبراني', 'February 2025|فبراير 2025', '', 'net', 'BYW'],
  ['Summer Enrichment Program, 60 hours', 'البرنامج الصيفي الإثرائي، 60 ساعة', 'Saudi Aramco', 'أرامكو السعودية', 'July to August 2021|يوليو إلى أغسطس 2021', '', 'tri', 'GWY'],
  ['Certificate of Academic Excellence, two years running', 'شهادة التفوق الدراسي، سنتين متتاليتين', 'King Abdulaziz University. GPA 4.53 of 5', 'جامعة الملك عبدالعزيز. المعدل 4.53 من 5', '2022/23, 2023/24', '', 'arch', 'GYW'],
  ['Network and Communications Security', 'أمن الشبكات والاتصالات', 'ISC2 course certificate on Coursera', 'شهادة دورة من ISC2 على Coursera', 'January 2025|يناير 2025', '11F5JJFW88B3', 'lozenge', 'BRW'],
  ['Access Control Concepts', 'مفاهيم التحكم في الوصول', 'ISC2 course certificate on Coursera', 'شهادة دورة من ISC2 على Coursera', 'January 2025|يناير 2025', 'RUECS0K5GT63', 'corner', 'RYW'],
  ['Introduction to Cybersecurity Essentials, with honors', 'مقدمة في أساسيات الأمن السيبراني، بمرتبة الشرف', 'IBM course certificate on Coursera', 'شهادة دورة من IBM على Coursera', 'January 2025|يناير 2025', '6TW8PEO66K4Y', 'feather', 'YRW']];
const drawCerts = () => $('certs').innerHTML = CERTS.map(c => { const d = c[4].split('|'); return `<li><div class="m">${tile(c[6], c[7])}</div><h3>${L(c[0], c[1])}</h3><p>${L(c[2], c[3])}<br>${ar && d[1] || d[0]}</p>${c[5] ? `<a href="https://coursera.org/verify/${c[5]}">${L('Verify', 'تحقق')}</a>` : ''}</li>`; }).join('');

/* 9. The village at dusk */
const ridge = (y, amp, n, f, o = 0) => { let d = `M-20 660V${y}`; for (let i = 0; i <= n; i++) d += `L${(i * 1240 / n - 20).toFixed(0)} ${(y - amp * (.5 + .5 * Math.sin(i * 2.3 + o)) - (i % 2) * amp * .35).toFixed(0)}`; return `<path d="${d}V660Z" fill="${f}"/>`; };
const pine = (x, y, s) => `<path d="M${x} ${y}v${-s * .3}" stroke="#120d26" stroke-width="${s * .09}"/><path d="M${x} ${y - s}C${x + s * .5} ${y - s * .7} ${x + s * .34} ${y - s * .2} ${x} ${y - s * .2}S${x - s * .5} ${y - s * .7} ${x} ${y - s}Z" fill="#15302c"/>`;
{
  const w = { wall: '#8c6a55', dark: '#4a3440' };
  $('village').innerHTML = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f1a4d"/><stop offset=".5" stop-color="#6b2f6b"/><stop offset=".78" stop-color="#e2612f"/><stop offset="1" stop-color="#f6b417"/></linearGradient></defs>
  <rect width="1200" height="640" fill="url(#sky)"/>${Array.from({ length: 46 }, (_, i) => `<path d="M${(i * 263) % 1200} ${(i * 97) % 230 + 6}l2.4 2.4l-2.4 2.4l-2.4-2.4Z" fill="#fff" opacity="${.4 + (i % 4) * .2}"/>`).join('')}
  ${ridge(470, 90, 11, '#a34461')}${ridge(520, 80, 9, '#6f3160', 2)}${ridge(566, 60, 8, '#43265a', 4)}
  ${tower(690, 600, 96, 170, { ...w, win: [[.32, .42], [.68, .42], [.5, .78]], bands: [{ at: .97, m: 'tri', c: ['RYB', 'BYR'], n: 5 }], door: C.B })}
  ${tower(1060, 606, 110, 210, { ...w, win: [[.32, .34], [.68, .34], [.32, .62], [.68, .62]], bands: [{ at: .95, m: 'arch', c: ['GYW', 'RYW'], n: 5 }], door: C.R })}
  ${tower(860, 622, 150, 290, { ...w, win: [[.3, .36], [.7, .36], [.3, .6], [.7, .6], [.5, .8]], bands: [{ at: .97, m: 'lozenge', c: ['RYW', 'BYW'], n: 6 }, { at: .47, m: 'feather', c: ['GYW', 'RYW'], n: 7 }], door: C.G })}
  ${tower(610, 632, 84, 110, { ...w, win: [[.32, .72], [.68, .72]], door: C.Y })}
  ${ridge(626, 14, 14, '#1c1536', 1)}${pine(580, 632, 70)}${pine(800, 636, 92)}${pine(1034, 634, 78)}${pine(1184, 636, 96)}${pine(60, 636, 80)}${pine(250, 640, 60)}`;
}
$('village').onclick = e => { const t = e.target.closest('.tower'); if (t) t.classList.toggle('off'); };

$('copy').onclick = () => {
  const say = m => { $('copy').textContent = m; setTimeout(() => $('copy').textContent = L('Copy email', 'انسخ الإيميل'), 1800); };
  try { navigator.clipboard.writeText('RayanStriker@gmail.com').then(() => say(L('Copied', 'انسخ')), () => say(L('Select it above', 'حدده من فوق'))); } catch (e) { say(L('Select it above', 'حدده من فوق')); }
};

redraw.push(towers, puzzle, drawLog, drawFilms, () => drawAgents(), drawWho, drawCerts);
let saved; try { saved = localStorage.getItem('lang'); } catch (e) {}
speak(saved === 'ar');
}
