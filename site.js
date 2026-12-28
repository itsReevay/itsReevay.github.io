{
const $ = id => document.getElementById(id), all = (q, p = document) => [...p.querySelectorAll(q)], clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let ar = false; const L = (en, a) => ar ? a : en, draw = [];
all('[data-ar]').forEach(e => e.dataset.en = e.innerHTML);

/* The light: the sun follows the slider at the top, night waits at the end of the page. */
const hour = $('hour'), hero = document.querySelector('.hero'), last = $('contact'), bar = $('bar'), rooms = all('[data-bg]'), links = all('nav a');
let mine = 23.5;
const light = () => {
  const y = scrollY, h = innerHeight, end = last.getBoundingClientRect().top < h * 1.05, up = y < h * 1.05;
  sky.on = up || end; sky.to = end ? 1 : mine / 100; if (end && sky.hour < .9) sky.hour = .92; if (!end && sky.hour > .9 && mine < 85) sky.hour = mine / 100;
  sky.lift = end ? clamp(-last.getBoundingClientRect().top / h, -1, 0) * -.15 : y / h * .5;
  bar.classList.toggle('solid', y > h * .75 && last.getBoundingClientRect().top > 70);
  let bg = '#10211f'; rooms.forEach(s => { if (s.getBoundingClientRect().top < h * .55) bg = s.dataset.bg; }); document.documentElement.style.setProperty('--bg', bg);
  let at = null; links.forEach(a => { const s = document.querySelector(a.hash); if (s.getBoundingClientRect().top < h * .45) at = a; }); links.forEach(a => a.classList.toggle('at', a === at));
};
addEventListener('scroll', light, { passive: true }); addEventListener('resize', light);
hour.oninput = () => { mine = +hour.value; light(); };
/* The sun itself can be dragged across the sky */
{
  let on = false; const sun = () => { const a = (mine / 100 - .14) / .72, u = .5 + (.42 - .84 * a) * .82 * sky.dir; return [u * innerWidth, (1 - (.49 + Math.sin(clamp(a, 0, 1) * Math.PI) * .36)) * innerHeight]; }, near = e => { const [x, y] = sun(); return Math.hypot(e.clientX - x, e.clientY + scrollY - y) < 90; };
  hero.addEventListener('pointerdown', e => { if (near(e) && !e.target.closest('a,input')) { on = true; hero.setPointerCapture(e.pointerId); } });
  hero.addEventListener('pointermove', e => { if (on) { const a = (.42 - (e.clientX / innerWidth - .5) * sky.dir / .82) / .84; mine = clamp((.14 + .72 * a) * 100, 0, 100); hour.value = mine; light(); } else hero.classList.toggle('near', near(e)); });
  ['pointerup', 'pointercancel'].forEach(k => hero.addEventListener(k, () => on = false));
}
addEventListener('pointermove', e => { sky.x = e.clientX / innerWidth; sky.y = 1 - e.clientY / innerHeight; }, { passive: true });

/* One helper for things you drag along a path */
const drag = (el, move) => { let on = false; el.addEventListener('pointerdown', e => { on = true; el.setPointerCapture(e.pointerId); move(e); }); el.addEventListener('pointermove', e => on && move(e)); ['pointerup', 'pointercancel'].forEach(k => el.addEventListener(k, () => on = false)); };
const spot = (svg, e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };

/* Rasd: one login on a 24 hour dial */
const HAB = [7.6, 7.9, 8.1, 8.2, 8.4, 8.7, 9, 9.4, 10.2, 11, 12.6, 13.1, 13.4, 14.2, 15, 15.6]; let when = 3.25, dev = 0;
const pt = (h, r) => { const a = h / 24 * 2 * Math.PI - Math.PI / 2; return [160 + Math.cos(a) * r, 160 + Math.sin(a) * r]; };
$('dial').innerHTML = '<g id="dg"></g><circle id="ring" cx="160" cy="160" r="132" fill="none" stroke="transparent" stroke-width="62" pointer-events="stroke"/>';
const dial = () => {
  const gap = Math.min(...HAB.map(h => { const d = Math.abs(h - when); return Math.min(d, 24 - d); })), late = Math.round(clamp((gap - .8) / 3.2, 0, 1) * 48), score = 6 + late + (dev ? 34 : 0), bad = score >= 70, odd = late > 20;
  const col = bad ? '#ff7a5c' : score > 30 ? '#ffd08a' : '#9fe0c0', [x, y] = pt(when, 132), hh = Math.floor(when), mm = Math.floor((when % 1) * 60), arc = (() => { const [a, b] = pt(7.2, 132), [c, d] = pt(16, 132); return `M${a} ${b}A132 132 0 0 1 ${c} ${d}`; })();
  $('dg').innerHTML = `<circle cx="160" cy="160" r="132" fill="none" stroke="rgba(245,240,232,.18)" stroke-width="2"/><path d="${arc}" fill="none" stroke="#9fe0c0" stroke-width="10" stroke-linecap="round" opacity=".32"/>${HAB.map(h => { const [a, b] = pt(h, 132); return `<circle cx="${a}" cy="${b}" r="4" fill="#9fe0c0"/>`; }).join('')}${[0, 6, 12, 18].map(h => { const [a, b] = pt(h, 106); return `<text x="${a}" y="${b + 5}">${String(h).padStart(2, '0')}</text>`; }).join('')}<text class="big" x="160" y="172" direction="ltr">${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}</text><text class="sm" x="160" y="198" style="fill:${col}">${L('score', 'الدرجة')} ${score}</text><circle cx="${x}" cy="${y}" r="24" fill="${col}" opacity=".22"/><circle cx="${x}" cy="${y}" r="13" fill="${col}"/>`;
  $('dial').setAttribute('aria-valuenow', hh); $('dial').setAttribute('aria-label', L('Login time', 'وقت الدخول'));
  $('rans').innerHTML = bad ? L('<b>Flagged.</b> A strange hour and a strange device. A person should check.', '<b>تنبيه.</b> وقت غريب وجهاز غريب. لازم إنسان يتأكد.') : odd && !dev ? L('<b>Odd, but not enough.</b> One strange sign does not make Omar a suspect.', '<b>غريب، بس ما يكفي.</b> علامة وحدة ما تخلي عمر مشتبه فيه.') : dev ? L('<b>Probably fine.</b> New laptop, usual hours.', '<b>غالباً طبيعي.</b> لابتوب جديد في وقته المعتاد.') : L('<b>That is Omar.</b> Just like every other day.', '<b>هذا عمر.</b> مثل كل يوم.');
};
drag($('ring'), e => { const p = spot($('dial'), e); when = ((Math.atan2(p.y - 160, p.x - 160) + Math.PI / 2) / (2 * Math.PI) * 24 + 24) % 24; dial(); });
$('dial').onkeydown = e => { const d = { ArrowRight: .5, ArrowUp: .5, ArrowLeft: -.5, ArrowDown: -.5 }[e.key]; if (d) { e.preventDefault(); when = (when + d + 24) % 24; dial(); } };
all('#dev button').forEach((b, i) => b.onclick = () => { dev = i; all('#dev button').forEach((q, j) => q.setAttribute('aria-pressed', i === j)); dial(); });
draw.push(dial);

/* Films: item-based neighbours with cosine similarity */
const FILMS = [['The Lighthouse Keeper', 'حارس المنارة', [5, 4, 1, 0, 2, 5]], ['Engine Room Zero', 'غرفة المحركات', [1, 2, 5, 4, 5, 1]], ['Letters from Abha', 'رسائل من أبها', [4, 5, 2, 1, 1, 4]], ['Race to Yanbu', 'سباق ينبع', [2, 1, 4, 5, 4, 0]], ['The Quiet Orchard', 'البستان الهادي', [5, 5, 1, 2, 0, 4]], ['Orbit Thieves', 'لصوص المدار', [0, 1, 5, 5, 4, 2]]], like = new Set([0]);
const avg = v => { const k = v.filter(Boolean); return k.reduce((a, b) => a + b, 0) / k.length; }, cos = (a, b) => { let d = 0, x = 0, y = 0; a.forEach((v, i) => { d += v * b[i]; x += v * v; y += b[i] * b[i]; }); return d / Math.sqrt(x * y); };
const match = i => { if (!like.size) return .5; let n = 0, d = 0; like.forEach(j => { const s = cos(FILMS[i][2], FILMS[j][2]); n += s ** 2; d++; }); return n / d; };
$('films').innerHTML = FILMS.map((_, i) => `<li><button type="button" data-i="${i}"><span></span><em></em></button></li>`).join(''); $('films').style.height = FILMS.length * 56 + 'px';
const films = () => { const li = [...$('films').children], s = FILMS.map((_, i) => like.has(i) ? 2 + (6 - i) / 10 : match(i)), o = [...s.keys()].sort((a, b) => s[b] - s[a]); o.forEach((i, r) => { const b = li[i].firstChild, on = like.has(i), p = Math.round(match(i) * 100); li[i].style.transform = `translateY(${r * 56}px)`; b.setAttribute('aria-pressed', on); b.style.setProperty('--v', p + '%'); b.children[0].textContent = L(FILMS[i][0], FILMS[i][1]); b.children[1].textContent = on ? L('You like it', 'يعجبك') : like.size ? L(p + '% match', 'توافق ' + p + '%') : ''; }); };
$('films').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; like.has(i) ? like.delete(i) : like.add(i); films(); }; draw.push(films);

/* Study agents: *kept words* are the summary, [the gap] is the question */
const LEC = [['Before two computers exchange any data over a network, *the client sends SYN* with a starting number, *the server answers SYN-ACK* to confirm that number and share its own, and *the client replies with* [ACK] , *so the connection opens* and data can finally move.', ['ACK', 'SYN', 'FIN']], ['قبل ما يتبادل جهازين أي بيانات على الشبكة، *العميل يرسل SYN* ومعه رقم بداية، *والسيرفر يرد بـ SYN-ACK* عشان يأكد الرقم ويرسل رقمه، وبعدها *العميل يرد بـ* [ACK] ، *فينفتح الاتصال* وتبدأ البيانات تتحرك.', ['ACK', 'SYN', 'FIN']]]; let mode = 0, picked = null;
const lecture = () => {
  const [t, o] = LEC[ar ? 1 : 0]; let k = false; $('lecture').className = 'lecture ' + ['', 'sum', 'quiz'][mode];
  $('lecture').innerHTML = t.split(/(\*|\[.*?\])/).map(s => s === '*' ? (k = !k, '') : s[0] === '[' ? `<span class="k${mode === 2 && picked !== o[0] ? ' gap' : ''}">${mode === 2 && picked !== o[0] ? '&nbsp;' : s.slice(1, -1)}</span>` : `<span${k ? ' class="k"' : ''}>${s}</span>`).join('').replace(/<\/span><span> ([,،])/g, '</span><span>$1');
  $('lans').innerHTML = mode < 1 ? '' : mode < 2 ? L('Read only the bright words. That is the summary.', 'اقرأ الكلمات المنورة بس. هذا هو الملخص.') : picked === o[0] ? L('<b>Right.</b> The connection is open.', '<b>صح.</b> الاتصال انفتح.') : `<span class="choice">${o.slice().sort().map(x => `<button type="button">${x}</button>`).join('')}</span>${picked ? '<br>' + L('Not that one.', 'مو هذي.') : ''}`;
  all('#mode button').forEach((b, i) => b.setAttribute('aria-pressed', i === mode));
};
all('#mode button').forEach((b, i) => b.onclick = () => { const was = mode; mode = i; picked = null; if (was === 2 || i === 2) return lecture(); $('lecture').className = 'lecture ' + ['', 'sum', 'quiz'][i]; lecture.last = i; all('#mode button').forEach((q, j) => q.setAttribute('aria-pressed', i === j)); $('lans').innerHTML = i ? L('Read only the bright words. That is the summary.', 'اقرأ الكلمات المنورة بس. هذا هو الملخص.') : ''; });
$('lans').onclick = e => { const b = e.target.closest('button'); if (b) { picked = b.textContent; lecture(); } }; draw.push(lecture);

/* Mstaml: the same six ads as text, then as pictures */
{
  const car = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M4 40V28l12-3L28 10h34l16 15 14 3v12Z" fill="${c}"/><path d="M31 14h13v11H22ZM48 14h12l11 11H48Z" fill="#dfeef2"/><circle cx="24" cy="41" r="8" fill="#1b1b1b"/><circle cx="74" cy="41" r="8" fill="#1b1b1b"/><circle cx="24" cy="41" r="3" fill="#aaa"/><circle cx="74" cy="41" r="3" fill="#aaa"/></g>`, pad = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="22" y="0" width="52" height="52" rx="6" fill="#1f2426"/><rect x="26" y="4" width="44" height="44" rx="3" fill="${c}"/></g>`, A = [car, pad, car, pad, car, pad], K = ['#c94f3d', '#8fc3d8', '#3d7f8c', '#f0c26a', '#5b5f8d', '#9bcaa0'], G = ['#f3d9c9', '#dbe9ee', '#d5e6e6', '#f6ead0', '#dcdcec', '#dcecdc'];
  let a = '', b = ''; for (let i = 0; i < 6; i++) { const x = 22 + (i % 3) * 206, y = 20 + (i > 2 ? 210 : 0); a += `<rect x="${x}" y="${y}" width="192" height="194" rx="14" fill="#fff"/><rect x="${x}" y="${y}" width="192" height="132" rx="14" fill="${G[i]}"/>${A[i](x + 16, y + 28, 1.66, K[i])}<rect x="${x + 14}" y="${y + 148}" width="106" height="11" rx="5" fill="#27332f"/><rect x="${x + 14}" y="${y + 169}" width="62" height="11" rx="5" fill="#e2783f"/>`; }
  for (let i = 0; i < 9; i++) { const y = 16 + i * 47; b += `<rect x="18" y="${y}" width="34" height="34" fill="${G[i % 6]}"/>${A[i % 6](19, y + 8, .33, K[i % 6])}` + [0, 1, 2].map(k => `<rect x="64" y="${y + 1 + k * 13}" width="${[520, 556, 410][k] - (i * 37 + k * 53) % 90}" height="7" rx="3" fill="${k ? '#a9aba4' : '#55605b'}"/>`).join(''); }
  document.querySelector('.after').innerHTML = `<svg viewBox="0 0 640 440" preserveAspectRatio="xMidYMid slice">${a}</svg>`; document.querySelector('.before').innerHTML = `<svg viewBox="0 0 640 440" preserveAspectRatio="xMidYMid slice">${b}</svg>`;
  const r = document.querySelector('.ba input'); r.dir = 'ltr'; r.oninput = () => $('ba').style.setProperty('--x', r.value + '%');
}

/* Mawhiba: the 2016 table sits on a normal curve around 500 */
const TAB = [[787, .25], [760, .5], [733, 1], [705, 2], [688, 3], [675, 4], [665, 5]]; let sc = 720;
const X = v => (v - 200) / 680 * 1000, Yc = v => 300 - 230 * Math.exp(-((v - 500) ** 2) / 20000);
const curve = () => {
  const small = innerWidth < 700, pts = (a, b) => { let d = ''; for (let v = a; v <= b; v += 4) d += `L${X(v).toFixed(1)} ${Yc(v).toFixed(1)}`; return d.slice(1); }, x = X(sc), y = Yc(sc), row = TAB.find(r => sc >= r[0]), me = Math.abs(sc - 720) < 4, f = small ? 34 : 19;
  $('curve').innerHTML = `<defs><linearGradient id="cg" x1="0" x2="1"><stop offset="0" stop-color="#a9c0c9" stop-opacity=".1"/><stop offset=".6" stop-color="#a9c0c9" stop-opacity=".22"/><stop offset="1" stop-color="#ffb27a" stop-opacity=".5"/></linearGradient></defs><path d="M${pts(200, 880)}L1000 300L0 300Z" fill="url(#cg)"/><path d="M${pts(200, 880)}" fill="none" stroke="#cfdcdf" stroke-width="2.5"/><path d="M${pts(sc, 880)}L1000 300L${x} 300Z" fill="#ffb27a" opacity=".85"/><path d="M0 300H1000" stroke="rgba(245,240,232,.35)" stroke-width="1.5"/><path d="M${X(500)} 300V${Yc(500)}" stroke="rgba(245,240,232,.45)" stroke-dasharray="3 7" stroke-width="2"/><text x="${X(500)}" y="${small ? 344 : 330}" text-anchor="middle" font-size="${f}">${L('Average, 500', 'المتوسط 500')}</text><path d="M${x} 300V${y - 58}" stroke="#ffb27a" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${small ? 34 : 24}" fill="#ffb27a" opacity=".22"/><circle cx="${x}" cy="${y}" r="${small ? 18 : 12}" fill="#ffb27a"/><text class="v" x="${clamp(x, 80, 920)}" y="${y - (small ? 118 : 100)}" text-anchor="middle">${sc}</text><text class="p" x="${clamp(x, small ? 190 : 120, small ? 810 : 880)}" y="${y - (small ? 74 : 70)}" text-anchor="middle" font-size="${small ? 36 : 21}">${(me ? L('My score, ', 'درجتي، ') : '') + (row ? L('top ' + row[1] + '%', 'أعلى ' + row[1] + '%') : sc >= 500 ? L('above average', 'فوق المتوسط') : L('below average', 'تحت المتوسط'))}</text>`;
  $('curve').setAttribute('aria-valuenow', sc); $('curve').setAttribute('aria-label', L('Score', 'الدرجة'));
};
const setSc = v => { sc = clamp(Math.round(v), 200, 880); if (Math.abs(sc - 720) < 7) sc = 720; curve(); };
drag($('curve'), e => setSc(200 + spot($('curve'), e).x / 1000 * 680)); $('curve').onkeydown = e => { const d = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10 }[e.key]; if (d) { e.preventDefault(); setSc(sc + d); } }; draw.push(curve); addEventListener('resize', curve);

/* Training: where is the fault? */
const WARD = [['Fair guess, but the printer was working. Try again.', 'تخمين منطقي، بس الطابعة كانت شغالة. جرّب ثاني.'], ['<b>Right.</b> I traced the failure to the network and got the lab printing again.', '<b>صح.</b> تتبعت العطل إلى الشبكة، ورجّعت الطباعة للمختبر.'], ['The software was fine. Try again.', 'البرنامج كان سليم. جرّب ثاني.']]; let tried = [];
const chain = () => { all('#chain button').forEach((b, i) => b.className = tried.includes(i) ? i === 1 ? 'yes' : 'no' : ''); $('cans').innerHTML = tried.length ? L(...WARD[tried.at(-1)]) : ''; };
all('#chain button').forEach((b, i) => b.onclick = () => { if (tried.includes(1)) tried = []; tried.push(i); chain(); }); draw.push(chain);

/* Certificates, each with its own engraved rosette */
const CERTS = [
  ['Introductory Cybersecurity Training, 40 hours', 'التدريب التمهيدي في الأمن السيبراني، 40 ساعة', 'KAUST Academy and the National Cybersecurity Authority', 'أكاديمية كاوست والهيئة الوطنية للأمن السيبراني', 'February 2025', 'فبراير 2025', '', '#7fc4d6', [12, .22, 7], 'kaust'],
  ['Giftedness test, 720 of 880', 'مقياس موهبة، 720 من 880', 'Mawhiba', 'موهبة', 'Grade 6, 2016. Top 2%', 'سادس ابتدائي، 2016. أعلى 2%', '', '#b6a4ff', [9, .34, 5], 'mawhiba16'],
  ['Giftedness test, 700 of 880', 'مقياس موهبة، 700 من 880', 'Mawhiba', 'موهبة', 'Grade 9, 2019', 'ثالث متوسط، 2019', '', '#ffb27a', [11, .3, 6], 'mawhiba19'],
  ['Summer Enrichment Program, 60 hours', 'البرنامج الصيفي الإثرائي، 60 ساعة', 'Saudi Aramco', 'أرامكو السعودية', 'July to August 2021', 'يوليو إلى أغسطس 2021', '', '#a9d37f', [6, .42, 13], 'aramco'],
  ['Introduction to Cybersecurity Essentials, with honors', 'مقدمة في أساسيات الأمن السيبراني، بمرتبة الشرف', 'IBM, on Coursera', 'IBM على Coursera', 'January 2025', 'يناير 2025', '6TW8PEO66K4Y', '#f0cf7a', [14, .2, 5], 'ibm'],
  ['Network and Communications Security', 'أمن الشبكات والاتصالات', 'ISC2, on Coursera', 'ISC2 على Coursera', 'January 2025', 'يناير 2025', '11F5JJFW88B3', '#9aa8f0', [10, .3, 3], 'network'],
  ['Access Control Concepts', 'مفاهيم التحكم في الوصول', 'ISC2, on Coursera', 'ISC2 على Coursera', 'January 2025', 'يناير 2025', 'RUECS0K5GT63', '#e59ac0', [8, .38, 9], 'access'],
  ['Academic excellence, two years running', 'التفوق الدراسي، سنتين متتاليتين', 'King Abdulaziz University', 'جامعة الملك عبدالعزيز', '2022/23 and 2023/24', '2022/23 و2023/24', '', '#8fd3b0', [7, .28, 11], 'kau']];
$('certs').innerHTML = CERTS.map(c => `<li class="${c[9] ? 'pic' : ''}" style="--c:${c[7]}">${c[9] ? `<button class="shot" type="button"><img src="certs/${c[9]}-s.webp" width="1100" height="${{ kaust: 779, mawhiba16: 775, mawhiba19: 775, aramco: 802, kau: 687 }[c[9]] || 845}" loading="lazy" alt=""></button>` : ''}<p class="who"></p><h3></h3><p class="when"></p>${c[6] ? `<a href="https://coursera.org/verify/${c[6]}" target="_blank" rel="noopener"></a>` : ''}<canvas width="600" height="600" aria-hidden="true"></canvas></li>`).join('');
const cl = [...$('certs').children];
draw.push(() => cl.forEach((l, i) => { const c = CERTS[i], a = l.querySelector('a'), b = l.querySelector('.shot'); l.querySelector('.who').textContent = L(c[2], c[3]); l.querySelector('h3').textContent = L(c[0], c[1]); l.querySelector('.when').textContent = L(c[4], c[5]); if (a) a.textContent = L('Verify certificate', 'تحقق من الشهادة'); if (b) b.setAttribute('aria-label', L('Open the certificate: ', 'افتح الشهادة: ') + L(c[0], c[1])); }));
/* Tap a certificate to open it, tap again to read it close up */
{
  const view = $('view'), img = $('vimg'), pan = view.querySelector('.pan'); let from = null;
  const fly = back => { if (calm || !from) return null; const a = from.getBoundingClientRect(), b = img.getBoundingClientRect(); if (!b.width) return null; const s = a.width / b.width, k = [{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${s})` }, { transformOrigin: '0 0', transform: 'none' }]; return img.animate(back ? k.reverse() : k, { duration: back ? 220 : 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  const shut = () => { img.classList.remove('near'); const f = fly(true); f ? f.onfinish = () => view.close() : view.close(); };
  cl.forEach((l, i) => { const b = l.querySelector('.shot'), c = CERTS[i]; if (!b) return;
    b.onclick = () => { from = b.firstElementChild; img.classList.remove('near'); img.width = from.naturalWidth || 1100; img.height = from.naturalHeight || 800; img.src = from.currentSrc || from.src; img.alt = $('vname').textContent = L(c[0], c[1]); const big = new Image(); big.onload = () => { if (img.alt === L(c[0], c[1])) img.src = big.src; }; big.src = `certs/${c[9]}.webp`; $('vlink').hidden = !c[6]; $('vlink').href = c[6] ? 'https://coursera.org/verify/' + c[6] : ''; view.showModal(); fly(false); };
    b.onpointermove = e => { if (e.pointerType === 'touch' || calm) return; const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; b.style.cssText = `--x:${x * 100}%;--y:${y * 100}%;--rx:${(.5 - y) * 7}deg;--ry:${(x - .5) * 7}deg`; };
    b.onpointerleave = () => b.style.cssText = '';
  });
  img.onclick = e => { const r = img.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (img.classList.toggle('near')) { const n = img.getBoundingClientRect(), p = pan.getBoundingClientRect(); pan.scrollBy(n.left + n.width * x - (p.left + p.width / 2), n.top + n.height * y - (p.top + p.height / 2)); } };
  $('vclose').onclick = shut; pan.onclick = e => { if (e.target === pan) shut(); }; view.addEventListener('cancel', e => { e.preventDefault(); shut(); });
}
const rose = (l, i, t) => { const g = l.querySelector('canvas').getContext('2d'), [n, a, k] = CERTS[i][8]; g.clearRect(0, 0, 600, 600); g.strokeStyle = CERTS[i][7]; g.lineWidth = 1.5; for (let s = 0; s < 20; s++) { g.globalAlpha = .25 + .6 * (s / 20); g.beginPath(); for (let j = 0; j <= 240; j++) { const th = j / 240 * Math.PI * 2, r = (70 + s * 10) * (1 + a * Math.cos(n * th + s * .32 + t) * .5 + .12 * Math.cos(k * th - t * .7)), x = 300 + Math.cos(th) * r, y = 300 + Math.sin(th) * r; j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } };
cl.forEach((l, i) => rose(l, i, i)); const seen = new Set(), eye = new IntersectionObserver(es => es.forEach(e => { const i = cl.indexOf(e.target); e.isIntersecting ? seen.add(i) : seen.delete(i); })); cl.forEach(l => eye.observe(l));
if (!calm) { let f = 0; const spin = t => { requestAnimationFrame(spin); if (++f % 2 && seen.size) seen.forEach(i => (f + i * 2) % 4 < 2 && rose(cl[i], i, i + t / 2600)); }; requestAnimationFrame(spin); }

$('copy').onclick = () => { const m = t => { $('copy').textContent = t; setTimeout(() => $('copy').textContent = L('Copy email', 'انسخ الإيميل'), 1700); }; try { navigator.clipboard.writeText('RayanStriker@gmail.com').then(() => m(L('Copied', 'انسخ')), () => m(L('Select it above', 'حدده من فوق'))); } catch (e) { m(L('Select it above', 'حدده من فوق')); } };
const speak = on => { ar = on; document.documentElement.lang = on ? 'ar' : 'en'; document.documentElement.dir = on ? 'rtl' : 'ltr'; all('[data-ar]').forEach(e => e.innerHTML = on ? e.dataset.ar : e.dataset.en); $('lang').textContent = on ? 'English' : 'عربي'; try { localStorage.setItem('lang', on ? 'ar' : 'en'); } catch (e) {} sky.dir = on ? -1 : 1; hour.dir = on ? 'ltr' : 'rtl'; draw.forEach(f => f()); light(); };
$('lang').onclick = () => speak(!ar); let saved; try { saved = localStorage.getItem('lang'); } catch (e) {} speak(saved === 'ar');
}
