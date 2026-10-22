// Page behaviour: navigation, reveal-on-scroll, the hero terminal, stat counters, the
// project grid, the demo video player and the contact form. The Three.js background
// (js/background.js) is loaded lazily once the page has painted, so it never delays the content.
import { projects } from './js/projects.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const PROJECT_LIMIT = 9;

// Project filters, keyed by the data-filter attribute of the buttons.
const FILTERS = {
    all: () => true,
    agents: (project) => project.categories.includes('agents'),
    ml: (project) => project.categories.includes('ml'),
    web: (project) => project.categories.includes('web'),
    live: (project) => Boolean(project.live),
    demo: (project) => Boolean(project.demo),
};

initNav();
initProjects();
initLightbox();
initReveal();
initTerminal();
initCounters();
initContactForm();
startBackground();
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

// --------------------------------------------------------------- navigation

function initNav() {
    const nav = document.getElementById('nav');
    const toggle = nav.querySelector('.nav-toggle');
    const links = [...nav.querySelectorAll('.nav-links a')];

    const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const setOpen = (open) => {
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    links.forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setOpen(false); });
    document.addEventListener('click', (event) => {
        if (nav.classList.contains('is-open') && !nav.contains(event.target)) setOpen(false);
    });

    // Highlight the link of the section crossing the middle of the viewport (none over the hero).
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            for (const link of links) {
                const active = link.hash === `#${entry.target.id}`;
                link.classList.toggle('is-active', active);
                if (active) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            }
        }
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['#home', ...links.map((link) => link.hash)].forEach((hash) => {
        const section = document.querySelector(hash);
        if (section) observer.observe(section);
    });
}

// ------------------------------------------------------------------ reveal

function initReveal() {
    const items = document.querySelectorAll('[data-reveal]');
    if (reducedMotion || !('IntersectionObserver' in window)) {
        items.forEach((item) => item.classList.add('is-visible'));
        return;
    }
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    items.forEach((item) => observer.observe(item));
}

// ---------------------------------------------------------------- terminal

// Types the hero terminal line by line. Every line is already in the markup (so the box never
// changes size); commands are revealed with a stepped clip, outputs simply appear.
async function initTerminal() {
    const terminal = document.querySelector('[data-terminal]');
    if (!terminal || reducedMotion || !terminal.animate) return;

    const lines = [...terminal.querySelectorAll('.terminal-body p')];
    const running = [];
    let finished = false;
    const finish = () => {
        if (finished) return;
        finished = true;
        running.forEach((animation) => animation.finish());
        lines.forEach((line) => line.classList.add('is-shown'));
        terminal.classList.remove('is-typing');
    };
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((type) => window.addEventListener(type, finish, { once: true, passive: true }));

    terminal.classList.add('is-typing');
    await sleep(700);
    for (const line of lines) {
        if (finished) return;
        line.classList.add('is-shown');
        const command = line.querySelector('.t-cmd');
        if (command) {
            const length = command.textContent.length;
            const animation = command.animate(
                [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
                { duration: length * 45, easing: `steps(${length}, end)`, fill: 'backwards' },
            );
            running.push(animation);
            await animation.finished.catch(() => {});
            await sleep(280);
        } else {
            await sleep(160);
        }
    }
    finish();
}

// ---------------------------------------------------------------- counters

function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (reducedMotion) return;
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            observer.unobserve(entry.target);
            countUp(entry.target);
        }
    }, { threshold: 0.6 });
    counters.forEach((counter) => observer.observe(counter));
}

function countUp(el) {
    const target = Number(el.dataset.count);
    const decimals = (el.dataset.count.split('.')[1] || '').length;
    const suffix = el.dataset.suffix || '';
    const format = new Intl.NumberFormat('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    const duration = 1300;
    const start = performance.now();
    const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - (1 - progress) ** 3;
        el.textContent = format.format(target * eased) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}

// ---------------------------------------------------------------- projects

function initProjects() {
    const grid = document.getElementById('project-grid');
    const more = document.getElementById('projects-more');
    const buttons = [...document.querySelectorAll('[data-filter]')];
    if (!grid) return;

    grid.innerHTML = projects.map(projectCard).join('');
    const cards = [...grid.children];
    let filter = 'all';
    let expanded = false;

    buttons.forEach((button) => {
        const count = projects.filter(FILTERS[button.dataset.filter]).length;
        button.insertAdjacentHTML('beforeend', ` <span class="count">${count}</span>`);
        button.addEventListener('click', () => {
            filter = button.dataset.filter;
            buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
            render();
        });
    });
    more.addEventListener('click', () => {
        expanded = true;
        render();
        cards[PROJECT_LIMIT]?.querySelector('h3 a')?.focus({ preventScroll: true });
    });

    function render() {
        const limit = filter === 'all' && !expanded ? PROJECT_LIMIT : Infinity;
        let shown = 0;
        cards.forEach((card, index) => {
            const visible = FILTERS[filter](projects[index]) && shown < limit;
            if (visible) shown++;
            card.hidden = !visible;
        });
        more.hidden = limit === Infinity || projects.length <= PROJECT_LIMIT;
    }
    more.querySelector('span').textContent = `Show all ${projects.length} projects`;
    render();

    // Cursor-following glow on project cards (CSS reads --x / --y).
    grid.addEventListener('pointermove', (event) => {
        const card = event.target.closest('.project');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--y', `${event.clientY - rect.top}px`);
    });
}

function projectCard(project) {
    const primary = project.live || project.repo || project.demo;
    const links = [
        project.repo && iconLink(project.repo, 'github', `${project.name} source code on GitHub`),
        project.demo && iconLink(project.demo, 'play', `Watch the ${project.name} demo`, `data-video="${youTubeId(project.demo) || ''}" data-title="${escapeHtml(project.name)}"`),
        project.live && iconLink(project.live, 'arrow-up-right', `Open ${project.name} live`),
    ].filter(Boolean).join('');
    const title = primary
        ? `<a href="${escapeHtml(primary)}" target="_blank" rel="noopener">${escapeHtml(project.name)}</a>`
        : escapeHtml(project.name);

    return `
        <li class="project card" style="--accent: ${escapeHtml(project.color || '#22d3ee')}">
            <div class="project-top">
                <span class="project-icon" aria-hidden="true">${project.emoji || '✦'}</span>
                <div class="project-links">${links}</div>
            </div>
            <h3>${title}</h3>
            ${project.badge ? `<p class="project-badge">${escapeHtml(project.badge)}</p>` : ''}
            ${project.context ? `<p class="project-badge is-context">${escapeHtml(project.context)}</p>` : ''}
            <p class="project-desc">${escapeHtml(project.description)}</p>
            <ul class="tags" aria-label="Tech stack">${project.tech.slice(0, 5).map((tech) => `<li>${escapeHtml(tech)}</li>`).join('')}</ul>
        </li>`;
}

function iconLink(href, icon, label, attributes = '') {
    return `<a class="icon-btn sm" href="${escapeHtml(href)}" target="_blank" rel="noopener" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}" ${attributes}><svg class="icon"><use href="#i-${icon}"/></svg></a>`;
}

// ------------------------------------------------------------ demo player

// YouTube demos play in a dialog on the page; other links (and modified clicks) open normally.
function initLightbox() {
    const dialog = document.getElementById('lightbox');
    if (!dialog?.showModal) return;
    const frame = dialog.querySelector('.lightbox-frame');
    const title = dialog.querySelector('.lightbox-title');
    const external = document.getElementById('lightbox-external');

    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[data-video]');
        if (!link || !link.dataset.video || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const id = encodeURIComponent(link.dataset.video);
        title.textContent = `${link.dataset.title} — demo`;
        external.href = link.href;
        frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${escapeHtml(link.dataset.title)} demo video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
        dialog.showModal();
    });
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
    });
    // Stop playback when the dialog closes (button, backdrop or Escape).
    dialog.addEventListener('close', () => { frame.innerHTML = ''; });
}

function youTubeId(url) {
    const match = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    return match ? match[1] : null;
}

// ------------------------------------------------------------ contact form

// Submits to Netlify Forms with the reCAPTCHA token; on localhost the request is simulated.
// The reCAPTCHA script is heavy, so it loads only once the form is close to the viewport.
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    const status = document.getElementById('form-status');
    const button = form.querySelector('button[type="submit"]');
    const label = button.querySelector('span');

    const show = (type, message) => {
        status.textContent = message;
        status.className = `form-status is-${type}`;
    };

    let captchaRequested = false;
    const loadCaptcha = () => {
        if (captchaRequested) return;
        captchaRequested = true;
        const script = document.createElement('script');
        script.src = 'https://www.google.com/recaptcha/api.js';
        script.async = true;
        script.onerror = () => show('error', "The spam check couldn't load (an ad blocker?). Please email me directly instead.");
        document.head.append(script);
    };
    const nearby = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        nearby.disconnect();
        loadCaptcha();
    }, { rootMargin: '600px 0px' });
    nearby.observe(form);
    form.addEventListener('focusin', loadCaptcha, { once: true });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (button.getAttribute('aria-busy') === 'true' || !form.reportValidity()) return;
        const token = window.grecaptcha?.getResponse?.() || '';
        if (!token) {
            show('error', 'Please complete the reCAPTCHA check first.');
            return;
        }

        button.setAttribute('aria-busy', 'true');
        label.textContent = 'Sending…';
        status.textContent = '';
        try {
            const data = new FormData(form);
            data.set('g-recaptcha-response', token);
            const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);
            if (isLocal) {
                console.info('Contact form (local test):', Object.fromEntries(data));
                await sleep(600);
            } else {
                const response = await fetch('/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams(data).toString(),
                });
                if (!response.ok) throw new Error(`Form submission failed with status ${response.status}`);
            }
            form.reset();
            window.grecaptcha?.reset?.();
            show('success', "Thanks! Your message is on its way — I'll get back to you soon.");
        } catch (error) {
            console.error(error);
            show('error', 'Something went wrong. Please try again or email me directly.');
        } finally {
            button.removeAttribute('aria-busy');
            label.textContent = 'Send message';
        }
    });
}

// -------------------------------------------------------------- background

function startBackground() {
    const container = document.getElementById('hacker-lab-3d');
    if (!container) return;
    const load = () => import('./js/background.js')
        .then(({ initBackground }) => initBackground(container, {
            hero: '#home',
            outro: '#contact',
            framing: 0.22,
            contentOpacity: 0.55,
        }))
        .catch((error) => console.warn('3D background unavailable:', error));
    if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 1200 });
    else setTimeout(load, 300);
}

// ----------------------------------------------------------------- helpers

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
