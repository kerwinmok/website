// small pieces the five designs share
import { readFileSync } from 'node:fs';

export const esc = (text) => String(text)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const link = (label, href, name = '') => {
    const away = href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
    const klass = name ? ` class="${name}"` : '';
    return `<a${klass} href="${esc(href)}"${away}>${esc(label)}</a>`;
};

export const links = (list) => `<div class="links">${list.map(([label, href]) => link(label, href)).join('')}</div>`;

export const photo = ({ name, alt }, size = 768, extra = '') =>
    `<img src="../public/assets/photos/${name}-${size}.webp" width="768" height="1024" alt="${esc(alt)}"${extra} />`;

const source = readFileSync(new URL('../../public/assets/bike.svg', import.meta.url), 'utf8');
const [left, top, width, height] = source.match(/viewBox="([^"]*)"/)[1].split(' ').map(Number);

// where each part sits, and where it goes when the motorcycle comes apart
const boxes = [...source.matchAll(/<g id="([^"]*)"[^>]*data-box="([^"]*)" data-apart="([^"]*)"/g)].map((match) => {
    const [x, y, w, h] = match[2].split(' ').map(Number);
    const [moveX, moveY, scale] = match[3].split(' ').map(parseFloat);
    return { id: match[1], cx: x + w / 2, cy: y + h / 2, dx: w * moveX / 100, dy: h * moveY / 100, scale };
});

export const bikeDrawing = (label) => source
    .replace(/<style>.*?<\/style>/s, '')
    .replace(/<g id="guides">.*?<\/g>/s, '')
    .replace(/<g id="([^"]*)"[^>]*>/g, '<g class="part-$1">')
    .replace(/ data-len="[^"]*"/g, '')
    .replace('<svg ', `<svg class="bike-drawing" role="img" aria-label="${esc(label)}" `)
    .trim();

// colours come from --ink and --paper, so the same drawing works on any background
export const bikeCss = `
.bike-drawing{display:block;width:100%;height:auto;overflow:visible}
.bike-drawing path,.bike-drawing circle{fill:none;stroke:var(--ink);stroke-linecap:round;stroke-linejoin:round}
.bike-drawing circle{stroke-linecap:butt}
.bike-drawing .w0{stroke-width:3.4}.bike-drawing .w1{stroke-width:6}.bike-drawing .w2{stroke-width:9.6}
.bike-drawing .f{fill:var(--paper);fill-rule:evenodd}
.bike-drawing .f,.bike-drawing .h,.bike-drawing .lens,.bike-drawing .b{stroke:none}
.bike-drawing .b{fill:var(--ink)}
.bike-drawing g{transition:transform .5s cubic-bezier(.3,.7,.2,1)}
${boxes.map(({ id, cx, cy }) => `.part-${id}{transform-origin:${Math.round(cx)}px ${Math.round(cy)}px}`).join('\n')}`;

export const bikeApartCss = (when) => boxes.map(({ id, dx, dy, scale }) =>
    `${when} .part-${id}{transform:translate(${Math.round(dx)}px,${Math.round(dy)}px) scale(${scale})}`).join('\n');

// a point on the drawing as a percentage, for labels laid over it
export const onBike = (x, y) => `left:${((x - left) / width * 100).toFixed(2)}%;top:${((y - top) / height * 100).toFixed(2)}%`;
export const bikeBox = `${left} ${top} ${width} ${height}`;

export const baseCss = `
*{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0}
h1,h2,h3,p,figure,dl,dd,ul{margin:0;padding:0}
ul{list-style:none}
img{display:block;max-width:100%;height:auto}
a{color:inherit;text-underline-offset:.18em}
:focus-visible{outline:3px solid currentColor;outline-offset:3px}
.links{display:flex;flex-wrap:wrap;gap:4px 18px}
summary{cursor:pointer;list-style:none}
summary::-webkit-details-marker{display:none}
.more[open] .when-closed,.more:not([open]) .when-open{display:none}
@media (min-width:900px){@supports selector(::details-content){
.more>summary{display:none}
.more::details-content{content-visibility:visible;height:auto}
}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition-duration:.01s!important}}
`;

// extra projects sit behind a button on phones and are simply shown on bigger screens
export const more = (total, inner) => `<details class="more">
<summary><span class="when-closed">show all ${total} projects</span><span class="when-open">show fewer projects</span></summary>
${inner}
</details>`;
