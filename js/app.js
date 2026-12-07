document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealEls = document.querySelectorAll('.reveal');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('revealed'));
    } else {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        revealEls.forEach((el) => observer.observe(el));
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
});
