// ============ INTRO CLEANUP ============
(() => {
    const overlay = document.getElementById('introOverlay');
    if (!overlay) { document.body.classList.remove('is-loading'); return; }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = reduced ? 0 : 10935;
    setTimeout(() => {
        overlay.remove();
        document.body.classList.remove('is-loading');
    }, delay);
})();

// ============ HERO WORD REVEAL ============
(() => {
    const HERO_DELAY = 10935;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
        document.querySelectorAll('.hero-title .word').forEach((w, i) => {
            setTimeout(() => {
                w.style.transition = `opacity 0.5s ease, transform 0.5s ease`;
                w.style.opacity = '1';
                w.style.transform = 'translateY(0)';
            }, i * 90);
        });
    }, reduced ? 0 : HERO_DELAY);
})();

// ============ SCROLL REVEAL ============
const revealTargets = document.querySelectorAll('.card, .section-header, .final-cta-card, .cta-content');
revealTargets.forEach(el => el.classList.add('reveal'));

if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach(el => io.observe(el));
} else {
    revealTargets.forEach(el => el.classList.add('visible'));
}

// ============ FILE ICON EXTENSION COLOR ============
(() => {
    const tree = document.getElementById('folderTree');
    if (!tree) return;
    tree.querySelectorAll('.tree-icon-file').forEach(icon => {
        const leaf = icon.nextElementSibling;
        if (!leaf) return;
        const name = (leaf.textContent || '').trim();
        const dot = name.lastIndexOf('.');
        if (dot <= 0) return;
        const ext = name.slice(dot + 1).replace(/\W.*/, '').toLowerCase();
        if (ext) icon.classList.add(`ext-${ext}`);
    });
})();

// ============ FOLDER TREE — smooth open/close + prompt typing ============
(() => {
    const tree = document.getElementById('folderTree');
    if (!tree) return;

    const items = tree.querySelectorAll('.tree-list > .tree-item');
    if (!items.length) return;

    const promptCmd = tree.querySelector('.prompt-cmd');

    const PROMPTS = [
        'kody load .kodyos/',
        'kody sync memoria/',
        'kody run agentes/DEV',
        'kody invoke .claude/skills',
    ];

    const defaultIdx = Math.max(0, [...items].findIndex(it => it.dataset.default === 'open'));
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const openFolder = (item) => {
        const children = item.querySelector(':scope > .tree-children');
        if (!children) return;
        item.classList.add('is-open');
        const target = children.scrollHeight;
        children.style.height = target + 'px';
        const onEnd = (e) => {
            if (e.target !== children || e.propertyName !== 'height') return;
            children.style.height = 'auto';
            children.removeEventListener('transitionend', onEnd);
        };
        children.addEventListener('transitionend', onEnd);
    };

    const closeFolder = (item) => {
        const children = item.querySelector(':scope > .tree-children');
        if (!children) return;
        children.style.height = children.scrollHeight + 'px';
        children.offsetHeight;
        item.classList.remove('is-open');
        children.style.height = '0px';
    };

    const escapeHtml = (s) => s.replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

    const colorizePrompt = (text) => {
        let first = true;
        return text.split(/(\s+)/).map(tok => {
            if (!tok || /^\s+$/.test(tok)) return tok || '';
            if (first) { first = false; return `<span class="prompt-cmd-bin">${escapeHtml(tok)}</span>`; }
            if (tok.startsWith('-')) return `<span class="prompt-flag">${escapeHtml(tok)}</span>`;
            if (tok.includes('/')) return `<span class="prompt-path">${escapeHtml(tok)}</span>`;
            return `<span class="prompt-arg">${escapeHtml(tok)}</span>`;
        }).join('');
    };

    let typeTimer;
    const typePrompt = (text) => {
        if (!promptCmd) return;
        if (typeTimer) clearTimeout(typeTimer);
        let i = 0;
        const tick = () => {
            if (i > text.length) return;
            promptCmd.innerHTML = colorizePrompt(text.slice(0, i));
            i++;
            if (i <= text.length) typeTimer = setTimeout(tick, 28 + Math.random() * 32);
        };
        tick();
    };

    if (prefersReduced) {
        items.forEach(it => it.classList.add('is-shown'));
        const item = items[defaultIdx];
        item.classList.add('is-open');
        const ch = item.querySelector(':scope > .tree-children');
        if (ch) ch.style.height = 'auto';
        if (promptCmd) promptCmd.innerHTML = colorizePrompt(PROMPTS[defaultIdx] || '');
        return;
    }

    let current = defaultIdx;
    let cycleTimer;

    const start = () => {
        items.forEach((item, i) => {
            setTimeout(() => item.classList.add('is-shown'), 220 + i * 110);
        });
        const revealEnd = 220 + items.length * 110 + 250;
        setTimeout(() => {
            openFolder(items[defaultIdx]);
            setTimeout(() => typePrompt(PROMPTS[defaultIdx] || ''), 220);
        }, revealEnd);

        const cycle = () => {
            closeFolder(items[current]);
            current = (current + 1) % items.length;
            setTimeout(() => {
                openFolder(items[current]);
                setTimeout(() => typePrompt(PROMPTS[current] || ''), 200);
            }, 320);
            cycleTimer = setTimeout(cycle, 3600);
        };
        cycleTimer = setTimeout(cycle, revealEnd + 3600);
    };

    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(e => { if (e.isIntersecting) { start(); io.disconnect(); } });
        }, { threshold: 0.2 });
        io.observe(tree);
    } else {
        start();
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (cycleTimer) clearTimeout(cycleTimer);
            if (typeTimer) clearTimeout(typeTimer);
        }
    });
})();

// ============ CONSTELLATION PARALLAX ============
document.addEventListener('mousemove', (e) => {
    const cx = (e.clientX / window.innerWidth - 0.5) * 14;
    const cy = (e.clientY / window.innerHeight - 0.5) * 8;
    const stars = document.querySelector('.hero-constellation');
    if (stars) stars.style.transform = `translate(${cx}px, ${cy}px)`;
}, { passive: true });

// ============ COPY BUTTON ============
function copyInstall() {
    const text = document.getElementById('installCmd').textContent;
    navigator.clipboard.writeText(text).then(() => {
        const btn = document.querySelector('.copy-btn');
        btn.style.color = '#FF4500';
        setTimeout(() => { btn.style.color = ''; }, 1500);
    });
}

// ============ SMOOTH SCROLL ============
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
        const target = document.getElementById(anchor.getAttribute('href').slice(1));
        if (target) {
            e.preventDefault();
            window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
        }
    });
});
