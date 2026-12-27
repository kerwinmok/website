# website

my personal resume and portfolio website hosted at **https://kerwin.dev/**. built with plain html, css, and vanilla javascript with no framework, a small build script for publishing, and a java http server for local preview.

## screenshots

### home
![Home View](docs/images/home-view.png)

### history
![History View](docs/images/history-view.png)

### motorcycle
![Motorcycle View](docs/images/motorcycle-view.png)

### contact page
![Contact View](docs/images/contact-view.png)

## how it works

the site is laid out like a git graph: projects, awards, and jobs share one history, newest first, and each job is a branch that splits off when i started and joins back when i left.

1. **title screen & pages (`public/index.html`, `public/contact.html`, `public/app.js`):** opens with a `Kerwin Mok` / `Press any key` title screen, with the job branches running along the bottom. clicking or tapping the name slices the screen, and every quick press after that, anywhere on the screen, slices the pieces again from that spot, up to 10 slashes, until they fly apart. any key or a click elsewhere fades it, escape skips it, and scrolling does nothing. the timing and limits are in `config` at the top of `playGateCut()` in `public/app.js`. the flashes are left out for anyone with reduced motion on, unless they open `https://kerwin.dev/?motion=full` once in that browser, and `?motion=auto` undoes that. the home page keeps `contact.html` ready in the background, so switching fades one out and the other in without loading a page. `contact.html` still works on its own for direct links, refreshes, and new tabs.
2. **history (`data/`, `scripts/fill-page.mjs`, `public/app.js`):** every project, award, and job is an entry that folds open. search looks through all of them, the list picks a language or type, and the key at the top shows one job or kind at a time. phones start with everything folded. the featured projects are linked at the top of the page, and a link like `https://kerwin.dev/#workslacker` opens one directly. it's all plain html, so it works before any javascript loads, and the total months on each job work themselves out from today's date.
3. **job photos:** `view photos` opens a slideshow with captions, dots, and keyboard and swipe controls, and only shows up on jobs that have photos.
4. **photos & clips (`public/media.json`, `scripts/optimize-images.mjs`):** the first three photos sit at the top of the page. the rest, and any youtube clips, go in a gallery near the bottom that only shows up once there are some. thumbnails are small avif or webp files, and the full size photo or player only loads once it's opened.
5. **motorcycle (`public/assets/bike.svg`, `public/bike.js`):** a triumph daytona 675r in ink. it draws itself once most of it can be seen and the page has stopped scrolling, and rolls in from the right as you scroll down to it. click it to take it apart, then click a part or its name in the list to open its specs and find it on the bike while the rest fades back. the headlight switches on, and holding the bike down revs it. the drawing only loads once you scroll near it and only runs while it's on screen. it plays with reduced motion on too, like the slashes.
6. **static java server (`server/ResumeServer.java`):** optional lightweight java `HttpServer` serving `public/` on port `8080` with gzip, etags, and an allowlist of file types. pass a folder like `dist` to serve that instead.

## run locally

- **open directly in browser:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File ./scripts/open-static.ps1
  ```
- **run via local java static server (`http://localhost:8080`):**
  ```powershell
  powershell -ExecutionPolicy Bypass -File ./scripts/run-local.ps1
  ```
- **build what gets published (`dist/`, needs node 20 or newer):**
  ```powershell
  npm install
  npm run build
  ```

## projects, awards & jobs

they're in `data/projects.json`, `data/awards.json`, and `data/jobs.json`. after changing one, run this to write it into `public/index.html`:

```powershell
npm run fill
```

the build stops with a message if that was missed.

- **projects:** one object per line. the first three get the featured dot, start open, and are linked at the top of the page.
- **jobs:** each pair in `spans` is a start and end month, and `null` means i still work there. `lane` is how far out its branch sits, so jobs that overlap need different ones.

## motorcycle

every part is a group in `public/assets/bike.svg`, listed from back to front.

- `data-box` is the area the part covers.
- `data-apart` is how far it moves when the bike comes apart, as a share of its own size, and then how much it shrinks.
- `data-len` is the longest line in a path, so the ink knows how far to run.
- `data-spec` is the spec list a part, line, or click area belongs to. a wheel holds both `tires` and `brakes`, for example.

the specs are in `public/index.html`.

## photos & clips

originals never go in the repo. they stay in `media-src/` on my computer, which git ignores.

1. put originals in `media-src/`, or `media-src/jobs/` for job photos and short `.mp4` clips.
2. run `npm run images`. it writes small avif, webp, and jpeg copies into `public/assets/photos/` with all exif, gps, and xmp data removed. clips lose their sound and metadata too, and need `ffmpeg` installed.
3. list each one in `public/media.json` by its path without the extension, then run `npm run images` again to fill in the sizes.

- **photos:** add `{ "name": "my-photo", "alt": "..." }` to `gallery`. the first three go at the top of the page, so run `npm run fill` if one of those changes.
- **job proof slideshows:** add `{ "name": "jobs/bmw-1", "caption": "...", "meta": "..." }` or `{ "video": "jobs/bmw-clip.mp4", "meta": "..." }` to `bmw`, `staples`, `supervalu`, or `aw` inside `jobs`. until a job has entries, its `view photos` button stays hidden. run `npm run fill` after.
- **video clips:** upload the clip to youtube (`unlisted` works well, since it keeps it off your channel but still lets it play here; `private` won't play) and add one object to `clips` in `public/media.json`:
  ```json
  { "url": "https://youtu.be/...", "title": "ace on ascent", "category": "gaming", "meta": "valorant · 2026" }
  ```
  - `url` takes any youtube link (`watch?v=`, `youtu.be`, `shorts`, or `embed`), including a start time like `?t=90` or `?t=1m30s`.
  - `category` makes the filter pills, usually `gaming`, `video`, or `motorcycle`. a new category gets its own pill, and pills only show once there is more than one category.
  - `"aspect": "9/16"` is only needed for a vertical clip that isn't a `shorts` link, and `"thumb": "my-cover.jpg"` swaps in a cover image from the photos folder.
  - test clips with `run-local.ps1` instead of opening the file directly, because youtube can refuse to play inside `file://` pages.

## where the photos are served from

the three photos at the top of the page ship with the site, so they show up faster. the live site loads every other photo and clip from a separate cloudflare pages project, `https://kerwin-photos.pages.dev/`. the address is set as `MEDIA_BASE_URL` in `.github/workflows/deploy-pages.yml`, and a github actions variable with the same name overrides it.

- **adding or changing photos:** run `npm run images`, then upload the whole `public/assets/photos/` folder to that project as a new deployment. it replaces the old upload, so always include everything.
- **building without `MEDIA_BASE_URL`:** the site uses the copies in `public/assets/photos/`. job photos are ignored by git, so a build that doesn't have them leaves them out and those slideshows say there are no photos.

anyone who can open the site can still see these photos. this only keeps them out of the repo.

## hosting

- **github pages:** `.github/workflows/deploy-pages.yml` builds and publishes `dist/` on every push to `main`. a private repo needs github pro (free with the student developer pack) for this.
- **cloudflare pages:** works with a private repo on the free plan. connect the repo, set the build command to `npm run build` and the output folder to `dist`. `public/_headers` sets caching there.
- **private resume link:** `functions/api/resume.js` runs on cloudflare pages only and stays off until the project has a `RESUME_TOKEN` secret and an r2 bucket bound as `PRIVATE_FILES` with `resume.pdf` in it. then `/api/resume?k=<token>` opens it.

### search and link previews

each page has its own description, canonical link, and preview tags in its `<head>`. shared links show `public/assets/link-preview.jpg`, and `public/sitemap.xml` lists the pages for search engines. photos stay out of image search.

live site: https://kerwin.dev/
