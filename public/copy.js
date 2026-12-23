// copy buttons next to each contact link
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

// listen on the whole page, the home page adds its contact buttons later
const copyTimers = new WeakMap();
document.addEventListener('click', async (event) => {
    const btn = event.target.closest('.copy-icon-btn');
    const value = btn && btn.getAttribute('data-copy');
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
