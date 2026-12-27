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

export const css = `${baseCss}${bikeCss}
.tail{--red:#c4121a;--road:#262224;--ink:#161314;background:#fff;color:var(--ink);font:400 17px/1.55 'Sofia Sans',Arial,sans-serif;overflow-x:clip}
.big,h2,h3,.months b,.mail{font-family:'Sofia Sans Extra Condensed','Arial Narrow',Arial,sans-serif;font-weight:900;line-height:.9;letter-spacing:-.01em}
.hero{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);background:var(--red);color:#fff}
.hero>img{width:100%;height:900px;object-fit:cover;object-position:42% 62%}
.words{display:flex;flex-direction:column;justify-content:space-between;gap:40px;padding:30px 56px 56px}
.words nav{display:flex;flex-wrap:wrap;gap:4px 26px;font-weight:700}
.words nav a{text-decoration:none;padding-block:8px}
.words nav a:hover{text-decoration:underline}
.big{font-size:clamp(150px,19.4vw,300px);line-height:.74;margin-left:-.02em}
h1{font-size:32px;line-height:1.15;font-weight:700;margin-top:44px;max-width:20ch}
.words h1+p{font-size:19px;margin-top:12px;max-width:42ch}
h2{font-size:104px;line-height:.85}
.projects,.awards,.inner{max-width:1440px;margin:0 auto;padding-inline:56px}
.projects{padding-block:80px 64px}
.projects h2{margin-bottom:40px}
.projects article{display:grid;grid-template-columns:minmax(0,4.4fr) minmax(0,7fr) minmax(0,2.1fr);gap:12px 44px;padding-block:12px}
.projects article>p{font-size:16px;line-height:1.5}
.projects h3{font-size:54px;line-height:.88;text-wrap:balance}
.projects article:hover h3{color:var(--red)}
.side{display:flex;flex-direction:column;gap:2px}
.side .links{flex-direction:column;gap:2px;font-weight:600;color:var(--red);margin-top:6px}
.more>summary{background:var(--red);color:#fff;font-weight:700;padding:14px 20px;text-align:center;margin-top:16px}
.moto{--ink:#fff;--paper:var(--red);background:var(--red);color:#fff;padding-bottom:72px}
.ride{max-width:1040px;margin:0 auto;padding:56px 56px 0}
.moto h2{margin-top:44px}
.year{font-size:19px;font-weight:600;margin-top:10px}
.specs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px 56px;margin-top:40px}
.specs h3{font-size:36px;margin-bottom:12px}
.specs dl div{display:grid;grid-template-columns:7.5em minmax(0,1fr);gap:12px;padding-block:3px}
.specs dd{font-weight:600}
.work{background:var(--road);color:#fff;padding-block:72px}
.jobs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:40px;margin-top:20px}
.months{font-weight:700;font-size:20px}
.months b{font-size:210px;line-height:.86;display:inline-block;margin-right:.02em}
.jobs h3{font-size:38px;margin-top:22px}
.role{font-weight:700;margin:6px 0 14px}
.small{margin-top:14px;font-size:16px}
.work .small{color:#d3cccc}
.awards{padding-block:72px}
.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:56px;margin-top:40px}
.awards h3{font-size:62px;line-height:.88;text-wrap:balance}
.awards .links{margin-top:14px;font-weight:600;color:var(--red)}
.gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
.gallery img{width:100%;height:100%;aspect-ratio:5/6;object-fit:cover;object-position:50% 70%}
.contact{background:var(--red);color:#fff;padding-block:72px 30px}
.mail{font-size:clamp(46px,9.6vw,150px);margin-top:28px}
.mail a{text-decoration-thickness:.045em;text-underline-offset:.1em}
.contact ul{display:flex;flex-wrap:wrap;gap:8px 44px;margin-top:36px;font-weight:600;font-size:19px}
.contact footer{display:flex;justify-content:space-between;gap:20px;margin-top:88px}
@media (max-width:1100px){
.projects article{grid-template-columns:1fr;gap:10px;padding-block:20px}
.side,.side .links{flex-flow:row wrap;gap:2px 18px;margin:0}
.jobs{grid-template-columns:repeat(2,minmax(0,1fr))}
.specs{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:899px){
.hero{grid-template-columns:1fr}
.hero>img{height:440px;object-position:50% 58%}
.words{padding:16px 20px 32px;gap:34px}
.words nav{gap:0 18px}
.big{font-size:39vw}h1{font-size:28px;margin-top:30px}
h2{font-size:72px}
.projects,.awards,.inner{padding-inline:20px}.ride{padding:44px 20px 0}
.projects,.awards,.work{padding-block:56px}
.projects h3,.awards h3{font-size:46px}
.specs,.jobs,.pair{grid-template-columns:1fr;gap:34px}
.months b{font-size:150px}.jobs h3{margin-top:10px}
.gallery{grid-template-columns:repeat(2,minmax(0,1fr))}.gallery figure:first-child{grid-column:1/-1}
.contact{padding-top:56px}.mail{font-size:11.7vw}
.contact footer{margin-top:56px}
}`;
