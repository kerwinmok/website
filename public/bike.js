// the motorcycle. it loads after the page and only runs while it is on screen
const bikeText = { together: 'Take it apart', apart: 'Put it back' };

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
    const bike = document.getElementById('bike');
    const section = bike.closest('.section');
    const stage = document.getElementById('bike-stage');
    const body = document.getElementById('bike-body');
    const toggle = document.getElementById('bike-toggle');
    // the numbers on the drawing and the headings of the spec tables both pick a part
    const buttons = Array.from(section.querySelectorAll('button[data-spec]'));

    // it's a long way down, so only download the drawing once someone gets close
    await new Promise((resolve) => {
        const watcher = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                watcher.disconnect();
                resolve();
            }
        }, { rootMargin: '1600px' });
        watcher.observe(section);
    });
    const drawing = await loadDrawing('assets/bike.svg');
    const page = drawing.getAttribute('viewBox').split(' ').map(Number);
    const parts = new Map();
    // the page is usually still scrolling, so only spend a few milliseconds of each frame on this
    let frameStart = 0;
    for (const group of drawing.querySelectorAll('g')) {
        if (performance.now() - frameStart > 4) {
            frameStart = await new Promise(requestAnimationFrame);
        }
        addPart(group);
    }
    const wheels = [parts.get('back-wheel'), parts.get('front-wheel')].map((part) => part.querySelector('svg'));
    const lamp = addLamp(parts.get('nose'));

    let isApart = false;
    let picked = '';
    let isOnScreen = false;
    let lastScrollTime = 0;
    let isDrawn = false;
    let inking = [];

    // every part gets a box of its own, so moving one never redraws the others
    function addPart(group) {
        const box = group.dataset.box.split(' ').map(Number);
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', box.join(' '));
        svg.setAttribute('aria-hidden', 'true');
        svg.append(...group.childNodes);

        const part = document.createElement('div');
        part.append(svg);
        part.className = 'bike-part';
        part.dataset.part = group.id;
        if (group.dataset.spec) {
            part.dataset.spec = group.dataset.spec;
        }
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

    // ---- rolling away with the scroll, plus one loop for the spinning that stops once it settles
    let frame = 0;
    let lastTime = 0;
    let rideStart = 0;
    let rideEnd = 0;
    let rideLength = 0;
    let rideWidth = 0;
    let wheelRadius = 1;
    let ride = 0;
    let drift = 0;
    let spin = 0;
    let spinSpeed = 0;
    let isRevving = false;
    const roundToPixel = (value) => Math.round(value * window.devicePixelRatio) / window.devicePixelRatio;

    // it rolls in from the right as its spot scrolls onto the screen, and back out as the spot goes under the menu.
    // it waits while someone is reading about its parts
    function getRide() {
        if (isApart || picked || rideLength === 0) {
            return 0;
        }
        const share = Math.min(Math.max(window.scrollY - rideStart, rideEnd - window.scrollY, 0) / rideLength, 1);
        return rideWidth * share ** 1.6;
    }

    function roll() {
        if (roundToPixel(getRide() + drift) !== ride) {
            moveBike();
        }
    }

    function moveBike() {
        ride = roundToPixel(getRide() + drift);
        stage.style.transform = ride ? `translateX(${ride.toFixed(2)}px)` : '';
        const turn = ride / wheelRadius;
        wheels[0].style.transform = `rotate(${(turn + spin).toFixed(4)}rad)`;
        wheels[1].style.transform = `rotate(${turn.toFixed(4)}rad)`;
    }

    // picking a part halfway down the page brings the bike back, and letting go sends it off again.
    // either way it rolls there instead of jumping
    function changeHold(change) {
        change();
        drift = isOnScreen ? ride - getRide() : 0;
        moveBike();
        wake();
    }

    function step(now) {
        const time = Math.min(now - lastTime, 50);
        lastTime = now;
        spinSpeed += ((isRevving ? 21 : 0) - spinSpeed) * (1 - Math.exp(-time / (isRevving ? 180 : 420)));
        if (!isRevving && spinSpeed < 0.05) {
            spinSpeed = 0;
        }
        spin = (spin + spinSpeed * time / 1000) % (Math.PI * 2);
        drift = Math.abs(drift) < 0.5 ? 0 : drift * Math.exp(-time / 130);
        moveBike();
        frame = (isRevving || spinSpeed > 0 || drift !== 0) && isOnScreen ? requestAnimationFrame(step) : 0;
    }

    function wake() {
        if (frame === 0 && isOnScreen) {
            lastTime = performance.now();
            frame = requestAnimationFrame(step);
        }
    }

    function measure() {
        // everything is 0 wide while contact is open, so keep the last sizes
        if (bike.offsetWidth === 0) {
            return;
        }
        const spot = bike.getBoundingClientRect();
        rideStart = spot.top + window.scrollY - topNav.offsetHeight;
        rideLength = stage.offsetHeight;
        // all of it shows once the page is this far down, or its top does on a screen too short for the rest
        rideEnd = Math.min(rideStart + topNav.offsetHeight + rideLength - window.innerHeight, rideStart);
        rideWidth = document.documentElement.clientWidth - spot.left + 8;
        wheelRadius = stage.offsetWidth * 0.145 || 1;
        moveBike();
    }

    // ---- taking it apart
    function setApart(next, isInstant = false) {
        if (isApart === next) {
            return;
        }
        changeHold(() => {
            isApart = next;
        });
        toggle.textContent = next ? bikeText.apart : bikeText.together;
        bike.classList.toggle('is-still', isInstant);
        bike.classList.toggle('is-apart', next);
        if (next) {
            hurryInk();
            if (stage.getBoundingClientRect().top < topNav.getBoundingClientRect().bottom) {
                // bring all the parts back into view
                scrollToSectionElement(section);
            }
        } else {
            pick('');
        }
        if (isInstant) {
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

    // ---- the specs of one part, while the rest of the bike fades back
    function pick(name) {
        changeHold(() => {
            picked = name;
        });
        bike.classList.toggle('has-pick', name !== '');
        section.querySelectorAll('[data-spec]').forEach((element) => {
            element.classList.toggle('is-picked', element.dataset.spec === name);
        });
        buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.spec === name)));

        // the table can be further down than the screen shows
        const table = section.querySelector('.spec.is-picked');
        if (table && table.getBoundingClientRect().bottom > window.innerHeight) {
            table.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    // some parts hold more than one thing, like the brake disc in a wheel
    function findSpec(target) {
        const element = target.closest('[data-spec]');
        return element && body.contains(element) ? element.dataset.spec : '';
    }

    toggle.addEventListener('click', () => setApart(!isApart));
    buttons.forEach((button) => button.addEventListener('click', () => {
        hurryInk();
        pick(button.dataset.spec === picked ? '' : button.dataset.spec);
    }));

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
        hurryInk();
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

    bike.addEventListener('pointerdown', (event) => {
        didRev = false;
        if (event.button === 0 && !isApart && event.target.closest('.bike-part') && !event.target.closest('.bike-lamp')) {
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
    let lastClick = -1000;

    bike.addEventListener('click', (event) => {
        if (event.target.closest('.bike-lamp')) {
            const isLit = bike.classList.toggle('is-lit');
            section.classList.toggle('is-dusk', isLit);
            lamp.setAttribute('aria-pressed', String(isLit));
            return;
        }
        const part = event.target.closest('.bike-part');
        if (didRev || !(part || isApart) || event.target.closest('button')) {
            return;
        }

        // the parts move after a click, so the rest of a double click would land on something else
        const isRepeat = event.timeStamp - lastClick < 450;
        const spec = findSpec(event.target);
        if (isApart && spec && !isRepeat) {
            pick(spec);
            return;
        }
        lastClick = event.timeStamp;
        // the empty space around the parts puts the bike back together too
        if (!isRepeat && !(isApart && part)) {
            setApart(!isApart);
        }
    });
    window.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') {
            return;
        }
        if (picked) {
            pick('');
        } else {
            setApart(false);
        }
    });

    ['pointerover', 'pointerout'].forEach((type) => {
        body.addEventListener(type, (event) => {
            const spec = findSpec(event.target);
            buttons.filter((button) => button.dataset.spec === spec).forEach((button) => {
                button.classList.toggle('is-hot', type === 'pointerover');
            });
        });
    });

    window.addEventListener('scroll', () => {
        lastScrollTime = performance.now();
        roll();
    }, { passive: true });
    // the page above the bike can get taller or shorter too
    const sizes = new ResizeObserver(measure);
    sizes.observe(bike);
    sizes.observe(document.body);
    window.addEventListener('resize', measure);

    // ---- first appearance
    const scrollPause = 140;
    let drawTimer = 0;

    // drawing all those lines and scrolling at the same time drops frames, so wait for a pause
    function drawAfterScroll() {
        clearTimeout(drawTimer);
        const pause = performance.now() - lastScrollTime;
        if (pause >= scrollPause) {
            draw();
        } else {
            drawTimer = setTimeout(drawAfterScroll, scrollPause - pause);
        }
    }

    async function draw() {
        isDrawn = true;
        bike.classList.add('is-ready', 'is-drawing');
        inking = bike.getAnimations({ subtree: true });
        await Promise.allSettled(inking.map((animation) => animation.finished));
        inking = [];
        bike.classList.remove('is-drawing');
    }

    // finish the lines quickly when someone is already playing with the bike
    function hurryInk() {
        inking.filter((animation) => animation.playState === 'running').forEach((animation) => animation.updatePlaybackRate(6));
    }

    if (document.getElementById('title-gate')) {
        await new Promise((resolve) => window.addEventListener('titlegone', resolve, { once: true }));
    }
    // it only draws itself once most of it can be seen, and rests while its spot is off screen
    new IntersectionObserver((entries) => {
        const entry = entries.at(-1);
        isOnScreen = entry.isIntersecting;
        bike.classList.toggle('is-live', isOnScreen);
        clearTimeout(drawTimer);
        if (isOnScreen) {
            if (!isDrawn && entry.intersectionRatio >= 0.75) {
                drawAfterScroll();
            }
            wake();
        } else {
            if (inking.length > 0) {
                // left before it was finished, so start over next time
                inking.forEach((animation) => animation.cancel());
                bike.classList.remove('is-ready');
                isDrawn = false;
            }
            stopRev();
            pick('');
            setApart(false, true);
        }
    }, { threshold: [0, 0.75] }).observe(bike);
}

whenIdle(() => {
    initBike().catch((err) => {
        console.warn('could not draw the motorcycle:', err);
        // the spec lists can still be read without it
        document.querySelector('.specs').classList.add('is-open');
    });
});
