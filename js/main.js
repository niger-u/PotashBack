// Page behaviour: scroll story, soaking maths, charts, rain, savings, salt meter and questions.
(() => {
const { Y, R } = window.PB_DATA, $ = i => document.getElementById(i), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Story: pictures fade as you scroll. Each step holds one or more pictures.
const NAMES = ['Soak', 'Wait', 'Again', 'Pour'], SHOTS = [['tubs-1', 0], ['tubs-2', .12], ['tubs-3', .24], ['tubs-4', .34], ['tubs-5', .52], ['field', .78]];
$('shots').innerHTML = SHOTS.map(([n]) => `<picture>${n === 'field' ? '' : `<source media="(max-width:760px)" srcset="images/phone/${n}.webp">`}<img src="images/${n}.webp" alt=""></picture>`).join('');
$('rail').innerHTML = NAMES.map((n, i) => `<li><button type="button" data-i="${i}">${n}</button></li>`).join('');
const story = $('how'), steps = [...document.querySelectorAll('.step')], btns = [...$('rail').querySelectorAll('button')], pics = [...$('shots').children], START = [0, .26, .5, .76];
let cur = 0; const run = () => story.offsetHeight - innerHeight;
function tell() {
  const p = clamp((scrollY - story.offsetTop) / run(), 0, 1), s = START.filter(v => p >= v - .001).length - 1, k = SHOTS.filter(v => p >= v[1]).length - 1;
  cur = s; steps.forEach((e, i) => e.classList.toggle('on', i === s)); btns.forEach((e, i) => i === s ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current'));
  pics.forEach((e, i) => e.classList.toggle('on', i <= k));
}
const go = i => scrollTo(0, story.offsetTop + (START[i] + (i === 3 ? .16 : .1)) * run());
$('rail').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
// Page Up, Page Down and presentation clickers move one step at a time inside the story
addEventListener('keydown', e => { const d = e.key === 'PageDown' ? 1 : e.key === 'PageUp' ? -1 : 0, y = scrollY - story.offsetTop; if (!d || y < -4 || y > run() + 4 || cur + d < 0 || cur + d > 3) return; e.preventDefault(); go(y < 4 && d > 0 ? 0 : cur + d); });
let tick = 0; addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; tell(); }); }, { passive: true }); addEventListener('resize', tell); tell();

// Soaking maths. H = litres of water that 1 kg of straw still holds after a soak, W = clean water per kg, minutes = time in each tub.
// After a long soak one tub leaves H/W of the reachable potash, and two tubs (used water first) leave (H/W) squared.
// In a shorter soak part of the gap stays open: exp(-(minutes/20.4)^0.451), fitted to 15 fresh-water washes of wheat straw from two papers (Singhal and others 2021).
const REACH = .925, HELD = { drained: 3.85, squeezed: 2 }, open = m => Math.exp(-Math.pow(m / 20.36, .451));
function left(W, tubs, H, m) { // share of reachable potash still in the straw, once the used water has settled over several batches
  const e = open(m); let used = 0, x = 1;
  for (let b = 0; b < 15; b++) { x = 1; let reuse = 0; for (let i = 0; i < tubs; i++) { const vol = i ? W + H : W, tot = x + (i === tubs - 1 ? 0 : used * W), eq = tot * H / vol; x = eq + (x - eq) * e; reuse = (tot - x) / (vol - H); } used = reuse; }
  return x; }
const back = (W, tubs, H, m) => REACH * (1 - left(W, tubs, H, m)) * 100, TIMES = [[5, '5 minutes'], [15, '15 minutes'], [30, '30 minutes'], [60, '1 hour'], [120, '2 hours'], [180, '3 hours'], [360, '6 hours'], [720, '12 hours'], [1440, '24 hours']];
$('square').innerHTML = '<rect x="0" y="0" width="640" height="640" rx="14" fill="#ffd3e4"/><rect id="s1" x="0" width="640" fill="#f0719f"/><rect id="s2" x="0" fill="#7d0a39"/><text class="d" id="t0" x="24" y="48">Taken out by the first soak</text><text class="d" id="t1"></text><text id="t2" x="20" y="616"></text><text id="t3" x="0" y="690"></text>';
function maths() {
  const W = +$('mm').value, [m, name] = TIMES[$('tt').value], H = HELD[$('sq').checked ? 'squeezed' : 'drained'], one = left(W, 1, H, m), two = left(W, 2, H, m), a = 640 * one, w = 640 * two / one, set = (id, o) => Object.entries(o).forEach(([k, v]) => $(id).setAttribute(k, v)), pc = v => Math.round(v * 100) + '%';
  $('mm').style.setProperty('--v', (W - 5) / 25 * 100 + '%'); $('mmv').textContent = W + ' litres'; $('tt').style.setProperty('--v', $('tt').value / 8 * 100 + '%'); $('ttv').textContent = name; $('tt').setAttribute('aria-valuetext', name);
  set('s1', { y: 640 - a, height: a }); set('s2', { y: 640 - a, height: a, width: w });
  $('t0').textContent = 640 - a > 70 ? 'Taken out by the first soak' : ''; set('t1', { x: w + 16, y: 640 - a / 2 + 9 }); $('t1').textContent = a < 40 ? '' : 640 - w > 325 ? 'Taken out by the second' : 640 - w > 130 ? 'Second' : '';
  $('t2').textContent = a > 60 && w > 130 ? 'Left: ' + pc(two) : ''; $('t3').textContent = `One tub leaves ${pc(one)}. Two tubs leave ${pc(two)}.`;
  $('res').textContent = `Two tubs bring back about ${Math.round(back(W, 2, H, m))}% of the straw's potash. One tub brings back ${Math.round(back(W, 1, H, m))}%.`;
  $('rng').textContent = `This uses the speed measured for wheat straw. We don't know yet whether rice straw is faster or slower. Water can't reach about 7% of the potash.${$('sq').checked ? ' We assume squeezing leaves 2 litres of water in each kg of straw.' : ''}`;
}
$('mm').oninput = $('tt').oninput = $('sq').onchange = maths; maths();

// Published results
$('bars').innerHTML = [['One wash', 15, 31], ['Three washes, fresh water each time', 45, 60], ['Three washes, reused water', 15, 58]].map(([n, l, p]) => `<div class="bar"><span>${n}</span><span>${l} litres per kg</span><i style="--p:${p}%"><b>${p}%</b></i></div>`).join('');
{ const x = v => 70 + v * 5.5, y = v => 570 - v * 5.5, t = (a, b, s, o = '') => `<text x="${a}" y="${b}" ${o}>${s}</text>`, dot = (p, m, f) => `<circle cx="${x(p)}" cy="${y(m)}" r="12" fill="${f}" stroke="#f1f8f4" stroke-width="4"/>`;
const FIT = [[20.4, 25.7], [37.3, 32.7], [50.3, 50.3], [28.3, 31.1], [49.3, 46.4], [63.5, 59.7], [35.5, 35.1], [58.9, 53], [72.7, 63.8], [20.4, 30.7], [28.3, 33.8], [35.5, 41.3], [47.9, 52.5], [55.3, 59.8], [64, 61.2]];
$('soak').innerHTML = [0, 25, 50, 75, 100].map(v => `<path d="M70 ${y(v)}H620" stroke="#c4ded1" stroke-width="2"/>` + t(60, y(v) + 7, v + '%', 'text-anchor="end"') + t(x(v), 602, v + '%', 'text-anchor="middle"')).join('') + t(345, 642, 'What the formula says', 'text-anchor="middle"') + t(0, -8, 'What was measured')
 + `<path d="M${x(0)} ${y(0)}L${x(100)} ${y(100)}" stroke="#1a6a43" stroke-width="5" stroke-linecap="round"/>` + FIT.map(([p, m]) => `<circle cx="${x(p)}" cy="${y(m)}" r="8" fill="#f1f8f4" stroke="#1a6a43" stroke-width="4"/>`).join('')
 + `<path d="M${x(88)} ${y(58.3)}H${x(64)}" stroke="#c9155f" stroke-width="3" stroke-dasharray="4 8"/><path d="M${x(91) - 10} ${y(58.3) - 10}l20 20m0 -20l-20 20" stroke="#c9155f" stroke-width="5" stroke-linecap="round"/>` + dot(60.9, 58.3, '#c9155f') + dot(87.3, 83.4, '#1b3f9a') + dot(72.8, 79.5, '#1b3f9a')
 + t(x(91), y(58.3) - 26, 'First version', 'text-anchor="middle"') + t(x(60.9) + 4, y(58.3) + 40, 'Reused water') + t(x(87.3) - 2, y(83.4) + 40, '24 hours') + t(x(72.8) - 20, y(79.5) + 7, '6 hours', 'text-anchor="end"') + t(x(38), y(20), 'Washes used to set it', 'style="fill:#1a6a43"'); }

// Rain
for (const [id, k, n] of [['yo', 'o', 'Odisha'], ['yw', 'w', 'West Bengal']]) { const a = Y[k];
  $(id).innerHTML = a.map((v, i) => v === null ? `<div class="nd" title="${1990 + i}: no data"></div>` : `<div title="${1990 + i}: ${v}%"><i style="height:${v}%"></i></div>`).join('') + a.map((_, i) => `<span>${[0, 10, 20].includes(i) ? 1990 + i : ''}</span>`).join('');
  $(id).setAttribute('aria-label', n + ', potash washed out by rain. ' + a.map((v, i) => `${1990 + i}: ${v === null ? 'no data' : v + '%'}`).join(', ')); }
$('di').innerHTML = ['Odisha', 'West Bengal'].map(s => `<optgroup label="${s}">${R.map((r, i) => r[0] === s ? `<option value="${i}">${r[1]}</option>` : '').join('')}</optgroup>`).join('');
const look = () => { const r = R[$('di').value]; $('ds').innerHTML = `the straw carries off about <b>${Math.round(r[2] * 16.28)} kg of potash</b> per hectare. Rain heavy enough to wash out even half came in <b>${r[4] || 'none'} of ${r[3]} years</b>.`; };
$('di').value = R.findIndex(r => r[1] === 'Cuttack'); $('di').onchange = look; look();

// What a mushroom grower pours away: 10 to 15 kg of mushrooms from 100 kg of straw, 16.28 kg of K2O in a tonne of straw,
// one 12-hour soak in 10 litres per kg, and potash at 1,710 rupees for a 50 kg MOP bag (30 kg of K2O)
$('kgm').innerHTML = [250, 500, 1000, 2000, 5000].map(n => `<option value="${n}">${n.toLocaleString('en-IN')} kg</option>`).join(''); $('kgm').value = 1000;
function grower() { const y = +$('kgm').value, pot = (rate, share) => y / rate / 1000 * 16.28 * share / 100, one = back(10, 1, HELD.drained, 720), two = back(10, 2, HELD.drained, 180), rs = k => '\u20b9' + (Math.round(k * 57 / 100) * 100).toLocaleString('en-IN'), n = v => Math.round(v).toLocaleString('en-IN');
  $('cr').textContent = `${rs(pot(.15, one))} to ${rs(pot(.1, one))}`; $('cn').textContent = `That is ${n(pot(.15, one))} to ${n(pot(.1, one))} kg of potash, from ${(y / 150).toFixed(1)} to ${(y / 100).toFixed(1)} tonnes of straw. Two 3-hour soaks would save ${n(pot(.15, two))} to ${n(pot(.1, two))} kg with the same water.`; }
$('kgm').onchange = grower; grower();

// Salt meter to potash. Potassium (g per litre) = RATE x rise in conductivity (dS/m). One dS/m is 500 ppm on common meters.
// RATE: 0.26 to 0.28 from wheat straw soaked 30 minutes or more (Singhal and others 2021), 0.30 from rice straw (Zarei and others 2025).
// RATE will be replaced by our own rice straw result. Land is worked out at 30 kg of potash (K2O) per hectare, and shop potash (MOP) is 60% K2O.
const RATE = [.24, .28, .31];
$('tub').innerHTML = '<path d="M60 120H580L545 372Q542 392 520 392H120Q98 392 95 372Z" fill="#fff"/><path id="wat" d="M76 170H564L538 362Q536 378 518 378H122Q104 378 102 362Z"/><path d="M50 104H590a14 14 0 0 1 0 28H50a14 14 0 0 1 0-28Z" fill="#1b3f9a"/><g transform="rotate(9 330 190)"><rect x="312" y="150" width="36" height="160" rx="10" fill="#dfe9e4"/><path d="M320 306v34M340 306v34" stroke="#0c3a26" stroke-width="6" stroke-linecap="round"/><rect x="272" y="4" width="116" height="176" rx="26" fill="#0c3a26"/><rect x="286" y="34" width="88" height="56" rx="8" fill="#d9f2c4"/><text id="lcd" x="330" y="73" text-anchor="middle"></text><circle cx="330" cy="126" r="15" fill="#f4c94f"/></g>';
function meter() {
  const v = i => Math.max(0, +$(i).value || 0), rise = (v('ps') - v('pc')) / 500, k = f => f * Math.max(0, rise) * v('pl') * 1.2046, n = x => (x < 10 ? Math.round(x * 10) / 10 : x < 100 ? Math.round(x) : Math.round(x / 10) * 10).toLocaleString('en-IN'), g = x => x >= 1000 ? (Math.round(x / 100) / 10).toLocaleString('en-IN') + ' kg' : n(x) + ' g';
  const [lo, mid, hi] = RATE.map(k), bad = $('pf').checked; $('lcd').textContent = v('ps'); $('wat').setAttribute('fill', `color-mix(in srgb, #c9155f ${Math.round(Math.min(1, Math.max(0, rise) / 7) * 92)}%, #9fd8ee)`);
  $('mr').textContent = bad ? 'Keep this water off crops.' : rise <= 0 ? 'The soak water must read higher than the clean water.' : `About ${g(mid)} of potash. That's enough for ${n(mid / 3)} square metres.`;
  $('mn').textContent = bad ? 'The method is only for plain water, or water with lime.' : rise <= 0 ? 'Check both readings.' : `It could be anywhere from ${g(lo)} to ${g(hi)}. The middle figure equals about ${g(mid / .6)} of potash fertiliser from a shop. We worked out the land at 30 kg of potash per hectare. This is a rough guide from two published studies, for straw soaked at least 30 minutes. A salt meter reads every salt, so we'll set it again with our own lab results.`;
}
$('mf').oninput = meter; $('mf').onsubmit = e => e.preventDefault(); meter();

$('faq').innerHTML = [["Will the mushrooms still grow?", "We don't know yet. Growers already soak and drain the straw, and our total soaking time matches the best one in an Odisha study. But using a second tub could still change the yield, so it needs its own test."],
["Where does the water go now?", "We're asking growers. The guides we read say to drain the straw, but not what to do with the water."],
["Isn't washing straw already known?", "Yes. Factories have tested it to make cleaner fuel, and even reused the water. A 2025 study in California reported the idea of putting rice straw soak water back on fields, but didn't test it. We haven't found anyone who tested it with mushroom growers' water."],
["What if growers add chemicals?", "Then the water must not go on crops. Some oyster mushroom growers soak straw with formalin and a fungicide. Our method is only for plain water, or water with lime."],
["Is the soak water safe?", "It's salty, and strong enough to pollute a pond. It should go on soil the same day, never into a pond or canal. It will probably need thinning first. Our seed test will show how much."],
["What about arsenic?", "Rice straw in parts of West Bengal holds a little arsenic, and some may come out in the water. So straw from badly affected areas shouldn't be used until the water has been tested. We haven't measured it."],
["Could cattle farmers use it?", "Yes, if they soak straw and drain it before feeding. The saving is small, up to about \u20b91,080 a year for two cattle. If the cow drinks the water, our method does nothing."],
["Why not leave the straw in the field?", "That keeps the potash too, and it's a good choice. This is for straw that is already being used."],
["Where is the AI?", "We tested it. A simple 5-year average predicted rice yield as well as or better than the machine learning models, so we didn't use AI just to say we had."]].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
})();
