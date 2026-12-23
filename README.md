# website

my personal resume and portfolio website hosted at **https://kerwinmok.github.io/website/**. built with plain html, css, and vanilla javascript with no build step, plus a small java http server for local preview.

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

1. **minimal top-right nav & transitions (`public/index.html`, `public/contact.html`, `public/app.js`):** keeps the original layout untouched with three floating top-right tabs (`about me`, `home`, `contact`). `about me` scrolls smoothly to the hero, `home` scrolls to the minimized projects section, and `contact` opens a separate `contact.html` page with direct links (email, github, linkedin, and devpost profile) and copy icon buttons beside each link. opens with a minimal `kerwin mok` / `press any key` title screen (clicking or tapping the name slices the screen open, any key or a click elsewhere fades it, and scrolling does nothing. the flashes are left out for anyone with reduced motion on, unless they open the site once with `?motion=full`, and `?motion=auto` undoes that) and uses seamless warm-cream fade veil transitions between pages without hero flash or top-edge color seams.
2. **projects search, filter & minimize (`public/index.html`, `public/app.js`):** defaults to a minimized 3-card preview (`showing 3 of 20`) with a live search bar, a filter hamburger menu (sort by `featured`, `most recent`, `oldest`, or `a – z`, plus stack filter chips), and expand/minimize controls. keeps featured projects at the top (`fridgemates`, `calendar organizer` with its built-in focus timer, `workslacker`, `roblox multi-launch`, `raymond discord bot`, and earlier apps) with download links and bottom-aligned actions.
3. **smooth scroll & overlap experience timeline (`public/index.html`, `public/app.js`):** drives a frame-rate-independent wheel/keyboard smooth scroll loop (`requestAnimationFrame` + `performance.now()`), keeps section hashes synced without overwriting initial deep links like `#projects`, renders the color-coded august 2021–present timeline with live duration/age tooltips, and includes right-aligned `view photos` buttons on each job card that open a vsco-style slideshow popup (showing `no photos` until images are added, then smooth transitions, captions, dots, `×` close, keyboard and swipe navigation).
4. **photo & clip gallery & static java server (`public/app.js`, `server/ResumeServer.java`):** loads gallery photos from `public/assets/photos/` into a clickable lightbox with click-to-zoom and `Esc` close support, shows youtube clips as plain thumbnails that only load the player in a popup after a click, filters both with category pills, and includes an optional lightweight java `HttpServer` serving `public/` on port `8080`.

## run locally

- **open directly in browser:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File ./scripts/open-static.ps1
  ```
- **run via local java static server (`http://localhost:8080`):**
  ```powershell
  powershell -ExecutionPolicy Bypass -File ./scripts/run-local.ps1
  ```

## photos & clips

- **bottom gallery:** drop images into `public/assets/photos/` and list their filenames inside `photoFiles` in `public/app.js`.
- **job proof slideshows:** drop images into `public/assets/photos/jobs/` and add `{ src: 'assets/photos/jobs/...', caption: '...', meta: '...' }` entries inside `jobPhotos` (`bmw`, `staples`, `supervalu`, `aw`) in `public/app.js`. until a job array has entries, clicking `view photos` opens the slideshow popup showing `no photos`. clips under 10 seconds can go in the same way as an `.mp4`, and play muted on a loop.
- **video clips:** upload the clip to youtube (`unlisted` works well, since it keeps it off your channel but still lets it play here; `private` won't play) and add one object to `videoClips` in `public/app.js`:
  ```js
  { url: 'https://youtu.be/...', title: 'ace on ascent', category: 'gaming', meta: 'valorant · 2026' },
  ```
  - `url` takes any youtube link (`watch?v=`, `youtu.be`, `shorts`, or `embed`), including a start time like `?t=90` or `?t=1m30s`.
  - `category` makes the filter pills, usually `gaming`, `video`, or `motorcycle`. a new category gets its own pill, and pills only show once there is more than one category.
  - `aspect: '9/16'` is only needed for a vertical clip that isn't a `shorts` link, and `thumb: 'assets/photos/...'` swaps in your own cover image.
  - test clips with `run-local.ps1` instead of opening the file directly, because youtube can refuse to play inside `file://` pages.

live site: https://kerwinmok.github.io/website/
