// Service page: from config/services.json. Each section lists items grouped by year.
(async () => {
    const { esc } = Site;
    const container = document.getElementById('services');
    try {
        const { sections } = await Site.json('config/services.json');
        container.innerHTML = sections.map(section => `
            <section class="section fade-in">
                <h2 class="section-title"><i class="fa-solid ${esc(section.icon || 'fa-circle')}"></i>${esc(section.title)}</h2>
                <div class="panel">
                    <div class="year-list">
                        ${section.entries.map(entry => `
                            <div class="yl-year">${esc(entry.year)}</div>
                            <ul class="yl-items">${entry.items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`).join('')}
                    </div>
                </div>
            </section>`).join('');
    } catch (error) {
        console.error('Error loading services:', error);
        Site.showError(container, 'service');
    }
})();
