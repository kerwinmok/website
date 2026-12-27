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

export const css = `${baseCss}${bikeCss}
.shop{--ink:#111;--paper:#fff;--canary:#ffdf2b;color:var(--ink);font:500 17px/1.5 Archivo,Arial,sans-serif;background:var(--canary);overflow-x:clip}
.big,h2{font-weight:900;font-stretch:125%;letter-spacing:-.03em}
.flyer{background:var(--canary);padding:22px 48px 0}
.flyer nav{display:flex;flex-wrap:wrap;gap:4px 28px;font-weight:700}
.flyer nav a{text-decoration:none;padding-block:8px}
.flyer nav a:hover{text-decoration:underline}
.big{font-size:10.9vw;line-height:.86;white-space:nowrap;margin:14px 0 22px -.05em;text-transform:uppercase}
@media (min-width:1700px){.big{font-size:185px}}
.spread{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:48px;align-items:stretch}
.spread img{width:100%;height:640px;object-fit:cover;object-position:0 0}
.blurb{padding-bottom:48px;display:flex;flex-direction:column;justify-content:flex-end;gap:20px}
h1{font-size:46px;line-height:1.05;font-weight:800;letter-spacing:-.02em;text-wrap:balance}
.blurb p{font-size:20px;max-width:32ch}
.stamp{display:inline-block;background:var(--ink);color:var(--canary);font-weight:800;text-decoration:none;padding:13px 20px;font-size:18px}
.stamp:hover{background:#fff;color:var(--ink)}
.paper{padding:72px 48px 80px}
.blue{background:#8fcdf0}.pink{background:#ff9fc0}.green{background:#8fdc97}.white{background:#fff}
h2{font-size:clamp(40px,5.4vw,84px);line-height:.95;margin-bottom:36px;text-wrap:balance}
h3{font-size:26px;line-height:1.12;font-weight:800;letter-spacing:-.01em}
.sheets{columns:3;column-gap:22px}
.sheets article{break-inside:avoid;background:#fff;padding:24px 24px 22px;margin-bottom:22px}
.sheets h3{margin-bottom:10px}
.sheets p{font-size:16px}
.made{margin-top:12px;font-weight:700}
.links{margin-top:6px;font-weight:700}
.more>summary{background:var(--ink);color:#fff;font-weight:800;padding:15px 20px;text-align:center}
.more[open]>summary{margin-bottom:22px}
.white h2{margin-bottom:0}
.lead{font-size:20px;font-weight:700}
.bike{max-width:1060px;margin:20px auto 48px}
.prices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:36px 48px}
.prices h3{border-bottom:4px solid var(--ink);padding-bottom:8px;margin-bottom:8px}
.prices dl div{display:flex;justify-content:space-between;gap:20px;padding-block:4px}
.prices dt{flex:none}.prices dd{font-weight:700;text-align:right}
.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:56px}
.pair h3{font-size:44px;line-height:1.02;letter-spacing:-.02em;text-wrap:balance}
.pair .lead{margin:12px 0}.pair p+p{margin-top:12px}.pair .links{margin-top:14px}
.tickets{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px}
.tickets article{background:#fff;border:3px solid var(--ink)}
.tickets dl{display:grid;grid-template-columns:1.25fr 1fr;height:100%;grid-template-rows:auto auto 1fr}
.tickets dl div{padding:12px 16px 16px;border-top:2px solid var(--ink)}
.tickets dl div:first-child{border-top:0}
.tickets dl div:nth-child(3){border-left:2px solid var(--ink)}
.tickets .wide{grid-column:1/-1}
.tickets dt{font-size:14px}
.tickets .role{font-size:28px;font-weight:800;line-height:1.15}
.gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
.gallery figure{position:relative;height:640px;overflow:hidden}
.gallery figure:nth-child(1){background:#ff8a3d}.gallery figure:nth-child(2){background:#b7a4f2}.gallery figure:nth-child(3){background:#8fdc97}
.gallery img{width:100%;height:100%;object-fit:cover}
.gallery .colour{position:absolute;inset:0;opacity:0;transition:opacity .2s}
.gallery figure:hover .colour{opacity:1}
.contact{padding-top:72px}
.contact h2{margin-bottom:20px}
.mail{font-size:clamp(26px,5vw,76px);font-weight:800;letter-spacing:-.03em;line-height:1.1}
.contact ul{display:flex;flex-wrap:wrap;gap:8px 40px;margin-top:22px}
.contact footer{display:flex;justify-content:space-between;gap:20px;margin-top:64px;padding-bottom:26px}
.strips{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));margin-inline:-48px;border-top:3px dashed var(--ink);background:#e9ecee;overflow:hidden}
.strips a{writing-mode:vertical-rl;height:330px;display:grid;place-items:center;text-align:center;font-weight:800;font-size:17px;line-height:1.25;text-decoration:none;background:var(--canary);border-right:3px dashed var(--ink);padding:14px 6px;transform-origin:50% 0}
.strips a:last-child{border:0}
.strips a:hover{background:#fff}
.strips .pulled{transform:rotate(3.2deg) translateY(10px);border:0}
@media (max-width:1100px){.sheets{columns:2}.prices{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:899px){
.flyer{padding:12px 20px 0}.paper{padding:52px 20px 56px}
.flyer nav{gap:0 18px}
.big{font-size:17.3vw;white-space:normal;line-height:.8;margin:18px 0 20px -.05em}.big span{display:block}
.spread{grid-template-columns:1fr;gap:26px}
.spread img{height:auto;margin-inline:-20px;width:calc(100% + 40px);max-width:none}
h1{font-size:36px}.blurb{padding-bottom:36px}
.sheets{columns:1}.prices,.pair,.tickets{grid-template-columns:1fr}
.pair h3{font-size:36px}
.tickets dl{grid-template-columns:1fr}.tickets dl div:nth-child(3){border-left:0}
.gallery{grid-template-columns:1fr}.gallery figure{height:400px}
.contact{padding-top:52px}.contact ul{flex-direction:column}
.strips{grid-template-columns:repeat(4,minmax(0,1fr));margin-inline:-20px}
.strips a:nth-child(n+5){display:none}
}`;
