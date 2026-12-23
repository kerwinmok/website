// make small web copies of my photos and clips with every bit of metadata removed
// originals go in media-src/ (never committed), web copies land in public/assets/photos/
import { execFile } from 'node:child_process';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import sharp from 'sharp';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(root, 'media-src');
const outputDir = path.join(root, 'public/assets/photos');
const manifestPath = path.join(root, 'public/media.json');

// grid thumbnails, slideshow, and full size. a smaller original keeps its own width as the largest
const targetWidths = [480, 800, 1400];
const encoders = {
    // higher avif effort takes far longer and barely saves anything here
    avif: { quality: 52, effort: 3 },
    webp: { quality: 74 },
    jpg: { quality: 78, mozjpeg: true }
};

async function modifiedAt(file) {
    try {
        return (await stat(file)).mtimeMs;
    } catch {
        return 0;
    }
}

// only redo a file when the original is newer than the copy
async function needsUpdate(source, output) {
    return await modifiedAt(output) < await modifiedAt(source);
}

async function writePhoto(source, output, width, format) {
    if (!await needsUpdate(source, output)) {
        return;
    }

    // sharp drops exif, gps, xmp, and color profiles unless asked to keep them, so bake in the rotation first
    const image = sharp(source).autoOrient().resize({ width });
    await image.toFormat(format === 'jpg' ? 'jpeg' : format, encoders[format]).toFile(output);

    const { exif, xmp, iptc, icc } = await sharp(output).metadata();
    if (exif || xmp || iptc || icc) {
        throw new Error(`${output} still has metadata in it`);
    }
}

async function optimizePhoto(source, name) {
    const { autoOrient: { width, height } } = await sharp(source).metadata();
    const largest = Math.min(width, targetWidths.at(-1));
    const widths = [...targetWidths.filter((target) => target < largest), largest];
    const output = (size, format) => path.join(outputDir, `${name}-${size}.${format}`);

    for (const size of widths) {
        await writePhoto(source, output(size, 'avif'), size, 'avif');
        await writePhoto(source, output(size, 'webp'), size, 'webp');
    }
    // one jpeg is enough for the few browsers that can't read the other two
    await writePhoto(source, output(largest, 'jpg'), largest, 'jpg');

    return { width: largest, height: Math.round(height * largest / width), widths };
}

// clips keep their picture as is, but lose their sound, location, and every other tag
async function cleanClip(source, output) {
    if (!await needsUpdate(source, output)) {
        return;
    }
    await promisify(execFile)('ffmpeg', [
        '-v', 'error', '-y', '-i', source,
        '-map', '0:v:0', '-c', 'copy', '-map_metadata', '-1', '-map_chapters', '-1',
        '-fflags', '+bitexact', '-movflags', '+faststart', output
    ]);
}

// one entry per line keeps the manifest easy to edit by hand
function formatManifest(manifest) {
    const json = JSON.stringify(manifest, null, 2);
    return `${json.replace(/\{\n\s+"(?:name|video|url)"[^{}]*\}/g, (entry) => entry.replace(/\s*\n\s*/g, ' '))}\n`;
}

await mkdir(sourceDir, { recursive: true });
const files = (await readdir(sourceDir, { recursive: true })).map((file) => file.split(path.sep).join('/'));
const photoSizes = new Map();
const clips = new Set();

async function handleFile(file) {
    const source = path.join(sourceDir, file);
    const { dir, name, ext } = path.posix.parse(file);
    const id = path.posix.join(dir, name);

    if (/^\.(jpe?g|png|webp|avif|tiff?)$/i.test(ext)) {
        await mkdir(path.join(outputDir, dir), { recursive: true });
        photoSizes.set(id, await optimizePhoto(source, id));
    } else if (/^\.mp4$/i.test(ext)) {
        await mkdir(path.join(outputDir, dir), { recursive: true });
        await cleanClip(source, path.join(outputDir, `${id}.mp4`));
        clips.add(`${id}.mp4`);
    } else {
        if (ext) {
            console.log(`skipped ${file}, only photos and .mp4 clips are supported`);
        }
        return;
    }
    console.log(`done ${file}`);
}

// a few files at a time, encoding already spreads itself over the cpu cores
const queue = files.sort();
await Promise.all([1, 2, 3].map(async () => {
    while (queue.length > 0) {
        await handleFile(queue.shift());
    }
}));

// fill in the sizes of every photo the manifest already lists
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const entries = [manifest.hero, ...manifest.gallery, ...Object.values(manifest.jobs).flat()].filter(Boolean);
entries.forEach((entry) => Object.assign(entry, photoSizes.get(entry.name)));
await writeFile(manifestPath, formatManifest(manifest));

const listed = new Set(entries.map((entry) => entry.name || entry.video));
const unlisted = [...photoSizes.keys(), ...clips].sort().filter((id) => !listed.has(id));
if (unlisted.length > 0) {
    console.log(`not in public/media.json yet: ${unlisted.join(', ')}`);
}
