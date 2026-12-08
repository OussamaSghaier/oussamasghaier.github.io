// Publications page: every entry of config/publications.bib, grouped by year, with category filters.
import { loadPublications, renderPublication, CATEGORY_LABELS, categoryLabel } from '../lib/publications.js';

const { esc } = Site;
const container = document.getElementById('publications');

try {
    const publications = await loadPublications();
    renderByYear(publications);
    renderFilters(publications);
} catch (error) {
    console.error('Error loading publications:', error);
    Site.showError(container, 'publications');
}

function renderByYear(publications) {
    const byYear = {};
    publications.forEach(pub => {
        const year = pub.year || 'Other';
        (byYear[year] = byYear[year] || []).push(pub);
    });

    container.innerHTML = '';
    Object.keys(byYear)
        .sort((a, b) => (parseInt(b) || 0) - (parseInt(a) || 0))
        .forEach(year => {
            const section = document.createElement('section');
            section.className = 'year-section fade-in';
            section.innerHTML = `<h2 class="year-title">${esc(year)}</h2>`;
            byYear[year].forEach(pub => section.appendChild(renderPublication(pub)));
            container.appendChild(section);
        });
}

function renderFilters(publications) {
    const bar = document.getElementById('filters');
    const counts = {};
    publications.forEach(pub => { counts[pub.type] = (counts[pub.type] || 0) + 1; });

    const categories = [
        ...Object.keys(CATEGORY_LABELS).filter(c => counts[c]),
        ...Object.keys(counts).filter(c => !(c in CATEGORY_LABELS)).sort()
    ];

    const button = (value, label, count, active) => `
        <button type="button" class="btn-x${active ? ' active' : ''}" data-filter="${esc(value)}" aria-pressed="${active}">
            ${esc(label)}<span class="count">${count}</span>
        </button>`;

    bar.innerHTML = button('all', 'All', publications.length, true)
        + categories.map(c => button(c, categoryLabel(c), counts[c], false)).join('');

    const buttons = bar.querySelectorAll('button');
    buttons.forEach(btn => btn.addEventListener('click', () => {
        buttons.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');

        const filter = btn.dataset.filter;
        container.querySelectorAll('.pub').forEach(pub => {
            pub.hidden = !(filter === 'all' || pub.dataset.category === filter);
        });
        // Hide years with nothing left to show
        container.querySelectorAll('.year-section').forEach(section => {
            section.hidden = !section.querySelector('.pub:not([hidden])');
        });
    }));
}
