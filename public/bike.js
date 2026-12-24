// the motorcycle in the about section. it loads after the page and only runs while it is on screen

async function loadDrawing(path) {
    // open-static.ps1 puts the drawing in the page, since a page opened straight from disk can't fetch
    const inline = document.querySelector(`script[data-svg="${path}"]`);
    let text = inline && inline.textContent;
    if (!text) {
        const response = await fetch(path);
        if (!response.ok) {
            throw new Error(`${path} returned ${response.status}`);
        }
        text = await response.text();
    }
    return new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
}

async function initBike() {
    const hero = document.getElementById('about');
    const bike = document.getElementById('bike');
    const body = document.getElementById('bike-body');

    const fullMotion = wantsFullMotion();
    const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isCalm = () => !fullMotion && lessMotion.matches;

    const drawing = await loadDrawing('assets/bike.svg');
    const page = drawing.getAttribute('viewBox').split(' ').map(Number);
    const parts = new Map();
    drawing.querySelectorAll('g').forEach(addPart);

    let isOnScreen = false;
    let isDrawn = false;

    // every part gets a box of its own, so moving one never redraws the others
    function addPart(group) {
        const isGuides = group.id === 'guides';
        const box = isGuides ? page : group.dataset.box.split(' ').map(Number);
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', box.join(' '));
        svg.setAttribute('aria-hidden', 'true');
        svg.append(...group.childNodes);

        const part = document.createElement('div');
        part.append(svg);
        if (isGuides) {
            part.className = 'bike-guides';
            body.append(part);
            return;
        }

        part.className = 'bike-part';
        part.dataset.part = group.id;
        part.style.left = `${(box[0] - page[0]) / page[2] * 100}%`;
        part.style.top = `${(box[1] - page[1]) / page[3] * 100}%`;
        part.style.width = `${box[2] / page[2] * 100}%`;
        part.style.height = `${box[3] / page[3] * 100}%`;
        const [x, y, scale] = group.dataset.apart.split(' ');
        part.style.setProperty('--x', x);
        part.style.setProperty('--y', y);
        part.style.setProperty('--scale', scale);

        // the ink runs from the tail to the nose, outlines first, then small details fade in
        const partWait = (box[0] - page[0]) / page[2] * 260;
        svg.querySelectorAll('[data-len]').forEach((line) => {
            const length = Number(line.dataset.len);
            const [time, wait] = length > 440 ? [880, 0] : length > 130 ? [480, 300] : [340, 520];
            line.classList.toggle('is-detail', length <= 130);
            line.style.setProperty('--len', length);
            line.style.setProperty('--time', `${time}ms`);
            line.style.setProperty('--wait', `${Math.round(partWait + wait)}ms`);
        });
        parts.set(group.id, part);
        body.append(part);
    }


    // ---- first appearance
    async function draw() {
        isDrawn = true;
        bike.classList.add('is-ready');
        if (isCalm()) {
            return;
        }
        bike.classList.add('is-drawing');
        const inking = bike.getAnimations({ subtree: true }).map((animation) => animation.finished);
        await Promise.allSettled(inking);
        bike.classList.remove('is-drawing');
    }

    if (document.getElementById('title-gate')) {
        await new Promise((resolve) => window.addEventListener('titlegone', resolve, { once: true }));
    }
    new IntersectionObserver(([entry]) => {
        isOnScreen = entry.isIntersecting;
        bike.classList.toggle('is-live', isOnScreen);
        if (isOnScreen) {
            if (!isDrawn) {
                draw();
            }
        }
    }).observe(hero);
}

whenIdle(() => {
    initBike().catch((err) => {
        console.warn('could not draw the motorcycle:', err);
    });
});
