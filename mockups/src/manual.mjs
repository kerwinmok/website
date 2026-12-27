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

