// tail light red and night photos, with big condensed names doing the work
import { about, awards, contact, jobs, motorcycle, photos, projects } from './content.mjs';
import { baseCss, bikeCss, bikeDrawing, esc, link, links, more, photo } from './parts.mjs';

export const title = 'Tail light';
export const fonts = 'Sofia+Sans+Extra+Condensed:wght@800;900&amp;family=Sofia+Sans:wght@400;600;700';

const row = (project) => `<article>
<h3>${esc(project.title)}</h3>
<p>${esc(project.text)}</p>
<div class="side"><span>${project.tags.join(', ')}</span><span>${project.when}</span>${links(project.links)}</div>
</article>`;

export const body = `<div class="tail">
<section id="about" class="hero">
<div class="words">
<nav aria-label="Sections">${['projects', 'motorcycle', 'experience', 'awards', 'gallery', 'contact'].map((name) => `<a href="#${name}">${name}</a>`).join('')}</nav>
<div><p class="big">kerwin<br />mok</p>
<h1>${about.headline}</h1>
<p>${about.text}</p></div>
</div>
${photo(photos[0])}
</section>
<main>
<section id="projects" class="projects">
<h2>projects</h2>
${projects.slice(0, 4).map(row).join('\n')}
${more(projects.length, projects.slice(4).map(row).join('\n'))}
</section>
<section id="motorcycle" class="moto">
<div class="ride">${bikeDrawing(`Line drawing of a ${motorcycle.name}`)}</div>
<div class="inner">
<h2>daytona 675r</h2><p class="year">${motorcycle.name}</p>
<div class="specs">${motorcycle.parts.map(([, name, rows]) => `<div><h3>${name}</h3><dl>${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></div>`).join('\n')}</div>
</div>
</section>
<section id="experience" class="work">
<div class="inner"><h2>experience</h2>
<div class="jobs">${jobs.map((job) => `<article>
<p class="months"><b>${job.months}</b> months</p>
<h3>${esc(job.place)}</h3><p class="role">${esc(job.role)}</p>
<p>${esc(job.text)}</p>
<p class="small">${job.dates.join('<br />')}</p><p class="small">${esc(job.address)}</p>
</article>`).join('\n')}</div></div>
</section>
<section id="awards" class="awards">
<h2>awards</h2>
<div class="pair">${awards.map((award) => `<article><h3>${esc(award.title.toLowerCase())}</h3><p class="role">${esc(award.name)}, ${award.when}</p><p>${esc(award.text)}</p><p class="small">${esc(award.event)}</p>${links(award.links)}</article>`).join('\n')}</div>
</section>
<section id="gallery" class="gallery" aria-label="Gallery">${photos.map((item) => `<figure>${photo(item)}</figure>`).join('')}</section>
</main>
<section id="contact" class="contact">
<div class="inner"><h2>contact</h2>
<p class="mail">${link(contact[0][1], contact[0][2])}</p>
<ul>${contact.slice(1).map(([, text, href]) => `<li>${link(text, href)}</li>`).join('')}</ul>
<footer><span>© 2026 kerwin mok</span><a href="#about">back to top</a></footer></div>
</section>
</div>`;

