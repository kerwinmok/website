# website

my personal resume and portfolio website hosted at **https://kerwin.dev/**. built with plain html, css, and vanilla javascript with no framework, a small build script for publishing, and a java http server for local preview.

## screenshots

### home & navigation
![Home View](docs/images/home-view.png)

### projects grid & filter toolbar
![Projects View](docs/images/projects-view.png)

### work history timeline & experience
![Experience View](docs/images/experience-view.png)

### contact page
![Contact View](docs/images/contact-view.png)

## how it works

1. **minimal top-right nav & transitions (`public/index.html`, `public/contact.html`, `public/styles.css`):** keeps the original layout with three floating top-right tabs (`about me`, `home`, `contact`). `about me` scrolls to the hero, `home` scrolls to the minimized projects section, and `contact` opens the contact page with direct links and copy icon buttons beside each one. opens with a minimal `kerwin mok` / `press any key` title screen (clicking or tapping the name slices the screen, and every quick press after that, anywhere on the screen, slices the pieces again from that spot, up to 10 slashes, until they fly apart. any key or a click elsewhere fades it, escape skips it, and scrolling does nothing. the timing and limits are in `config` at the top of `playGateCut()` in `public/app.js`. the flashes are left out for anyone with reduced motion on, unless they open `https://kerwin.dev/?motion=full` once in that browser, and `?motion=auto` undoes that). the home page keeps `contact.html` ready in the background, so switching fades one out and the other in without loading a page. `contact.html` still works on its own for direct links, refreshes, and new tabs.
2. **projects search, filter & minimize (`public/data/projects.json`, `public/app.js`):** defaults to a minimized 3-card preview (`showing 3 of 22`) with a live search bar, a filter hamburger menu (sort by `featured`, `most recent`, `oldest`, or `a – z`, plus stack filter chips), and expand/minimize controls. the page only holds the first three cards, and the rest load from `projects.json` the first time they're needed.
3. **smooth scroll & overlap experience timeline (`public/index.html`, `public/app.js`):** mouse wheel, keyboard, and nav scrolling glide to a soft stop on desktop, while trackpads and phones keep their own scrolling. page sizes are only measured when they change, and observers keep the nav tab and url hash in sync. renders the color-coded august 2021–present timeline with duration tooltips, which work themselves out from the `data-from` and `data-to` months on each bar, and includes right-aligned `view photos` buttons on each job card that open a vsco-style slideshow popup (showing `no photos` until images are added, then smooth transitions, captions, dots, `×` close, keyboard and swipe navigation).
4. **photo & clip gallery (`public/media.json`, `scripts/optimize-images.mjs`):** loads small avif or webp thumbnails into a clickable lightbox with click-to-zoom and `Esc` close support, and only loads the full size photo once it's opened. shows youtube clips as plain thumbnails that only load the player in a popup after a click, and filters both with category pills. starts with three photos and a `show all` button once there are more, and phones get one big photo with the rest two in a row.
5. **motorcycle (`public/assets/bike.svg`, `public/bike.js`):** a triumph daytona 675r in ink next to the about text. it draws itself after the title screen, once most of it can be seen. it follows the mouse a little and rolls off to the right as you scroll. click it to take it apart (the page glides back up if it was scrolled), then click the engine, suspension, brakes, tires, exhaust, or fuel tank to see its specs while the rest fades back. the headlight switches on, and holding the bike down revs it. the drawing loads after the page and only runs while it's on screen. it plays with reduced motion on too, like the slashes.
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

add a project to `public/data/projects.json`, one object per line in featured order. if one of the first three changes, update its card in `public/index.html` too. the build stops with a message when they don't match.

## motorcycle

every part is a group in `public/assets/bike.svg`, listed from back to front.

- `data-box` is the area the part covers.
- `data-apart` is how far it moves when the bike comes apart, as a share of its own size, and then how much it shrinks.
- `data-len` is the longest line in a path, so the ink knows how far to run.
- `data-spec` is the spec list a part, line, or click area belongs to. a wheel holds both `tires` and `brakes`, for example.

the labels and specs are in `public/index.html`, and the label positions are in `public/styles.css`. the lines that point at the parts are in the `guides` group of the drawing.

## photos & clips

originals never go in the repo. they stay in `media-src/` on my computer, which git ignores.

1. put originals in `media-src/`, or `media-src/jobs/` for job photos and short `.mp4` clips.
2. run `npm run images`. it writes small avif, webp, and jpeg copies into `public/assets/photos/` with all exif, gps, and xmp data removed. clips lose their sound and metadata too, and need `ffmpeg` installed.
3. list each one in `public/media.json` by its path without the extension, then run `npm run images` again to fill in the sizes.

- **bottom gallery:** add `{ "name": "my-photo", "alt": "..." }` to `gallery`.
- **job proof slideshows:** add `{ "name": "jobs/bmw-1", "caption": "...", "meta": "..." }` or `{ "video": "jobs/bmw-clip.mp4", "meta": "..." }` to `bmw`, `staples`, `supervalu`, or `aw` inside `jobs`. until a job has entries, `view photos` shows `no photos`.
- **hero photo:** set `hero` to `{ "name": "..." }` for a photo behind the about section. `null` means no photo and no request.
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
- **building without `MEDIA_BASE_URL`:** the site uses the copies in `public/assets/photos/`. job photos are ignored by git, so a build that doesn't have them leaves them out and those slideshows show `no photos`.

anyone who can open the site can still see these photos. this only keeps them out of the repo.

## hosting

- **github pages:** `.github/workflows/deploy-pages.yml` builds and publishes `dist/` on every push to `main`. a private repo needs github pro (free with the student developer pack) for this.
- **cloudflare pages:** works with a private repo on the free plan. connect the repo, set the build command to `npm run build` and the output folder to `dist`. `public/_headers` sets caching there.
- **private resume link:** `functions/api/resume.js` runs on cloudflare pages only and stays off until the project has a `RESUME_TOKEN` secret and an r2 bucket bound as `PRIVATE_FILES` with `resume.pdf` in it. then `/api/resume?k=<token>` opens it.

### search and link previews

each page has its own description, canonical link, and preview tags in its `<head>`. shared links show `public/assets/link-preview.jpg`, and `public/sitemap.xml` lists the pages for search engines. photos stay out of image search.

live site: https://kerwin.dev/
