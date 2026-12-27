// the whole site as one commit graph: projects sit on the main line, jobs branch off and merge back
import { about, awards, contact, jobs, motorcycle, photos, projects } from './content.mjs';
import { baseCss, bikeCss, bikeDrawing, esc, link, links, photo } from './parts.mjs';

export const title = 'Commit graph';
export const fonts = 'Schibsted+Grotesk:wght@400;500;700;800';

const lanes = { staples: 1, supervalu: 1, aw: 2, bmw: 3 };
const monthName = (month) => new Date(`${month}-02`).toLocaleDateString('en-CA', { month: 'short', year: 'numeric' }).replace('.', '').toLowerCase();

const fold = (name, inner) => `<details class="fold"><summary><h3>${name}</h3></summary>${inner}</details>`;

const events = [
    ...projects.map((project) => ({
        day: project.day,
        when: project.when,
        dot: 'project',
        html: fold(esc(project.title), `<div class="cols"><p>${esc(project.text)}</p><div class="side"><p>${project.tags.join(', ')}</p>${links(project.links)}</div></div>`)
    })),
    ...awards.map((award) => ({
        day: award.day,
        when: award.when,
        dot: 'award',
        html: fold(esc(award.title), `<div class="cols"><div><p class="for">${esc(award.name)}. ${esc(award.event)}.</p><p>${esc(award.text)}</p></div><div class="side"><p>award</p>${links(award.links)}</div></div>`)
    })),
    ...jobs.flatMap((job) => job.spans.flatMap(([from, to], index) => {
        const latest = index === job.spans.length - 1;
        const start = {
            day: `${from}-01b`,
            when: monthName(from),
            dot: job.id,
            starts: `${job.id}-${index}`,
            html: latest
                ? fold(`${esc(job.role)}, ${esc(job.place)}`, `<div class="cols"><p>${esc(job.text)}</p><div class="side"><p>${job.dates.join('<br />')}</p><p>${esc(job.address)}</p></div></div>`)
                : `<p class="step">Started at ${esc(job.place)}</p>`
        };
        const end = { day: `${to}-01a`, when: to && monthName(to), dot: job.id, ends: `${job.id}-${index}`, html: `<p class="step">Finished at ${esc(job.place)}</p>` };
        return to ? [start, end] : [start];
    }))
].sort((a, b) => (a.day < b.day ? 1 : -1));

// year headings take a row of their own, then every event gets the next one down
let row = 0;
let year = '';
const rows = [];
const found = {};
for (const event of events) {
    if (event.day.slice(0, 4) !== year) {
        year = event.day.slice(0, 4);
        row += 1;
        rows.push(`<h2 class="year" style="grid-row:${row}">${year}</h2>`);
    }
    row += 1;
    if (event.starts) found[event.starts] = { ...found[event.starts], start: row };
    if (event.ends) found[event.ends] = { ...found[event.ends], end: row };
    rows.push(`<i class="dot is-${event.dot}" style="grid-row:${row}"></i><p class="when" style="grid-row:${row}">${event.when}</p><div class="entry" style="grid-row:${row}">${event.html}</div>`);
}

const branches = Object.entries(found).map(([key, { start, end }]) => {
    const id = key.split('-')[0];
    return `<i class="branch is-${id}${end ? '' : ' is-open'}" style="grid-row:${end || 1}/${start};grid-column:1/${lanes[id] + 2}"></i>`;
}).join('');

export const body = `<div class="graph-page">
<header id="about">
<div class="words">
<nav aria-label="Sections"><a href="#history">History</a><a href="#motorcycle">Motorcycle</a><a href="#contact">Contact</a></nav>
<div><p class="name">${about.name}</p><h1>${about.headline}</h1><p class="text">${about.text}</p></div>
</div>
<div class="photos">${photos.map((item) => photo(item)).join('')}</div>
</header>
<main>
<section id="history" aria-label="Projects, jobs and awards, newest first">
<ul class="legend"><li class="is-project">${projects.length} projects</li><li class="is-award">${awards.length} awards</li>${jobs.map((job) => `<li class="is-${job.id}">${esc(job.place)}, ${job.months} months</li>`).join('')}</ul>
<div class="graph"><i class="trunk" style="grid-row:1/${row + 1}"></i>${branches}
${rows.join('\n')}</div>
</section>
<section id="motorcycle" class="moto">
<div><h2>${motorcycle.name}</h2>${bikeDrawing(`Line drawing of a ${motorcycle.name}`)}</div>
<div class="specs">${motorcycle.parts.map(([, name, list]) => `<div><h3>${name}</h3><dl>${list.map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></div>`).join('\n')}</div>
</section>
</main>
<footer id="contact"><h2>Contact</h2>
<dl>${contact.map(([label, text, href]) => `<div><dt>${label}</dt><dd>${link(text, href)}</dd></div>`).join('')}</dl>
<p><span>© 2026 ${about.name}</span><a href="#about">Back to top</a></p></footer>
</div>`;

