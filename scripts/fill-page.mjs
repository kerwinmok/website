// write the history, the title screen's lines, and the photos and featured links at the top into public/index.html, from the files in data/ and media.json.
// run "npm run fill" after changing one of them
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pageFile = path.join(root, 'public/index.html');
const markers = (name) => [`<!-- ${name} start, written by "npm run fill" -->`, `<!-- ${name} end -->`];

// how each tag in projects.json reads on the page. the spaces around a slash don't break onto two lines
const tagNames = {
    java: 'Java', python: 'Python', web: 'JS\u00a0/\u00a0web', go: 'Go', rust: 'Rust', c: 'C', desktop: 'Desktop', mobile: 'Mobile\u00a0/\u00a0AI'
};
// the first few in projects.json are the ones i want people to see first
const featuredCount = 3;

const readJson = async (file) => JSON.parse(await readFile(path.join(root, file), 'utf8'));

const escapeHtml = (text) => text
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll('\u00a0', '&nbsp;');

// a link to a project's entry, like #calendar-organizer
const entryId = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function monthName(date) {
    return new Date(date.length === 7 ? `${date}-01` : date).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function renderLinks(links) {
    return links.map(([label, href]) => (
        `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`
    )).join(' ');
}

// an entry that folds. what it is goes next to the title, main and side are lists of html paragraphs
function renderFold(title, kind, main, side, isOpen, id = '') {
    return `<details class="entry"${id && ` id="${id}"`}${isOpen ? ' open' : ''}><summary><h4>${escapeHtml(title)}</h4><span>${escapeHtml(kind)}</span></summary><div class="entry-body"><div>${main.join('')}</div><div>${side.join('')}</div></div></details>`;
}

function projectEvent(project, index) {
    const isFeatured = index < featuredCount;
    const tags = project.tags.map((tag) => tagNames[tag]).join(', ');
    return {
        date: project.date,
        when: monthName(project.date),
        dot: isFeatured ? 'is-project is-featured' : 'is-project',
        data: `data-kind="project${isFeatured ? ' featured' : ''}" data-tags="${project.tags.join(' ')}"`,
        html: renderFold(project.title, tags, [`<p>${escapeHtml(project.text)}</p>`], [`<p class="entry-links">${renderLinks(project.links)}</p>`], isFeatured, isFeatured ? entryId(project.title) : '')
    };
}

function awardEvent(award) {
    return {
        date: award.date,
        when: award.when,
        dot: 'is-award',
        data: 'data-kind="award"',
        html: renderFold(award.title, 'Award', [
            `<p class="entry-for">${escapeHtml(award.name)}. ${escapeHtml(award.event)}.</p>`,
            `<p>${escapeHtml(award.text)}</p>`
        ], [
            `<p class="entry-links">${renderLinks(award.links)}</p>`
        ], true)
    };
}

// a job is a branch: it leaves the main line when i start and joins back when i finish
function jobEvents(job, photoCount) {
    const data = `data-kind="${job.id}"`;
    const dot = `is-${job.id}`;
    const spans = job.spans.map(([from, to]) => `${monthName(from)} to ${to ? monthName(to) : 'present'}`);
    const details = [
        `<p class="entry-note">${spans.join('<br />')}</p>`,
        // the street on one line, then the city and postal code together on the next
        `<p class="entry-note">${escapeHtml(job.address.replace(/, (.+)/, (_match, city) => `, ${city.replaceAll(' ', '\u00a0')}`))}</p>`
    ];
    if (photoCount > 0) {
        details.push(`<p class="entry-links"><button type="button" class="job-photos-btn" data-job="${job.id}" data-job-label="${escapeHtml(job.place)}">View ${photoCount} photo${photoCount === 1 ? '' : 's'}</button></p>`);
    }

    return job.spans.flatMap(([from, to], index) => {
        const branch = `${job.id}-${index}`;
        const isLatest = index === job.spans.length - 1;
        const start = {
            date: `${from}-01b`,
            when: monthName(from),
            dot,
            data,
            starts: branch,
            html: isLatest
                ? renderFold(`${job.role}, ${job.place}`, 'Job', [`<p>${escapeHtml(job.text)}</p>`], details, true)
                : `<p class="entry entry-step">Started at ${escapeHtml(job.place)}</p>`
        };
        if (!to) {
            return [start];
        }
        // "a" sorts under "b", so leaving one job sits below starting the next one in the same month
        return [start, { date: `${to}-01a`, when: monthName(to), dot, data, ends: branch, html: `<p class="entry entry-step">Finished at ${escapeHtml(job.place)}</p>` }];
    });
}

async function renderHistory(media) {
    const [projects, awards, jobs] = await Promise.all(['projects', 'awards', 'jobs'].map((name) => readJson(`data/${name}.json`)));
    const events = [...projects.map(projectEvent), ...awards.map(awardEvent), ...jobs.flatMap((job) => jobEvents(job, (media.jobs[job.id] || []).length))]
        .sort((a, b) => (a.date < b.date ? 1 : -1));

    // every year and every event gets its own row, newest first
    const branches = new Map();
    const lines = [];
    let row = 0;
    let year = '';
    events.forEach((event) => {
        if (event.date.slice(0, 4) !== year) {
            year = event.date.slice(0, 4);
            row += 1;
            lines.push(`<h3 class="year" style="--row: ${row}">${year}</h3>`);
        }
        row += 1;
        if (event.starts) {
            branches.set(event.starts, { ...branches.get(event.starts), start: row });
        }
        if (event.ends) {
            branches.set(event.ends, { ...branches.get(event.ends), end: row });
        }
        lines.push(`<div class="event" ${event.data} style="--row: ${row}"><i class="dot ${event.dot}"></i><span class="when">${event.when}</span>${event.html}</div>`);
    });

    const curves = jobs.flatMap((job) => job.spans.map((_span, index) => {
        const { start, end } = branches.get(`${job.id}-${index}`);
        return `<i class="branch is-${job.id}${end ? '' : ' is-open'}" data-kind="${job.id}" style="--lane: ${job.lane}; grid-row: ${end || 1} / ${start}"></i>`;
    }));

    const legend = [
        ['project', 'is-project', `${projects.length} projects`],
        ['featured', 'is-project is-featured', `${featuredCount} featured`],
        ['award', 'is-award', `${awards.length} awards`]
    ].map(([kind, mark, label]) => `<button type="button" data-show="${kind}" aria-pressed="false"><i class="${mark}"></i>${label}</button>`);
    // app.js adds the months, since they grow every month
    const jobLegend = jobs.map((job) => (
        `<button type="button" data-show="${job.id}" aria-pressed="false"><i class="is-${job.id}"></i><span data-spans="${job.spans.map(([from, to]) => `${from}/${to || ''}`).join(' ')}">${escapeHtml(job.place)}</span></button>`
    ));

    return [
        '<div class="legend" id="history-legend" role="group" aria-label="Show only">',
        ...[legend, jobLegend].flatMap((group) => ['    <div>', ...group.map((line) => `        ${line}`), '    </div>']),
        '</div>',
        `<div class="graph" id="graph" style="--rows: ${row + 1}">`,
        '    <i class="trunk"></i>',
        ...[...curves, ...lines].map((line) => `    ${line}`),
        '</div>'
    ].map((line) => `            ${line}`).join('\n');
}

// the first photos in media.json go at the top, the rest are added by app.js further down
function renderPhotos(media) {
    return media.gallery.slice(0, 3).map((photo, index) => {
        const sizes = `(max-width: 899px) ${index === 0 ? '48vw' : '26vw'}, ${index === 0 ? '31vw' : '15vw'}`;
        const file = (width, type) => `assets/photos/${photo.name}-${width}.${type}`;
        const sources = ['avif', 'webp'].map((type) => (
            `<source type="image/${type}" sizes="${sizes}" srcset="${photo.widths.map((width) => `${file(width, type)} ${width}w`).join(', ')}" />`
        ));
        return `            <button type="button" class="photo" data-photo="${index}">
                <picture>
                    ${sources.join('\n                    ')}
                    <img src="${file(photo.width, 'jpg')}" width="${photo.width}" height="${photo.height}" alt="${escapeHtml(photo.alt)}" decoding="async"${index === 0 ? ' fetchpriority="high"' : ''} />
                </picture>
            </button>`;
    }).join('\n');
}

// links from the top of the page to the projects i want people to see first
async function renderFeatured() {
    const projects = await readJson('data/projects.json');
    return projects.slice(0, featuredCount)
        .map((project) => `                    <li><a href="#${entryId(project.title)}">${escapeHtml(project.title)}</a></li>`)
        .join('\n');
}

// the title screen has my jobs on one line too, but sideways: from the first start to the latest start or end
async function renderGateLines() {
    const jobs = await readJson('data/jobs.json');
    const toMonths = (text) => Number(text.slice(0, 4)) * 12 + Number(text.slice(5));
    const starts = jobs.flatMap((job) => job.spans.map(([from]) => from));
    const ends = jobs.flatMap((job) => job.spans.map(([, to]) => to)).filter(Boolean);
    const months = [...starts, ...ends].map(toMonths);
    const first = Math.min(...months);
    const step = 1220 / (Math.max(...months) - first);
    // leave a gap when one job ends in the month another starts
    const toX = (month, others, gap) => Math.round(150 + (toMonths(month) - first) * step + (others.includes(month) ? gap : 0));

    const trunk = 112;
    const bend = 20;
    const dots = [];
    const curves = jobs.map((job) => {
        const top = trunk - 12 - job.lane * 28;
        const path = job.spans.map(([from, to]) => {
            const start = toX(from, ends, 13);
            dots.push([start, job.id]);
            const rise = `M${start} ${trunk}V${top + bend}q0-${bend} ${bend}-${bend}`;
            if (!to) {
                return `${rise}H1440`;
            }
            const end = toX(to, starts, -13);
            dots.push([end, job.id]);
            return `${rise}H${end - bend}q${bend} 0 ${bend} ${bend}V${trunk}`;
        });
        return `<path class="is-${job.id}" d="${path.join('')}"></path>`;
    });
    return [
        `<path d="M0 ${trunk}H1440"></path>`,
        ...curves,
        ...dots.sort((a, b) => a[0] - b[0]).map(([x, id]) => `<circle class="is-${id}" cx="${x}" cy="${trunk}" r="10"></circle>`)
    ].map((line) => `                ${line}`).join('\n');
}

// the page with everything between the markers swapped for a fresh copy
export async function fillPage() {
    const page = (await readFile(pageFile, 'utf8')).replaceAll('\r\n', '\n');
    const media = await readJson('public/media.json');
    const blocks = { history: await renderHistory(media), photos: renderPhotos(media), featured: await renderFeatured(), lines: await renderGateLines() };

    let filled = page;
    for (const [name, html] of Object.entries(blocks)) {
        const [first, last] = markers(name);
        const start = filled.indexOf(first);
        const end = filled.indexOf(last);
        if (start < 0 || end < start) {
            throw new Error(`could not find the two "${name}" comments in public/index.html`);
        }
        const indent = filled.slice(filled.lastIndexOf('\n', start) + 1, start);
        filled = `${filled.slice(0, start + first.length)}\n${html}\n${indent}${filled.slice(end)}`;
    }
    return { page, filled };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const { page, filled } = await fillPage();
    await writeFile(pageFile, filled);
    console.log(page === filled ? 'the page was already up to date' : 'updated public/index.html');
}
