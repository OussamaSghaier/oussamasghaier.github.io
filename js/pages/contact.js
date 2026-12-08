// Contact page: from config/profile.json.
(async () => {
    const { esc } = Site;
    const container = document.getElementById('contact');
    const ICONS = { github: 'fa-brands fa-github', linkedin: 'fa-brands fa-linkedin', scholar: 'fa-brands fa-google-scholar',
                    orcid: 'fa-brands fa-orcid', twitter: 'fa-brands fa-x-twitter', x: 'fa-brands fa-x-twitter', bluesky: 'fa-brands fa-bluesky' };
    try {
        const p = await Site.profile;
        const row = (icon, label, value) => `
            <div class="contact-row">
                <span class="award-icon"><i class="${icon}"></i></span>
                <div><span class="label">${esc(label)}</span>${value}</div>
            </div>`;

        container.innerHTML = `
            <div class="col-lg-6 fade-in">
                <div class="panel h-100">
                    <h2 class="section-title">Get in touch</h2>
                    ${Site.emailAddress(p.email) ? row('fa-solid fa-envelope', 'email',
                        Site.emailLink('', esc(Site.emailDisplay(p.email)))) : ''}
                    ${p.affiliation ? row('fa-solid fa-flask', 'lab', esc(p.affiliation)) : ''}
                    ${p.location ? row('fa-solid fa-location-dot', 'location', esc(p.location)) : ''}
                    ${p.cv ? row('fa-solid fa-file-arrow-down', 'curriculum vitae', `<a href="${esc(p.cv)}" target="_blank" rel="noopener">Download CV (PDF)</a>`) : ''}
                </div>
            </div>
            <div class="col-lg-6 fade-in">
                <div class="panel h-100">
                    <h2 class="section-title">Profiles</h2>
                    ${(p.socialLinks || []).filter(l => l.url && ICONS[l.platform]).map(l =>
                        row(ICONS[l.platform], l.label || l.platform,
                            `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.url.replace(/^https?:\/\/(www\.)?/, ''))}</a>`)).join('')}
                </div>
            </div>`;

    } catch (error) {
        console.error('Error loading contact:', error);
        Site.showError(container, 'contact information');
    }
})();
