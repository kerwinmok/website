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

export const css = `${baseCss}${bikeCss}
.graph-page{--ground:#e6ebf0;--ink:#12161b;--paper:var(--ground);--soft:#4a535d;background:var(--ground);color:var(--ink);font:400 17px/1.55 'Schibsted Grotesk',Arial,sans-serif;overflow-x:clip}
.is-staples{--lane:#d3121d}.is-aw{--lane:#ef7a00}.is-bmw{--lane:#1c69d4}.is-supervalu{--lane:#16904a}
header{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);min-height:600px}
.words{display:flex;flex-direction:column;justify-content:space-between;gap:36px;padding:26px 40px 44px 56px}
nav{display:flex;flex-wrap:wrap;gap:4px 26px;font-weight:700}
nav a{text-decoration:none;padding-block:8px}
nav a:hover{text-decoration:underline}
.name{font-size:20px;font-weight:700;margin-bottom:12px}
h1{font-size:50px;line-height:1.04;font-weight:800;letter-spacing:-.03em;text-wrap:balance}
.text{font-size:19px;margin-top:20px;max-width:36ch}
.photos{display:grid;grid-template-columns:2.1fr 1fr 1fr;gap:6px}
.photos img{width:100%;height:600px;object-fit:cover;object-position:32% 60%}
.photos img:first-child{object-position:44% 66%}
#history,.moto,footer{max-width:1440px;margin:0 auto;padding-inline:56px}
.legend{display:flex;flex-wrap:wrap;gap:10px 24px;padding-block:34px 26px;font-weight:500;font-size:16px}
.legend li{display:flex;align-items:center;gap:10px}
.legend li::before{content:'';width:30px;height:6px;border-radius:3px;background:var(--lane)}
.legend .is-project::before{width:15px;height:15px;border-radius:50%;border:4px solid var(--ink);background:var(--ground)}
.legend .is-award::before{width:14px;height:14px;border-radius:0;background:var(--ink);transform:rotate(45deg)}
.graph{--step:40px;display:grid;grid-template-columns:repeat(4,var(--step)) 118px minmax(0,1fr);position:relative}
.trunk{grid-column:1;justify-self:center;width:5px;background:var(--ink);border-radius:3px}
.branch{margin:29px calc(var(--step)/2 - 2.5px) -31px calc(var(--step)/2);border:5px solid var(--lane);border-left:0;border-radius:0 26px 26px 0}
.branch.is-open{margin-top:0;border-top:0;border-top-right-radius:0}
.dot{grid-column:1;justify-self:center;width:19px;height:19px;margin-top:20px;border-radius:50%;background:var(--lane);border:3px solid var(--ground);box-sizing:content-box;margin-top:17px;z-index:1}
.dot.is-project{width:12px;height:12px;border:5px solid var(--ink);background:var(--ground);margin-top:18px}
.dot.is-award{width:17px;height:17px;border-radius:0;background:var(--ink);transform:rotate(45deg);margin-top:18px}
.year{grid-column:6;font-size:44px;line-height:1;font-weight:800;letter-spacing:-.03em;padding-block:34px 10px}
.when{grid-column:5;padding-top:16px;color:var(--soft)}
.entry{grid-column:6;padding-block:14px 18px}
h3{font-size:22px;line-height:1.35;font-weight:700;letter-spacing:-.01em}
.step{font-weight:500;padding-block:2px}
.cols{display:grid;grid-template-columns:minmax(0,66ch) minmax(0,1fr);gap:8px 56px;margin-top:4px}
.side p{color:var(--soft)}
.side .links{font-weight:500}
.links a:hover{text-decoration-thickness:2px}
.for{font-weight:500}
.moto{padding-block:80px}
.moto>div:first-child{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.2fr);gap:40px}
.moto h2,footer h2{font-size:44px;line-height:1.05;font-weight:800;letter-spacing:-.03em;margin-bottom:28px}
.specs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:30px 28px;margin-top:44px}
.specs h3{margin-bottom:4px}
.specs dl div{padding-block:4px}
.specs dt{color:var(--soft);font-size:15px;line-height:1.3}
.specs dd{line-height:1.35;font-weight:500}
footer{padding-block:0 34px}
footer dl{display:grid;grid-template-columns:repeat(4,auto);justify-content:space-between;gap:20px 36px}
footer dt{color:var(--soft)}
footer dd{font-size:21px;font-weight:700}
footer>p{display:flex;justify-content:space-between;gap:20px;margin-top:72px}
@media (min-width:900px){@supports selector(::details-content){
.fold::details-content{content-visibility:visible;height:auto}
.fold summary{pointer-events:none}
}}
@media (max-width:1150px){header{grid-template-columns:1fr}.moto>div:first-child{grid-template-columns:1fr;gap:20px}.specs{grid-template-columns:repeat(3,minmax(0,1fr))}.cols{grid-template-columns:1fr}.side{display:flex;flex-wrap:wrap;gap:2px 18px}footer dl{grid-template-columns:repeat(2,auto);justify-content:start}}
@media (max-width:899px){
.words{padding:14px 20px 28px}h1{font-size:38px}
.photos{grid-template-columns:2fr 1.1fr 1.1fr;gap:4px}.photos img{height:270px}header{min-height:0}
#history,.moto,footer{padding-inline:16px 20px}
.legend{gap:8px 18px;font-size:16px;padding-block:26px 14px}
.graph{--step:19px;grid-template-columns:repeat(4,var(--step)) minmax(0,1fr);column-gap:0}
.when{grid-column:5;padding:12px 0 0 12px;font-size:15px;line-height:1.2}
.entry{grid-column:5;padding:29px 0 10px 12px}
.year{grid-column:5;font-size:36px;padding:26px 0 6px 12px}
.trunk{width:4px}.branch{border-width:4px;border-radius:0 13px 13px 0;margin:19px calc(var(--step)/2 - 2px) -22px calc(var(--step)/2)}
.dot,.dot.is-award{width:11px;height:11px;margin-top:11px}.dot.is-project{width:7px;height:7px;border-width:4px;margin-top:12px}
h3{font-size:19px;line-height:1.3}
.fold summary{display:flex;justify-content:space-between;gap:12px;min-height:34px}
.fold summary::after{content:'+';font-weight:500;font-size:22px;line-height:1.1;color:var(--soft)}
.fold[open] summary::after{content:'−'}
.cols{padding-bottom:10px}
.moto{padding-block:56px}.moto h2,footer h2{font-size:34px;margin-bottom:18px}
.specs{gap:26px 24px;margin-top:28px;grid-template-columns:repeat(2,minmax(0,1fr))}
footer dl{grid-template-columns:1fr;gap:12px}footer dd{font-size:19px;overflow-wrap:anywhere}footer>p{margin-top:48px}
}`;
