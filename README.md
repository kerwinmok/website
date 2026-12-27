# website

my personal resume and portfolio website hosted at **https://kerwin.dev/**. built with plain html, css, and vanilla javascript with no framework, a small build script for publishing, and a java http server for local preview.

## screenshots

### home & motorcycle
![Home View](docs/images/home-view.png)

### projects
![Projects View](docs/images/projects-view.png)

### work history
![Experience View](docs/images/experience-view.png)

### contact page
![Contact View](docs/images/contact-view.png)

## how it works

the site is laid out like a workshop manual: white pages, a colored tab for each section, a parts table, and a numbered motorcycle.

1. **tabs & title screen (`public/index.html`, `public/contact.html`, `public/styles.css`):** the bar at the top has one tab per section, colored to match the strip down the side of that section. opens with a `Kerwin Mok` / `Press any key` title screen that looks like the closed manual, with the same tabs down its edge. clicking or tapping the name slices the screen, and every quick press after that, anywhere on the screen, slices the pieces again from that spot, up to 10 slashes, until they fly apart. any key or a click elsewhere fades it, escape skips it, and scrolling does nothing. the timing and limits are in `config` at the top of `playGateCut()` in `public/app.js`. the flashes are left out for anyone with reduced motion on, unless they open `https://kerwin.dev/?motion=full` once in that browser, and `?motion=auto` undoes that. the home page keeps `contact.html` ready in the background, so switching fades one out and the other in without loading a page. `contact.html` still works on its own for direct links, refreshes, and new tabs.
2. **projects table (`public/data/projects.json`, `public/app.js`):** starts with three projects (`showing 3 of 22`), with a search box, a filter menu (sort by `featured`, `most recent`, `oldest`, or `a – z`, plus tags), and a button that shows or hides the rest. the page only holds the first three rows, and the rest load from `projects.json` the first time they're needed.
3. **work history (`public/index.html`, `public/app.js`):** a chart with one row per job from august 2021 to today, then the details of each job. the bars, year lines, and totals work themselves out from the `data-from` and `data-to` months on each bar. `view photos` opens a slideshow with captions, dots, and keyboard and swipe controls, and only shows up on jobs that have photos.
4. **photo & clip gallery (`public/media.json`, `scripts/optimize-images.mjs`):** loads small avif or webp thumbnails, and only loads the full size photo once it's opened. shows youtube clips as plain thumbnails that only load the player after a click. starts with three photos and a `show all` button once there are more, and phones get one big photo with the rest two in a row.
5. **motorcycle (`public/assets/bike.svg`, `public/bike.js`):** a triumph daytona 675r in ink next to the about text. it draws itself after the title screen, once most of it can be seen and the page has stopped scrolling. it rolls off to the right as you scroll. click it to take it apart, then click a part or its number to see its specs next to the bike while the rest fades back. smaller screens fold the specs up under the bike and open one at a time. the headlight switches on, and holding the bike down revs it. the drawing loads after the page and only runs while it's on screen. it plays with reduced motion on too, like the slashes.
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

## projects

add a project to `public/data/projects.json`, one object per line in featured order. if one of the first three changes, update its row in `public/index.html` too. the build stops with a message when they don't match.

## motorcycle

every part is a group in `public/assets/bike.svg`, listed from back to front.

- `data-box` is the area the part covers.
- `data-apart` is how far it moves when the bike comes apart, as a share of its own size, and then how much it shrinks.
- `data-len` is the longest line in a path, so the ink knows how far to run.
- `data-spec` is the spec list a part, line, or click area belongs to. a wheel holds both `tires` and `brakes`, for example.

the numbers on the drawing and the spec table are in `public/index.html`, and where the numbers sit is in `public/styles.css`. the thin lines from the numbers to the parts are the small drawing inside `bike-labels`.

## photos & clips

originals never go in the repo. they stay in `media-src/` on my computer, which git ignores.

1. put originals in `media-src/`, or `media-src/jobs/` for job photos and short `.mp4` clips.
2. run `npm run images`. it writes small avif, webp, and jpeg copies into `public/assets/photos/` with all exif, gps, and xmp data removed. clips lose their sound and metadata too, and need `ffmpeg` installed.
3. list each one in `public/media.json` by its path without the extension, then run `npm run images` again to fill in the sizes.

- **bottom gallery:** add `{ "name": "my-photo", "alt": "..." }` to `gallery`.
- **job proof slideshows:** add `{ "name": "jobs/bmw-1", "caption": "...", "meta": "..." }` or `{ "video": "jobs/bmw-clip.mp4", "meta": "..." }` to `bmw`, `staples`, `supervalu`, or `aw` inside `jobs`. until a job has entries, its `view photos` button stays hidden.
- **video clips:** upload the clip to youtube (`unlisted` works well, since it keeps it off your channel but still lets it play here; `private` won't play) and add one object to `clips` in `public/media.json`:
  ```json
  { "url": "https://youtu.be/...", "title": "ace on ascent", "category": "gaming", "meta": "valorant · 2026" }
  ```
  - `url` takes any youtube link (`watch?v=`, `youtu.be`, `shorts`, or `embed`), including a start time like `?t=90` or `?t=1m30s`.
  - `category` makes the filter pills, usually `gaming`, `video`, or `motorcycle`. a new category gets its own pill, and pills only show once there is more than one category.
  - `"aspect": "9/16"` is only needed for a vertical clip that isn't a `shorts` link, and `"thumb": "my-cover.jpg"` swaps in a cover image from the photos folder.
  - test clips with `run-local.ps1` instead of opening the file directly, because youtube can refuse to play inside `file://` pages.

## where the photos are served from

the live site loads every photo and clip from a separate cloudflare pages project, `https://kerwin-photos.pages.dev/`. the address is set as `MEDIA_BASE_URL` in `.github/workflows/deploy-pages.yml`, and a github actions variable with the same name overrides it.

- **adding or changing photos:** run `npm run images`, then upload the whole `public/assets/photos/` folder to that project as a new deployment. it replaces the old upload, so always include everything.
- **building without `MEDIA_BASE_URL`:** the site uses the copies in `public/assets/photos/`. job photos are ignored by git, so a build that doesn't have them leaves them out and those `view photos` buttons stay hidden.

anyone who can open the site can still see these photos. this only keeps them out of the repo.

## hosting

- **github pages:** `.github/workflows/deploy-pages.yml` builds and publishes `dist/` on every push to `main`. a private repo needs github pro (free with the student developer pack) for this.
- **cloudflare pages:** works with a private repo on the free plan. connect the repo, set the build command to `npm run build` and the output folder to `dist`. `public/_headers` sets caching there.
- **private resume link:** `functions/api/resume.js` runs on cloudflare pages only and stays off until the project has a `RESUME_TOKEN` secret and an r2 bucket bound as `PRIVATE_FILES` with `resume.pdf` in it. then `/api/resume?k=<token>` opens it.

### search and link previews

each page has its own description, canonical link, and preview tags in its `<head>`. shared links show `public/assets/link-preview.jpg`, and `public/sitemap.xml` lists the pages for search engines. photos stay out of image search.

live site: https://kerwin.dev/
