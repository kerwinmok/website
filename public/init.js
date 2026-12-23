(function () {
    var root = document.documentElement;
    root.classList.replace('no-js', 'js');

    if (!root.hasAttribute('data-gate')) {
        return;
    }

    // coming back from the contact page skips the title screen, a refresh still shows it
    var fromContact = false;
    try {
        if (document.referrer) {
            var from = new URL(document.referrer);
            fromContact = from.origin === location.origin && /\/contact(\.html)?$/.test(from.pathname);
        }
    } catch (_err) {
        fromContact = false;
    }

    var nav = performance.getEntriesByType('navigation')[0];
    if (!fromContact || (nav && nav.type === 'reload')) {
        root.classList.add('is-entering');
        return;
    }
    root.classList.add('skip-gate');
})();
