const topNav = document.getElementById('top-nav');
const pageTop = document.getElementById('page-top');

// give the nav its background once the top of the page scrolls away
new IntersectionObserver((entries) => {
    topNav.classList.toggle('is-scrolled', !entries.at(-1).isIntersecting);
}).observe(pageTop);

async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
    }
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(helper);
    return ok;
}

const copyTimers = new WeakMap();
document.querySelectorAll('.copy-icon-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
        const value = btn.getAttribute('data-copy') || '';
        if (!value) {
            return;
        }
        try {
            await copyText(value);
            btn.classList.add('is-copied');
            btn.setAttribute('title', 'copied');
        } catch (_err) {
            btn.setAttribute('title', 'copy failed');
        }
        clearTimeout(copyTimers.get(btn));
        const timer = setTimeout(() => {
            btn.classList.remove('is-copied');
            btn.setAttribute('title', 'copy');
        }, 1600);
        copyTimers.set(btn, timer);
    });
});
