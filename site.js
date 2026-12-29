{
const $ = id => document.getElementById(id), all = (q, p = document) => [...p.querySelectorAll(q)], clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let ar = false; const L = (en, a) => ar ? a : en, draw = [];
all('[data-ar]').forEach(e => e.dataset.en = e.innerHTML);

/* The light: the sun follows the slider at the top, night waits at the end of the page. */
const hour = $('hour'), hero = document.querySelector('.hero'), last = $('contact'), bar = $('bar'), rooms = all('[data-bg]'), links = all('nav a');
let mine = 23.5;
let scene = '';
const veil = document.querySelector('.contact .veil'), dusk = document.querySelector('.hero .veil');
const light = () => {
  /* The scene is on only near the top and the end. It is set before it comes into view, then night falls with the scroll. */
  const y = scrollY, h = innerHeight, from = last.getBoundingClientRect().top / h, now = from < 1.5 ? 'end' : y < h * 1.05 ? 'top' : '', p = clamp(1 - from, 0, 1);
  sky.on = !!now; if (now && now !== scene) sky.snap = true; scene = now;
  sky.to = now === 'end' ? .84 + .16 * p : mine / 100; sky.lift = now === 'end' ? (1 - p) * .15 : y / h * .5; veil.style.transform = `scaleY(${1 - .68 * p})`; dusk.style.opacity = clamp(y / h * 2.2, 0, 1);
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

/* Rasd: a small working copy of the analyst's screen. Score = 0.4 rules + 0.4 isolation forest + 0.2 local outlier factor, alert at 70 */
{
  const S = [
    { u: 'omar.h', t: '03:14', p: [80, 91, 84], w: ['Usually signs in between 07:30 and 16:00', 'First time on this computer', 'Six wrong passwords just before'], k: 'T1078 Valid Accounts' },
    { u: 'sara.m', t: '11:52', p: [90, 78, 61], w: ['38 wrong passwords, then the right one', 'All of them within four minutes'], k: 'T1110 Brute Force' },
    { u: 'khalid.a', t: '22:40', p: [60, 88, 79], w: ['Opened 14 servers he had never used', 'Late evening, after a normal day'], k: 'T1021 Remote Services' },
    { u: 'noura.s', t: '09:05', p: [40, 35, 22], w: ['New laptop, but her usual hours', 'One odd sign is not enough for an alert'], k: '' },
    { u: 'fahad.q', t: '08:12', p: [0, 8, 5], w: ['Same laptop, same hour, same servers as every day'], k: '' }];
  let at = 0; const done = {}, sum = s => Math.round(s.p[0] * .4 + s.p[1] * .4 + s.p[2] * .2), rq = $('rq'), rd = $('rd');
  rq.innerHTML = S.map((s, i) => `<li><button type="button" class="${sum(s) >= 70 ? 'hot' : ''}"><b>${s.u}</b><span>${s.t}</span><em>${sum(s)}</em></button></li>`).join('');
  const show = () => {
    const s = S[at], n = sum(s), hot = n >= 70;
    all('button', rq).forEach((b, i) => { b.setAttribute('aria-pressed', i === at); b.classList.toggle('done', !!done[i]); });
    rd.innerHTML = `<p class="rs ${hot ? 'hot' : ''}"><b>${n}</b><span>${hot ? 'Does not fit' : 'Fits the pattern'}</span></p><div class="rb"><i style="width:${n}%" class="${hot ? 'hot' : ''}"></i><u></u></div><dl>${['Rules', 'Isolation forest', 'Outlier factor'].map((x, i) => `<div><dt>${x}</dt><dd>${s.p[i]}</dd></div>`).join('')}</dl><ul>${s.w.map(x => `<li>${x}</li>`).join('')}</ul>${s.k ? `<p class="rk">ATT&amp;CK ${s.k}</p>` : ''}${hot ? done[at] ? `<p class="rn">${done[at]} <button type="button" data-x="">Undo</button></p>` : '<p class="ra"><button type="button" data-x="Waiting for the employee to answer.">Ask the employee</button><button type="button" data-x="Closed as a false alarm.">False alarm</button></p>' : '<p class="rn">No alert was raised.</p>'}`;
  };
  rq.onclick = e => { const b = e.target.closest('button'); if (b) { at = all('button', rq).indexOf(b); show(); } };
  rd.onclick = e => { const b = e.target.closest('button'); if (b) { done[at] = b.dataset.x; show(); } }; show();
}

/* Movie recommender: the exact text recommender.py prints on MovieLens 100K */
{
  const M = [
    ['Star Wars', 'Star Wars (1977)', [['Return of the Jedi (1983)', .8845], ['Raiders of the Lost Ark (1981)', .7649], ['Empire Strikes Back, The (1980)', .7498], ['Toy Story (1995)', .7346], ['Godfather, The (1972)', .6973]]],
    ['Lion King', 'Lion King, The (1994)', [['Aladdin (1992)', .7532], ['Beauty and the Beast (1991)', .6879], ['Forrest Gump (1994)', .6816], ['Jurassic Park (1993)', .6619], ['E.T. the Extra-Terrestrial (1982)', .6468]]],
    ['Titanic', 'Titanic (1997)', [['Good Will Hunting (1997)', .5912], ['Contact (1997)', .553], ['Apt Pupil (1998)', .5484], ['Tomorrow Never Dies (1997)', .5345], ['Air Force One (1997)', .5304]]],
    ['Pulp Fiction', 'Pulp Fiction (1994)', [['Silence of the Lambs, The (1991)', .7492], ['Raiders of the Lost Ark (1981)', .7375], ['Fugitive, The (1993)', .7037], ['Usual Suspects, The (1995)', .6951], ['Back to the Future (1985)', .695]]],
    ['Jurassic Park', 'Jurassic Park (1993)', [['Top Gun (1986)', .7341], ['Speed (1994)', .7214], ['Raiders of the Lost Ark (1981)', .7157], ['Empire Strikes Back, The (1980)', .7144], ['Indiana Jones and the Last Crusade (1989)', .7046]]]];
  const EV = [['Global average', '1.1239', '0.9420'], ['Movie average', '1.0216', '0.8151'], ['Item-based KNN (k=30)', '0.9107', '0.7137']], out = $('tout'), tk = $('tk'); let run = 0;
  tk.innerHTML = M.map(m => `<button type="button">${m[0]}</button>`).join('') + '<button type="button">evaluate</button>';
  const go = (i, slow) => {
    const id = ++run, m = M[i], cmd = m ? `python recommender.py recommend "${m[0]}" -n 5` : 'python recommender.py evaluate';
    all('button', tk).forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    const w = m ? Math.max(...m[2].map(r => r[0].length)) : 21, L2 = m ? [`<b>Because you liked ${m[1]}:</b>`, `<s>${'title'.padStart(w)}  similarity</s>`, ...m[2].map(r => `<i style="--v:${r[1]}">${r[0].padStart(w)}  <em>${r[1].toFixed(4).padStart(10)}</em></i>`)] : [`<s>${''.padEnd(w)}    RMSE     MAE</s>`, ...EV.map(r => `<i style="--v:0">${r[0].padEnd(w)}  <em>${r[1]}  ${r[2]}</em></i>`)];
    const put = (c, n) => out.innerHTML = `<span class="ps">$</span> ${c}${n < 0 ? '<u></u>' : ''}\n${L2.slice(0, Math.max(n, 0)).join('\n')}`;
    if (!slow || calm) return put(cmd, 9);
    let c = 22; const tick = () => { if (id !== run) return; c += 2; if (c < cmd.length) { put(cmd.slice(0, c), -1); setTimeout(tick, 18); } else { let n = 0; const line = () => { if (id !== run) return; put(cmd, n); if (n++ < L2.length) setTimeout(line, 60); }; line(); } }; tick();
  };
  tk.onclick = e => { const b = e.target.closest('button'); if (b) go(all('button', tk).indexOf(b), true); }; go(0);
}

/* Mawhiba: my score on the 2016 curve, average 500 */
const curve = () => {
  const X = v => (v - 220) / 600 * 400, Y = v => 150 - 118 * Math.exp(-((v - 500) ** 2) / 20000), P = (a, b) => { let d = ''; for (let v = a; v <= b; v += 5) d += `L${X(v).toFixed(1)} ${Y(v).toFixed(1)}`; return d.slice(1); };
  $('curve').innerHTML = `<path d="M${P(220, 820)}L400 150L0 150Z" fill="rgba(169,192,201,.16)"/><path d="M${X(705)} 150L${P(705, 820)}L400 150Z" fill="#ffb27a"/><path d="M0 150H400" stroke="rgba(245,240,232,.35)"/><path d="M${X(720)} ${Y(720) - 4}V84" stroke="#ffb27a" stroke-width="1.5"/><text class="v" x="${X(720)}" y="74" text-anchor="middle">720</text><text x="${X(500)}" y="174" text-anchor="middle">${L('Average, 500', 'المتوسط 500')}</text><text class="p" x="${X(738)}" y="174" text-anchor="middle">${L('Top 2%', 'أعلى 2%')}</text>`;
  $('curve').setAttribute('aria-label', L('My score, 720, is in the top 2%. The average is 500.', 'درجتي 720 من أعلى 2%، والمتوسط 500.'));
};
draw.push(curve);

/* The hospital wakes up when you reach it */
{ const s = document.querySelector('.site'); new IntersectionObserver((e, o) => e.forEach(x => { s.classList.toggle('live', x.isIntersecting); }), { threshold: .15 }).observe(s); }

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
