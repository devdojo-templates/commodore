/*
    Commodore — the interaction layer.

    Everything here is a progressive enhancement: with JavaScript off, the nav
    links still work, nothing is hidden, and the site stays fully usable. The
    matching transitions live in src/css/site.css.

    Pages change in place: instant navigation swaps <main> and keeps the
    header and footer, so those bind once below. Everything that lives inside
    <main> goes through setUp(root) — once on load, and again for each new
    <main> after `instant:navigated`, tearing the previous page's observers
    down first.
*/

// Flag the document early so CSS only hides reveal targets when JS will
// actually reveal them. This file loads with defer, before first paint.
document.documentElement.classList.add('js');

// The observers the current <main> owns, released before the next one is set up.
const observers = [];

// The header persists for the whole visit: bind it once.
const header = headerState();
const menu = mobileMenu();
markCurrentMenuItem();

setUp(document);

document.addEventListener('instant:navigated', function (event) {
    if (menu) {
        menu.close();
    }
    if (header) {
        header.evaluate();
    }
    markCurrentMenuItem();
    setUp(event.detail.main);
});

/*
    Everything that touches the page's own content. `root` is the document
    on first load and the freshly swapped <main> after a navigation.
*/
function setUp(root) {
    tearDown();
    revealOnScroll(root);
}

function tearDown() {
    observers.splice(0).forEach(function (observer) {
        observer.disconnect();
    });
}

/*
    The header rests transparent over the boot screen; the moment content
    scrolls underneath it, data-scrolled firms it up into a solid, slightly
    darker band (see #header rules in site.css).
*/
function headerState() {
    const header = document.getElementById('header');

    if (!header) {
        return null;
    }

    function evaluate() {
        header.toggleAttribute('data-scrolled', window.scrollY > 8);
    }

    evaluate();
    window.addEventListener('scroll', evaluate, { passive: true });

    return { evaluate: evaluate };
}

/*
    The mobile menu: the toggle flips .menu-open on <html>, which drops the
    blue sheet down and locks scrolling. Closing on navigation keeps same-page
    anchors from leaving the sheet hanging open. Returns a handle so a page
    change can close it too.
*/
function mobileMenu() {
    const button = document.querySelector('[data-mobile-toggle]');
    const panel = document.querySelector('[data-mobile-panel]');

    if (!button || !panel) {
        return null;
    }

    function close() {
        document.documentElement.classList.remove('menu-open');
        button.setAttribute('aria-expanded', 'false');
    }

    button.addEventListener('click', function () {
        const open = document.documentElement.classList.toggle('menu-open');
        button.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    panel.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', close);
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            close();
        }
    });

    return { close: close };
}

/*
    Scroll reveals. Elements tagged data-reveal start settled slightly low
    (see site.css) and snap into place as they enter the viewport. Each
    element animates once; --reveal-delay staggers siblings.
*/
function revealOnScroll(root) {
    const targets = root.querySelectorAll('[data-reveal]');

    if (!('IntersectionObserver' in window)) {
        targets.forEach(function (el) {
            el.classList.add('is-visible');
        });
        return;
    }

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });

    observers.push(observer);

    targets.forEach(function (el) {
        // Anything already above the fold reveals immediately.
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) {
            el.classList.add('is-visible');
        } else {
            observer.observe(el);
        }
    });
}

/*
    aria-current tells screen readers which page you're on and lights the
    active nav link up as an inverted block — the C64 cursor resting on the
    menu. Post pages count for Writings, so /post/anything keeps it lit.
    Recomputed after every page change, so the previous mark is cleared first.
*/
function markCurrentMenuItem() {
    document.querySelectorAll('#header a[href], [data-mobile-panel] a[href]').forEach(function (link) {
        const path = window.location.pathname;

        if (link.pathname !== '/' && (path === link.pathname || path.startsWith(link.pathname + '/'))) {
            link.setAttribute('aria-current', 'page');
        } else if (link.pathname === '/' && path === '/') {
            link.setAttribute('aria-current', 'page');
        } else if (link.pathname === '/writings' && path.startsWith('/post/')) {
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}
