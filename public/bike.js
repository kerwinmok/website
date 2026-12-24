// the motorcycle in the about section. it loads after the page and only runs while it is on screen
const bikeText = { together: 'take it apart', apart: 'put it back' };

// how far each part shifts with the mouse, from the back of the bike to the front
const bikeDepth = {
    chain: -3, 'back-wheel': -2, 'front-wheel': -2, engine: -2, frame: 0, exhaust: 2,
    fork: 1, tank: 2, seat: 1.5, side: 3, nose: 4
};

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
    const stage = document.getElementById('bike-stage');
    const body = document.getElementById('bike-body');
    const toggle = document.getElementById('bike-toggle');
    const labels = Array.from(document.querySelectorAll('#bike-labels a'));

    const fullMotion = wantsFullMotion();
    const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isCalm = () => !fullMotion && lessMotion.matches;

    const drawing = await loadDrawing('assets/bike.svg');
    const page = drawing.getAttribute('viewBox').split(' ').map(Number);
    const parts = new Map();
    drawing.querySelectorAll('g').forEach(addPart);
    const wheels = [parts.get('back-wheel'), parts.get('front-wheel')].map((part) => part.querySelector('svg'));
    const lamp = addLamp(parts.get('nose'));

    let isApart = false;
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

    function addLamp(nose) {
        const box = nose.querySelector('svg').getAttribute('viewBox').split(' ').map(Number);
        const place = (element, x, y) => {
            element.style.left = `${(x - box[0]) / box[2] * 100}%`;
            element.style.top = `${(y - box[1]) / box[3] * 100}%`;
            nose.append(element);
            return element;
        };
        const makeLight = (name) => {
            const light = document.createElement('span');
            light.className = name;
            return light;
        };
        place(makeLight('bike-beam'), 3430, 834);
        place(makeLight('bike-halo'), 3430, 834);

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'bike-lamp';
        button.setAttribute('aria-label', 'headlight');
        button.setAttribute('aria-pressed', 'false');
        return place(button, 3408, 824);
    }

    // ---- rolling, following the mouse, and spinning all share one loop that stops once everything settles
    let frame = 0;
    let lastTime = 0;
    let rideEnd = 0;
    let rideWidth = 0;
    let wheelRadius = 1;
    let lookScale = 1;
    let ride = 0;
    let spin = 0;
    let spinSpeed = 0;
    let isRevving = false;
    let lookX = 0;
    let lookY = 0;
    const shifts = new Map(Array.from(parts.keys(), (name) => [name, { x: 0, y: 0 }]));
    const roundToPixel = (value) => Math.round(value * window.devicePixelRatio) / window.devicePixelRatio;

    // where the bike should be for this much scrolling, so it has just left when its spot scrolls away
    function rideGoal() {
        if (isApart || isCalm() || rideEnd === 0) {
            return 0;
        }
        return roundToPixel(rideWidth * Math.min(Math.max(window.scrollY, 0) / rideEnd, 1) ** 1.6);
    }

    function moveBike() {
        stage.style.transform = ride ? `translateX(${ride.toFixed(2)}px)` : '';
        const roll = ride / wheelRadius;
        wheels[0].style.transform = `rotate(${(roll + spin).toFixed(4)}rad)`;
        wheels[1].style.transform = `rotate(${roll.toFixed(4)}rad)`;
    }

    // parts always come to rest on a whole pixel, anywhere in between makes the lines look soft
    function shiftParts(follow) {
        const reach = lookScale * (isApart ? 2.4 : 1);
        let isMoving = false;
        parts.forEach((part, name) => {
            const shift = shifts.get(name);
            const goalX = roundToPixel(lookX * bikeDepth[name] * reach);
            const goalY = roundToPixel(lookY * bikeDepth[name] * reach * 0.6);
            if (shift.x === goalX && shift.y === goalY) {
                return;
            }
            const isClose = Math.abs(goalX - shift.x) + Math.abs(goalY - shift.y) < 0.06;
            shift.x = isClose ? goalX : shift.x + (goalX - shift.x) * follow;
            shift.y = isClose ? goalY : shift.y + (goalY - shift.y) * follow;
            part.style.transform = `translate(${shift.x.toFixed(3)}px, ${shift.y.toFixed(3)}px)`;
            isMoving ||= !isClose;
        });
        return isMoving;
    }

    function step(now) {
        const time = Math.min(now - lastTime, 50);
        lastTime = now;
        const follow = 1 - Math.exp(-time / 70);
        let isMoving = isRevving;

        const goal = rideGoal();
        const rideLeft = goal - ride;
        ride = Math.abs(rideLeft) < 0.2 ? goal : ride + rideLeft * follow;
        spinSpeed += ((isRevving ? 21 : 0) - spinSpeed) * (1 - Math.exp(-time / (isRevving ? 180 : 420)));
        if (!isRevving && spinSpeed < 0.05) {
            spinSpeed = 0;
        }
        spin = (spin + spinSpeed * time / 1000) % (Math.PI * 2);
        moveBike();
        isMoving ||= ride !== goal || spinSpeed > 0;

        isMoving = shiftParts(follow) || isMoving;
        frame = isMoving && isOnScreen ? requestAnimationFrame(step) : 0;
    }

    function wake() {
        if (frame === 0 && isOnScreen) {
            lastTime = performance.now();
            frame = requestAnimationFrame(step);
        }
    }

    function measure() {
        const left = bike.offsetLeft + stage.offsetLeft;
        rideEnd = bike.offsetTop + stage.offsetTop + stage.offsetHeight;
        rideWidth = hero.clientWidth - left + 8;
        wheelRadius = stage.offsetWidth * 0.145 || 1;
        lookScale = stage.offsetWidth / 800;
        wake();
    }

    // ---- taking it apart
    function setApart(next, isInstant = false) {
        if (isApart === next) {
            return;
        }
        isApart = next;
        toggle.textContent = next ? bikeText.apart : bikeText.together;
        bike.classList.toggle('is-still', isInstant || isCalm());
        bike.classList.toggle('is-apart', next);
        if (!isInstant && isCalm()) {
            // no flying parts, the other view just fades in
            body.animate({ opacity: [0, 1] }, { duration: 260, easing: 'ease-out' });
        }
        wake();
        if (bike.classList.contains('is-still')) {
            sharpen();
        }
    }

    // a layer keeps the sharpness it started with, so remake them once the parts stop changing size
    function sharpen() {
        bike.classList.remove('is-live');
        requestAnimationFrame(() => requestAnimationFrame(() => bike.classList.toggle('is-live', isOnScreen)));
    }

    body.addEventListener('transitionend', (event) => {
        if (event.propertyName === 'scale' && event.target.dataset.part === 'frame') {
            sharpen();
        }
    });

    function findLabel(name) {
        return labels.find((label) => label.dataset.parts.split(' ').includes(name));
    }

    toggle.addEventListener('click', () => setApart(!isApart));

    // ---- press and hold to rev
    let holdTimer = 0;
    let puffTimer = 0;
    let didRev = false;

    function addPuff() {
        if (body.querySelectorAll('.bike-puff').length >= 7) {
            return;
        }
        const puff = document.createElement('span');
        puff.className = 'bike-puff';
        body.append(puff);
        const drift = stage.offsetWidth * (0.17 + Math.random() * 0.1);
        const rise = stage.offsetWidth * (0.07 + Math.random() * 0.06);
        const size = 1.1 + Math.random() * 0.6;
        const at = (share, scale) => `translate(-50%, -50%) translate(${-drift * share}px, ${-rise * share}px) scale(${scale})`;
        const puffing = puff.animate([
            { transform: at(0, 0.2), opacity: 1 },
            { transform: at(0.7, size * 0.8), opacity: 1, offset: 0.55 },
            { transform: at(1, size), opacity: 0 }
        ], { duration: 780, easing: 'cubic-bezier(0.2, 0.6, 0.5, 1)' });
        puffing.onfinish = () => puff.remove();
    }

    function startRev() {
        holdTimer = 0;
        if (!isOnScreen || isApart) {
            return;
        }
        didRev = true;
        isRevving = true;
        bike.classList.add('is-revving');
        addPuff();
        puffTimer = setInterval(addPuff, 130);
        wake();
    }

    function stopRev() {
        clearTimeout(holdTimer);
        clearInterval(puffTimer);
        holdTimer = 0;
        isRevving = false;
        bike.classList.remove('is-revving');
    }

    body.addEventListener('pointerdown', (event) => {
        didRev = false;
        if (event.button === 0 && !isApart && !isCalm() && !event.target.closest('.bike-lamp')) {
            clearTimeout(holdTimer);
            holdTimer = setTimeout(startRev, 250);
        }
    });
    // a phone cancels the press when it turns into a scroll
    ['pointerup', 'pointercancel', 'blur'].forEach((type) => window.addEventListener(type, stopRev));
    body.addEventListener('contextmenu', (event) => {
        if (isRevving || holdTimer) {
            event.preventDefault();
        }
    });

    // ---- clicks
    body.addEventListener('click', (event) => {
        if (event.target.closest('.bike-lamp')) {
            const isLit = bike.classList.toggle('is-lit');
            hero.classList.toggle('is-dusk', isLit);
            lamp.setAttribute('aria-pressed', String(isLit));
            return;
        }
        const part = event.target.closest('.bike-part');
        if (!part || didRev) {
            return;
        }
        const label = isApart && findLabel(part.dataset.part);
        if (label) {
            label.click();
        } else {
            setApart(!isApart);
        }
    });

    // a click on the empty space around the parts puts the bike back together
    hero.addEventListener('click', (event) => {
        if (isApart && !event.target.closest('.bike-part, a, button')) {
            setApart(false);
        }
    });
    window.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && isApart) {
            setApart(false);
        }
    });

    ['pointerover', 'pointerout'].forEach((type) => {
        body.addEventListener(type, (event) => {
            const part = event.target.closest('.bike-part');
            const label = part && findLabel(part.dataset.part);
            if (label) {
                label.classList.toggle('is-hot', type === 'pointerover');
            }
        });
    });

    hero.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'mouse' && isDrawn && !isCalm()) {
            lookX = event.clientX / window.innerWidth * 2 - 1;
            lookY = event.clientY / window.innerHeight * 2 - 1;
            wake();
        }
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
        lookX = 0;
        lookY = 0;
        wake();
    });
    window.addEventListener('scroll', wake, { passive: true });
    new ResizeObserver(measure).observe(hero);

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
            wake();
        } else {
            stopRev();
            setApart(false, true);
        }
    }).observe(hero);
}

whenIdle(() => {
    initBike().catch((err) => {
        console.warn('could not draw the motorcycle:', err);
    });
});
