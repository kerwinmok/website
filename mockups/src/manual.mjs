// a workshop manual: white pages, exploded views, parts tables, coloured edge tabs
import { about, awards, contact, jobs, monthNumber, motorcycle, now, photos, projects } from './content.mjs';
import { baseCss, bikeApartCss, bikeBox, bikeCss, bikeDrawing, esc, link, links, more, onBike, photo } from './parts.mjs';

export const title = 'Workshop manual';
export const fonts = 'Libre+Franklin:wght@400;500;600;800';

// where each number points: on the finished motorcycle, then once it's apart
const callouts = {
    engine: [[2190, 1500, 2330, 2080], [2130, 1860, 2520, 2090]],
    suspension: [[3130, 1290, 3560, 980], [3190, 1360, 3600, 1060]],
    brakes: [[3440, 1690, 3730, 2090], [3460, 1720, 3740, 2100]],
    tires: [[430, 1950, 270, 2090], [420, 1950, 270, 2090]],
    exhaust: [[1650, 1830, 1540, 2090], [1360, 2010, 1040, 2090]],
    tank: [[2290, 560, 2420, 260], [2120, 470, 2520, 300]]
};

const callout = (state) => {
    const set = motorcycle.parts.map(([id], index) => [id, index + 1, callouts[id][state]]);
    const lines = set.map(([, , [x, y, a, b]]) => `M${x} ${y}L${a} ${b}`).join('');
    const dots = set.map(([, , [x, y]]) => `<circle cx="${x}" cy="${y}" r="13"></circle>`).join('');
    return `<div class="callouts is-${state ? 'apart' : 'together'}">
<svg viewBox="${bikeBox}" aria-hidden="true"><path d="${lines}"></path>${dots}</svg>
${set.map(([id, number, [, , x, y]]) => `<a class="ball" href="#${id}" style="${onBike(x, y)}">${number}</a>`).join('')}
</div>`;
};

const specs = motorcycle.parts.map(([id, name, rows], index) => `<div class="spec" id="${id}">
<h3><span class="ball">${index + 1}</span>${name}</h3>
<table><tbody>${rows.map(([label, value], row) => `<tr><th scope="row"${row ? '' : ' style="width:36%"'}>${label}</th><td${row ? '' : ' style="width:64%"'}>${esc(value)}</td></tr>`).join('')}</tbody></table>
</div>`).join('\n');

const partsTable = (list, head) => `<table class="parts">
<thead${head ? '' : ' class="hidden"'}><tr><th scope="col" style="width:23%">Project</th><th scope="col" style="width:55%">What it does</th><th scope="col" style="width:12%">Made with</th><th scope="col" style="width:10%">Date</th></tr></thead>
<tbody>${list.map((project) => `<tr>
<th scope="row"><b>${esc(project.title)}</b>${links(project.links)}</th>
<td>${esc(project.text)}</td><td>${project.tags.join(', ')}</td><td>${project.when}</td>
</tr>`).join('\n')}</tbody></table>`;

const first = monthNumber('2021-08');
const span = monthNumber(now) - first;
const at = (month) => ((monthNumber(month) - first) / span * 100).toFixed(2);
const years = [2022, 2023, 2024, 2025, 2026];
const schedule = `<div class="schedule">
<div class="years" aria-hidden="true">${years.map((year) => `<span style="left:${at(`${year}-01`)}%">${year}</span>`).join('')}</div>
${jobs.map((job) => `<div class="lane"><span>${esc(job.place)}</span><div class="track">${job.spans.map(([from, to]) =>
        `<i style="left:${at(from)}%;width:${(at(to) - at(from)).toFixed(2)}%"></i>`).join('')}</div><b>${job.months} months</b></div>`).join('\n')}
</div>`;

const section = (id, name, inner) => `<section id="${id}" class="page"><span class="tab" aria-hidden="true">${name}</span><h2>${name}</h2>
${inner}</section>`;

export const body = `<div class="manual">
<header class="top"><a class="name" href="#about">${about.name}</a><nav aria-label="Sections">${['Projects', 'Awards', 'Experience', 'Gallery', 'Contact']
        .map((name) => `<a class="to-${name.toLowerCase()}" href="#${name.toLowerCase()}">${name}</a>`).join('')}</nav></header>
<main>
<section id="about" class="about">
<div class="intro"><h1>${about.headline}</h1><p>${about.text}</p></div>
<div class="figure">
<details class="apart"><summary><span class="when-shut">Take it apart</span><span class="when-out">Put it back</span></summary></details>
<div class="drawing">${bikeDrawing(`Line drawing of a ${motorcycle.name}`)}${callout(0)}${callout(1)}</div>
<p class="caption">${motorcycle.name}</p>
</div>
<div class="specs">${specs}</div>
</section>
${section('projects', 'Projects', `${partsTable(projects.slice(0, 3), true)}${more(projects.length, partsTable(projects.slice(3), false))}`)}
${section('awards', 'Awards', `<div class="notes">${awards.map((award) => `<article><h3>${esc(award.title)}</h3><p class="for">${esc(award.name)}, ${award.when}</p><p>${esc(award.text)}</p><p class="event">${esc(award.event)}</p>${links(award.links)}</article>`).join('\n')}</div>`)}
${section('experience', 'Experience', `${schedule}<div class="jobs">${jobs.map((job) => `<article><h3>${esc(job.role)}</h3><p class="for">${esc(job.place)}</p><p>${esc(job.text)}</p><p class="event">${job.dates.join('<br />')}</p><p class="event">${esc(job.address)}</p></article>`).join('\n')}</div>`)}
${section('gallery', 'Gallery', `<div class="plates">${photos.map((item) => `<figure>${photo(item)}<figcaption>${esc(item.alt)}</figcaption></figure>`).join('\n')}</div>`)}
${section('contact', 'Contact', `<table class="contact"><tbody>${contact.map(([label, text, href], row) => `<tr><th scope="row"${row ? '' : ' style="width:22%"'}>${label}</th><td${row ? '' : ' style="width:78%"'}>${link(text, href)}</td></tr>`).join('')}</tbody></table>`)}
</main>
<footer><span>© 2026 ${about.name}</span><a href="#about">Back to top</a></footer>
</div>`;

export const css = `${baseCss}${bikeCss}
.manual{--ink:#101214;--paper:#fff;--blue:#1d4fa8;--yellow:#ffcb05;--green:#1a7a45;--red:#cf2030;background:var(--paper);color:var(--ink);font:400 16px/1.5 'Libre Franklin',Arial,sans-serif;overflow-x:clip}
.top,.about,.page,footer{max-width:1440px;margin:0 auto;padding-inline:56px 96px}
.top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 32px;padding-block:22px 18px}
.name{font-weight:800;font-size:22px;text-decoration:none}
.top nav{display:flex;flex-wrap:wrap;gap:6px 26px}
.top nav a{font-weight:600;text-decoration:none;padding-block:8px;border-bottom:5px solid var(--tab)}
.to-projects,#projects{--tab:var(--blue);--on:#fff}
.to-awards,#awards{--tab:var(--yellow);--on:#101214}
.to-experience,#experience{--tab:var(--green);--on:#fff}
.to-gallery,#gallery{--tab:#101214;--on:#fff}
.to-contact,#contact{--tab:var(--red);--on:#fff}
.about{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,9fr);gap:0 40px;padding-block:26px 72px}
h1{font-size:46px;line-height:1.08;font-weight:800;letter-spacing:-.02em;text-wrap:balance}
.intro p{margin-top:22px;font-size:18px;max-width:34ch}
.figure{position:relative}
.drawing{position:relative}
.callouts{position:absolute;inset:0}
.callouts svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.callouts path{fill:none;stroke:var(--red);stroke-width:1.5px;vector-effect:non-scaling-stroke}
.callouts circle{fill:var(--red)}
.ball{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;border:2px solid var(--red);background:var(--paper);color:var(--red);font-weight:800;font-size:15px;line-height:1;text-decoration:none;flex:none}
.callouts .ball{position:absolute;transform:translate(-50%,-50%)}
.callouts .ball:hover{background:var(--red);color:#fff}
.caption{margin-top:26px;font-weight:600}
.apart{position:absolute;right:0;bottom:-8px;z-index:1}
.apart summary{font-weight:600;border:2px solid var(--ink);padding:9px 16px}
.apart summary:hover{background:var(--ink);color:#fff}
.apart[open] .when-shut,.apart:not([open]) .when-out{display:none}
.is-apart{visibility:hidden}
.apart[open]~.drawing .is-apart{visibility:visible}
.apart[open]~.drawing .is-together{visibility:hidden}
${bikeApartCss('.apart[open]~.drawing')}
.specs{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:36px 40px;margin-top:56px}
.spec h3{display:flex;align-items:center;gap:12px;font-size:20px;font-weight:800;padding-bottom:10px}
.spec:target h3{color:var(--red)}
table{border-collapse:separate;border-spacing:0;width:100%;table-layout:fixed;text-align:left}
th,td{vertical-align:top;border-top:1px solid #b9bec4;padding:8px 14px 8px 0}
.spec th{font-weight:400;color:#4d545c}.spec td{font-weight:500}
.page{position:relative;padding-block:0 88px}
h2{font-size:42px;line-height:1.1;font-weight:800;letter-spacing:-.02em;border-top:5px solid var(--ink);padding-block:16px 26px}
.tab{position:absolute;right:0;top:0;width:52px;height:190px;background:var(--tab);color:var(--on);display:grid;place-items:center;writing-mode:vertical-rl;font-weight:800;font-size:17px}
.parts th,.parts td{padding:18px 28px 20px 0}
.parts thead th{font-weight:600;color:#4d545c;padding-block:0 10px;border:0}
.parts .hidden th{padding:0;height:0;line-height:0;font-size:0}
.parts b{display:block;font-size:20px;line-height:1.25;font-weight:800;margin-bottom:8px}
.parts .links{font-weight:500;color:var(--blue)}
.more>summary{font-weight:600;border:2px solid var(--ink);padding:12px 18px;text-align:center;margin-top:8px}
.notes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px}
.notes article{border:3px solid var(--ink);padding:26px 28px 28px}
.notes h3,.jobs h3{font-size:24px;line-height:1.2;font-weight:800}
.for{font-weight:600;margin:4px 0 14px}
.event{color:#4d545c;margin-top:12px}
.notes .links{margin-top:14px;font-weight:500;color:var(--blue)}
.schedule{position:relative;padding-top:34px;margin-bottom:44px}
.years{position:absolute;inset:0 110px 0 220px}
.years span{position:absolute;top:0;bottom:0;border-left:1px solid #b9bec4;padding-left:8px;font-weight:600;color:#4d545c}
.lane{position:relative;display:grid;grid-template-columns:200px minmax(0,1fr) 90px;gap:20px;align-items:center;border-top:1px solid #b9bec4;min-height:46px}
.lane span{font-weight:600}.lane b{font-weight:600;text-align:right}
.track{position:relative;height:20px}
.track i{position:absolute;top:0;bottom:0;background:var(--green)}
.jobs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:36px}
.plates{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px}
.plates figcaption{margin-top:12px;max-width:34ch}
.contact th,.contact td{padding-block:14px;font-size:26px;line-height:1.3;overflow-wrap:anywhere}
.contact th{font-weight:400}.contact td{font-weight:600}
footer{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 24px;padding-block:22px 34px}
footer a{padding-block:4px}
@media (max-width:1080px){.about{grid-template-columns:1fr;gap:28px}.jobs{grid-template-columns:repeat(2,minmax(0,1fr))}.intro p{max-width:56ch}}
@media (max-width:899px){
.top,.about,.page,footer{padding-inline:20px 20px}
.specs,.notes,.jobs,.plates{grid-template-columns:1fr}
h1{font-size:36px}h2{font-size:34px;padding-right:60px}
.top nav{gap:4px 10px}.top nav a{font-size:15px}
.tab{width:34px;height:66px;font-size:0}
.ball{width:26px;height:26px;font-size:14px}
.caption{margin-top:22px}.apart{position:static;margin-bottom:26px;width:max-content}
.parts,.parts tbody,.parts tr,.parts th,.parts td{display:block}
.parts thead{display:none}
.parts tr{border-top:1px solid #b9bec4;padding-block:18px}
.parts th,.parts td{width:auto!important;border:0;padding:0}
.parts td{margin-top:10px}.parts td+td{margin-top:4px;color:#4d545c}
.years{inset:0 0 0 0}.lane{grid-template-columns:1fr auto;gap:4px 12px;padding-block:10px}
.track{grid-column:1/-1;grid-row:2}
.contact,.contact tbody,.contact tr,.contact th,.contact td{display:block;width:auto!important}
.contact th{font-size:16px;padding-block:12px 0}.contact td{border:0;font-size:19px;padding-block:0 12px}
}`;
