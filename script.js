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

// ============ SMOOTH SCROLL (Lenis) + SNAP + PARALLAX ============
// O header é fixo; toda posição de destino desconta a altura dele, senão o
// título da seção para escondido atrás.
const HEADER_OFFSET = 80;

(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Sem Lenis (reduced-motion ou script da lib indisponível) as âncoras ainda
    // precisam funcionar — aqui em salto seco, que é o que esse público espera.
    if (reduced || typeof Lenis === 'undefined') {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const target = document.getElementById(anchor.getAttribute('href').slice(1));
                if (!target) return;
                e.preventDefault();
                window.scrollTo({
                    top: target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET,
                    behavior: reduced ? 'auto' : 'smooth',
                });
            });
        });
        return;
    }

    const lenis = new Lenis({
        smoothWheel: true,
        lerp: 0.1,
        autoRaf: true,
        anchors: { offset: -HEADER_OFFSET },
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
    });

    // ---- Snap entre seções ----
    // 'proximity' só encaixa quando a rolagem já parou perto do início de uma
    // seção; seção mais alta que a tela nunca prende o usuário no meio dela.
    if (typeof Snap !== 'undefined') {
        const snap = new Snap(lenis, {
            type: 'proximity',
            distanceThreshold: '12%',
            duration: 0.8,
        });

        let removers = [];
        const rebuildSnaps = () => {
            removers.forEach(remove => remove());
            removers = Array.from(document.querySelectorAll('main > section')).map(section =>
                snap.add(Math.max(0, section.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET))
            );
        };

        rebuildSnaps();
        // As alturas mudam com resize e com fontes carregando depois do parse.
        let resizeTimer;
        addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(rebuildSnaps, 200);
        }, { passive: true });
        addEventListener('load', rebuildSnaps, { once: true });
    }

    // ---- Parallax do coelho do hero ----
    // O valor entra na animação `hero-float` via --parallax-y (ver styles.css).
    const rabbit = document.querySelector('.hero-bg-image');
    if (!rabbit) return;

    let raf = 0;
    const update = () => {
        raf = 0;
        const vh = window.innerHeight;
        const r = rabbit.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;

        // -1 entrando por baixo, 0 no centro da tela, +1 saindo por cima
        const progress = (r.top + r.height / 2 - vh / 2) / ((vh + r.height) / 2);
        rabbit.style.setProperty('--parallax-y', `${(progress * 48).toFixed(1)}px`);
    };

    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
})();
