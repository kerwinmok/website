// node mockups/src/build.mjs writes one page per design next to this folder
import { writeFileSync } from 'node:fs';

const names = process.argv.slice(2).length ? process.argv.slice(2) : ['manual', 'taillight', 'copy-shop', 'commit-graph', 'parking-lot'];

for (const name of names) {
    const { title, fonts, css, body } = await import(`./${name}.mjs`);
    const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>${title}, Kerwin Mok website mockup</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${fonts}&amp;display=swap" />
<style>${css}</style>
</head>
<body>
${body}
</body>
</html>
`;
    writeFileSync(new URL(`../${name}.html`, import.meta.url), page);
    console.log(name, `${Math.round(page.length / 1024)} KB`);
}
