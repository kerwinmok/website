// grab page sections, nav links, and project/photo elements once
const topNav = document.querySelector('.top-nav');
const sections = Array.from(document.querySelectorAll('.section'));
const navLinks = Array.from(document.querySelectorAll('.top-nav a'));
const revealItems = Array.from(document.querySelectorAll('.reveal'));
const photoAlbum = document.getElementById('photo-album');
const photoLightbox = document.getElementById('photo-lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = document.getElementById('lightbox-close');
const galleryFilters = document.getElementById('gallery-filters');
const clipGrid = document.getElementById('clip-grid');
const galleryMore = document.getElementById('gallery-more');
const videoLightbox = document.getElementById('video-lightbox');
const clipDialog = document.getElementById('clip-dialog');
const clipPlayer = document.getElementById('clip-player');
const clipTitle = document.getElementById('clip-title');
const clipMeta = document.getElementById('clip-meta');
const clipWatchLink = document.getElementById('clip-watch-link');
const clipClose = document.getElementById('clip-close');
const jobSlideshow = document.getElementById('job-slideshow-modal');
const titleGate = document.getElementById('title-gate');
const projectSection = document.getElementById('projects');
const projectGrid = document.getElementById('project-grid');
const projectMore = document.getElementById('project-more');

// load one of my json files. a page opened straight from disk can't fetch, so open-static.ps1 puts the json in the page
async function loadJson(path) {
    const inline = document.querySelector(`script[data-json="${path}"]`);
    if (inline) {
        return JSON.parse(inline.textContent);
    }

    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`${path} returned ${response.status}`);
    }
    return response.json();
}

// photos, clips, and job slideshows are listed in media.json, loaded once when the browser is idle
let mediaRequest = null;
let mediaBaseUrl = '';

function requestMedia() {
    if (!mediaRequest) {
        mediaRequest = loadJson('media.json').then((media) => {
            mediaBaseUrl = media.baseUrl;
            return media;
        }).catch((err) => {
            mediaRequest = null;
            throw err;
        });
    }
    return mediaRequest;
}

// scripts/optimize-images.mjs names every copy like gsx250r-road-480.avif
function photoUrl(photo, width, type) {
    return `${mediaBaseUrl}${photo.name}-${width}.${type}`;
}

// drop the files behind an image so the browser can free the decoded copy
function clearPicture(img) {
    img.parentElement.querySelectorAll('source').forEach((source) => source.remove());
    img.removeAttribute('src');
}

// let the browser pick the smallest file that still looks sharp, the img has to sit inside a <picture>
function fillPicture(img, photo, sizes, widths = photo.widths) {
    clearPicture(img);
    ['avif', 'webp'].forEach((type) => {
        const source = document.createElement('source');
        source.type = `image/${type}`;
        source.sizes = sizes;
        source.srcset = widths.map((width) => `${photoUrl(photo, width, type)} ${width}w`).join(', ');
        img.before(source);
    });
    img.src = photoUrl(photo, photo.width, 'jpg');
}

// filter pill order, any other category i use gets added after these
const galleryCategoryOrder = ['photos', 'gaming', 'video', 'motorcycle'];

let currentSectionId = '';
let hashTimer = 0;

// highlight whichever top-right nav tab matches the current section
function setCurrentSection(sectionId) {
    if (sectionId === currentSectionId) {
        return false;
    }
    currentSectionId = sectionId;
    markCurrentTab(sectionId === 'about' ? 'about' : 'home');
    return true;
}

function markCurrentTab(navKey) {
    navLinks.forEach((link) => {
        const isCurrent = link.getAttribute('data-nav') === navKey;
        link.classList.toggle('is-current', isCurrent);

        if (isCurrent) {
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

// update the url hash without polluting browser back history
function syncUrlHash(sectionId) {
    clearTimeout(hashTimer);
    const nextHash = `#${sectionId}`;

    if (window.location.hash !== nextHash) {
        history.replaceState(null, '', nextHash);
    }
}

// build a clickable card for one gallery photo
function createAlbumItem(photo, index) {
    const item = document.createElement('figure');
    item.className = 'album-item';

    const picture = document.createElement('picture');
    const image = document.createElement('img');
    image.loading = 'lazy';
    image.decoding = 'async';
    image.fetchPriority = 'low';
    image.width = photo.width;
    image.height = photo.height;
    image.alt = photo.alt || '';
    picture.append(image);
    // phones show the first photo big and the rest two in a row
    const phoneSize = index === 0 ? '92vw' : '46vw';
    fillPicture(image, photo, `(max-width: 768px) ${phoneSize}, (max-width: 980px) 46vw, min(31vw, 460px)`);

    image.addEventListener('error', () => {
        item.remove();
        updateGallery();
    });

    item.addEventListener('click', () => {
        openLightbox(photo);
    });

    item.append(picture);
    return item;
}

// open the full-screen photo viewer, the full size file only loads now
function openLightbox(photo) {
    photoLightbox.classList.remove('is-zoomed');
    fillPicture(lightboxImg, photo, `${photo.width}px`, [photo.width]);
    lightboxImg.alt = photo.alt || '';
    photoLightbox.hidden = false;
    document.body.style.overflow = 'hidden';
}

// close the photo viewer and unlock page scrolling
function closeLightbox() {
    photoLightbox.hidden = true;
    photoLightbox.classList.remove('is-zoomed');
    clearPicture(lightboxImg);
    document.body.style.overflow = '';
}

// turn a youtube timestamp like 90, 90s, or 1m30s into seconds
function parseYouTubeStart(value) {
    const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(value || '');
    if (!match) {
        return 0;
    }
    return Number(match[1] || 0) * 3600 + Number(match[2] || 0) * 60 + Number(match[3] || 0);
}

// pull the video id, start time, and shorts flag out of any youtube link format
function parseYouTubeUrl(rawUrl) {
    const text = String(rawUrl || '').trim();
    let url;
    try {
        url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    } catch (_err) {
        return null;
    }

    const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, '');
    const parts = url.pathname.split('/').filter(Boolean);
    let id = '';
    let isShort = false;

    if (host === 'youtu.be') {
        id = parts[0];
    } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
        if (parts[0] === 'watch') {
            id = url.searchParams.get('v');
        } else if (['shorts', 'embed', 'live'].includes(parts[0])) {
            id = parts[1];
            isShort = parts[0] === 'shorts';
        }
    }

    if (!/^[\w-]{11}$/.test(id || '')) {
        return null;
    }

    const hashParams = new URLSearchParams(url.hash.slice(1));
    const start = parseYouTubeStart(url.searchParams.get('t') || url.searchParams.get('start') || hashParams.get('t'));
    return { id, start, isShort };
}

// clean up the clip config and skip links that aren't youtube videos
function getValidClips(entries) {
    const clips = [];

    entries.forEach((entry) => {
        const video = parseYouTubeUrl(entry && entry.url);
        if (!video) {
            console.warn('skipped gallery clip with an unreadable youtube link:', entry);
            return;
        }

        const aspect = String(entry.aspect || '').replace(/\s/g, '').replace(':', '/');
        clips.push({
            ...video,
            title: entry.title || 'untitled clip',
            category: String(entry.category || 'video').trim().toLowerCase(),
            meta: entry.meta || '',
            thumb: entry.thumb ? mediaBaseUrl + entry.thumb : '',
            isVertical: aspect ? aspect === '9/16' : video.isShort
        });
    });

    return clips;
}

// try each thumbnail in order, youtube sends a 120x90 placeholder when a size doesn't exist
function loadClipThumb(image, clip) {
    const sources = [
        `https://i.ytimg.com/vi/${clip.id}/maxresdefault.jpg`,
        `https://i.ytimg.com/vi/${clip.id}/hqdefault.jpg`
    ];
    if (clip.thumb) {
        sources.unshift(clip.thumb);
    }

    let sourceIndex = 0;

    function tryNextSource() {
        sourceIndex += 1;
        if (sourceIndex < sources.length) {
            image.src = sources[sourceIndex];
        } else {
            image.remove();
        }
    }

    image.addEventListener('error', tryNextSource);
    image.addEventListener('load', () => {
        if (image.naturalWidth === 120 && image.naturalHeight === 90) {
            tryNextSource();
        }
    });
    image.src = sources[0];
}

// build a thumbnail card for one clip, the youtube player only loads after a click
function createClipItem(clip) {
    const item = document.createElement('figure');
    item.className = 'clip-item';
    item.dataset.category = clip.category;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'clip-open';
    button.setAttribute('aria-label', `Play video: ${clip.title}`);

    const thumb = document.createElement('span');
    thumb.className = 'clip-thumb';

    const image = document.createElement('img');
    image.loading = 'lazy';
    image.decoding = 'async';
    image.alt = '';
    loadClipThumb(image, clip);

    const play = document.createElement('span');
    play.className = 'clip-play';
    play.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3.5v17l14-8.5z"></path></svg>';

    const caption = document.createElement('span');
    caption.className = 'clip-caption';

    const title = document.createElement('span');
    title.className = 'clip-title';
    title.textContent = clip.title;

    const meta = document.createElement('span');
    meta.className = 'clip-meta';
    meta.textContent = clip.meta || clip.category;

    thumb.append(image, play);
    caption.append(title, meta);
    button.append(thumb, caption);
    button.addEventListener('click', () => {
        openClip(clip, button);
    });

    item.append(button);
    return item;
}

let clipOpener = null;

// open the video popup and only now create the youtube player
function openClip(clip, opener) {
    if (!videoLightbox || !clipPlayer) {
        return;
    }

    clipOpener = opener;
    clipTitle.textContent = clip.title;
    clipMeta.textContent = clip.meta;
    clipDialog.classList.toggle('is-vertical', clip.isVertical);
    clipWatchLink.href = `https://www.youtube.com/watch?v=${clip.id}${clip.start ? `&t=${clip.start}s` : ''}`;

    const iframe = document.createElement('iframe');
    iframe.title = clip.title;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.src = `https://www.youtube-nocookie.com/embed/${clip.id}?autoplay=1&rel=0${clip.start ? `&start=${clip.start}` : ''}`;
    clipPlayer.replaceChildren(iframe);

    videoLightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    clipClose.focus({ preventScroll: true });
    requestAnimationFrame(() => {
        videoLightbox.classList.add('is-open');
    });
}

// close the video popup and remove the player so playback stops right away
function closeClip() {
    if (!videoLightbox || videoLightbox.hidden) {
        return;
    }

    const iframe = clipPlayer.querySelector('iframe');
    if (iframe) {
        iframe.src = '';
        iframe.remove();
    }

    videoLightbox.classList.remove('is-open');
    videoLightbox.hidden = true;
    document.body.style.overflow = '';

    if (clipOpener) {
        clipOpener.focus({ preventScroll: true });
        clipOpener = null;
    }
}

function setGalleryFilter(category) {
    const gallerySection = document.getElementById('gallery');

    // keep the page tall enough that a shorter filtered grid doesn't make the scroll position jump
    if (gallerySection) {
        const heightInView = window.innerHeight - gallerySection.getBoundingClientRect().top;
        gallerySection.style.minHeight = `${Math.max(Math.ceil(heightInView), 0)}px`;
    }

    Array.from(galleryFilters.children).forEach((chip) => {
        const active = chip.dataset.category === category;
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', String(active));
    });

    galleryCategory = category;
    updateGallery();
}

// show the first few photos and clips of the picked category, hidden photos don't download
const galleryLimit = 3;
let galleryMinimized = true;
let galleryCategory = 'all';

function updateGallery() {
    const showsAll = galleryCategory === 'all';
    const photos = showsAll || galleryCategory === 'photos' ? Array.from(photoAlbum.children) : [];
    const clips = Array.from(clipGrid.children).filter((item) => showsAll || item.dataset.category === galleryCategory);

    [[photoAlbum, photos], [clipGrid, clips]].forEach(([grid, matches]) => {
        const shown = new Set(galleryMinimized ? matches.slice(0, galleryLimit) : matches);
        Array.from(grid.children).forEach((item) => {
            item.hidden = !shown.has(item);
        });
        grid.hidden = matches.length === 0;
    });

    let noun = 'photos and clips';
    if (clips.length === 0) {
        noun = 'photos';
    } else if (photos.length === 0) {
        noun = 'clips';
    }
    galleryMore.hidden = photos.length <= galleryLimit && clips.length <= galleryLimit;
    galleryMore.setAttribute('aria-expanded', String(!galleryMinimized));
    galleryMore.textContent = galleryMinimized ? `show all ${photos.length + clips.length} ${noun}` : `minimize ${noun}`;
}

galleryMore.addEventListener('click', () => {
    galleryMinimized = !galleryMinimized;
    updateGallery();

    if (galleryMinimized) {
        scrollToSectionElement(document.getElementById('gallery'));
    }
});

// add the photos and clip cards, plus one filter pill for each category that has something in it
function renderGallery(media) {
    photoAlbum.append(...media.gallery.map(createAlbumItem));

    const clips = getValidClips(media.clips);
    clips.forEach((clip) => {
        clipGrid.append(createClipItem(clip));
    });
    updateGallery();

    const used = new Set(clips.map((clip) => clip.category));
    if (media.gallery.length > 0) {
        used.add('photos');
    }

    const categories = galleryCategoryOrder.filter((category) => used.has(category));
    used.forEach((category) => {
        if (!categories.includes(category)) {
            categories.push(category);
        }
    });

    // no point showing filters when there's only one kind of thing
    if (categories.length < 2) {
        return;
    }

    ['all', ...categories].forEach((category) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = category === 'all' ? 'filter-chip is-active' : 'filter-chip';
        chip.dataset.category = category;
        chip.textContent = category;
        chip.setAttribute('aria-pressed', String(category === 'all'));
        chip.addEventListener('click', () => {
            setGalleryFilter(category);
        });
        galleryFilters.append(chip);
    });
    galleryFilters.hidden = false;
}

// put a photo behind the about section, only when media.json names one
function showHeroImage(photo) {
    const heroUrl = new URL(photoUrl(photo, photo.width, 'webp'), document.baseURI).href;
    const heroImage = new Image();
    heroImage.onload = () => {
        document.body.style.setProperty('--hero-image', `url("${heroUrl}")`);
        document.body.classList.add('has-hero-image');
    };
    heroImage.src = heroUrl;
}

// follow the scroll position with observers so scrolling never has to measure sections
function watchCurrentSection() {
    let sectionAtLine = currentSectionId;
    let isAtPageEnd = false;

    function update() {
        if (isContactOpen) {
            return;
        }
        const sectionId = isAtPageEnd ? sections[sections.length - 1].id : sectionAtLine;
        if (setCurrentSection(sectionId)) {
            // wait for scrolling to settle on a section before touching the url
            clearTimeout(hashTimer);
            hashTimer = setTimeout(() => syncUrlHash(sectionId), 200);
        }
    }

    // the current section is the one crossing a line 38% down the screen
    const lineObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                sectionAtLine = entry.target.id;
            }
        });
        update();
    }, { rootMargin: '-38% 0px -62% 0px' });
    sections.forEach((section) => lineObserver.observe(section));

    // small markers at both ends of the page, for the nav background and a short last section
    const pageTop = document.getElementById('page-top');
    const edgeObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.target === pageTop) {
                topNav.classList.toggle('is-scrolled', !entry.isIntersecting);
            } else {
                isAtPageEnd = entry.isIntersecting;
                update();
            }
        });
    });
    edgeObserver.observe(pageTop);
    edgeObserver.observe(document.getElementById('page-end'));
}

// project search, filter hamburger menu, sorting, and minimize/expand state
const projectSearchInput = document.getElementById('project-search');
const projectSearchClear = document.getElementById('project-search-clear');
const projectFilterWrap = document.getElementById('project-filter-wrap');
const projectFilterToggle = document.getElementById('project-filter-toggle');
const projectFilterMenu = document.getElementById('project-filter-menu');
const projectFilterReset = document.getElementById('project-filter-reset');
const projectMinimizeToggle = document.getElementById('project-minimize-toggle');
const projectsCount = document.getElementById('projects-count');
const projectsEmpty = document.getElementById('projects-empty');
const projectsEmptyReset = document.getElementById('projects-empty-reset');
const projectSortButtons = Array.from(projectFilterMenu.querySelectorAll('[data-sort]'));
const projectTagButtons = Array.from(projectFilterMenu.querySelectorAll('[data-tag]'));

let projectsMinimized = true;
let projectSearchQuery = '';
let projectSort = 'featured';
let projectTag = 'all';

function hasActiveProjectFilter() {
    return projectSearchQuery !== '' || projectTag !== 'all';
}

// all 20 projects live in data/projects.json, only the first three are in the page to begin with
let projects = null;
let projectsRequest = null;

function requestProjects() {
    if (!projectsRequest) {
        projectsRequest = loadJson('data/projects.json').catch((err) => {
            projectsRequest = null;
            throw err;
        });
    }
    return projectsRequest;
}

function formatProjectDate(date) {
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    return `${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

function createProjectCard(project, dateLabel) {
    const card = document.createElement('article');
    card.className = 'card';

    const head = document.createElement('div');
    head.className = 'card-head';
    const title = document.createElement('h3');
    title.textContent = project.title;
    const date = document.createElement('span');
    date.className = 'card-date';
    date.textContent = dateLabel;
    head.append(title, date);

    const text = document.createElement('p');
    text.textContent = project.text;

    const links = project.links.map(([label, href]) => {
        const link = document.createElement('a');
        link.className = 'project-link';
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = label;
        return link;
    });

    card.append(head, text);
    if (links.length > 1) {
        const row = document.createElement('div');
        row.className = 'project-links';
        row.append(...links);
        card.append(row);
    } else {
        card.append(...links);
    }
    return card;
}

// build the missing cards once and keep everything sorting and searching needs next to them
function buildProjects(list) {
    const pageCards = Array.from(projectGrid.children);

    projects = list.map((project, order) => {
        const date = new Date(project.date);
        const dateLabel = formatProjectDate(date);
        return {
            el: pageCards[order] || createProjectCard(project, dateLabel),
            order,
            dateMs: date.getTime(),
            title: project.title.toLowerCase(),
            tags: new Set(project.tags),
            haystack: [project.title, project.text, project.tags.join(' '), dateLabel].join(' ').toLowerCase()
        };
    });
    projectGrid.append(...projects.slice(pageCards.length).map((project) => project.el));
}

function projectMatchesFilter(project) {
    return (projectTag === 'all' || project.tags.has(projectTag))
        && project.haystack.includes(projectSearchQuery);
}

const projectSorts = {
    featured: (a, b) => a.order - b.order,
    recent: (a, b) => b.dateMs - a.dateMs,
    oldest: (a, b) => a.dateMs - b.dateMs,
    alpha: (a, b) => a.title.localeCompare(b.title)
};

// the cards only move in the page when the sort order changes
function setProjectSort(nextSort) {
    if (nextSort === projectSort) {
        return;
    }
    projectSort = nextSort;
    if (projects) {
        sortProjects();
    }
}

function sortProjects() {
    projects.sort(projectSorts[projectSort]);
    projectGrid.append(...projects.map((project) => project.el));
}

function updateFilterMenuUi() {
    projectSortButtons.forEach((btn) => {
        const active = btn.getAttribute('data-sort') === projectSort;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
    });

    projectTagButtons.forEach((btn) => {
        const active = btn.getAttribute('data-tag') === projectTag;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
    });

    const isNonDefault = projectSort !== 'featured' || projectTag !== 'all';
    projectFilterToggle.classList.toggle('has-active-filter', isNonDefault);
    projectFilterReset.disabled = !isNonDefault && projectSearchQuery === '';
}

function setFilterMenuOpen(isOpen) {
    projectFilterMenu.hidden = !isOpen;
    projectSection.classList.toggle('has-open-menu', isOpen);
    projectFilterToggle.classList.toggle('is-open', isOpen);
    projectFilterToggle.setAttribute('aria-expanded', String(isOpen));
}

function resetProjectFilters() {
    projectSearchQuery = '';
    projectTag = 'all';
    setProjectSort('featured');
    projectSearchInput.value = '';
    showProjects();
}

function minimizeProjectsIfUnfiltered() {
    if (projects && !hasActiveProjectFilter()) {
        projectsMinimized = true;
        updateProjectList();
    }
}

// load the full list the first time it's needed, then apply the current search, filter, and sort
async function showProjects() {
    if (!projects) {
        try {
            const list = await requestProjects();
            if (!projects) {
                buildProjects(list);
                sortProjects();
            }
        } catch (err) {
            console.warn('could not load the project list:', err);
            projectsMinimized = true;
            projectsCount.textContent = 'could not load projects, try again';
            return;
        }
    }
    updateProjectList();
}

function updateProjectList() {
    const totalCount = projects.length;
    const activeFilter = hasActiveProjectFilter();
    const matchCount = activeFilter ? projects.filter(projectMatchesFilter).length : totalCount;
    const canMinimize = !activeFilter && matchCount > 3;
    const shouldMinimize = projectsMinimized && canMinimize;
    const visibleLimit = shouldMinimize ? 3 : matchCount;

    let shown = 0;
    projects.forEach((project) => {
        const isVisible = shown < visibleLimit && projectMatchesFilter(project);
        shown += isVisible ? 1 : 0;
        project.el.classList.toggle('is-hidden-card', !isVisible);
    });

    projectSearchClear.hidden = projectSearchQuery === '';
    projectsEmpty.hidden = matchCount > 0;

    if (activeFilter) {
        projectsCount.textContent = `${matchCount} matching`;
    } else if (shouldMinimize) {
        projectsCount.textContent = `showing ${visibleLimit} of ${totalCount}`;
    } else {
        projectsCount.textContent = `${totalCount} projects`;
    }

    projectMinimizeToggle.hidden = !canMinimize;
    projectMinimizeToggle.setAttribute('aria-expanded', String(!shouldMinimize));
    projectMinimizeToggle.querySelector('[data-minimize-label]').textContent = shouldMinimize ? 'expand' : 'minimize';
    projectMinimizeToggle.classList.toggle('is-expanded', !shouldMinimize);

    projectMore.hidden = !canMinimize;
    projectMore.setAttribute('aria-expanded', String(!shouldMinimize));
    projectMore.textContent = shouldMinimize ? `show all ${matchCount} projects` : 'minimize projects';

    updateFilterMenuUi();
}

projectSearchInput.addEventListener('input', () => {
    projectSearchQuery = projectSearchInput.value.trim().toLowerCase();
    showProjects();
});

projectSearchClear.addEventListener('click', () => {
    projectSearchQuery = '';
    projectSearchInput.value = '';
    projectSearchInput.focus();
    showProjects();
});

projectFilterToggle.addEventListener('click', () => {
    setFilterMenuOpen(projectFilterMenu.hidden);
});

document.addEventListener('click', (event) => {
    if (!projectFilterMenu.hidden && !projectFilterWrap.contains(event.target)) {
        setFilterMenuOpen(false);
    }
});

projectSortButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        setProjectSort(btn.getAttribute('data-sort'));
        showProjects();
    });
});

projectTagButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        projectTag = btn.getAttribute('data-tag');
        showProjects();
    });
});

projectFilterReset.addEventListener('click', resetProjectFilters);
projectsEmptyReset.addEventListener('click', resetProjectFilters);

projectMinimizeToggle.addEventListener('click', () => {
    projectsMinimized = !projectsMinimized;
    showProjects();
});

projectMore.addEventListener('click', () => {
    projectsMinimized = !projectsMinimized;
    showProjects();

    if (projectsMinimized) {
        scrollToSectionElement(projectSection);
    }
});

// start the download when a project control is pointed at or focused, so the click itself feels instant
['pointerover', 'focusin'].forEach((type) => {
    projectSection.addEventListener(type, (event) => {
        if (!projectsRequest && event.target.closest('.projects-controls, .project-more')) {
            requestProjects().catch(() => {});
        }
    }, { passive: true });
});

// set once the wheel glide is on, phones and tablets keep their own scrolling
let glideToSection = null;
let stopGlide = () => {};

function getSectionY(sectionEl) {
    return Math.max(sectionEl.offsetTop - (parseFloat(getComputedStyle(sectionEl).scrollMarginTop) || 0), 0);
}

function scrollToSectionElement(sectionEl) {
    if (glideToSection) {
        glideToSection(sectionEl);
        return;
    }
    sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// mouse wheels move in whole notches of 120, trackpads send small steps and already glide on their own
function isMouseWheel(event) {
    if (event.deltaMode !== 0) {
        return true;
    }
    // some browsers scale these numbers along with the display or zoom level
    const scales = [1, window.devicePixelRatio, 1 / window.devicePixelRatio];
    const isNear = (a, b) => Math.abs(a - b) < 0.02;
    const ratio = Math.abs(event.wheelDeltaY / event.deltaY);
    return scales.some((scale) => {
        const notches = Math.abs(event.wheelDeltaY * scale / 120);
        return notches > 0.5 && isNear(notches, Math.round(notches));
    }) && !scales.some((scale) => isNear(ratio, 3 * scale));
}

// glide mouse wheel, keyboard, and nav scrolling to a soft stop on desktop
function enableScrollGlide() {
    if (!window.matchMedia('(pointer: fine)').matches) {
        return;
    }

    // how fast the page catches up with the wheel, higher is snappier
    const stiffness = 17;

    let currentY = 0;
    let targetY = 0;
    let speed = 0;
    let targetSection = null;
    let maxScroll = 0;
    let lastWheelTime = 0;
    let isWheelGesture = false;
    let lastFrameTime = 0;
    let frameId = 0;

    function clampY(y) {
        return Math.min(Math.max(y, 0), maxScroll);
    }

    // measure the page only when its size changes, so the frames below never have to
    function measurePage() {
        const wasGoingToEnd = targetY >= maxScroll;
        maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
        if (!frameId) {
            return;
        }
        if (targetSection) {
            targetY = clampY(getSectionY(targetSection));
        } else {
            targetY = wasGoingToEnd ? maxScroll : clampY(targetY);
        }
    }

    stopGlide = () => {
        cancelAnimationFrame(frameId);
        frameId = 0;
        speed = 0;
        targetSection = null;
    };

    function drawFrame(now) {
        const seconds = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.05) : 1 / 60;
        lastFrameTime = now;

        // a spring that never overshoots, so the speed builds up and dies down without sudden jumps
        const distance = currentY - targetY;
        const pull = speed + stiffness * distance;
        const decay = Math.exp(-stiffness * seconds);
        let nextY = targetY + (distance + pull * seconds) * decay;
        speed = (speed - stiffness * pull * seconds) * decay;

        // finish at one pixel per frame, anything slower stalls and hops and makes text jitter
        const isSettling = distance * speed <= 0 && Math.abs(speed * seconds) < 1 && Math.abs(distance) < 12;
        if (isSettling) {
            nextY = currentY - Math.sign(distance) * Math.min(1, Math.abs(distance));
        }
        currentY = nextY;
        window.scrollTo({ top: currentY, behavior: 'instant' });

        if (isSettling && currentY === targetY) {
            stopGlide();
        } else {
            frameId = requestAnimationFrame(drawFrame);
        }
    }

    function glideTo(y, sectionEl = null) {
        targetSection = sectionEl;
        targetY = clampY(Math.round(y));
        if (!frameId) {
            lastFrameTime = 0;
            frameId = requestAnimationFrame(drawFrame);
        }
    }

    function push(distance) {
        if (!frameId) {
            currentY = window.scrollY;
            targetY = currentY;
        } else if (targetSection || (targetY - currentY) * distance < 0) {
            // drop the old glide right away when the direction flips
            targetY = currentY;
        }
        glideTo(targetY + distance);
    }

    function isPageLocked() {
        return document.body.style.overflow === 'hidden';
    }

    glideToSection = (sectionEl) => {
        if (!frameId) {
            currentY = window.scrollY;
        }
        glideTo(getSectionY(sectionEl), sectionEl);
    };

    window.addEventListener('wheel', (event) => {
        if (event.ctrlKey || event.shiftKey || !event.deltaY || isPageLocked()) {
            return;
        }

        // decide once per gesture, swapping between my glide and the browser's halfway feels jumpy
        const now = performance.now();
        const gap = now - lastWheelTime;
        lastWheelTime = now;
        if (gap > 200) {
            isWheelGesture = isMouseWheel(event);
        }
        if (!isWheelGesture) {
            stopGlide();
            return;
        }
        event.preventDefault();

        let delta = event.deltaY;
        if (event.deltaMode === 1) {
            delta *= 40;
        } else if (event.deltaMode === 2) {
            delta *= window.innerHeight * 0.85;
        }
        delta = Math.min(Math.max(delta, -240), 240);

        // quick notches in a row carry a little further
        push(delta * (gap < 140 ? 1.25 : 1.16));
    }, { passive: false });

    window.addEventListener('keydown', (event) => {
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || isPageLocked()) {
            return;
        }
        const focused = document.activeElement;
        if (focused && focused.matches('input, textarea, select, video, [contenteditable]')) {
            return;
        }
        if (event.key === ' ' && focused && focused.matches('button, a, [role="button"]')) {
            return;
        }

        const pageStep = window.innerHeight;
        const steps = {
            ArrowDown: 111,
            ArrowUp: -111,
            PageDown: pageStep,
            PageUp: -pageStep,
            ' ': event.shiftKey ? -pageStep : pageStep,
            Home: -maxScroll,
            End: maxScroll
        };
        const distance = steps[event.key];
        if (distance === undefined) {
            return;
        }
        event.preventDefault();
        push(distance);
    });

    // the browser can move the page mid-glide, like when something above changes size
    window.addEventListener('scroll', () => {
        const moved = window.scrollY - currentY;
        if (frameId && Math.abs(moved) > 2) {
            currentY += moved;
            targetY = clampY(targetY + moved);
        }
    }, { passive: true });

    // clicking or grabbing the scrollbar takes over from the glide
    window.addEventListener('pointerdown', stopGlide, { passive: true });
    window.addEventListener('resize', measurePage, { passive: true });
    new ResizeObserver(measurePage).observe(document.body);
}

// hold the hover effects while the page moves, otherwise every card that passes the mouse lifts and drops
function pauseHoverWhileScrolling() {
    let timer = 0;
    window.addEventListener('scroll', () => {
        if (!timer) {
            document.documentElement.classList.add('is-scrolling');
        }
        clearTimeout(timer);
        timer = setTimeout(() => {
            timer = 0;
            document.documentElement.classList.remove('is-scrolling');
        }, 120);
    }, { passive: true });
}

// opening the site once with ?motion=full keeps the full cut in this browser, ?motion=auto undoes it
function wantsFullMotion() {
    const choice = new URLSearchParams(window.location.search).get('motion');
    try {
        if (choice === 'full') {
            localStorage.setItem('kerwin_full_motion', '1');
        } else if (choice === 'auto') {
            localStorage.removeItem('kerwin_full_motion');
        }
        return localStorage.getItem('kerwin_full_motion') === '1';
    } catch (_err) {
        return choice === 'full';
    }
}

// keep the part of a convex shape on the side of a line the normal points to
function clipShape(points, lineX, lineY, normalX, normalY) {
    const kept = [];
    points.forEach((from, i) => {
        const to = points[(i + 1) % points.length];
        const fromSide = (from.x - lineX) * normalX + (from.y - lineY) * normalY;
        const toSide = (to.x - lineX) * normalX + (to.y - lineY) * normalY;
        if (fromSide >= 0) {
            kept.push(from);
        }
        if (fromSide * toSide < 0) {
            const along = fromSide / (fromSide - toSide);
            kept.push({
                x: from.x + (to.x - from.x) * along,
                y: from.y + (to.y - from.y) * along,
                // the side leaving this corner runs along a slash, so it gets an ink line
                isCut: fromSide > 0 || from.isCut
            });
        }
    });
    return kept;
}

function shapeArea(points) {
    return Math.abs(points.reduce((sum, a, i) => {
        const b = points[(i + 1) % points.length];
        return sum + a.x * b.y - b.x * a.y;
    }, 0)) / 2;
}

function turnPoint(x, y, angle) {
    return {
        x: x * Math.cos(angle) - y * Math.sin(angle),
        y: x * Math.sin(angle) + y * Math.cos(angle)
    };
}

// slash the title screen into pieces, once per press, until the presses stop and the pieces fly off
function playGateCut({ withFlashes, onOpen, onDone }) {
    const config = {
        COMBO_HOLD_MS: 180, // how long the pieces hang waiting for another press
        ALLOW_MID_SCATTER_CHAIN: true, // presses still count while the pieces fly off
        MAX_SHARDS: 24,
        MAX_COMBO_SLASHES: 10
    };
    const scatterMs = 550;
    const minShardArea = 400;
    // milliseconds after a press. the first slash hits harder than the ones that follow
    const firstBeat = { sweep: 60, dark: 60, white: 115, land: 175, glow: 1, end: 270 };
    const nextBeat = { sweep: 30, dark: 0, white: 36, land: 36, glow: 0.4, end: 170 };
    // follow-up slashes go through these angles so no two in a row look alike. the second number
    // spreads the cuts along the name, as a share of its width, when the presses stay in one spot
    const nextCuts = [[38, -0.24], [-42, 0.26], [84, -0.1], [-18, 0.36], [52, 0.1], [-6, 0], [-55, -0.36], [24, 0.2], [-82, 0.3]];

    const width = titleGate.clientWidth;
    const height = titleGate.clientHeight;
    const nameRect = titleGate.querySelector('.gate-wordmark').getBoundingClientRect();
    const lean = Math.random() < 0.5 ? 1 : -1;
    let direction = Math.random() < 0.5 ? 1 : -1;
    let slashes = 0;
    let isScattering = false;
    let timer = 0;
    let shards = [];
    let effects = [];
    let darkTimes = [];
    let cutIndex = 0;
    let lastPressX = 0;

    const face = document.createElement('div');
    face.className = 'gate-face';
    face.style.width = `${width}px`;
    face.style.height = `${height}px`;
    face.append(...titleGate.childNodes);
    titleGate.classList.add('is-cutting');

    function addLayer(parent, className) {
        const layer = document.createElement('div');
        layer.className = className;
        parent.append(layer);
        return layer;
    }

    // each piece is a box just big enough for its shape, with the whole title screen lined up behind it
    function makeShard(points, push) {
        const xs = points.map((point) => point.x);
        const ys = points.map((point) => point.y);
        const left = Math.floor(Math.min(...xs));
        const top = Math.floor(Math.min(...ys));
        const centerX = xs.reduce((sum, x) => sum + x, 0) / xs.length;
        const centerY = ys.reduce((sum, y) => sum + y, 0) / ys.length;

        const el = document.createElement('div');
        el.className = 'gate-shard';
        el.setAttribute('aria-hidden', 'true');
        el.style.left = `${left}px`;
        el.style.top = `${top}px`;
        el.style.width = `${Math.ceil(Math.max(...xs)) - left}px`;
        el.style.height = `${Math.ceil(Math.max(...ys)) - top}px`;
        el.style.transformOrigin = `${centerX - left}px ${centerY - top}px`;
        el.style.clipPath = `polygon(${points.map((point) => `${point.x - left}px ${point.y - top}px`).join(', ')})`;

        const view = face.cloneNode(true);
        view.style.left = `${-left}px`;
        view.style.top = `${-top}px`;
        el.append(view);

        points.forEach((from, i) => {
            if (!from.isCut) {
                return;
            }
            const to = points[(i + 1) % points.length];
            const edge = addLayer(el, 'gate-edge');
            edge.style.left = `${from.x - left}px`;
            edge.style.top = `${from.y - top}px`;
            edge.style.width = `${Math.hypot(to.x - from.x, to.y - from.y)}px`;
            edge.style.transform = `rotate(${Math.atan2(to.y - from.y, to.x - from.x)}rad)`;
        });
        return { points, centerX, centerY, el, push, at: null, from: null, to: null, motion: null };
    }

    // a new piece turns around its own middle, so work out the offset that leaves it exactly where it was
    function rebase(state, parent, piece) {
        const x = parent.centerX - piece.centerX;
        const y = parent.centerY - piece.centerY;
        const turned = turnPoint(x, y, state.turn);
        return { ...state, x: state.x + x - turned.x, y: state.y + y - turned.y };
    }

    // where a piece is right now, from the animation clock so nothing has to be measured
    function findShard(shard) {
        if (!shard.motion) {
            return shard.at;
        }
        const { progress } = shard.motion.effect.getComputedTiming();
        const done = progress === null ? 1 : progress;
        const mix = (key, amount) => shard.from[key] + (shard.to[key] - shard.from[key]) * amount;
        return {
            x: mix('x', done),
            y: mix('y', done),
            turn: mix('turn', done),
            opacity: mix('opacity', Math.max(0, (done - 0.4) / 0.6))
        };
    }

    function freeze(shard) {
        shard.at = findShard(shard);
        if (shard.motion) {
            shard.motion.cancel();
            shard.motion = null;
        }
    }

    // trim a piece to the four sides of the screen and see if anything worth cutting is left
    function isInView(shard) {
        const at = findShard(shard);
        const placed = shard.points.map((point) => {
            const turned = turnPoint(point.x - shard.centerX, point.y - shard.centerY, at.turn);
            return { x: turned.x + shard.centerX + at.x, y: turned.y + shard.centerY + at.y };
        });
        const sides = [[0, 0, 1, 0], [0, 0, 0, 1], [width, height, -1, 0], [width, height, 0, -1]];
        const visible = sides.reduce((points, side) => clipShape(points, ...side), placed);
        return at.opacity > 0.4 && shapeArea(visible) > minShardArea;
    }

    // the two halves of a piece, or null when the line misses it or would only shave off a sliver
    function splitShard(shard, { x, y, angle }) {
        // move the line to where this piece started out, since the piece has drifted and turned since then
        const at = findShard(shard);
        const line = turnPoint(x - shard.centerX - at.x, y - shard.centerY - at.y, -at.turn);
        const normal = turnPoint(-Math.sin(angle), Math.cos(angle), -at.turn);
        const halves = [-1, 1].map((side) => clipShape(
            shard.points, shard.centerX + line.x, shard.centerY + line.y, normal.x * side, normal.y * side
        ));
        return halves.every((points) => shapeArea(points) > minShardArea) ? halves : null;
    }

    // the first slash goes through the middle. after that a press on the name cuts it right there,
    // and a press anywhere else cuts from that spot through the name
    function aimSlash(pressX, pressY) {
        const jitter = Math.random() * 2 - 1;
        const { left, top, width: nameWidth, height: nameHeight } = nameRect;
        if (slashes === 0) {
            return { x: width / 2, y: top + nameHeight * 0.56, angle: jitter * 14 * Math.PI / 180 };
        }
        const [degrees, spread] = nextCuts[cutIndex % nextCuts.length];
        cutIndex += 1;
        const isOnName = pressX > left && pressX < left + nameWidth && pressY > top && pressY < top + nameHeight;
        const isNewSpot = isOnName && Math.abs(pressX - lastPressX) > nameWidth * 0.12;
        const shift = ((isNewSpot ? 0 : spread * lean) + jitter * 0.04) * nameWidth;
        const within = (value, start, size) => Math.min(Math.max(value, start), start + size);
        const x = within((isOnName ? pressX : left + nameWidth / 2) + shift, left + nameWidth * 0.08, nameWidth * 0.84);
        const y = within((isOnName ? pressY : top + nameHeight * 0.56) + jitter * nameHeight * 0.15, top + nameHeight * 0.34, nameHeight * 0.44);
        if (isOnName) {
            return { x, y, angle: (degrees * lean + jitter * 5) * Math.PI / 180 };
        }
        return { x: pressX, y: pressY, angle: Math.atan2(y - pressY, x - pressX) };
    }

    function move(shard, to, timing) {
        const place = (state) => `translate(${state.x}px, ${state.y}px) rotate(${state.turn}rad)`;
        shard.from = shard.at;
        shard.to = to;
        shard.el.style.transform = place(to);
        shard.el.style.opacity = to.opacity;
        shard.motion = shard.el.animate([
            { transform: place(shard.from), opacity: shard.from.opacity },
            { offset: 0.4, opacity: shard.from.opacity },
            { transform: place(to), opacity: to.opacity }
        ], { ...timing, fill: 'backwards' });
    }

    // each frame is [milliseconds, styles, easing to the next frame]. the layer goes away after the last one
    function playEffect(element, frames) {
        const total = frames[frames.length - 1][0];
        const motion = element.animate(frames.map(([time, styles, easing]) => ({
            offset: time / total,
            easing: easing || 'linear',
            ...styles
        })), { duration: total, fill: 'both' });
        motion.onfinish = () => element.remove();
        effects.push({ element, motion });
    }

    function clearEffects() {
        effects.forEach(({ element, motion }) => {
            motion.cancel();
            if (element) {
                element.remove();
            }
        });
        effects = [];
    }

    function flash(element, start, end, fade, opacity) {
        playEffect(element, [
            ...(start ? [[0, { opacity: 0 }], [start - 1, { opacity: 0 }]] : []),
            [start, { opacity }],
            [end, { opacity }],
            [end + fade, { opacity: 0 }]
        ]);
    }

    function playStrike(x, y, angle, beat) {
        const turn = `rotate(${angle}rad)`;
        const addLine = (className, offset) => {
            const line = addLayer(titleGate, className);
            line.style.left = `${x - Math.sin(angle) * offset}px`;
            line.style.top = `${y + Math.cos(angle) * offset}px`;
            return line;
        };

        // no more than three dark frames in any second, however fast the presses come
        const now = performance.now();
        darkTimes = darkTimes.filter((time) => now - time < 1000);
        const isDark = withFlashes && darkTimes.length < 3;
        const thick = isDark ? 3.2 : 1;

        playEffect(addLine('gate-slash', 0), [
            [0, { transform: `${turn} translateX(${-direction * 130}vmax) scaleY(${thick})`, opacity: 1 }, 'cubic-bezier(0.3, 0, 0.2, 1)'],
            [beat.sweep, { transform: `${turn} scaleY(${thick})`, opacity: 1 }],
            [beat.white, { transform: `${turn} scaleY(${thick})`, opacity: 1 }],
            [beat.white + 1, { transform: turn, opacity: 1 }],
            [beat.land + 1, { transform: turn, opacity: 1 }],
            [beat.end, { transform: `${turn} scaleY(0.1)`, opacity: 0 }]
        ]);
        if (!withFlashes) {
            return;
        }

        const streaks = beat === firstBeat ? 6 : 4 + Math.floor(Math.random() * 2);
        for (let i = 0; i < streaks; i += 1) {
            const streak = addLine('gate-streak', (i % 2 ? 1 : -1) * height * (0.1 + Math.random() * 0.34));
            const start = (Math.random() - 0.5) * 90;
            const size = 0.25 + Math.random() * 0.25;
            const place = (shift) => `${turn} translateX(${start + shift * direction}vmax) scaleX(${size})`;
            playEffect(streak, [
                ...(beat.dark ? [[0, { transform: place(0), opacity: 0 }], [beat.dark - 1, { transform: place(0), opacity: 0 }]] : []),
                [beat.dark, { transform: place(0), opacity: 1 }],
                [beat.white, { transform: place(5), opacity: 1 }],
                [beat.white + (beat === firstBeat ? 1 : 80), { transform: place(9), opacity: 0 }]
            ]);
        }

        // the dark frame flips every colour on screen, with plain white behind the pieces so the gaps go dark too
        if (isDark) {
            darkTimes.push(now);
            const backing = addLayer(titleGate, 'gate-impact');
            titleGate.prepend(backing);
            flash(backing, beat.dark, beat.white, 1, 1);
            flash(addLayer(titleGate, 'gate-impact is-dark'), beat.dark, beat.white, 1, 1);
        }
        flash(addLayer(titleGate, 'gate-impact'), beat.white, beat.white + 20 + beat.glow * 40, 70, beat.glow);
    }

    // cut every piece the line crosses, then nudge the two sides apart. false means the combo is over
    function slash(pressX = nameRect.left + nameRect.width * Math.random(), pressY = nameRect.top + nameRect.height / 2) {
        if (slashes >= config.MAX_COMBO_SLASHES || (isScattering && !config.ALLOW_MID_SCATTER_CHAIN)) {
            return false;
        }
        // once the pieces are flying some angles miss them all, so keep trying until one hits
        const targets = shards.filter(isInView);
        let aim = null;
        for (let tries = 0; !aim && tries < nextCuts.length; tries += 1) {
            const next = aimSlash(pressX, pressY);
            aim = targets.some((shard) => splitShard(shard, next)) ? next : null;
        }
        if (!aim && (isScattering || !targets.length)) {
            return false;
        }
        aim = aim || aimSlash(pressX, pressY);

        clearTimeout(timer);
        clearEffects();
        const isFirst = slashes === 0;
        const beat = isFirst ? firstBeat : nextBeat;
        const { x, y, angle } = aim;
        const alongX = Math.cos(angle);
        const alongY = Math.sin(angle);
        slashes += 1;
        direction = -direction;
        lastPressX = pressX;

        const distance = (shard) => Math.hypot(shard.centerX + shard.at.x - x, shard.centerY + shard.at.y - y);
        let room = config.MAX_SHARDS - shards.length;
        const pieces = [];
        shards.forEach(freeze);
        shards.sort((a, b) => distance(a) - distance(b)).forEach((shard) => {
            const rest = isScattering ? { ...shard.at, opacity: 1 } : shard.to;
            const halves = room > 0 && targets.includes(shard) ? splitShard(shard, aim) : null;
            if (!halves) {
                const away = (shard.centerY + shard.at.y - y) * alongX - (shard.centerX + shard.at.x - x) * alongY;
                pieces.push({ shard, side: away < 0 ? -1 : 1, rest });
                return;
            }
            room -= 1;
            const parts = halves.map((points, i) => {
                const part = makeShard(points, { ...shard.push });
                part.at = rebase(shard.at, shard, part);
                pieces.push({ shard: part, side: i ? 1 : -1, rest: rebase(rest, shard, part) });
                return part;
            });
            shard.el.replaceWith(...parts.map((part) => part.el));
        });
        shards = pieces.map((piece) => piece.shard);
        isScattering = false;

        const gap = 4 + Math.random();
        const shear = 4 * direction;
        pieces.forEach(({ shard, side, rest }) => {
            shard.push.x += side * (-alongY + alongX * direction * 0.25);
            shard.push.y += side * (alongX + alongY * direction * 0.25);
            move(shard, {
                ...rest,
                x: rest.x + side * (alongX * shear - alongY * gap),
                y: rest.y + side * (alongY * shear + alongX * gap)
            }, { delay: beat.land, duration: config.COMBO_HOLD_MS, easing: 'cubic-bezier(0.1, 0.9, 0.2, 1)' });
        });

        // the first cut only shows once the blade has gone through
        if (isFirst) {
            titleGate.querySelectorAll('.gate-edge').forEach((edge) => {
                effects.push({ motion: edge.animate({ opacity: [0, 0] }, beat.land) });
            });
        }
        playStrike(x, y, angle, beat);
        timer = setTimeout(scatter, beat.land + config.COMBO_HOLD_MS);
        return true;
    }

    // open the page and throw every piece the way its slashes pushed it
    function scatter() {
        isScattering = true;
        onOpen();
        shards.forEach((shard) => {
            freeze(shard);
            const outX = shard.centerX + shard.at.x - (nameRect.left + nameRect.width / 2);
            const outY = shard.centerY + shard.at.y - (nameRect.top + nameRect.height / 2);
            const outward = slashes > 1 ? 0.8 / (Math.hypot(outX, outY) || 1) : 0;
            const pushed = 1 / (Math.hypot(shard.push.x, shard.push.y) || 1);
            const x = shard.push.x * pushed + outX * outward;
            const y = shard.push.y * pushed + outY * outward;
            const length = Math.hypot(x, y) || 1;
            const reach = (Math.abs(x) * width + Math.abs(y) * height) / length * (0.6 + slashes * 0.03);
            const smallness = 1 - Math.sqrt(shapeArea(shard.points) / (width * height));
            const spin = (2 + 14 * smallness * smallness) * (0.6 + Math.random() * 0.4) * Math.PI / 180;
            move(shard, {
                x: shard.at.x + x / length * reach,
                y: shard.at.y + y / length * reach,
                turn: shard.at.turn + (x * direction < 0 ? -spin : spin),
                opacity: 0
            }, { duration: scatterMs, easing: 'cubic-bezier(0.6, 0, 0.25, 1)' });
        });
        timer = setTimeout(finish, scatterMs);
    }

    function finish() {
        clearTimeout(timer);
        clearEffects();
        shards.forEach((shard) => shard.motion && shard.motion.cancel());
        shards = [];
        onDone();
    }

    // start as one piece the size of the screen
    const whole = makeShard([{ x: 0, y: 0 }, { x: width, y: 0 }, { x: width, y: height }, { x: 0, y: height }], { x: 0, y: 0 });
    whole.at = { x: 0, y: 0, turn: 0, opacity: 1 };
    whole.to = whole.at;
    titleGate.append(whole.el);
    shards.push(whole);
    return { slash, finish };
}

function initTitleGate() {
    const root = document.documentElement;
    if (!titleGate) {
        return;
    }
    if (root.classList.contains('skip-gate')) {
        titleGate.remove();
        return;
    }

    document.body.style.overflow = 'hidden';
    const fullMotion = wantsFullMotion();
    const canCut = typeof titleGate.animate === 'function';
    let cut = null;
    let isOpen = false;
    let fadeTimer = 0;
    let tookPress = false;

    const ignoredKeys = new Set([
        'Shift',
        'Control',
        'Alt',
        'Meta',
        'CapsLock',
        'NumLock',
        'ScrollLock',
        'Dead'
    ]);

    // the page shows and scrolls right away while the title screen finishes on top of it
    function openPage() {
        isOpen = true;
        // keep the title screen from shifting when the scrollbar comes back
        titleGate.style.width = `${window.innerWidth}px`;
        titleGate.classList.add('is-open');
        root.classList.remove('is-entering');
        document.body.style.overflow = '';
    }

    // window sees presses first, even once they go through the title screen to the page
    const listeners = [
        ['keydown', onGateKeydown],
        ['pointerdown', onGatePress],
        ['mousedown', onGateMouseDown],
        ['click', onGateClick]
    ];

    function removeGate() {
        clearTimeout(fadeTimer);
        listeners.forEach(([type, listener]) => window.removeEventListener(type, listener, true));
        titleGate.remove();
        // the motorcycle waits for this before it draws itself
        window.dispatchEvent(new Event('titlegone'));
    }

    function fadeGate() {
        titleGate.classList.add('is-exiting');
        openPage();
        fadeTimer = setTimeout(removeGate, 340);
    }

    // clear everything at once, whatever the title screen is in the middle of
    function skipGate() {
        openPage();
        if (cut) {
            cut.finish();
        } else {
            removeGate();
        }
    }

    function slashGate(x, y) {
        // another slash takes presses back from the page
        if (cut.slash(x, y)) {
            titleGate.classList.remove('is-open');
        }
    }

    function onGateKeydown(event) {
        if (event.metaKey || event.ctrlKey || event.altKey) {
            return;
        }
        if (ignoredKeys.has(event.key) || /^F\d{1,2}$/.test(event.key)) {
            return;
        }
        // the page has the keyboard back once it shows, except for a key still held down from before
        const isEscape = event.key === 'Escape' && !event.repeat;
        if (isOpen && !isEscape && !event.repeat) {
            return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
        if (isEscape && (cut || isOpen)) {
            skipGate();
        } else if (event.repeat) {
            return;
        } else if (cut) {
            slashGate();
        } else {
            fadeGate();
        }
    }

    function isOnName(event) {
        const slack = 16;
        const nameRect = titleGate.querySelector('.gate-wordmark').getBoundingClientRect();
        return event.clientX >= nameRect.left - slack && event.clientX <= nameRect.right + slack
            && event.clientY >= nameRect.top - slack && event.clientY <= nameRect.bottom + slack;
    }

    // pressing the name slashes it, and every press after that slashes the pieces again
    function onGatePress(event) {
        tookPress = false;
        if (event.button !== 0) {
            return;
        }
        if (!cut) {
            if (isOpen || !canCut || !isOnName(event)) {
                return;
            }
            // cut without the flashes for anyone who asked for less motion
            const wantsLessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            cut = playGateCut({ withFlashes: fullMotion || !wantsLessMotion, onOpen: openPage, onDone: removeGate });
        } else if (titleGate.classList.contains('is-open') && event.target.closest('a, button, input')) {
            // the page is back underneath, so its links and buttons work
            return;
        }
        tookPress = true;
        slashGate(event.clientX, event.clientY);
    }

    // a press that slashed should not also select text or click something on the page
    function onGateMouseDown(event) {
        if (tookPress) {
            event.preventDefault();
        }
    }

    function onGateClick(event) {
        if (tookPress) {
            tookPress = false;
            event.preventDefault();
            event.stopPropagation();
        } else if (!cut && !isOpen && titleGate.contains(event.target)) {
            fadeGate();
        }
    }

    listeners.forEach(([type, listener]) => window.addEventListener(type, listener, true));
}

// the contact page stays ready inside this one, so opening it only swaps what is showing
const homeMain = document.querySelector('main');
const homeTitle = document.title;
const homeUrl = window.location.pathname + window.location.search;
let contactParts = null;
let contactTitle = '';
let isContactOpen = false;

async function loadContactPage() {
    const response = await fetch('contact.html');
    if (!response.ok) {
        throw new Error(`contact.html answered ${response.status}`);
    }
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    const parts = [page.querySelector('main'), page.querySelector('.site-footer')];
    parts.forEach((part) => {
        part.hidden = true;
    });
    parts[1].querySelector('a').addEventListener('click', (event) => {
        if (isPlainClick(event)) {
            event.preventDefault();
            goHome(sections[0]);
        }
    });
    document.body.append(...parts);
    contactTitle = page.title;
    contactParts = parts;
}

// ctrl or shift clicks still open a new tab or window
function isPlainClick(event) {
    return !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
}

let pageFade = null;
let pendingSwap = null;

function fadePage(parts, from, to, duration) {
    const fades = parts.map((part) => part.animate({ opacity: [from, to] }, { duration, easing: 'ease-out', fill: 'both' }));
    return {
        done: Promise.all(fades.map((fade) => fade.finished)),
        cancel: () => fades.forEach((fade) => fade.cancel())
    };
}

// jump to the end of a fade that is still going
function finishSwap() {
    const swap = pendingSwap;
    const wasFading = pageFade !== null;
    pendingSwap = null;
    if (pageFade) {
        pageFade.cancel();
        pageFade = null;
    }
    if (swap) {
        swap();
    }
    return wasFading;
}

// fade one page all the way out before the other fades in, so there is never a trace of both
async function swapPage(showContact, getScrollY, withFade) {
    stopGlide();
    clearTimeout(hashTimer);
    isContactOpen = showContact;
    document.title = showContact ? contactTitle : homeTitle;
    navLinks.forEach((link) => {
        if (link.hash) {
            link.setAttribute('href', showContact ? homeUrl + link.hash : link.hash);
        }
    });

    const oldParts = showContact ? [homeMain] : contactParts;
    const newParts = showContact ? contactParts : [homeMain];
    const swap = () => {
        document.documentElement.classList.add('skip-gate');
        oldParts.forEach((part) => {
            part.hidden = true;
        });
        newParts.forEach((part) => {
            part.hidden = false;
        });
        document.body.classList.toggle('contact-page', showContact);
        window.scrollTo({ top: getScrollY(), behavior: 'instant' });
        topNav.classList.toggle('is-scrolled', window.scrollY > 0);
    };
    if (!withFade) {
        swap();
        return;
    }

    try {
        const fadeOut = fadePage(oldParts, 1, 0, 100);
        pageFade = fadeOut;
        pendingSwap = swap;
        await fadeOut.done;

        pendingSwap = null;
        swap();
        const fadeIn = fadePage(newParts, 0, 1, 180);
        fadeOut.cancel();
        pageFade = fadeIn;
        await fadeIn.done;

        fadeIn.cancel();
        pageFade = null;
    } catch (err) {
        // another click cut it short and finishSwap already cleaned up
        if (err.name !== 'AbortError') {
            throw err;
        }
    }
}

function showContactPage(withFade) {
    swapPage(true, () => 0, withFade);
    markCurrentTab('contact');
}

function showHomePage(sectionId, getScrollY, withFade) {
    swapPage(false, getScrollY, withFade);
    currentSectionId = '';
    setCurrentSection(sectionId);
}

function openContact() {
    const withFade = !finishSwap();
    // remember the spot for the back button, the browser's own guess can be a bit behind
    history.scrollRestoration = 'manual';
    history.replaceState({ homeY: window.scrollY, sectionId: currentSectionId }, '');
    history.pushState(null, '', 'contact.html');
    showContactPage(withFade);
}

function goHome(section) {
    const withFade = !finishSwap();
    history.pushState(null, '', `${homeUrl}#${section.id}`);
    history.scrollRestoration = 'auto';
    showHomePage(section.id, () => getSectionY(section), withFade);
}

window.addEventListener('popstate', (event) => {
    const isContactUrl = /\/contact(\.html)?$/.test(window.location.pathname);
    if (isContactUrl === isContactOpen) {
        return;
    }
    if (!contactParts) {
        window.location.reload();
        return;
    }
    const withFade = !finishSwap();
    if (isContactUrl) {
        showContactPage(withFade);
    } else {
        const { homeY = 0, sectionId = 'about' } = event.state || {};
        showHomePage(sectionId, () => homeY, withFade);
    }
});

// the menu, the labels on the motorcycle, and the links at the bottom of the page
[...navLinks, ...homeMain.querySelectorAll('.bike-labels a, .site-footer a')].forEach((link) => {
    const targetSection = link.hash && document.getElementById(link.hash.slice(1));

    link.addEventListener('click', (event) => {
        // the contact link loads the real page if it gets clicked before mine is ready
        if (!isPlainClick(event) || (!targetSection && !contactParts)) {
            return;
        }
        event.preventDefault();

        if (!targetSection) {
            if (!isContactOpen) {
                openContact();
            }
            return;
        }

        if (link.getAttribute('data-nav') === 'home') {
            minimizeProjectsIfUnfiltered();
        }
        if (isContactOpen) {
            goHome(targetSection);
            return;
        }
        finishSwap();
        scrollToSectionElement(targetSection);
        setCurrentSection(targetSection.id);
        syncUrlHash(targetSection.id);
    });
});

// fade sections in as they enter the screen
const revealObserver = new IntersectionObserver(
    (entries, observer) => {
        entries.forEach((entry) => {
            // the first call reports every section, so one already peeking in shows right away
            if (entry.boundingClientRect.top < window.innerHeight && entry.boundingClientRect.bottom > 0) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    },
    {
        // use a screen offset instead of a ratio so a very tall section on a phone still fades in
        rootMargin: '0px 0px -12% 0px'
    }
);
revealItems.forEach((item) => revealObserver.observe(item));

// start on whatever section the url hash points to
let initialSectionId = window.location.hash.slice(1);
if (initialSectionId === 'photos') {
    // old links from before the photos section became the gallery
    initialSectionId = 'gallery';
}
const initialSection = sections.find((section) => section.id === initialSectionId);

lightboxClose.addEventListener('click', closeLightbox);

lightboxImg.addEventListener('click', () => {
    photoLightbox.classList.toggle('is-zoomed');
});

photoLightbox.addEventListener('click', (event) => {
    if (event.target === photoLightbox) {
        closeLightbox();
    }
});

clipClose.addEventListener('click', closeClip);

videoLightbox.addEventListener('click', (event) => {
    if (event.target === videoLightbox) {
        closeClip();
    }
});

// VSCO-style slideshow popup for job proof photos
const vscoTitle = document.getElementById('vsco-title');
const vscoCounter = document.getElementById('vsco-counter');
const vscoClose = document.getElementById('vsco-close');
const vscoStage = document.getElementById('vsco-stage');
const vscoImg = document.getElementById('vsco-img');
const vscoVideo = document.getElementById('vsco-video');
const vscoPrev = document.getElementById('vsco-prev');
const vscoNext = document.getElementById('vsco-next');
const vscoCaptionBar = document.getElementById('vsco-caption-bar');
const vscoCaption = document.getElementById('vsco-caption');
const vscoMeta = document.getElementById('vsco-meta');
const vscoDots = document.getElementById('vsco-dots');
const vscoEmpty = document.getElementById('vsco-empty');
const jobPhotoButtons = Array.from(document.querySelectorAll('.job-photos-btn'));

let activeJobSlides = [];
let activeSlideIndex = 0;
let slideshowCloseTimer = 0;
let touchStartX = null;

// goes up on every slide change, so a slow photo can't land on top of a newer one
let slideTicket = 0;

function formatSlideCounter(index, total) {
    const cur = String(index + 1).padStart(2, '0');
    const max = String(total).padStart(2, '0');
    return `${cur} / ${max}`;
}

function syncJobPhotoButtons(jobs) {
    jobPhotoButtons.forEach((btn) => {
        const count = (jobs[btn.getAttribute('data-job')] || []).length;
        if (count > 0) {
            btn.title = `view ${count} photo${count === 1 ? '' : 's'}`;
        }
    });
}

function renderSlideshowDots() {
    vscoDots.replaceChildren();
    if (activeJobSlides.length <= 1) {
        return;
    }

    activeJobSlides.forEach((_slide, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'vsco-dot';
        dot.setAttribute('aria-label', `Go to photo ${idx + 1}`);
        dot.addEventListener('click', () => {
            if (idx !== activeSlideIndex) {
                showJobSlide(idx, idx > activeSlideIndex ? 1 : -1);
            }
        });
        vscoDots.append(dot);
    });
}

// drop the current photo or clip so nothing keeps playing or holding memory
function clearSlide() {
    vscoImg.hidden = true;
    clearPicture(vscoImg);

    vscoVideo.hidden = true;
    vscoVideo.controls = false;
    if (vscoVideo.hasAttribute('src')) {
        vscoVideo.pause();
        vscoVideo.removeAttribute('src');
        vscoVideo.load();
    }
}

function showSlideVideo(slide) {
    vscoVideo.src = mediaBaseUrl + slide.video;
    vscoVideo.muted = true;
    vscoVideo.setAttribute('aria-label', slide.caption || `${vscoTitle.textContent} clip`);
    vscoVideo.hidden = false;
    vscoVideo.play().catch((err) => {
        // low power mode can block autoplay, so give a play button instead
        if (err.name === 'NotAllowedError') {
            vscoVideo.controls = true;
        }
    });
}

// slides are at most 520px tall, so work out how wide this one ends up
function slideSizes(slide) {
    return `min(92vw, ${Math.round(520 * slide.width / slide.height)}px)`;
}

// download the next photo ahead of time without decoding it
function preloadSlide(slide) {
    if (slide.video) {
        return;
    }
    const img = new Image();
    document.createElement('picture').append(img);
    fillPicture(img, slide, slideSizes(slide));
}

// resolves once the slide is ready to be seen
async function applySlideContent(index) {
    const slide = activeJobSlides[index];

    clearSlide();
    vscoEmpty.hidden = true;
    vscoCaption.textContent = slide.caption || '';
    vscoMeta.textContent = slide.meta || '';
    vscoCounter.textContent = formatSlideCounter(index, activeJobSlides.length);
    Array.from(vscoDots.children).forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === index);
    });

    if (slide.video) {
        showSlideVideo(slide);
        return;
    }

    vscoImg.alt = slide.caption || `${vscoTitle.textContent} photo`;
    vscoImg.hidden = false;
    fillPicture(vscoImg, slide, slideSizes(slide));

    const ticket = slideTicket;
    try {
        await vscoImg.decode();
    } catch (_err) {
        if (ticket === slideTicket) {
            vscoImg.hidden = true;
            vscoEmpty.textContent = 'photo unavailable';
            vscoEmpty.hidden = false;
        }
    }
}

// fade-out still in progress or holding, shared by quick presses so the photo doesn't flash back
let slideExits = [];

function endSlideExit() {
    slideExits.forEach((exit) => exit.cancel());
    slideExits = [];
}

// slide the current photo out, swap it, then slide the next one in
async function showJobSlide(nextIndex, direction) {
    const total = activeJobSlides.length;
    if (total === 0) {
        return;
    }

    slideTicket += 1;
    const ticket = slideTicket;
    activeSlideIndex = (nextIndex + total) % total;

    const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const moving = [vscoImg, vscoVideo, vscoCaptionBar];
    const visible = { opacity: 1, transform: 'none' };
    const hidden = (el, side) => ({
        opacity: 0,
        transform: el === vscoCaptionBar ? 'none' : `translateX(${side * direction * 14}px)`
    });

    if (slideExits.length === 0) {
        slideExits = moving.map((el) => el.animate([visible, hidden(el, -1)], { duration: 140, easing, fill: 'forwards' }));
    }
    await Promise.allSettled(slideExits.map((exit) => exit.finished));
    if (ticket !== slideTicket) {
        return;
    }

    await applySlideContent(activeSlideIndex);
    if (ticket !== slideTicket) {
        return;
    }

    endSlideExit();
    moving.forEach((el) => el.animate([hidden(el, 1), visible], { duration: 220, easing }));
    preloadSlide(activeJobSlides[(activeSlideIndex + direction + total) % total]);
}

async function openJobSlideshow(jobKey, jobLabel) {
    clearTimeout(slideshowCloseTimer);
    slideTicket += 1;
    const ticket = slideTicket;
    activeJobSlides = [];
    activeSlideIndex = 0;

    endSlideExit();
    clearSlide();
    vscoTitle.textContent = jobLabel;
    vscoCaptionBar.hidden = true;
    vscoCounter.hidden = true;
    vscoPrev.hidden = true;
    vscoNext.hidden = true;
    vscoEmpty.hidden = true;

    jobSlideshow.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
        jobSlideshow.classList.add('is-open');
    });

    const media = await requestMedia().catch(() => null);
    if (ticket !== slideTicket) {
        return;
    }

    const slides = (media && media.jobs[jobKey]) || [];
    if (slides.length === 0) {
        vscoEmpty.textContent = 'no photos';
        vscoEmpty.hidden = false;
        return;
    }

    activeJobSlides = slides;
    vscoCaptionBar.hidden = false;
    vscoCounter.hidden = false;
    vscoPrev.hidden = slides.length === 1;
    vscoNext.hidden = slides.length === 1;
    renderSlideshowDots();
    applySlideContent(0);
    if (slides.length > 1) {
        preloadSlide(slides[1]);
    }
}

function closeJobSlideshow() {
    if (jobSlideshow.hidden) {
        return;
    }

    slideTicket += 1;
    jobSlideshow.classList.remove('is-open');
    document.body.style.overflow = '';

    clearTimeout(slideshowCloseTimer);
    slideshowCloseTimer = setTimeout(() => {
        jobSlideshow.hidden = true;
        clearSlide();
        activeJobSlides = [];
    }, 250);
}

jobPhotoButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        openJobSlideshow(btn.getAttribute('data-job'), btn.getAttribute('data-job-label'));
    });
});

vscoClose.addEventListener('click', closeJobSlideshow);

vscoPrev.addEventListener('click', () => {
    showJobSlide(activeSlideIndex - 1, -1);
});

vscoNext.addEventListener('click', () => {
    showJobSlide(activeSlideIndex + 1, 1);
});

jobSlideshow.addEventListener('click', (event) => {
    if (event.target === jobSlideshow) {
        closeJobSlideshow();
    }
});

vscoStage.addEventListener('touchstart', (event) => {
    touchStartX = event.touches.length === 1 ? event.touches[0].clientX : null;
}, { passive: true });

vscoStage.addEventListener('touchend', (event) => {
    if (touchStartX === null || activeJobSlides.length <= 1) {
        touchStartX = null;
        return;
    }
    const deltaX = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(deltaX) > 40) {
        showJobSlide(activeSlideIndex + (deltaX < 0 ? 1 : -1), deltaX < 0 ? 1 : -1);
    }
}, { passive: true });

window.addEventListener('keydown', (event) => {
    if (!jobSlideshow.hidden) {
        if (event.key === 'Escape') {
            closeJobSlideshow();
        } else if (event.key === 'ArrowRight' && activeJobSlides.length > 1) {
            showJobSlide(activeSlideIndex + 1, 1);
        } else if (event.key === 'ArrowLeft' && activeJobSlides.length > 1) {
            showJobSlide(activeSlideIndex - 1, -1);
        }
        return;
    }

    if (event.key === 'Escape') {
        if (!projectFilterMenu.hidden) {
            setFilterMenuOpen(false);
        }
        if (!photoLightbox.hidden) {
            closeLightbox();
        }
        closeClip();
    }
});

// stretch the work timeline to this month, a bar without data-to is a job i still have
function updateWorkTimeline() {
    const toMonths = (text) => {
        const [year, month] = text.split('-').map(Number);
        return year * 12 + month - 1;
    };
    const today = new Date();
    const thisMonth = today.getFullYear() * 12 + today.getMonth();
    const firstMonth = Math.min(...Array.from(document.querySelectorAll('.work-bar'), (bar) => toMonths(bar.dataset.from)));
    const percent = (months) => `${months / (thisMonth - firstMonth) * 100}%`;

    document.querySelectorAll('.work-track').forEach((track) => {
        const jobs = Array.from(track.querySelectorAll('.work-bar'), (bar) => {
            const from = toMonths(bar.dataset.from);
            const to = bar.dataset.to ? toMonths(bar.dataset.to) : thisMonth;
            return { bar, from, length: to - from };
        });
        const total = jobs.reduce((sum, job) => sum + job.length, 0);

        jobs.forEach(({ bar, from, length }) => {
            bar.style.left = percent(from - firstMonth);
            bar.style.width = percent(length);
            bar.querySelector('.work-tip').textContent = jobs.length > 1
                ? `${length} mos (${total} mos total)`
                : `${total} mos total`;
        });
    });

    const sinceFirst = thisMonth - firstMonth;
    document.querySelectorAll('[data-work-total]').forEach((tip) => {
        tip.textContent = `${Math.floor(sinceFirst / 12)} yrs ${sinceFirst % 12} mos since then`;
    });
}

function whenIdle(callback) {
    if ('requestIdleCallback' in window) {
        requestIdleCallback(callback, { timeout: 2000 });
    } else {
        setTimeout(callback, 200);
    }
}

whenIdle(async () => {
    updateWorkTimeline();
    loadContactPage().catch((err) => {
        console.warn('could not get the contact page ready:', err);
    });
    try {
        const media = await requestMedia();
        renderGallery(media);
        syncJobPhotoButtons(media.jobs);
        if (initialSection && initialSection.id === 'gallery' && currentSectionId === 'gallery' && !isContactOpen) {
            // a link straight to the gallery was scrolled to before it had any height
            initialSection.scrollIntoView({ behavior: 'instant', block: 'start' });
        }
        if (media.hero) {
            showHeroImage(media.hero);
        }
    } catch (err) {
        console.warn('could not load the photo list:', err);
    }
});

setCurrentSection(initialSection ? initialSection.id : 'about');
if (initialSection && initialSection.id !== 'about') {
    // set before the first paint so the nav background doesn't fade in on arrival
    topNav.classList.add('is-scrolled');
    initialSection.scrollIntoView({ behavior: 'instant', block: 'start' });
    initialSection.classList.add('is-visible');
}
watchCurrentSection();
enableScrollGlide();
pauseHoverWhileScrolling();
initTitleGate();
