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

export const css = `${baseCss}${bikeCss}
.lot{--ground:#4c4845;--ink:#fff;--paper:var(--ground);--line:#eceeef;background:var(--ground) url(img/asphalt.png);color:#fff;font:400 17px/1.5 Overpass,Arial,sans-serif;overflow-x:clip}
header{position:relative;height:900px;max-width:1440px;margin:0 auto}
nav{position:absolute;z-index:2;right:32px;top:18px;display:flex;flex-wrap:wrap;gap:4px 24px;font-weight:600}
nav a{text-decoration:none;padding-block:10px}
nav a:hover{text-decoration:underline}
.scene{position:absolute;right:0;top:0;height:900px;width:675px}
.scene img{width:100%;height:100%;-webkit-mask-image:linear-gradient(90deg,transparent,#000 9%);mask-image:linear-gradient(90deg,transparent,#000 9%)}
.scene::after{content:'';position:absolute;inset:0 0 auto;height:150px;background:linear-gradient(rgba(20,18,17,.82),rgba(20,18,17,0));-webkit-mask-image:linear-gradient(90deg,transparent,#000 9%);mask-image:linear-gradient(90deg,transparent,#000 9%)}
.painted{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.words{position:absolute;left:56px;top:404px;width:620px}
.road{font-weight:900;font-size:94px;line-height:1;letter-spacing:-.045em;white-space:nowrap;text-transform:uppercase;transform:scaleY(2);transform-origin:0 0;height:88px;color:var(--line)}
h1{font-size:34px;line-height:1.15;font-weight:800;margin-top:92px;max-width:15em}
.text{font-size:18px;margin-top:12px;max-width:25em}
section,footer{max-width:1440px;margin:0 auto;padding:84px 56px 0}
#projects{padding-top:124px}
h2{font-size:52px;line-height:1.05;font-weight:800;letter-spacing:-.025em;margin-bottom:34px}
h3{font-size:25px;line-height:1.15;font-weight:800;letter-spacing:-.01em}
.stalls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-right:9px solid var(--line)}
.stalls article,.vacant{border:solid var(--line);border-width:9px 0 0 9px;padding:22px 22px 28px}
.stalls h3{margin-bottom:10px}
.stalls p{font-size:16px}
.made{font-weight:600;margin-top:12px}
.links{font-weight:600;margin-top:8px}
.more>summary{border:9px solid var(--line);font-weight:800;text-align:center;padding:14px}
.bay{border-inline:9px solid var(--line);padding:20px 90px 0}
.specs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:36px 56px;border-top:9px solid var(--line);padding-top:34px}
.specs dl{margin-top:8px}
.specs dl div{display:grid;grid-template-columns:7.6em minmax(0,1fr);gap:12px;padding-block:3px}
.specs dd{font-weight:600}
.sign{background:#00673e;border:5px solid #fff;outline:8px solid #00673e;border-radius:20px;margin:8px;padding:34px 44px 36px}
.sign.blue{background:#0a4a9e;outline-color:#0a4a9e;padding:28px 32px 30px}
.work .sign h2{font-size:30px;margin-bottom:14px;letter-spacing:-.01em}
.sign dd{white-space:nowrap}
.sign dl div{display:flex;justify-content:space-between;gap:24px;font-weight:800;font-size:54px;line-height:1.24;letter-spacing:-.025em}
.jobs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:36px;margin-top:44px}
.jobs p,.sign.blue p{margin-top:12px}
.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px}
.pair h3{font-size:36px;letter-spacing:-.02em;text-wrap:balance}
.photos{grid-template-columns:repeat(3,minmax(0,1fr))}
.photos img{width:100%;border:solid var(--line);border-width:9px 0 0 9px}
footer{padding-bottom:34px}
.blades{display:flex;flex-wrap:wrap;gap:22px 34px;padding:6px}
.blade{background:#fff;color:#111;border:4px solid #111;outline:6px solid #fff;border-radius:8px;font-weight:800;font-size:27px;line-height:1.2;letter-spacing:-.01em;padding:13px 20px 9px;text-decoration:none}
.blade:hover{background:#111;color:#fff}
footer>p{display:flex;justify-content:space-between;gap:20px;margin-top:56px}
@media (max-width:1240px){
header{height:auto;padding:18px 40px 0}nav{position:static}
.words{position:static;width:auto;padding-top:34px}
.scene{position:relative;width:calc(100% + 80px);height:auto;margin:34px -40px 0}.scene img{height:auto;aspect-ratio:1;object-fit:cover;object-position:50% 62%;-webkit-mask-image:none;mask-image:none}
header{display:flex;flex-direction:column}.scene{order:3}.painted,.scene::after{display:none}
.vacant{display:none}.stalls,.jobs{grid-template-columns:repeat(2,minmax(0,1fr))}#projects{padding-top:84px}.photos{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media (max-width:899px){
header{padding:8px 20px 0}nav{gap:0 18px}
.words{padding-top:22px}.road{font-size:14.6vw;height:14vw}h1{font-size:30px;margin-top:19vw}
.scene{margin:28px -20px 0;width:calc(100% + 40px)}
section,footer{padding:60px 20px 0}h2{font-size:38px;margin-bottom:24px}
.stalls,.specs,.jobs,.pair{grid-template-columns:1fr}
.stalls{border-right-width:7px}.stalls article{border-width:7px 0 0 7px;padding:20px 18px 24px}
.photos{gap:0;border-bottom:7px solid var(--line)}.photos img{border-width:7px 0 0 7px}#projects{padding-top:60px}
.bay{border-inline-width:7px;padding:10px 12px 0}
.sign{padding:22px 20px 20px}.sign.blue{padding:22px 20px}
.sign dl div{font-size:25px;line-height:1.5}.pair h3{font-size:29px}
.blades{flex-direction:column;gap:24px}.blade{font-size:19px;overflow-wrap:anywhere}
footer{padding-bottom:28px}
}`;
