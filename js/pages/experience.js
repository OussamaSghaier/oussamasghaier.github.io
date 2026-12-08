// Experience page: timeline from config/career.json ("experience").
(async () => {
    const { esc } = Site;
    const container = document.getElementById('experience');
    try {
        const { experience } = await Site.json('config/career.json');
        container.innerHTML = experience.map(item => `
            <div class="tl-item fade-in">
                <div class="panel">
                    <div class="tl-period">${esc(item.period)}</div>
                    <h2 class="tl-title">${esc(item.position)}</h2>
                    <p class="tl-org">${esc(item.organization)}</p>
                    ${item.location ? `<p class="tl-loc"><i class="fa-solid fa-location-dot me-1"></i>${esc(item.location)}</p>` : ''}
                    ${(item.description || []).length ? `
                        <ul class="tl-list">${[].concat(item.description).map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
                </div>
            </div>`).join('');
    } catch (error) {
        console.error('Error loading experience:', error);
        Site.showError(container, 'experience');
    }
})();
