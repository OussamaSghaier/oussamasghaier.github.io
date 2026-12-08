// Shared by every page: navigation, footer, light/dark theme toggle and small helpers.
// Page scripts use the global `Site` object defined here.
const Site = (() => {
    // Pages in the navigation bar, in order. To add a page, create the .html
    // file (copy an existing one) and add it here.
    const NAV = [
        { href: 'index.html', label: 'Home' },
        { href: 'publications.html', label: 'Publications' },
        { href: 'experience.html', label: 'Experience' },
        { href: 'education.html', label: 'Education' },
        { href: 'teaching.html', label: 'Teaching & Talks' },
        { href: 'services.html', label: 'Service' },
        { href: 'awards.html', label: 'Awards' },
        { href: 'contact.html', label: 'Contact' }
    ];

    const SOCIAL_ICONS = {
        github: 'fa-brands fa-github',
        linkedin: 'fa-brands fa-linkedin',
        scholar: 'fa-brands fa-google-scholar',
        orcid: 'fa-brands fa-orcid',
        twitter: 'fa-brands fa-x-twitter',
        x: 'fa-brands fa-x-twitter',
        bluesky: 'fa-brands fa-bluesky',
        email: 'fa-solid fa-envelope'
    };

    const esc = value => String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    async function json(path) {
        const response = await fetch(path, { cache: 'no-cache' });
        if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
        return response.json();
    }

    const profile = json('config/profile.json');

    // Social links with an empty url are hidden
    function socialLinks(links, className = 'icon-btn') {
        return (links || [])
            .filter(link => link.url && SOCIAL_ICONS[link.platform])
            .map(link => `
                <a href="${esc(link.url)}" class="${className}" target="_blank" rel="noopener"
                   title="${esc(link.label || link.platform)}" aria-label="${esc(link.label || link.platform)}">
                    <i class="${SOCIAL_ICONS[link.platform]}"></i>
                </a>`)
            .join('');
    }

    // ------------------------------------------------------------ email
    // profile.json stores the email as { user, domain } so the full address never
    // appears in any file or in the page. Links marked .js-email build it only when
    // a visitor clicks them; spam bots that scrape pages for addresses find nothing.
    const emailAddress = email =>
        email && email.user && email.domain ? `${email.user}@${email.domain}` : '';

    // What visitors read: "name [at] example [dot] com"
    const emailDisplay = email => email && email.user && email.domain
        ? `${email.user} [at] ${email.domain.replace(/\./g, ' [dot] ')}` : '';

    function emailLink(className, inner, attrs = '') {
        return `<a class="${className} js-email" href="contact.html" ${attrs}>${inner}</a>`;
    }

    document.addEventListener('click', async event => {
        const link = event.target.closest('.js-email');
        if (!link) return;
        event.preventDefault();
        const address = emailAddress((await profile).email);
        if (address) window.location.href = `mailto:${address}`;
    });

    function showError(container, what) {
        if (!container) return;
        container.innerHTML = `
            <div class="error-box">
                Could not load ${esc(what)}. Please refresh the page.
            </div>`;
    }

    // ------------------------------------------------------------ theme
    function setTheme(theme) {
        document.documentElement.setAttribute('data-bs-theme', theme);
        try { localStorage.setItem('theme', theme); } catch (e) { /* private mode */ }
    }

    function toggleTheme() {
        const current = document.documentElement.getAttribute('data-bs-theme');
        setTheme(current === 'dark' ? 'light' : 'dark');
    }

    // ------------------------------------------------------- nav/footer
    // "Oussama Ben Sghaier" -> "OB" (first name + first letter of the last name)
    const initials = name => {
        const words = String(name || '').split(/\s+/).filter(Boolean);
        return words.length > 1 ? words[0][0] + words[1][0] : (words[0] || '?')[0];
    };

    function renderNav(data) {
        const nav = document.querySelector('nav.site-nav');
        if (!nav) return;
        const current = window.location.pathname.split('/').pop() || 'index.html';

        nav.innerHTML = `
            <div class="container">
                <a class="navbar-brand" href="index.html" aria-label="Home">
                    <span class="monogram" aria-hidden="true">${esc(initials(data.name))}</span>${esc(data.name || 'Home')}
                </a>
                <div class="nav-tools order-xl-last ms-auto ms-xl-3">
                    ${data.cv ? `<a class="btn-x sm d-none d-sm-inline-flex" href="${esc(data.cv)}" target="_blank" rel="noopener"><i class="fa-solid fa-file-arrow-down"></i>CV</a>` : ''}
                    <button class="icon-btn theme-toggle" type="button" aria-label="Toggle dark mode" title="Toggle dark mode">
                        <i class="fa-solid fa-moon theme-icon-light"></i>
                        <i class="fa-solid fa-sun theme-icon-dark"></i>
                    </button>
                    <button class="navbar-toggler d-xl-none" type="button" data-bs-toggle="collapse" data-bs-target="#site-nav-links"
                            aria-controls="site-nav-links" aria-expanded="false" aria-label="Toggle navigation">
                        <i class="fa-solid fa-bars"></i>
                    </button>
                </div>
                <div class="collapse navbar-collapse" id="site-nav-links">
                    <ul class="navbar-nav ms-auto">
                        ${NAV.map(page => `
                            <li class="nav-item">
                                <a class="nav-link${page.href === current ? ' active' : ''}" href="${page.href}"
                                   ${page.href === current ? 'aria-current="page"' : ''}>${esc(page.label)}</a>
                            </li>`).join('')}
                    </ul>
                </div>
            </div>`;

        nav.querySelector('.theme-toggle').addEventListener('click', toggleTheme);
    }

    function renderFooter(data) {
        const footer = document.querySelector('footer.site-footer');
        if (!footer) return;
        footer.innerHTML = `
            <div class="container d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
                <div>
                    &copy; ${new Date().getFullYear()} ${esc(data.name)}
                </div>
                <div class="social">
                    ${emailAddress(data.email) ? emailLink('icon-btn', '<i class="fa-solid fa-envelope"></i>', 'title="Email" aria-label="Email"') : ''}
                    ${socialLinks(data.socialLinks)}
                </div>
            </div>`;
    }

    // Keep the theme in sync when a page is restored with the Back button
    // (the browser shows the old copy as it was) or changed in another tab.
    function applySavedTheme() {
        let saved = null;
        try { saved = localStorage.getItem('theme'); } catch (e) { /* private mode */ }
        if (saved && saved !== document.documentElement.getAttribute('data-bs-theme')) {
            document.documentElement.setAttribute('data-bs-theme', saved);
        }
    }
    window.addEventListener('pageshow', applySavedTheme);
    window.addEventListener('storage', event => { if (event.key === 'theme') applySavedTheme(); });

    document.addEventListener('DOMContentLoaded', async () => {
        try {
            const data = await profile;
            renderNav(data);
            renderFooter(data);
        } catch (error) {
            console.error('Error loading profile:', error);
            renderNav({});
        }
    });

    return { esc, json, profile, socialLinks, showError, emailAddress, emailDisplay, emailLink };
})();
