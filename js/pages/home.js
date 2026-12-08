// Home page: hero, about, research interests, news, selected publications.
import { loadPublications, renderPublication } from '../lib/publications.js';

const { esc } = Site;

async function renderProfile() {
    const hero = document.getElementById('hero');
    try {
        const p = await Site.profile;

        document.getElementById('hero-eyebrow').textContent = p.affiliation || '';
        document.getElementById('hero-name').textContent = `${p.name}${p.credentials ? `, ${p.credentials}` : ''}`;
        document.getElementById('hero-title').textContent = p.title || '';
        document.getElementById('hero-focus').innerHTML = [].concat(p.focus || [])
            .map(item => `<span>${esc(item)}</span>`).join('');

        document.getElementById('hero-actions').innerHTML = `
            ${p.cv ? `<a class="btn-x" href="${esc(p.cv)}" target="_blank" rel="noopener"><i class="fa-solid fa-file-arrow-down"></i>Download CV</a>` : ''}
            ${Site.emailAddress(p.email) ? Site.emailLink('btn-x ghost', '<i class="fa-solid fa-envelope"></i>Get in touch') : ''}
            ${Site.socialLinks(p.socialLinks)}`;

        const img = document.querySelector('#hero-photo img');
        img.src = p.profileImage;
        img.alt = `Photo of ${p.name}`;

        const bio = Array.isArray(p.bio) ? p.bio : [p.bio];
        document.getElementById('about').innerHTML = bio.filter(Boolean).map(par => `<p>${esc(par)}</p>`).join('');

        document.getElementById('interests').innerHTML = (p.researchInterests || [])
            .map(interest => `<span class="chip">${esc(interest)}</span>`).join('');
    } catch (error) {
        console.error('Error loading profile:', error);
        Site.showError(hero, 'profile');
    }
}

async function renderNews() {
    const list = document.getElementById('news');
    try {
        const { news } = await Site.json('config/news.json');
        // News items may contain simple HTML such as <em> or <a>; they come from your own config file.
        list.innerHTML = news.map(item => `
            <li><span class="date">${esc(item.date)}</span><span>${item.content}</span></li>`).join('');
        // Fade the bottom edge while there are more items below the fold.
        const updateFade = () => list.classList.toggle('has-more',
            list.scrollTop + list.clientHeight < list.scrollHeight - 4);
        list.addEventListener('scroll', updateFade, { passive: true });
        window.addEventListener('resize', updateFade);
        updateFade();
        list.tabIndex = 0; // let keyboard users scroll the list
        list.setAttribute('aria-label', 'News');
    } catch (error) {
        console.error('Error loading news:', error);
        Site.showError(list, 'news');
    }
}

async function renderSelected() {
    const container = document.getElementById('selected-publications');
    try {
        const selected = (await loadPublications()).filter(pub => pub.selected);
        container.innerHTML = '';
        selected.forEach(pub => container.appendChild(renderPublication(pub)));
        if (!selected.length) container.closest('section').hidden = true;
    } catch (error) {
        console.error('Error loading publications:', error);
        Site.showError(container, 'publications');
    }
}

renderProfile();
renderNews();
renderSelected();
