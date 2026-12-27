// a photocopied flyer: black toner on bright copy paper, with tear-off strips to take home
import { about, awards, contact, jobs, motorcycle, photos, projects } from './content.mjs';
import { baseCss, bikeCss, bikeDrawing, esc, link, links, more, photo } from './parts.mjs';

export const title = 'Copy shop';
export const fonts = 'Archivo:wdth,wght@100,400..800;125,900';

const copies = { 'gsx250r-road': ['copy-road', 851], 'gsx250r-cat-1': ['copy-cat', 1116], 'gsx250r-cat-2': ['copy-cat-looking', 1238] };
const copy = ({ name, alt }) => `<img src="img/${copies[name][0]}.png" width="1100" height="${copies[name][1]}" alt="${esc(alt)}, as a black and white photocopy" />`;

const sheet = (project) => `<article>
<h3>${esc(project.title)}</h3>
<p>${esc(project.text)}</p>
<p class="made">${project.tags.join(', ')}, ${project.when}</p>
${links(project.links)}
</article>`;

const strips = [...contact, ...contact];

export const body = `<div class="shop">
<section id="about" class="flyer">
<nav aria-label="Sections">${['Projects', 'Motorcycle', 'Awards', 'Experience', 'Gallery', 'Contact'].map((name) => `<a href="#${name.toLowerCase()}">${name}</a>`).join('')}</nav>
<p class="big" aria-hidden="true"><span>Kerwin</span> <span>Mok</span></p>
<div class="spread">${copy(photos[2])}
<div class="blurb"><h1>${about.headline}</h1><p>${about.text}</p><p><a class="stamp" href="#contact">Contact me</a></p></div></div>
</section>
<main>
<section id="projects" class="paper blue">
<h2>Projects</h2>
<div class="sheets">${projects.slice(0, 6).map(sheet).join('\n')}</div>
${more(projects.length, `<div class="sheets">${projects.slice(6).map(sheet).join('\n')}</div>`)}
</section>
<section id="motorcycle" class="paper white">
<h2>Triumph Daytona 675R</h2><p class="lead">2016</p>
<div class="bike">${bikeDrawing(`Line drawing of a ${motorcycle.name}`)}</div>
<div class="prices">${motorcycle.parts.map(([, name, rows]) => `<div><h3>${name}</h3><dl>${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></div>`).join('\n')}</div>
</section>
<section id="awards" class="paper pink">
<h2>Awards</h2>
<div class="pair">${awards.map((award) => `<article><h3>${esc(award.title)}</h3><p class="lead">${esc(award.name)}, ${award.when}</p><p>${esc(award.text)}</p><p>${esc(award.event)}</p>${links(award.links)}</article>`).join('\n')}</div>
</section>
<section id="experience" class="paper green">
<h2>Experience</h2>
<div class="tickets">${jobs.map((job) => `<article>
<dl><div class="wide"><dt>Job</dt><dd class="role">${esc(job.role)}</dd></div>
<div><dt>Where</dt><dd><b>${esc(job.place)}</b><br />${esc(job.address)}</dd></div>
<div><dt>When</dt><dd>${job.dates.join('<br />')}</dd></div>
<div class="wide"><dt>Details</dt><dd>${esc(job.text)}</dd></div></dl>
</article>`).join('\n')}</div>
</section>
<section id="gallery" class="gallery" aria-label="Gallery">${photos.map((item) => `<figure>${copy(item)}${photo(item, 768, ' class="colour" aria-hidden="true"')}</figure>`).join('\n')}</section>
</main>
<section id="contact" class="flyer contact">
<h2>Contact</h2>
<p class="mail">${link(contact[0][1], contact[0][2])}</p>
<ul>${contact.slice(1).map(([label, text, href]) => `<li>${label}: ${link(text, href)}</li>`).join('')}</ul>
<footer><span>© 2026 Kerwin Mok</span><a href="#about">Back to top</a></footer>
<div class="strips">${strips.map(([, text, href], index) => link(text.replace('/in/', '/in/ '), href, index % 5 === 3 ? 'pulled' : '')).join('')}</div>
</section>
</div>`;

