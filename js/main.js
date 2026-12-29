// Page behaviour: the scroll story, charts, district lookup and questions.
(() => {
const { Y, R } = window.PB_DATA, $ = i => document.getElementById(i), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);

// Early washing model: straw soaks up water first, then potash washes out.
// Middle, low and high settings come from published studies and will be refitted to the lab results.
const STRAW = 2.2, wash = (mm, max, w, hold) => max * (1 - Math.exp(-Math.max(0, mm * 10 / STRAW - hold) / w)) * 100;
const mid = mm => wash(mm, .835, 12.5, 3.75), low = mm => wash(mm, .78, 18, 4.2), high = mm => wash(mm, .9, 7, 3.2);

// Story
const story = document.querySelector('.story'), panels = [...document.querySelectorAll('.panel')], NAMES = ['Start', 'Straw', 'Wet', 'Dry', 'Take', 'Try it'];
$('rail').innerHTML = NAMES.map((n, i) => `<li><button type="button" data-i="${i}" aria-label="${n}">${n}</button></li>`).join('');
const btns = [...$('rail').querySelectorAll('button')];
let field = null, cur = 0; try { field = PBField($('field')); } catch (e) { document.documentElement.classList.add('no3d'); }
const span = () => (story.offsetHeight - innerHeight) / 5, at = () => clamp((scrollY - story.offsetTop) / span(), 0, 5);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const go = i => scrollTo({ top: story.offsetTop + i * span(), behavior: still ? 'auto' : 'smooth' });
function tell() {
  const p = at(), i = Math.round(p); cur = i;
  panels.forEach((e, k) => e.classList.toggle('on', k === i)); btns.forEach((e, k) => k === i ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current'));
  const mine = +$('mm').value, own = p > 4.5, mm = own ? mine : clamp((p - 1.45) / .55) * 12, m = mid(mm);
  if (!own) { $('pc').textContent = Math.round(m) + '%'; $('pcs').textContent = `of the potash returns to the soil with ${Math.round(mm)} mm of water. The likely range is ${Math.round(low(mm))}% to ${Math.round(high(mm))}%.`; }
  const wet = own ? clamp(mine / 8) : clamp((p - 1.5) / .4) * (1 - clamp((p - 2.6) / .4)), sun = own ? 0 : clamp((p - 2.5) / .4) * (1 - clamp((p - 3.9) / .5));
  document.querySelector('.storm').style.opacity = wet * .85; document.querySelector('.warm').style.opacity = sun;
  field && field.set({ rain: wet, wet, mm: own ? mine : mm * (1 - clamp((p - 2.55) / .35)), rel: m / 100, sun, near: clamp((p - .4) / .5) * (1 - clamp((p - 1.35) / .4)), gather: clamp((p - 3.35) / .55) * (1 - clamp((p - 4.4) / .25)), high: clamp((p - 3.4) / .5) * (1 - clamp((p - 4.4) / .3)), yaw: p * .1 - .1 });
}
function pour() {
  const mm = +$('mm').value, m = mid(mm); $('mm').style.setProperty('--v', mm / 30 * 100 + '%'); $('mm').setAttribute('aria-valuetext', mm + ' millimetres of water');
  $('res').textContent = mm === 0 ? 'No water. All the potash leaves with the straw.' : m < 1 ? `${mm} mm only soaks the straw.` : `${mm} mm of water returns about ${Math.round(m)}% of the potash.`;
  $('rng').textContent = m < 1 ? 'Early model, not our own lab results yet.' : `Likely ${Math.round(low(mm))}% to ${Math.round(high(mm))}%. Early model, not our own lab results yet.`; tell();
}
$('mm').oninput = pour; $('rail').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
// Page Up and Page Down (and presentation clickers) move one step at a time
addEventListener('keydown', e => { const inside = scrollY < story.offsetTop + story.offsetHeight - innerHeight + 4; if (!inside || e.target.closest?.('input,select')) return;
  if (e.target === $('field') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { field && field.turn(e.key === 'ArrowLeft' ? -.25 : .25); return e.preventDefault(); }
  const d = e.key === 'PageDown' ? 1 : e.key === 'PageUp' ? -1 : 0; if (d && cur + d >= 0 && cur + d <= 5) { e.preventDefault(); go(cur + d); } });
// Links into the story land exactly on a step
document.querySelectorAll('a[href="#try"]').forEach(a => a.onclick = e => { e.preventDefault(); go(5); });
let tick = 0; addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; tell(); }); }, { passive: true });
const size = () => { field && field.resize(); tell(); }; new ResizeObserver(size).observe($('field'));
new IntersectionObserver(e => field && field.visible(e[0].isIntersecting)).observe(document.querySelector('.stage'));

// Rice plant drawing
{let g='';sd=5;for(let i=0;i<34;i++){const y=rr(48,84);g+=`<path d="M0 ${y.toFixed(1)}Q500 ${(y+rr(-9,9)).toFixed(1)} 1020 ${(66+rr(-7,7)).toFixed(1)}" stroke="hsl(${rr(349,356)} ${rr(46,62)}% ${rr(52,76)}%)" stroke-width="${rr(1.4,3.6).toFixed(1)}" fill="none"/>`}for(let i=0;i<7;i++){const x=rr(120,880),u=rnd()<.5?-1:1;g+=`<path d="M${x} 66Q${x+70} ${66+u*rr(24,44)} ${x+rr(130,200)} ${66+u*rr(34,60)}Q${x+90} ${66+u*18} ${x} 66Z" fill="hsl(352 50% ${rr(56,70)}%)"/>`}
for(let j=0;j<9;j++){const e=[1080+rr(0,100),66+(j-4)*12+rr(-4,4)];g+=`<path d="M1015 66Q1050 ${66+(j-4)*3} ${e[0]} ${e[1]}" stroke="#d9bd6c" stroke-width="1.6" fill="none"/>`;for(let i=1;i<9;i++){const t=.25+i*.085,x=1015+(e[0]-1015)*t,y=66+(e[1]-66)*t*t;g+=`<ellipse cx="${x.toFixed(1)}" cy="${(y+(i%2?4:-4)).toFixed(1)}" rx="8" ry="3.6" transform="rotate(${i%2?22:-22} ${x.toFixed(1)} ${y.toFixed(1)})" fill="hsl(44 ${rr(62,78)}% ${rr(56,72)}%)"/>`}}$('plant').innerHTML=g}
$('od').innerHTML = '<i></i>'.repeat(30); $('wb').innerHTML = '<i></i>'.repeat(16) + '<i class="o"></i>'.repeat(2);

// Rain
const need = () => document.querySelector('#pick input:checked').value;
for (const [id, k] of [['yo', 'o'], ['yw', 'w']]) $(id).innerHTML = Y[k][40].map(v => v === null ? '<div class="nd"></div>' : '<div><i></i></div>').join('') + Y[k][40].map((_, i) => `<span>${[0, 10, 20].includes(i) ? 1990 + i : ''}</span>`).join('');
function tubes() { for (const [id, k, n] of [['yo', 'o', 'Odisha'], ['yw', 'w', 'West Bengal']]) { const a = Y[k][need()]; [...$(id).querySelectorAll('div')].forEach((d, i) => { d.title = `${1990 + i}: ${a[i] === null ? 'no data' : a[i] + '% of districts'}`; if (a[i] !== null) d.firstChild.style.height = a[i] + '%'; }); $(id).setAttribute('aria-label', n + ', share of districts with enough rain. ' + a.map((v, i) => `${1990 + i}: ${v === null ? 'no data' : v + '%'}`).join(', ')); } look(); }
$('di').innerHTML = ['Odisha', 'West Bengal'].map(s => `<optgroup label="${s}">${R.map((r, i) => r[0] === s ? `<option value="${i}">${r[1]}</option>` : '').join('')}</optgroup>`).join('');
function look() { const r = R[$('di').value], n = +need(); $('ds').innerHTML = `the straw carries off about <b>${Math.round(r[2] * 15.9 * 1.2046 * .85)} kg of potash</b> per hectare. Washing it back would take about <b class="a">${Math.round(n * r[2] / 10)} mm of water</b>. Rain was enough in <b class="a">${r[{ 20: 4, 40: 5, 80: 6 }[n]]} of ${r[3]} years</b>.`; }
$('di').value = R.findIndex(r => r[1] === 'Cuttack'); $('di').onchange = look; $('pick').onchange = tubes; tubes();

// Voice call frame grows to fit its content
addEventListener('message', e => { if (e.source === $('fr').contentWindow && e.data?.h > 200) $('fr').style.height = Math.min(2000, e.data.h) + 'px'; });

// Pass mark drawing: water across, potassium released up
{ const x = l => 90 + l / 80 * 960, y = v => 205 - v / 100 * 185, t = (a, b, s, o = '') => `<text x="${a}" y="${b}" font-size="21" font-weight="600" fill="#1d3a42" ${o}>${s}</text>`;
$('goal').innerHTML = `<rect x="${x(0)}" y="${y(100)}" width="${x(40) - x(0)}" height="${y(70) - y(100)}" fill="#2f7f93"/><rect x="${x(70)}" y="${y(50)}" width="${x(80) - x(70)}" height="${y(0) - y(50)}" fill="#d65b6c"/><path d="M${x(0)} ${y(100)}V${y(0)}H${x(80)}" stroke="#1d3a42" stroke-width="3" fill="none"/>${t(x(20), y(82), 'Pass', 'text-anchor="middle" style="fill:#fff;font-size:27px"')}${t(x(75), y(21), 'Fail', 'text-anchor="middle" style="fill:#2b1014;font-size:27px"')}${[0, 50, 70, 100].map(v => t(80, y(v) + 7, v + '%', 'text-anchor="end"')).join('')}${[[0, '0', 'start'], [40, '40 litres per kg', 'middle'], [80, '80', 'end']].map(([l, s, a]) => t(x(l), 236, s, `text-anchor="${a}"`)).join('')}`; }

$('ev').innerHTML=[['#2f7f93','Known from published studies',['Rice straw holds most of the plant\'s potassium.','Water washes most of it out.']],['#e0b650','Estimated by us',['How much potash each district loses.','How often rain alone would be enough.']],['#d65b6c','Still to test',['How little water works, on straw from four sellers.','Whether five farmers can use the voice call.','Drying time, mould, labour and cattle feed quality in a real field.']]].map(([c,h,l])=>`<div style="--c:${c}"><h3>${h}</h3><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('');
$('faq').innerHTML=[['Why not just run an awareness campaign?','A campaign can explain the four steps. It can\'t tell a farmer how much water their straw needs, or whether this year\'s rain has already done the job.'],['Why not leave the straw in the field?','That keeps the potash too, and it\'s a good choice. But many farmers sell straw or need it for cattle. This is for them.'],['Isn\'t washing straw already known?','Yes. We\'re adding a tested water amount for local straw, linked to local rain, and given as spoken advice.'],['Where is the AI?','We tested it. A simple 5-year average predicted rice yield as well as or better than the machine learning models, so we kept the simple method.'],['Won\'t the wet straw rot?','It might if it isn\'t dried well. Drying is the main risk, and it still needs testing in a field.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('');
const start = d => { if (d?.mm != null) $('mm').value = d.mm; size(); pour(); document.documentElement.dataset.ready = 1; };
window.claude?.hot?.snapshot?.(() => ({ mm: $('mm').value })); if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start({});
})();
