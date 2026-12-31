// Page behaviour: scroll story, soaking maths, charts, rain, savings and questions.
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

// Soaking maths. H = litres of water that 1 kg of straw still holds after a soak, W = clean water per kg.
// One tub leaves H/W of the dissolved potash. Two tubs, used water first, leave (H/W) squared. S = share of all potash that water can reach.
const got = (W, t, H, S) => Math.max(0, S * (1 - Math.pow(Math.min(1, H / W), t))) * 100, SET = { drained: [3.85, 4.95, 2.75], squeezed: [2, 2.45, 1.55] }, REACH = [.925, .9, .945];
const mid = (W, t, q) => got(W, t, SET[q ? 'squeezed' : 'drained'][0], REACH[0]), low = (W, t, q) => got(W, t, SET[q ? 'squeezed' : 'drained'][1], REACH[1]), high = (W, t, q) => got(W, t, SET[q ? 'squeezed' : 'drained'][2], REACH[2]);
$('square').innerHTML = '<rect x="0" y="0" width="640" height="640" rx="14" fill="#ffd3e4"/><rect id="s1" x="0" width="640" fill="#f0719f"/><rect id="s2" x="0" fill="#7d0a39"/><text class="d" x="24" y="48">Taken out by the first soak</text><text class="d" id="t1"></text><text id="t2"></text><text id="t3" x="0" y="690"></text>';
function maths() {
  const W = +$('mm').value, q = $('sq').checked, f = Math.min(1, SET[q ? 'squeezed' : 'drained'][0] / W), a = 640 * f, set = (id, o) => Object.entries(o).forEach(([k, v]) => $(id).setAttribute(k, v)), pc = v => Math.round(v * 100) + '%';
  $('mm').style.setProperty('--v', (W - 5) / 25 * 100 + '%'); $('mmv').textContent = W + ' litres';
  set('s1', { y: 640 - a, height: a }); set('s2', { y: 640 - a, height: a, width: a });
  const slim = a < 118; set('t1', { x: slim ? a + 20 : Math.min(a + 20, 640), y: 640 - a / 2 + 9 }); $('t1').textContent = f > .62 ? '' : a < 40 ? '' : 'Taken out by the second';
  set('t2', { x: 20, y: 640 - 24 }); $('t2').textContent = slim ? '' : 'Left: ' + pc(f * f); $('t3').textContent = `One tub leaves ${pc(f)}. Two tubs leave ${pc(f * f)}.`;
  $('res').textContent = `Two tubs bring back about ${Math.round(mid(W, 2, q))}% of the straw's potash. One tub brings back ${Math.round(mid(W, 1, q))}%.`;
  $('rng').textContent = `Predicted for two tubs, likely ${Math.round(low(W, 2, q))}% to ${Math.round(high(W, 2, q))}%, if the straw soaks long enough. Water can't reach about 7% of the potash.${q ? ' We assume squeezing leaves 2 litres of water in each kg of straw.' : ''}`;
}
$('mm').oninput = $('sq').onchange = maths; maths();

// Published results
$('bars').innerHTML = [['One wash', 15, 31], ['Three washes, fresh water each time', 45, 60], ['Three washes, reused water', 15, 58]].map(([n, l, p]) => `<div class="bar"><span>${n}</span><span>${l} litres per kg</span><i style="--p:${p}%"><b>${p}%</b></i></div>`).join('');
{ const x = l => 62 + l / 80 * 690, y = v => 440 - v / 100 * 410, line = (f, a, b) => { let d = ''; for (let l = a; l <= b; l += .5) d += (d ? 'L' : 'M') + x(l).toFixed(1) + ' ' + y(f(l)).toFixed(1); return d; }, t = (a, b, s, o = '') => `<text x="${a}" y="${b}" ${o}>${s}</text>`;
let back = ''; for (let l = 76; l >= 6; l--) back += 'L' + x(l).toFixed(1) + ' ' + y(low(l, 1)).toFixed(1);
$('soak').innerHTML = [0, 25, 50, 75, 100].map(v => `<path d="M62 ${y(v)}H752" stroke="#c4ded1" stroke-width="2"/>` + t(52, y(v) + 7, v + '%', 'text-anchor="end"')).join('') + [0, 20, 40, 60, 80].map(l => t(x(l), 470, l, 'text-anchor="middle"')).join('') + t(407, 508, 'Litres of water for each kg of straw', 'text-anchor="middle"')
 + `<path d="${line(l => high(l, 1), 6, 76)}${back}Z" fill="#1a6a43" opacity=".18"/><path d="${line(l => mid(l, 1), 6, 76)}" fill="none" stroke="#1a6a43" stroke-width="6" stroke-linecap="round"/>`
 + [[20, 79.5], [70, 83.4]].map(([l, v]) => `<circle cx="${x(l)}" cy="${y(v)}" r="12" fill="#c9155f" stroke="#f1f8f4" stroke-width="4"/>`).join('') + `<circle cx="${x(30)}" cy="${y(37.9)}" r="10" fill="#f1f8f4" stroke="#c9155f" stroke-width="5"/>`
 + t(x(20) - 8, y(79.5) + 94, 'Soaked 6 hours: 79%') + t(752, y(83.4) + 62, 'Soaked 24 hours: 83%', 'text-anchor="end"') + t(x(30) + 22, y(37.9) + 7, 'Sprayed 1 minute: 38%') + t(x(11), y(18), 'Our one-tub formula', 'style="fill:#1a6a43"'); }

// Rain
for (const [id, k, n] of [['yo', 'o', 'Odisha'], ['yw', 'w', 'West Bengal']]) { const a = Y[k];
  $(id).innerHTML = a.map((v, i) => v === null ? `<div class="nd" title="${1990 + i}: no data"></div>` : `<div title="${1990 + i}: ${v}%"><i style="height:${v}%"></i></div>`).join('') + a.map((_, i) => `<span>${[0, 10, 20].includes(i) ? 1990 + i : ''}</span>`).join('');
  $(id).setAttribute('aria-label', n + ', potash washed out by rain. ' + a.map((v, i) => `${1990 + i}: ${v === null ? 'no data' : v + '%'}`).join(', ')); }
$('di').innerHTML = ['Odisha', 'West Bengal'].map(s => `<optgroup label="${s}">${R.map((r, i) => r[0] === s ? `<option value="${i}">${r[1]}</option>` : '').join('')}</optgroup>`).join('');
const look = () => { const r = R[$('di').value]; $('ds').innerHTML = `the straw carries off about <b>${Math.round(r[2] * 16.28)} kg of potash</b> per hectare. Rain heavy enough to wash out even half came in <b>${r[4] || 'none'} of ${r[3]} years</b>.`; };
$('di').value = R.findIndex(r => r[1] === 'Cuttack'); $('di').onchange = look; look();

// Savings: 16.28 kg of K2O in a tonne of straw, 30 kg in a 50 kg bag of MOP, 80.6% of the potash cattle excrete is in urine
$('cows').innerHTML = [1, 2, 3, 4, 5, 6, 8, 10].map(n => `<option value="${n}">${n} ${n > 1 ? 'cattle' : 'cow'}</option>`).join(''); $('kgd').innerHTML = [2, 3, 4, 5, 6, 8].map(n => `<option value="${n}">${n} kg</option>`).join(''); $('cows').value = 2; $('kgd').value = 5;
function herd() { const day = $('cows').value * $('kgd').value, bags = day * 365 * 16.28 / 1000 * mid(10, 2) / 100 * .806 * $('ur').value / 30;
  $('cr').textContent = '\u20b9' + (Math.round(bags * 171) * 10).toLocaleString('en-IN'); $('cn').textContent = `That is ${bags.toFixed(1)} of a 50 kg bag, at \u20b91,710 a bag, and it takes ${day * 10} litres of water a day. A farm that already collects all its urine gains nothing.`.replace(bags >= 1 ? 'of a 50 kg bag' : '\u0000', 'bags of 50 kg'); }
$('cows').onchange = $('kgd').onchange = $('ur').onchange = herd; herd();

$('faq').innerHTML = [["Isn't washing straw already known?", "Yes. Factories have tested it to make cleaner fuel, and even reused the water. We are testing it on rice straw, by hand, with no machine or heating, and returning the potash to the farm's own soil. We haven't found a study that did that."], ["Isn't this a lot of work?", "For a whole harvest, yes. A tonne of straw needs about 10,000 litres and saves about \u20b9730 of potash. It makes most sense where people already soak straw for cattle."], ['Why not leave the straw in the field?', "That keeps the potash too, and it's a good choice. This is for farmers who sell their straw or need it for cattle."], ['Is the soak water safe?', "It's salty, and strong enough to pollute a pond. It should go on bare soil the same day, never into a pond or canal. We haven't tested it on plants."], ['Will the straw go mouldy?', "It could if it isn't dried or fed soon after soaking. We still need to test drying."], ['Where is the AI?', "We tested it. A simple 5-year average predicted rice yield as well as or better than the machine learning models, so we didn't use AI just to say we had."]].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
})();
