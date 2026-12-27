// copy public/ into dist/ with minified files, and stop if anything private would go out with it
import { createHash } from 'node:crypto';
import { cp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';
import { fillPage } from './fill-page.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const distDir = path.join(root, 'dist');
const pages = ['index.html', 'contact.html'];

// the photos at the top load with the page, so they come from the site itself instead of the media host
const pagePhotos = new Set((await readFile(path.join(publicDir, 'index.html'), 'utf8')).match(/assets\/photos\/[\w./-]+/g));

// where the photos live online, like https://media.example.com/. empty means the copies in this repo
const mediaBaseUrl = (process.env.MEDIA_BASE_URL || '').trim().replace(/\/*$/, '/').replace(/^\/$/, '');

const readPublic = (file) => readFile(path.join(publicDir, file), 'utf8');
const writeDist = (file, text) => writeFile(path.join(distDir, file), text);

// the history and the photos at the top are written into index.html, so make sure they aren't out of date
async function checkPageIsFilled() {
    const { page, filled } = await fillPage();
    if (page !== filled) {
        throw new Error('index.html is out of date, run "npm run fill" first');
    }
}

// without a media host, leave out photos that aren't here so visitors never hit a missing file
function dropMissingMedia(media) {
    const exists = (entry) => {
        const file = entry.video || `${entry.name}-${entry.width}.jpg`;
        const found = existsSync(path.join(publicDir, media.baseUrl, file));
        if (!found) {
            console.log(`left out ${file}, set MEDIA_BASE_URL to serve it from somewhere else`);
        }
        return found;
    };
    media.gallery = media.gallery.filter(exists);
    for (const [job, slides] of Object.entries(media.jobs)) {
        media.jobs[job] = slides.filter(exists);
    }
}

async function buildMedia() {
    const media = JSON.parse(await readPublic('media.json'));
    const photos = [...media.gallery, ...Object.values(media.jobs).flat()].filter((entry) => !entry.video);
    const unsized = photos.filter((photo) => !photo.widths);
    if (unsized.length > 0) {
        throw new Error(`run "npm run images" first, no sizes for ${unsized.map((photo) => photo.name).join(', ')}`);
    }

    if (mediaBaseUrl) {
        media.gallery.filter((photo) => pagePhotos.has(`${media.baseUrl}${photo.name}-${photo.width}.jpg`)).forEach((photo) => {
            photo.baseUrl = media.baseUrl;
        });
        media.baseUrl = mediaBaseUrl;
    } else {
        dropMissingMedia(media);
    }
    await writeDist('media.json', JSON.stringify(media));
}

// minify a file and return its name with a content hash, so browsers can cache it for good
async function buildAsset(file) {
    const { code } = await transform(await readPublic(file), {
        loader: path.extname(file).slice(1),
        minify: true,
        target: ['chrome111', 'firefox115', 'safari16.4']
    });
    const hash = createHash('sha256').update(code).digest('hex').slice(0, 10);
    await writeDist(file, code);
    return `${file}?v=${hash}`;
}

async function checkNothingPrivate() {
    const files = await readdir(distDir, { recursive: true });
    const documents = files.filter((file) => /\.(pdf|tex|docx?)$/i.test(file));
    if (documents.length > 0) {
        throw new Error(`these should not be published: ${documents.join(', ')}`);
    }

    for (const file of files.filter((name) => /\.(html|js|json|css|txt)$/i.test(name))) {
        const text = await readFile(path.join(distDir, file), 'utf8');
        if (/(?<![\w.-])(\+?1[ .-]?)?(\(\d{3}\) ?|\d{3}[ .-])\d{3}[ .-]\d{4}(?![\w-])/.test(text)) {
            throw new Error(`${file} looks like it has a phone number in it`);
        }
        if (/birth_?date|date of birth/i.test(text)) {
            throw new Error(`${file} looks like it has a birthdate in it`);
        }
    }
}

await checkPageIsFilled();
for (const file of pagePhotos) {
    if (!existsSync(path.join(publicDir, file))) {
        throw new Error(`${file} is at the top of the page but isn't in public/, run "npm run images"`);
    }
}
await rm(distDir, { recursive: true, force: true });
await cp(publicDir, distDir, {
    recursive: true,
    // the rest of the photos don't need to ship with the site when a media host has them
    filter: (source) => {
        const file = path.relative(publicDir, source).split(path.sep).join('/');
        return !(mediaBaseUrl && file.startsWith('assets/photos/')) || pagePhotos.has(file);
    }
});

const versioned = Object.fromEntries(await Promise.all(
    ['styles.css', 'app.js', 'bike.js', 'contact.js', 'copy.js'].map(async (file) => [file, await buildAsset(file)])
));
for (const page of pages) {
    let html = await readPublic(page);
    for (const [file, url] of Object.entries(versioned)) {
        html = html.replaceAll(`"${file}"`, `"${url}"`);
    }
    // indentation is the only thing worth stripping here
    await writeDist(page, html.replace(/^[ \t]+/gm, ''));
}
await buildMedia();
await checkNothingPrivate();

console.log(`built dist/ with photos from ${mediaBaseUrl || 'this repo'}`);
