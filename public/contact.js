const topNav = document.getElementById('top-nav');
const pageTop = document.getElementById('page-top');

// give the nav its background once the top of the page scrolls away
new IntersectionObserver((entries) => {
    topNav.classList.toggle('is-scrolled', !entries.at(-1).isIntersecting);
}).observe(pageTop);

// after a refresh, going back can change the address to the home page without loading it
window.addEventListener('popstate', () => {
    if (!/\/contact(\.html)?$/.test(window.location.pathname)) {
        window.location.reload();
    }
});
