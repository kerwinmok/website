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

1. **minimal top-right nav & transitions (`public/index.html`, `public/contact.html`, `public/app.js`):** keeps the original layout untouched with three floating top-right tabs (`about me`, `home`, `contact`). `about me` scrolls smoothly to the hero, `home` scrolls to the minimized projects section, and `contact` opens a separate `contact.html` page with direct links (email, github, linkedin, and devpost profile) and copy icon buttons beside each link. includes a hero-scale `kerwin mok` loading bar intro that plays on fresh loads and reloads (auto-skipped on reduced motion), while internal tab switches between pages use seamless warm-cream fade veil transitions without hero flash or top-edge color seams.
2. **projects search, filter & minimize (`public/index.html`, `public/app.js`):** defaults to a minimized 3-card preview (`showing 3 of 20`) with a live search bar, a filter hamburger menu (sort by `featured`, `most recent`, `oldest`, or `a – z`, plus stack filter chips), and expand/minimize controls. keeps featured projects at the top (`fridgemates`, `calendar organizer` with its built-in focus timer, `workslacker`, `roblox multi-launch`, `raymond discord bot`, and earlier apps) with download links and bottom-aligned actions.
3. **momentum scroll & overlap experience timeline (`public/index.html`, `public/app.js`):** drives a frame-rate-independent wheel/keyboard glide loop (`requestAnimationFrame` + `performance.now()`), keeps section hashes synced without overwriting initial deep links like `#projects`, renders the color-coded august 2021–present timeline with live duration/age tooltips, and includes right-aligned `view photos` buttons on each job card that open a vsco-style slideshow popup (showing `no photos` until images are added, then smooth transitions, captions, dots, `×` close, keyboard and swipe navigation).
4. **photo lightbox & static java server (`public/app.js`, `server/ResumeServer.java`):** loads gallery photos from `public/assets/photos/` into a clickable lightbox with click-to-zoom and `Esc` close support, plus an optional lightweight java `HttpServer` serving `public/` on port `8080`.

## run locally

- **open directly in browser:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File ./scripts/open-static.ps1
  ```
- **run via local java static server (`http://localhost:8080`):**
  ```powershell
  powershell -ExecutionPolicy Bypass -File ./scripts/run-local.ps1
  ```

## photos

- **bottom gallery:** drop images into `public/assets/photos/` and list their filenames inside `photoFiles` in `public/app.js`.
- **job proof slideshows:** drop images into `public/assets/photos/jobs/` and add `{ src: 'assets/photos/jobs/...', caption: '...', meta: '...' }` entries inside `jobPhotos` (`bmw`, `staples`, `supervalu`, `aw`) in `public/app.js`. until a job array has entries, clicking `view photos` opens the slideshow popup showing `no photos`.

live site: https://kerwinmok.github.io/website/
