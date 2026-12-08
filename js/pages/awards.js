// Awards page: from config/awards.json, newest first.
(async () => {
    const { esc } = Site;
    const container = document.getElementById('awards');
    const ICONS = {
        scholarship: 'fa-graduation-cap',
        award: 'fa-trophy',
        grant: 'fa-hand-holding-dollar',
        achievement: 'fa-medal',
        competition: 'fa-flag-checkered'
    };
    try {
        const { awards } = await Site.json('config/awards.json');
        const startYear = a => parseInt(String(a.year).split(/[-–]/)[0]) || 0;
        const sorted = [...awards].sort((a, b) => startYear(b) - startYear(a));

        container.innerHTML = sorted.map(a => `
            <div class="tl-item fade-in">
                <div class="panel">
                    <div class="award-row">
                        <span class="award-icon" data-category="${esc(a.category)}"><i class="fa-solid ${ICONS[a.category] || 'fa-star'}"></i></span>
                        <div>
                            <div class="tl-period">${esc(a.year)} · ${esc(a.category)}</div>
                            <h2 class="award-name">${esc(a.name)}${a.icon ? `<img src="assets/images/${esc(a.icon)}.png" alt="">` : ''}</h2>
                            ${a.venue ? `<p class="award-detail">${esc(a.venue)}</p>` : ''}
                            ${a.description ? `<p class="award-detail">${esc(a.description)}</p>` : ''}
                            ${a.amount ? `<p class="award-detail">${esc(a.amount)}</p>` : ''}
                        </div>
                    </div>
                </div>
            </div>`).join('');
    } catch (error) {
        console.error('Error loading awards:', error);
        Site.showError(container, 'awards');
    }
})();
