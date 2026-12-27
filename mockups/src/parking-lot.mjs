// the empty lot from the cat photos: painted stalls for projects, road signs for work and awards
import { about, awards, contact, jobs, motorcycle, photos, projects } from './content.mjs';
import { baseCss, bikeCss, bikeDrawing, esc, link, links, more, photo } from './parts.mjs';

export const title = 'Parking lot';
export const fonts = 'Overpass:wght@400;600;800;900';

const stall = (project) => `<article>
<h3>${esc(project.title)}</h3>
<p>${esc(project.text)}</p>
<p class="made">${project.tags.join(', ')}<br />${project.when}</p>
${links(project.links)}
</article>`;

// two empty stalls finish the last row on wide screens
const vacant = '<span class="vacant"></span>'.repeat((4 - (projects.length % 4)) % 4);

// the two yellow lines are measured from the photo, then carried on across the page
const painted = `<svg class="painted" viewBox="0 0 768 1024" aria-hidden="true">
<defs><linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="72" y1="0" x2="-620" y2="0"><stop offset="0" stop-color="#8c7a3f" stop-opacity="0"></stop><stop offset=".09" stop-color="#8c7a3f"></stop><stop offset="1" stop-color="#d9b544"></stop></linearGradient></defs>
<path fill="url(#fade)" d="M72 562L-1400 -340L-1400 -264L72 588ZM72 713L-1400 1310L-1400 1364L72 731Z"></path></svg>`;

export const body = `<div class="lot">
<header id="about">
<nav aria-label="Sections">${['Projects', 'Motorcycle', 'Experience', 'Awards', 'Gallery', 'Contact'].map((name) => `<a href="#${name.toLowerCase()}">${name}</a>`).join('')}</nav>
<div class="scene">${photo(photos[2])}${painted}</div>
<div class="words"><p class="road">${about.name}</p><h1>${about.headline}</h1><p class="text">${about.text}</p></div>
</header>
<main>
<section id="projects">
<h2>Projects</h2>
<div class="stalls">${projects.slice(0, 4).map(stall).join('\n')}</div>
${more(projects.length, `<div class="stalls">${projects.slice(4).map(stall).join('\n')}${vacant}</div>`)}
</section>
<section id="motorcycle">
<h2>${motorcycle.name}</h2>
<div class="bay">${bikeDrawing(`Line drawing of a ${motorcycle.name}`)}</div>
<div class="specs">${motorcycle.parts.map(([, name, rows]) => `<div><h3>${name}</h3><dl>${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></div>`).join('\n')}</div>
</section>
<section id="experience" class="work">
<div class="sign"><h2>Experience</h2><dl>${jobs.map((job) => `<div><dt>${esc(job.place)}</dt><dd>${job.months} mo</dd></div>`).join('')}</dl></div>
<div class="jobs">${jobs.map((job) => `<article><h3>${esc(job.role)}</h3><p class="made">${esc(job.place)}, ${esc(job.address)}</p><p>${esc(job.text)}</p><p>${job.dates.join('<br />')}</p></article>`).join('\n')}</div>
</section>
<section id="awards">
<h2>Awards</h2>
<div class="pair">${awards.map((award) => `<article class="sign blue"><h3>${esc(award.title)}</h3><p class="made">${esc(award.name)}, ${award.when}</p><p>${esc(award.text)}</p><p>${esc(award.event)}</p>${links(award.links)}</article>`).join('\n')}</div>
</section>
<section id="gallery">
<h2>Gallery</h2>
<div class="stalls photos">${photos.map((item) => photo(item)).join('')}</div>
</section>
</main>
<footer id="contact"><h2>Contact</h2>
<div class="blades">${contact.map(([, text, href]) => link(text, href, 'blade')).join('')}</div>
<p><span>© 2026 ${about.name}</span><a href="#about">Back to top</a></p></footer>
</div>`;

