import AppPresenter from './presenters/AppPresenter.js';

document.addEventListener('DOMContentLoaded', () => {
    const app = new AppPresenter();
    app.init();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealEls = document.querySelectorAll('.reveal');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('revealed'));
    } else {
        document.documentElement.classList.add('js-reveal');
        const revealIfVisible = (el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight + 60) {
                el.classList.add('revealed');
                return true;
            }
            return false;
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0, rootMargin: '60px 0px' });

        revealEls.forEach((el) => {
            if (!revealIfVisible(el)) {
                observer.observe(el);
            }
        });
    }

    // Project role filter tabs
    const filterButtons = document.querySelectorAll('.project-filter-btn');
    const projectItems = document.querySelectorAll('.project-item');

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter || 'all';
            filterButtons.forEach((b) => {
                const isActive = b === btn;
                b.setAttribute('aria-selected', String(isActive));
                b.classList.toggle('btn-info', isActive);
                b.classList.toggle('text-dark', isActive);
                b.classList.toggle('fw-bold', isActive);
                b.classList.toggle('btn-outline-secondary', !isActive);
                b.classList.toggle('text-light', !isActive);
            });

            projectItems.forEach((item) => {
                const match = filter === 'all' || item.dataset.category === filter;
                item.classList.toggle('d-none', !match);
            });
        });
    });

    // Contact form progressive enhancement with mailto fallback
    const contactForm = document.getElementById('contactForm');
    const statusEl = document.getElementById('contact-status');
    if (contactForm && statusEl) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(contactForm);
            const name = formData.get('name') || '';
            const email = formData.get('email') || '';
            const subject = formData.get('subject') || 'Portfolio Inquiry';
            const message = formData.get('message') || '';

            statusEl.classList.remove('d-none');
            statusEl.textContent = 'Sending message...';

            try {
                const resp = await fetch('https://formsubmit.co/ajax/charuka03bc@gmail.com', {
                    method: 'POST',
                    headers: { 'Accept': 'application/json' },
                    body: formData
                });
                if (resp.ok) {
                    statusEl.textContent = 'Message sent! Thank you for reaching out.';
                    contactForm.reset();
                    return;
                }
            } catch (_) {
                // Fall back to mailto below when offline or blocked
            }

            const body = encodeURIComponent(`Name: ${name}\nReply-To: ${email}\n\n${message}`);
            window.location.href = `mailto:charuka03bc@gmail.com?subject=${encodeURIComponent(subject)}&body=${body}`;
            statusEl.textContent = 'Opening your email client to complete sending.';
        });
    }

    // Auto-refreshing GitHub repository feed
    const feedEl = document.getElementById('github-repos-feed');
    const syncMetaEl = document.getElementById('github-sync-meta');
    const refreshBtn = document.getElementById('refresh-github-btn');

    const safeHttpUrl = (raw) => (typeof raw === 'string' && /^https?:\/\//i.test(raw.trim()) ? raw.trim() : '');

    const renderGitHubFeed = (repos, generatedAt, sourceLabel) => {
        if (!feedEl) return;
        feedEl.replaceChildren();

        const recent = (repos || [])
            .filter((r) => r && !r.fork && r.name !== 'Portfolio')
            .slice(0, 6);

        recent.forEach((repo) => {
            const col = document.createElement('div');
            col.className = 'col-lg-4 col-md-6';

            const card = document.createElement('div');
            card.className = 'glass-card h-100 p-3 d-flex flex-column justify-content-between';

            const top = document.createElement('div');
            const header = document.createElement('div');
            header.className = 'd-flex justify-content-between align-items-start gap-2 mb-2';

            const titleLink = document.createElement('a');
            titleLink.href = safeHttpUrl(repo.html_url) || 'https://github.com/SLxnoat';
            titleLink.target = '_blank';
            titleLink.rel = 'noopener noreferrer';
            titleLink.className = 'text-white fw-bold text-decoration-none font-monospace small';
            titleLink.textContent = repo.name || 'Repository';

            const dateSpan = document.createElement('span');
            dateSpan.className = 'text-secondary font-monospace';
            dateSpan.style.fontSize = '0.72rem';
            dateSpan.textContent = repo.pushed_at || '';

            header.append(titleLink, dateSpan);

            const desc = document.createElement('p');
            desc.className = 'text-secondary small mb-3';
            desc.style.lineHeight = '1.5';
            desc.textContent = repo.description || 'Public repository on GitHub.';

            top.append(header, desc);

            const footer = document.createElement('div');
            footer.className = 'd-flex justify-content-between align-items-center gap-2';

            const metaLeft = document.createElement('div');
            metaLeft.className = 'd-flex align-items-center gap-2';
            if (repo.language) {
                const langBadge = document.createElement('span');
                langBadge.className = 'project-tech-pill font-monospace';
                langBadge.textContent = repo.language;
                metaLeft.appendChild(langBadge);
            }
            if (repo.stars > 0) {
                const starSpan = document.createElement('span');
                starSpan.className = 'text-warning small font-monospace';
                starSpan.textContent = `\u2605 ${repo.stars}`;
                metaLeft.appendChild(starSpan);
            }

            const linksRight = document.createElement('div');
            linksRight.className = 'd-flex align-items-center gap-2';
            const liveHref = safeHttpUrl(repo.homepage);
            if (liveHref && liveHref !== safeHttpUrl(repo.html_url)) {
                const demoLink = document.createElement('a');
                demoLink.href = liveHref;
                demoLink.target = '_blank';
                demoLink.rel = 'noopener noreferrer';
                demoLink.className = 'text-info small font-monospace text-decoration-none';
                demoLink.textContent = 'Live';
                demoLink.setAttribute('aria-label', `Live demo for ${repo.name}`);
                linksRight.appendChild(demoLink);
            }
            const codeLink = document.createElement('a');
            codeLink.href = safeHttpUrl(repo.html_url) || 'https://github.com/SLxnoat';
            codeLink.target = '_blank';
            codeLink.rel = 'noopener noreferrer';
            codeLink.className = 'text-secondary small font-monospace text-decoration-none';
            codeLink.textContent = 'Repo \u2192';
            codeLink.setAttribute('aria-label', `View ${repo.name} on GitHub`);
            linksRight.appendChild(codeLink);

            footer.append(metaLeft, linksRight);
            card.append(top, footer);
            col.appendChild(card);
            feedEl.appendChild(col);
        });

        if (syncMetaEl) {
            const stamp = generatedAt ? generatedAt.slice(0, 10) : 'today';
            syncMetaEl.textContent = `${repos.length} public repos synced (${sourceLabel} · ${stamp})`;
        }
    };

    const fetchLiveFromGitHub = async () => {
        const resp = await fetch('https://api.github.com/users/SLxnoat/repos?sort=pushed&per_page=100', {
            headers: { 'Accept': 'application/vnd.github+json' }
        });
        if (!resp.ok) throw new Error(`GitHub API ${resp.status}`);
        const raw = await resp.json();
        return raw
            .filter((r) => r && !r.private)
            .map((r) => ({
                name: r.name,
                html_url: r.html_url,
                homepage: r.homepage || '',
                description: r.description || '',
                language: r.language || '',
                stars: r.stargazers_count || 0,
                fork: Boolean(r.fork),
                pushed_at: (r.pushed_at || '').slice(0, 10)
            }));
    };

    const loadGitHubRepos = async (forceLive = false) => {
        if (!feedEl) return;
        if (forceLive) {
            try {
                if (syncMetaEl) syncMetaEl.textContent = 'Refreshing live from GitHub API...';
                const liveRepos = await fetchLiveFromGitHub();
                renderGitHubFeed(liveRepos, new Date().toISOString(), 'live API');
                return;
            } catch (_) {
                // Fall back to static feed below
            }
        }

        try {
            const resp = await fetch('./data/repos.json', { cache: 'no-cache' });
            if (resp.ok) {
                const data = await resp.json();
                renderGitHubFeed(data.repos || [], data.generated_at, 'auto-synced');
                return;
            }
        } catch (_) {
            // Fall back to live GitHub API
        }

        try {
            const liveRepos = await fetchLiveFromGitHub();
            renderGitHubFeed(liveRepos, new Date().toISOString(), 'live API');
        } catch (_) {
            if (syncMetaEl) syncMetaEl.textContent = 'View all repositories directly on github.com/SLxnoat';
        }
    };

    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => loadGitHubRepos(true));
    }
    loadGitHubRepos(false);
});
