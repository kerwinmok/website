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
let projectCards = [];
if (projectGrid) {
    projectCards = Array.from(projectGrid.querySelectorAll('.card'));
}

document.documentElement.classList.remove('no-js');
document.documentElement.classList.add('js');

// photos i show in the gallery at the bottom
const photoFiles = [
    'gsx250r-road.jpg',
    'gsx250r-cat-1.jpg',
    'gsx250r-cat-2.jpg'
];

// youtube clips i show in the gallery, one object per clip (only url and title are required)
// example entry: { url: 'https://youtu.be/...', title: 'ace on ascent', category: 'gaming', meta: 'valorant · 2026' }
// optional: aspect: '9/16' for vertical clips (shorts links are detected), thumb: 'assets/photos/...' for a custom cover
const videoClips = [];

// filter pill order, any other category i use gets added after these
const galleryCategoryOrder = ['photos', 'gaming', 'video', 'motorcycle'];

// job proof photos for the "view photos" slideshow popup on each experience card
// example entry: { src: 'assets/photos/jobs/bmw-1.jpg', caption: 'front desk morning shift', meta: 'vancouver · 2026' }
// short clips work too, use an .mp4 src and it plays muted on a loop
const jobPhotos = window.jobPhotos = {
    bmw: [],
    staples: [],
    supervalu: [
        { src: 'assets/photos/jobs/supervalu-schedule-1.jpg', meta: 'aug 2022' },
        { src: 'assets/photos/jobs/supervalu-schedule-2.jpg', meta: 'aug 2022' }
    ],
    aw: [
        { src: 'assets/photos/jobs/aw-fry-station.jpg', meta: 'oct 2021' },
        { src: 'assets/photos/jobs/aw-headset-2021.jpg', meta: 'oct 2021' },
        { src: 'assets/photos/jobs/aw-fryers.jpg', meta: 'dec 2021' },
        { src: 'assets/photos/jobs/aw-kitchen-line.jpg', meta: 'feb 2022' },
        { src: 'assets/photos/jobs/aw-breakfast.jpg', meta: 'aug 2025' },
        { src: 'assets/photos/jobs/aw-uniform.mp4', meta: 'jun 2026' },
        { src: 'assets/photos/jobs/aw-headset-2026.jpg', meta: 'jun 2026' },
        { src: 'assets/photos/jobs/aw-pickles.jpg', meta: 'jun 2026' },
        { src: 'assets/photos/jobs/aw-uniform-change-1.mp4', meta: 'jul 2026' },
        { src: 'assets/photos/jobs/aw-uniform-change-2.mp4', meta: 'jul 2026' }
    ]
};

// highlight whichever top-right nav tab matches the current section
function setCurrentSection(sectionId) {
    const activeNavKey = sectionId === 'about' ? 'about' : 'home';

    navLinks.forEach((link) => {
        const navKey = link.getAttribute('data-nav');
        const isCurrent = navKey === activeNavKey;
        link.classList.toggle('is-current', isCurrent);

        if (isCurrent) {
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

function updateHeaderScrollState() {
    if (!topNav) {
        return;
    }

    topNav.classList.toggle('is-scrolled', window.scrollY > 12);
}

// update the url hash without polluting browser back history
function syncUrlHash(sectionId) {
    const nextHash = `#${sectionId}`;

    if (window.location.hash === nextHash) {
        return;
    }

    history.replaceState(null, '', nextHash);
}

// build a clickable card for one gallery photo
function createAlbumItem(fileName) {
    const item = document.createElement('figure');
    item.className = 'album-item';

    const image = document.createElement('img');
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = `assets/photos/${fileName}`;
    image.alt = fileName;

    image.addEventListener('error', () => {
        item.remove();
    });

    item.addEventListener('click', () => {
        openLightbox(image.src, fileName);
    });

    item.append(image);
    return item;
}

// open the full-screen photo viewer
function openLightbox(src, altText) {
    if (!photoLightbox || !lightboxImg) {
        return;
    }

    photoLightbox.classList.remove('is-zoomed');
    lightboxImg.src = src;
    lightboxImg.alt = altText;
    photoLightbox.hidden = false;
    document.body.style.overflow = 'hidden';
}

// close the photo viewer and unlock page scrolling
function closeLightbox() {
    if (!photoLightbox || !lightboxImg) {
        return;
    }

    photoLightbox.hidden = true;
    photoLightbox.classList.remove('is-zoomed');
    lightboxImg.src = '';
    document.body.style.overflow = '';
}

function renderPhotoAlbum() {
    if (!photoAlbum) {
        return;
    }

    photoFiles.forEach((fileName) => {
        photoAlbum.append(createAlbumItem(fileName));
    });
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
function getValidClips() {
    const clips = [];

    videoClips.forEach((entry) => {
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
            thumb: entry.thumb || '',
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

    photoAlbum.hidden = category !== 'all' && category !== 'photos';

    let visibleClips = 0;
    Array.from(clipGrid.children).forEach((item) => {
        item.hidden = category !== 'all' && item.dataset.category !== category;
        if (!item.hidden) {
            visibleClips += 1;
        }
    });
    clipGrid.hidden = visibleClips === 0;
}

// add the clip cards plus one filter pill for each category that has something in it
function renderClips() {
    if (!clipGrid || !galleryFilters || !photoAlbum) {
        return;
    }

    const clips = getValidClips();
    clips.forEach((clip) => {
        clipGrid.append(createClipItem(clip));
    });
    clipGrid.hidden = clips.length === 0;

    const used = new Set(clips.map((clip) => clip.category));
    if (photoFiles.length > 0) {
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

// only fade in the hero image overlay if the optional photo exists
function loadHeroImageIfPresent() {
    const heroImage = new Image();
    heroImage.onload = () => {
        document.body.classList.add('has-hero-image');
    };
    heroImage.onerror = () => {
        document.body.classList.remove('has-hero-image');
    };
    heroImage.src = 'assets/photos/AboutMe.jpg';
}

// find the section under the upper viewport marker, or the last one at the page bottom
function updateCurrentSectionByScroll() {
    if (!sections.length) {
        return;
    }

    const markerY = window.innerHeight * 0.38;
    const isAtBottom = window.scrollY > 0
        && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let closestSection = sections[0];
    let closestDistance = Number.POSITIVE_INFINITY;

    sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        const distance = Math.max(rect.top - markerY, markerY - rect.bottom, 0);

        if (distance < closestDistance) {
            closestDistance = distance;
            closestSection = section;
        }
    });

    if (isAtBottom) {
        closestSection = sections[sections.length - 1];
    }

    setCurrentSection(closestSection.id);
    syncUrlHash(closestSection.id);
}

let isTicking = false;

// throttle nav highlight updates to animation frames while scrolling
function requestSectionUpdate() {
    if (isTicking) {
        return;
    }

    isTicking = true;
    requestAnimationFrame(() => {
        updateCurrentSectionByScroll();
        isTicking = false;
    });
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
const projectSortButtons = projectFilterMenu ? Array.from(projectFilterMenu.querySelectorAll('[data-sort]')) : [];
const projectTagButtons = projectFilterMenu ? Array.from(projectFilterMenu.querySelectorAll('[data-tag]')) : [];

let projectsMinimized = true;
let projectSearchQuery = '';
let projectSort = 'featured';
let projectTag = 'all';

function hasActiveProjectFilter() {
    return projectSearchQuery !== '' || projectTag !== 'all';
}

function getCardTitle(card) {
    const heading = card.querySelector('h3');
    return heading ? heading.textContent.trim().toLowerCase() : '';
}

function getCardDateMs(card) {
    const raw = card.getAttribute('data-date') || '';
    const parsed = Date.parse(raw);
    return Number.isNaN(parsed) ? 0 : parsed;
}

function getCardOrder(card) {
    const parsed = parseInt(card.getAttribute('data-order') || '0', 10);
    return Number.isNaN(parsed) ? 0 : parsed;
}

function cardMatchesFilter(card) {
    if (projectTag !== 'all') {
        const tags = (card.getAttribute('data-tags') || '').split(/\s+/).filter(Boolean);
        if (!tags.includes(projectTag)) {
            return false;
        }
    }

    if (projectSearchQuery !== '') {
        const descEl = card.querySelector('p');
        const haystack = [
            getCardTitle(card),
            descEl ? descEl.textContent.toLowerCase() : '',
            (card.getAttribute('data-tags') || '').toLowerCase(),
            (card.getAttribute('data-date-label') || '').toLowerCase()
        ].join(' ');
        if (!haystack.includes(projectSearchQuery)) {
            return false;
        }
    }

    return true;
}

function sortProjectCards(cards) {
    return cards.slice().sort((a, b) => {
        if (projectSort === 'recent') {
            return getCardDateMs(b) - getCardDateMs(a);
        }
        if (projectSort === 'oldest') {
            return getCardDateMs(a) - getCardDateMs(b);
        }
        if (projectSort === 'alpha') {
            return getCardTitle(a).localeCompare(getCardTitle(b));
        }
        return getCardOrder(a) - getCardOrder(b);
    });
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
    if (projectFilterToggle) {
        projectFilterToggle.classList.toggle('has-active-filter', isNonDefault);
    }
    if (projectFilterReset) {
        projectFilterReset.disabled = !isNonDefault && projectSearchQuery === '';
    }
}

function setFilterMenuOpen(isOpen) {
    if (!projectFilterMenu || !projectFilterToggle) {
        return;
    }

    projectFilterMenu.hidden = !isOpen;
    projectFilterToggle.classList.toggle('is-open', isOpen);
    projectFilterToggle.setAttribute('aria-expanded', String(isOpen));
}

function resetProjectFilters() {
    projectSearchQuery = '';
    projectSort = 'featured';
    projectTag = 'all';
    if (projectSearchInput) {
        projectSearchInput.value = '';
    }
    updateProjectList();
}

function minimizeProjectsIfUnfiltered() {
    if (!hasActiveProjectFilter()) {
        projectsMinimized = true;
        updateProjectList();
    }
}

function updateProjectList() {
    if (!projectGrid) {
        return;
    }

    const totalCount = projectCards.length;
    const sorted = sortProjectCards(projectCards);
    const matching = [];
    const nonMatching = [];

    sorted.forEach((card) => {
        if (cardMatchesFilter(card)) {
            matching.push(card);
        } else {
            nonMatching.push(card);
        }
    });

    const activeFilter = hasActiveProjectFilter();
    const shouldMinimize = projectsMinimized && !activeFilter && matching.length > 3;
    const visibleLimit = shouldMinimize ? 3 : matching.length;

    const fragment = document.createDocumentFragment();
    matching.forEach((card, index) => {
        card.classList.toggle('is-hidden-card', index >= visibleLimit);
        fragment.appendChild(card);
    });
    nonMatching.forEach((card) => {
        card.classList.add('is-hidden-card');
        fragment.appendChild(card);
    });
    projectGrid.appendChild(fragment);

    if (projectSearchClear) {
        projectSearchClear.hidden = projectSearchQuery === '';
    }

    if (projectsEmpty) {
        projectsEmpty.hidden = matching.length > 0;
    }

    if (projectsCount) {
        if (matching.length === 0) {
            projectsCount.textContent = '0 matching';
        } else if (activeFilter) {
            projectsCount.textContent = `${matching.length} matching`;
        } else if (shouldMinimize) {
            projectsCount.textContent = `showing ${visibleLimit} of ${totalCount}`;
        } else {
            projectsCount.textContent = `${totalCount} projects`;
        }
    }

    if (projectMinimizeToggle) {
        const canToggleMinimize = !activeFilter && matching.length > 3;
        projectMinimizeToggle.hidden = !canToggleMinimize;
        const expanded = !shouldMinimize;
        projectMinimizeToggle.setAttribute('aria-expanded', String(expanded));
        const label = projectMinimizeToggle.querySelector('[data-minimize-label]');
        if (label) {
            label.textContent = expanded ? 'minimize' : 'expand';
        }
        projectMinimizeToggle.classList.toggle('is-expanded', expanded);
    }

    if (projectMore) {
        const canShowMore = !activeFilter && matching.length > 3;
        projectMore.hidden = !canShowMore;
        projectMore.setAttribute('aria-expanded', String(!shouldMinimize));
        projectMore.textContent = shouldMinimize
            ? `show all ${matching.length} projects`
            : 'minimize projects';
    }

    updateFilterMenuUi();
}

if (projectSearchInput) {
    projectSearchInput.addEventListener('input', () => {
        projectSearchQuery = projectSearchInput.value.trim().toLowerCase();
        updateProjectList();
    });
}

if (projectSearchClear) {
    projectSearchClear.addEventListener('click', () => {
        projectSearchQuery = '';
        if (projectSearchInput) {
            projectSearchInput.value = '';
            projectSearchInput.focus();
        }
        updateProjectList();
    });
}

if (projectFilterToggle && projectFilterMenu) {
    projectFilterToggle.addEventListener('click', (event) => {
        event.stopPropagation();
        setFilterMenuOpen(projectFilterMenu.hidden);
    });

    projectFilterMenu.addEventListener('click', (event) => {
        event.stopPropagation();
    });

    document.addEventListener('click', (event) => {
        if (!projectFilterMenu.hidden && projectFilterWrap && !projectFilterWrap.contains(event.target)) {
            setFilterMenuOpen(false);
        }
    });
}

projectSortButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        projectSort = btn.getAttribute('data-sort') || 'featured';
        updateProjectList();
    });
});

projectTagButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        projectTag = btn.getAttribute('data-tag') || 'all';
        updateProjectList();
    });
});

if (projectFilterReset) {
    projectFilterReset.addEventListener('click', () => {
        resetProjectFilters();
    });
}

if (projectsEmptyReset) {
    projectsEmptyReset.addEventListener('click', () => {
        resetProjectFilters();
    });
}

if (projectMinimizeToggle) {
    projectMinimizeToggle.addEventListener('click', () => {
        projectsMinimized = !projectsMinimized;
        updateProjectList();
    });
}

if (projectMore) {
    projectMore.addEventListener('click', () => {
        projectsMinimized = !projectsMinimized;
        updateProjectList();

        if (projectsMinimized && projectSection) {
            scrollToSectionElement(projectSection);
        }
    });
}

let smoothScrollToY = null;

// scroll smoothly to any section using my custom momentum loop when active
function scrollToSectionElement(sectionEl) {
    if (!sectionEl) {
        return;
    }

    if (smoothScrollToY) {
        let scrollMargin = 0;

        if (sectionEl.id !== 'about') {
            if (typeof window.getComputedStyle === 'function') {
                const computedStyle = window.getComputedStyle(sectionEl);
                const parsedMargin = parseFloat(computedStyle.scrollMarginTop);
                if (!Number.isNaN(parsedMargin)) {
                    scrollMargin = parsedMargin;
                } else {
                    scrollMargin = 83;
                }
            } else {
                scrollMargin = 83;
            }
        }

        const nextY = window.scrollY + sectionEl.getBoundingClientRect().top - scrollMargin;
        smoothScrollToY(nextY);
        return;
    }

    sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// smooth wheel and keyboard scroll with momentum coasting for desktop browsers
function enableFloatyWheelScroll() {
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

    if (!hasFinePointer) {
        return;
    }

    // turn off native css smooth scroll so each animation frame doesn't restart a transition
    document.documentElement.classList.add('has-smooth-scroll');

    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let velocityY = 0;
    let lastWheelTime = 0;
    let lastFrameTime = 0;
    let animationId = 0;

    // keep wheel scrolling smooth with minimal extra glide
    const baseEasing = 0.18;
    const velocityFriction = 0.72;
    const wheelIntensity = 0.95;
    const velocityImpulse = 0.06;
    const maxVelocity = 45;
    const stopThreshold = 0.25;

    // convert line/page wheel units into pixels and cap huge trackpad spikes
    function normalizeWheelDelta(event) {
        let delta = event.deltaY;

        if (event.deltaMode === 1) {
            delta *= 40;
        } else if (event.deltaMode === 2) {
            delta *= window.innerHeight * 0.85;
        }

        return Math.min(Math.max(delta, -240), 240);
    }

    function getMaxScroll() {
        return Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
    }

    function clampTarget(nextValue) {
        return Math.min(Math.max(nextValue, 0), getMaxScroll());
    }

    function animateScroll(now) {
        if (!lastFrameTime) {
            lastFrameTime = now;
        }

        // keep the same glide feel on 60hz and 120hz+ displays
        const elapsed = Math.min(Math.max((now - lastFrameTime) / 16.667, 0.25), 3.0);
        lastFrameTime = now;

        // bleed remaining wheel velocity into the target so stopping slows down naturally
        if (Math.abs(velocityY) > stopThreshold) {
            const maxScroll = getMaxScroll();
            const nextTarget = clampTarget(targetY + velocityY * elapsed);

            if ((nextTarget <= 0 && velocityY < 0) || (nextTarget >= maxScroll && velocityY > 0)) {
                velocityY *= 0.4;
            }

            targetY = nextTarget;
            velocityY *= Math.pow(velocityFriction, elapsed);
        }

        const easeStep = 1 - Math.pow(1 - baseEasing, elapsed);
        currentY += (targetY - currentY) * easeStep;

        if (Math.abs(targetY - currentY) <= stopThreshold && Math.abs(velocityY) <= stopThreshold) {
            currentY = targetY;
            velocityY = 0;
        }

        window.scrollTo(0, currentY);

        if (currentY !== targetY || Math.abs(velocityY) > stopThreshold) {
            animationId = requestAnimationFrame(animateScroll);
            return;
        }

        velocityY = 0;
        lastFrameTime = 0;
        animationId = 0;
    }

    smoothScrollToY = (nextY) => {
        if (!animationId) {
            currentY = window.scrollY;
        }
        velocityY = 0;
        targetY = clampTarget(nextY);

        if (targetY !== currentY && !animationId) {
            lastFrameTime = performance.now();
            animationId = requestAnimationFrame(animateScroll);
        }
    };

    window.addEventListener(
        'wheel',
        (event) => {
            if (event.ctrlKey) {
                return;
            }

            if ((photoLightbox && !photoLightbox.hidden) || (videoLightbox && !videoLightbox.hidden) || (jobSlideshow && !jobSlideshow.hidden) || (titleGate && !titleGate.hidden)) {
                return;
            }

            event.preventDefault();
            const delta = normalizeWheelDelta(event);
            if (delta === 0) {
                return;
            }

            const now = performance.now();

            // drop old coasting velocity right away if i reverse direction
            if ((delta > 0 && targetY < currentY - 2) || (delta < 0 && targetY > currentY + 2)) {
                targetY = currentY;
                velocityY = 0;
            }

            const wheelGap = now - lastWheelTime;
            lastWheelTime = now;

            let boost = 1.0;
            if (wheelGap > 0 && wheelGap < 140) {
                boost = 1.08;
            }

            targetY = clampTarget(targetY + delta * wheelIntensity * boost);
            velocityY = Math.min(Math.max(velocityY + delta * velocityImpulse * boost, -maxVelocity), maxVelocity);

            if (!animationId) {
                lastFrameTime = now;
                animationId = requestAnimationFrame(animateScroll);
            }
        },
        { passive: false }
    );

    // route keyboard scrolling through the same glide loop
    window.addEventListener('keydown', (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) {
            return;
        }

        if ((photoLightbox && !photoLightbox.hidden) || (videoLightbox && !videoLightbox.hidden) || (jobSlideshow && !jobSlideshow.hidden) || (titleGate && !titleGate.hidden)) {
            return;
        }

        let activeTag = '';
        if (document.activeElement && document.activeElement.tagName) {
            activeTag = document.activeElement.tagName.toLowerCase();
        }

        if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select' || (document.activeElement && document.activeElement.isContentEditable)) {
            return;
        }

        if (event.key === 'Home') {
            event.preventDefault();
            smoothScrollToY(0);
            return;
        }

        if (event.key === 'End') {
            event.preventDefault();
            smoothScrollToY(getMaxScroll());
            return;
        }

        let keyDelta = 0;
        if (event.key === 'ArrowDown') {
            keyDelta = 95;
        } else if (event.key === 'ArrowUp') {
            keyDelta = -95;
        } else if (event.key === 'PageDown') {
            keyDelta = window.innerHeight * 0.85;
        } else if (event.key === 'PageUp') {
            keyDelta = -window.innerHeight * 0.85;
        } else if (event.key === ' ') {
            if (activeTag === 'button' || activeTag === 'a') {
                return;
            }
            if (event.shiftKey) {
                keyDelta = -window.innerHeight * 0.85;
            } else {
                keyDelta = window.innerHeight * 0.85;
            }
        } else {
            return;
        }

        event.preventDefault();
        if ((keyDelta > 0 && targetY < currentY - 2) || (keyDelta < 0 && targetY > currentY + 2)) {
            targetY = currentY;
            velocityY = 0;
        }

        targetY = clampTarget(targetY + keyDelta);
        velocityY = Math.min(Math.max(velocityY + keyDelta * 0.05, -maxVelocity), maxVelocity);

        if (!animationId) {
            lastFrameTime = performance.now();
            animationId = requestAnimationFrame(animateScroll);
        }
    });

    window.addEventListener(
        'scroll',
        () => {
            if (!animationId) {
                currentY = window.scrollY;
                targetY = currentY;
                velocityY = 0;
            }
        },
        { passive: true }
    );
}

// route top nav anchor clicks through smooth scrolling or smooth cross-page transitions
let isNavigating = false;

function waitForFontsReady(maxMs) {
    const timeout = new Promise((resolve) => setTimeout(resolve, maxMs));
    if (!document.fonts || !document.fonts.ready) {
        return timeout;
    }
    return Promise.race([
        document.fonts.ready.catch(() => {}),
        timeout
    ]);
}

function markVisibleReveals(extraEl) {
    if (extraEl && extraEl.classList.contains('reveal')) {
        extraEl.classList.add('is-visible');
    }
    const viewH = window.innerHeight || document.documentElement.clientHeight || 0;
    revealItems.forEach((item) => {
        const rect = item.getBoundingClientRect();
        if (rect.top < viewH && rect.bottom > 0) {
            item.classList.add('is-visible');
        }
    });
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

// slash the title screen in two at a random angle, flash, then slide the halves apart
function playGateCut(onReveal, onDone, withFlashes) {
    const total = 860;
    const maxAngle = 14;
    const degrees = (Math.random() * 2 - 1) * maxAngle;
    const direction = Math.random() < 0.5 ? 1 : -1;
    const turn = `rotate(${degrees}deg)`;
    const alongX = Math.cos(degrees * Math.PI / 180);
    const alongY = Math.sin(degrees * Math.PI / 180);
    const width = window.innerWidth;
    const height = window.innerHeight;
    const far = (width + height) * 2;

    // aim the blade through the name
    const nameRect = titleGate.querySelector('.gate-wordmark').getBoundingClientRect();
    const centerX = width / 2;
    const centerY = nameRect.top + nameRect.height * 0.56;

    const face = document.createElement('div');
    face.className = 'gate-face';
    face.append(...titleGate.childNodes);
    titleGate.classList.add('is-cutting');

    function addLayer(parent, className) {
        const layer = document.createElement('div');
        layer.className = className;
        parent.append(layer);
        return layer;
    }

    // place a line parallel to the cut, some pixels above or below it
    function addLine(parent, className, offset = 0) {
        const line = addLayer(parent, className);
        line.style.left = `${centerX - alongY * offset}px`;
        line.style.top = `${centerY + alongX * offset}px`;
        line.style.transform = turn;
        return line;
    }

    // each frame is [milliseconds, styles, easing to the next frame]
    function play(element, frames) {
        const keyframes = frames.map(([time, styles, easing]) => ({
            offset: time / total,
            easing: easing || 'linear',
            ...styles
        }));
        return element.animate(keyframes, { duration: total, fill: 'both' });
    }

    function flash(element, start, end, fade) {
        play(element, [
            [0, { opacity: 0 }],
            [start - 1, { opacity: 0 }],
            [start, { opacity: 1 }],
            [end, { opacity: 1 }],
            [end + fade, { opacity: 0 }],
            [total, { opacity: 0 }]
        ]);
    }

    function cutPoint(along, down) {
        return `${centerX + alongX * along - alongY * down}px ${centerY + alongY * along + alongX * down}px`;
    }

    const travel = height * 0.62 + width * Math.abs(alongY);
    [-1, 1].forEach((side) => {
        const half = addLayer(titleGate, 'gate-half');
        half.append(face.cloneNode(true));
        half.style.clipPath = `polygon(${cutPoint(-far, 0)}, ${cutPoint(far, 0)}, ${cutPoint(far, side * far)}, ${cutPoint(-far, side * far)})`;
        play(addLine(half, 'gate-edge'), [
            [0, { opacity: 0 }],
            [175, { opacity: 0 }],
            [176, { opacity: 1 }],
            [total, { opacity: 1 }]
        ]);

        const shift = (along, away) => {
            const a = along * side * direction;
            const d = away * side;
            return { transform: `translate(${alongX * a - alongY * d}px, ${alongY * a + alongX * d}px)` };
        };
        play(half, [
            [0, shift(0, 0)],
            [175, shift(0, 0)],
            [176, shift(9, 1), 'cubic-bezier(0.2, 0.8, 0.3, 1)'],
            [310, shift(15, 2), 'cubic-bezier(0.6, 0, 0.25, 1)'],
            [total, shift(width * 0.12, travel)]
        ]);
    });

    play(addLine(titleGate, 'gate-slash'), [
        [0, { transform: `${turn} translateX(${-direction * 130}vmax)`, opacity: 1 }, 'cubic-bezier(0.3, 0, 0.2, 1)'],
        [60, { transform: `${turn} translateX(0)`, opacity: 1 }],
        [175, { transform: `${turn} translateX(0)`, opacity: 1 }],
        [270, { transform: `${turn} scaleY(0.1)`, opacity: 0 }],
        [total, { transform: `${turn} scaleY(0.1)`, opacity: 0 }]
    ]);

    // impact frames: inverted with speed lines, then solid white
    if (withFlashes) {
        const dark = addLayer(titleGate, 'gate-impact is-dark');
        dark.append(face);
        addLine(dark, 'gate-slash');
        for (let i = 0; i < 6; i += 1) {
            const offset = (i % 2 ? 1 : -1) * height * (0.1 + Math.random() * 0.34);
            const streak = addLine(dark, 'gate-streak', offset);
            streak.style.transform = `${turn} translateX(${(Math.random() - 0.5) * 90}vmax) scaleX(${0.25 + Math.random() * 0.25})`;
        }
        flash(dark, 60, 115, 1);
        flash(addLayer(titleGate, 'gate-impact'), 115, 175, 70);
    }

    // the page gets ready before the halves slide apart
    setTimeout(onReveal, 130);
    setTimeout(onDone, total);
}

function initTitleGate() {
    const root = document.documentElement;
    if (root.classList.contains('skip-gate') || !titleGate || titleGate.hidden) {
        if (titleGate) {
            titleGate.hidden = true;
        }
        const veilFailSafe = setTimeout(() => {
            root.classList.remove('is-entering');
        }, 1500);

        waitForFontsReady(450).then(() => {
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setTimeout(() => {
                        clearTimeout(veilFailSafe);
                        root.classList.remove('is-entering');
                    }, 70);
                });
            });
        });
        return;
    }

    document.body.style.overflow = 'hidden';
    const fullMotion = wantsFullMotion();
    let gateDismissed = false;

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

    function detachGateListeners() {
        window.removeEventListener('keydown', onGateKeydown, true);
        titleGate.removeEventListener('click', onGateClick);
        titleGate.removeEventListener('wheel', onGateWheel);
    }

    function dismissGate(withCut) {
        if (gateDismissed) {
            return;
        }
        gateDismissed = true;

        const showPage = () => root.classList.remove('is-entering');
        const finish = () => {
            detachGateListeners();
            titleGate.hidden = true;
            document.body.style.overflow = '';
        };

        if (!withCut || typeof titleGate.animate !== 'function') {
            titleGate.classList.add('is-exiting');
            setTimeout(() => {
                titleGate.classList.add('is-done');
                showPage();
            }, 120);
            setTimeout(finish, 680);
            return;
        }

        // cut without the flashes for anyone who asked for less motion
        const wantsLessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        playGateCut(showPage, finish, fullMotion || !wantsLessMotion);
    }

    function onGateKeydown(event) {
        if (event.metaKey || event.ctrlKey || event.altKey) {
            return;
        }
        if (ignoredKeys.has(event.key) || /^F\d{1,2}$/.test(event.key)) {
            return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
        // a key still held down from the last page should not count
        if (!event.repeat) {
            dismissGate(false);
        }
    }

    // the name gets the cut, anywhere else just fades
    function onGateClick(event) {
        const slack = 16;
        const nameRect = titleGate.querySelector('.gate-wordmark').getBoundingClientRect();
        const onName = event.clientX >= nameRect.left - slack && event.clientX <= nameRect.right + slack
            && event.clientY >= nameRect.top - slack && event.clientY <= nameRect.bottom + slack;
        dismissGate(onName);
    }

    // scrolling should not open the title screen or move the page behind it
    function onGateWheel(event) {
        event.preventDefault();
    }

    window.addEventListener('keydown', onGateKeydown, true);
    titleGate.addEventListener('click', onGateClick);
    titleGate.addEventListener('wheel', onGateWheel, { passive: false });
}

window.addEventListener('pageshow', (event) => {
    isNavigating = false;
    document.body.classList.remove('is-leaving');
    if (event.persisted) {
        document.documentElement.classList.remove('is-entering');
        if (titleGate) {
            titleGate.hidden = true;
        }
        document.body.style.overflow = '';
    }
});

navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
        const href = link.getAttribute('href') || '';
        if (!href.startsWith('#')) {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
                return;
            }
            event.preventDefault();
            if (isNavigating) {
                return;
            }
            isNavigating = true;
            try {
                sessionStorage.setItem('kerwin_nav_transition', '1');
            } catch (_err) {}
            document.body.classList.add('is-leaving');
            setTimeout(() => {
                window.location.href = href;
            }, 430);
            return;
        }

        const targetId = href.slice(1);
        const targetSection = document.getElementById(targetId);
        if (!targetSection) {
            return;
        }

        event.preventDefault();
        if (link.getAttribute('data-nav') === 'home' && typeof minimizeProjectsIfUnfiltered === 'function') {
            minimizeProjectsIfUnfiltered();
        }
        scrollToSectionElement(targetSection);
        setCurrentSection(targetId);
        syncUrlHash(targetId);
    });
});

// fade sections in as they enter the screen
const revealObserver = new IntersectionObserver(
    (entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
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

if ('IntersectionObserver' in window) {
    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
}

window.addEventListener('scroll', () => {
    updateHeaderScrollState();
    requestSectionUpdate();
}, { passive: true });
window.addEventListener('resize', () => {
    requestSectionUpdate();
    updateProjectList();
});
enableFloatyWheelScroll();

// highlight whatever section the initial url hash points to
let initialSectionId = (window.location.hash || '').replace('#', '');
if (initialSectionId === 'photos') {
    // old links from before the photos section became the gallery
    initialSectionId = 'gallery';
}
const hasInitialSection = sections.some((section) => section.id === initialSectionId);

if (hasInitialSection) {
    setCurrentSection(initialSectionId);
} else {
    setCurrentSection('about');
}
updateHeaderScrollState();

if (lightboxClose) {
    lightboxClose.addEventListener('click', () => {
        closeLightbox();
    });
}

if (lightboxImg && photoLightbox) {
    lightboxImg.addEventListener('click', (event) => {
        event.stopPropagation();
        photoLightbox.classList.toggle('is-zoomed');
    });
}

if (photoLightbox) {
    photoLightbox.addEventListener('click', (event) => {
        if (event.target === photoLightbox) {
            closeLightbox();
        }
    });
}

if (clipClose) {
    clipClose.addEventListener('click', () => {
        closeClip();
    });
}

if (videoLightbox) {
    videoLightbox.addEventListener('click', (event) => {
        if (event.target === videoLightbox) {
            closeClip();
        }
    });
}

// VSCO-style slideshow popup for job proof photos
const vscoTitle = document.getElementById('vsco-title');
const vscoCounter = document.getElementById('vsco-counter');
const vscoClose = document.getElementById('vsco-close');
const vscoStage = document.getElementById('vsco-stage');
const vscoImg = document.getElementById('vsco-img');
const vscoVideo = document.getElementById('vsco-video');
const vscoMedia = [vscoImg, vscoVideo].filter(Boolean);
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
let slideSwapTimer = 0;
let slideshowCloseTimer = 0;
let touchStartX = null;

function formatSlideCounter(index, total) {
    const cur = String(index + 1).padStart(2, '0');
    const max = String(total).padStart(2, '0');
    return `${cur} / ${max}`;
}

function getValidJobSlides(jobKey) {
    const list = jobPhotos[jobKey];
    if (!Array.isArray(list)) {
        return [];
    }
    return list.filter((entry) => entry && typeof entry.src === 'string' && entry.src.trim() !== '');
}

function syncJobPhotoButtons() {
    jobPhotoButtons.forEach((btn) => {
        const jobKey = btn.getAttribute('data-job') || '';
        const slides = getValidJobSlides(jobKey);
        btn.removeAttribute('aria-disabled');
        if (slides.length > 0) {
            btn.setAttribute('data-has-photos', 'true');
            btn.setAttribute('title', `view ${slides.length} photo${slides.length === 1 ? '' : 's'}`);
        } else {
            btn.removeAttribute('data-has-photos');
            btn.setAttribute('title', 'view photos');
        }
    });
}
window.syncJobPhotoButtons = syncJobPhotoButtons;

function renderSlideshowDots() {
    if (!vscoDots) {
        return;
    }

    vscoDots.innerHTML = '';
    if (activeJobSlides.length <= 1) {
        return;
    }

    activeJobSlides.forEach((_slide, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = idx === activeSlideIndex ? 'vsco-dot is-active' : 'vsco-dot';
        dot.setAttribute('aria-label', `Go to photo ${idx + 1}`);
        dot.addEventListener('click', () => {
            if (idx === activeSlideIndex) {
                return;
            }
            showJobSlide(idx, idx > activeSlideIndex ? 1 : -1);
        });
        vscoDots.appendChild(dot);
    });
}

// stop the slideshow clip and drop its file so nothing keeps playing in the background
function clearSlideVideo() {
    if (!vscoVideo) {
        return;
    }

    vscoVideo.hidden = true;
    vscoVideo.controls = false;
    if (vscoVideo.hasAttribute('src')) {
        vscoVideo.pause();
        vscoVideo.removeAttribute('src');
        vscoVideo.load();
    }
}

function showSlideVideo(slide) {
    vscoVideo.src = slide.src;
    vscoVideo.muted = true;
    vscoVideo.setAttribute('aria-label', slide.caption || `${vscoTitle ? vscoTitle.textContent : 'job'} clip`);
    vscoVideo.hidden = false;
    vscoVideo.play().catch((err) => {
        // low power mode can block autoplay, so give a play button instead
        if (err.name === 'NotAllowedError') {
            vscoVideo.controls = true;
        }
    });
}

function applySlideContent(slide) {
    const isVideo = Boolean(vscoVideo) && /\.mp4$/i.test(slide.src);

    clearSlideVideo();
    if (isVideo) {
        showSlideVideo(slide);
    }
    if (vscoImg) {
        vscoImg.hidden = isVideo;
        if (!isVideo) {
            vscoImg.src = slide.src;
            vscoImg.alt = slide.caption || (vscoTitle ? `${vscoTitle.textContent} photo` : 'Job photo');
        }
    }
    if (vscoCaption) {
        vscoCaption.textContent = slide.caption || '';
    }
    if (vscoMeta) {
        vscoMeta.textContent = slide.meta || '';
    }
    if (vscoCounter) {
        vscoCounter.textContent = formatSlideCounter(activeSlideIndex, activeJobSlides.length);
    }
    if (vscoDots) {
        Array.from(vscoDots.children).forEach((dot, idx) => {
            dot.classList.toggle('is-active', idx === activeSlideIndex);
        });
    }
}

function showJobSlide(nextIndex, direction) {
    if (!activeJobSlides.length || !vscoImg) {
        return;
    }

    const total = activeJobSlides.length;
    const wrapped = (nextIndex + total) % total;
    const dir = direction || 1;
    activeSlideIndex = wrapped;

    clearTimeout(slideSwapTimer);

    vscoMedia.forEach((media) => {
        media.style.setProperty('--slide-shift', `${dir * -14}px`);
        media.classList.add('is-transitioning');
    });
    if (vscoCaptionBar) {
        vscoCaptionBar.classList.add('is-transitioning');
    }

    slideSwapTimer = setTimeout(() => {
        applySlideContent(activeJobSlides[wrapped]);
        vscoMedia.forEach((media) => {
            media.style.setProperty('--slide-shift', `${dir * 14}px`);
            void media.offsetWidth;
            media.classList.remove('is-transitioning');
        });
        if (vscoCaptionBar) {
            vscoCaptionBar.classList.remove('is-transitioning');
        }
    }, 150);
}

function openJobSlideshow(jobKey, jobLabel) {
    if (!jobSlideshow) {
        return;
    }

    const slides = getValidJobSlides(jobKey);
    clearTimeout(slideshowCloseTimer);
    clearTimeout(slideSwapTimer);
    activeJobSlides = slides;
    activeSlideIndex = 0;
    vscoMedia.forEach((media) => media.classList.remove('is-transitioning'));

    if (vscoTitle) {
        vscoTitle.textContent = jobLabel || jobKey;
    }

    if (slides.length === 0) {
        if (vscoCounter) {
            vscoCounter.hidden = true;
        }
        if (vscoPrev) {
            vscoPrev.hidden = true;
        }
        if (vscoNext) {
            vscoNext.hidden = true;
        }
        if (vscoImg) {
            vscoImg.hidden = true;
            vscoImg.src = '';
            vscoImg.alt = '';
        }
        clearSlideVideo();
        if (vscoCaptionBar) {
            vscoCaptionBar.hidden = true;
            vscoCaptionBar.classList.remove('is-transitioning');
        }
        if (vscoDots) {
            vscoDots.innerHTML = '';
        }
        if (vscoEmpty) {
            vscoEmpty.hidden = false;
        }
    } else {
        if (vscoEmpty) {
            vscoEmpty.hidden = true;
        }
        if (vscoCounter) {
            vscoCounter.hidden = false;
        }
        const single = slides.length <= 1;
        if (vscoPrev) {
            vscoPrev.hidden = single;
        }
        if (vscoNext) {
            vscoNext.hidden = single;
        }
        if (vscoImg) {
            vscoImg.hidden = false;
        }
        if (vscoCaptionBar) {
            vscoCaptionBar.hidden = false;
            vscoCaptionBar.classList.remove('is-transitioning');
        }
        renderSlideshowDots();
        applySlideContent(slides[0]);
    }

    jobSlideshow.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
        jobSlideshow.classList.add('is-open');
    });
}

function closeJobSlideshow() {
    if (!jobSlideshow || jobSlideshow.hidden) {
        return;
    }

    clearTimeout(slideSwapTimer);
    clearTimeout(slideshowCloseTimer);
    jobSlideshow.classList.remove('is-open');
    document.body.style.overflow = '';

    slideshowCloseTimer = setTimeout(() => {
        jobSlideshow.hidden = true;
        if (vscoImg) {
            vscoImg.src = '';
        }
        clearSlideVideo();
        activeJobSlides = [];
    }, 250);
}

jobPhotoButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        const jobKey = btn.getAttribute('data-job') || '';
        const label = btn.getAttribute('data-job-label') || jobKey;
        openJobSlideshow(jobKey, label);
    });
});

if (vscoClose) {
    vscoClose.addEventListener('click', () => {
        closeJobSlideshow();
    });
}

if (vscoPrev) {
    vscoPrev.addEventListener('click', () => {
        showJobSlide(activeSlideIndex - 1, -1);
    });
}

if (vscoNext) {
    vscoNext.addEventListener('click', () => {
        showJobSlide(activeSlideIndex + 1, 1);
    });
}

if (jobSlideshow) {
    jobSlideshow.addEventListener('click', (event) => {
        if (event.target === jobSlideshow) {
            closeJobSlideshow();
        }
    });
}

if (vscoStage) {
    vscoStage.addEventListener('touchstart', (event) => {
        if (event.touches && event.touches.length === 1) {
            touchStartX = event.touches[0].clientX;
        }
    }, { passive: true });

    vscoStage.addEventListener('touchend', (event) => {
        if (touchStartX === null || !event.changedTouches || !event.changedTouches.length || activeJobSlides.length <= 1) {
            touchStartX = null;
            return;
        }
        const deltaX = event.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(deltaX) > 40) {
            showJobSlide(activeSlideIndex + (deltaX < 0 ? 1 : -1), deltaX < 0 ? 1 : -1);
        }
    }, { passive: true });
}

window.addEventListener('keydown', (event) => {
    if (jobSlideshow && !jobSlideshow.hidden) {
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
        if (projectFilterMenu && !projectFilterMenu.hidden) {
            setFilterMenuOpen(false);
        }
        if (photoLightbox && !photoLightbox.hidden) {
            closeLightbox();
        }
        closeClip();
    }
});

// format years and months old between two dates
function formatAgeInYearsAndMonths(birthDate, targetDate) {
    let years = targetDate.getFullYear() - birthDate.getFullYear();
    let months = targetDate.getMonth() - birthDate.getMonth();

    if (targetDate.getDate() < birthDate.getDate()) {
        months -= 1;
    }

    if (months < 0) {
        years -= 1;
        months += 12;
    }

    return `${years} yrs ${months} mos old`;
}

// update my age tooltips on the timeline endpoints
function updateTimelineAgeTooltips() {
    const birthDate = new Date(2006, 11, 21);
    const startWorkDate = new Date(2021, 7, 30);
    const nowDate = new Date();

    const startAgeText = formatAgeInYearsAndMonths(birthDate, startWorkDate);
    const currentAgeText = formatAgeInYearsAndMonths(birthDate, nowDate);

    const startTips = Array.from(document.querySelectorAll('[data-age-start]'));
    const nowTips = Array.from(document.querySelectorAll('[data-age-now]'));

    startTips.forEach((tip) => {
        tip.textContent = startAgeText;
    });

    nowTips.forEach((tip) => {
        tip.textContent = currentAgeText;
    });
}

renderPhotoAlbum();
renderClips();
loadHeroImageIfPresent();
updateProjectList();
updateTimelineAgeTooltips();
syncJobPhotoButtons();

if (hasInitialSection && initialSectionId !== 'about') {
    const initialTarget = document.getElementById(initialSectionId);
    if (initialTarget) {
        setCurrentSection(initialSectionId);
        initialTarget.scrollIntoView({ behavior: 'instant', block: 'start' });
        markVisibleReveals(initialTarget);
        setCurrentSection(initialSectionId);
        updateHeaderScrollState();
    }
} else {
    markVisibleReveals(null);
    updateCurrentSectionByScroll();
}

initTitleGate();
