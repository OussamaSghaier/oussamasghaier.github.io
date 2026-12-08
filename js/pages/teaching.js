// Teaching & Talks page: from config/teaching.json.
(async () => {
    const { esc } = Site;
    const teaching = document.getElementById('teaching');
    const talks = document.getElementById('talks');
    try {
        const data = await Site.json('config/teaching.json');

        teaching.innerHTML = (data.teaching || []).map(item => `
            <div class="col-md-6 fade-in">
                <div class="panel h-100">
                    <div class="teach-term">${esc(item.term)}</div>
                    <h3 class="teach-title">${esc(item.title)}</h3>
                    <p class="teach-role">${esc(item.role)} · ${esc(item.institution)}</p>
                    ${item.description ? `<p class="mt-2 mb-0" style="font-size:.93rem">${esc(item.description)}</p>` : ''}
                    ${item.link ? `<a class="btn-x sm mt-3" href="${esc(item.link)}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i>Course page</a>` : ''}
                </div>
            </div>`).join('');

        talks.innerHTML = groupByYear(data.talks || []).map(([year, items]) => `
            <div class="yl-year">${esc(year)}</div>
            <ul class="yl-items">
                ${items.map(t => `<li><strong>${esc(t.title)}</strong><br><span class="sub">${esc(t.venue)}</span></li>`).join('')}
            </ul>`).join('');
    } catch (error) {
        console.error('Error loading teaching:', error);
        Site.showError(teaching, 'teaching');
    }

    function groupByYear(items) {
        const groups = new Map();
        items.forEach(item => {
            if (!groups.has(item.year)) groups.set(item.year, []);
            groups.get(item.year).push(item);
        });
        return [...groups.entries()];
    }
})();
