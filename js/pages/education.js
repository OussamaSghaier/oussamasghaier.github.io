// Education page: timeline from config/career.json ("education") and languages from config/profile.json.
(async () => {
    const { esc } = Site;
    const container = document.getElementById('education');
    try {
        const { education } = await Site.json('config/career.json');
        container.innerHTML = education.map(item => `
            <div class="tl-item fade-in">
                <div class="panel">
                    <div class="tl-period">${esc(item.period)}</div>
                    <h2 class="tl-title">${esc(item.degree)}</h2>
                    <p class="tl-org">${esc(item.institution)}</p>
                    ${item.location ? `<p class="tl-loc"><i class="fa-solid fa-location-dot me-1"></i>${esc(item.location)}</p>` : ''}
                    <ul class="tl-list">
                        ${(item.details || []).map(d => `<li>${esc(d)}</li>`).join('')}
                        ${item.advisors ? `<li>Supervisor${item.advisors.includes('&') ? 's' : ''}: ${esc(item.advisors)}</li>` : ''}
                    </ul>
                </div>
            </div>`).join('');
    } catch (error) {
        console.error('Error loading education:', error);
        Site.showError(container, 'education');
    }

    const languages = document.getElementById('languages');
    try {
        const profile = await Site.profile;
        if (!profile.languages || !profile.languages.length) { languages.closest('section').hidden = true; return; }
        languages.innerHTML = profile.languages.map(l => `
            <span class="chip">${esc(l.name)} <span class="level">· ${esc(l.level)}</span></span>`).join('');
    } catch (error) {
        languages.closest('section').hidden = true;
    }
})();
