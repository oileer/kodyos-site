// ============ INTRO OVERLAY ============
const introOverlay = document.getElementById('introOverlay');
const phrases = document.querySelectorAll('.intro-phrase');
const maisWords = document.querySelectorAll('.mais-word');

let wordIdx = 0;
function rotateMaisWord() {
    maisWords.forEach(w => w.classList.remove('is-active'));
    maisWords[wordIdx % maisWords.length].classList.add('is-active');
    wordIdx++;
}

function runIntro() {
    rotateMaisWord();
    phrases[0].classList.add('is-visible');

    setTimeout(() => { rotateMaisWord(); }, 600);
    setTimeout(() => { rotateMaisWord(); }, 1200);
    setTimeout(() => { phrases[1].classList.add('is-visible'); }, 1600);
    setTimeout(() => { phrases[2].classList.add('is-visible'); }, 2400);
    setTimeout(() => {
        introOverlay.classList.add('is-hidden');
        document.body.classList.remove('is-loading');
        revealWords();
    }, 3400);
}

window.addEventListener('load', () => {
    setTimeout(runIntro, 200);
});

// ============ HERO WORD ANIMATION ============
function revealWords() {
    const words = document.querySelectorAll('.hero-title .word');
    words.forEach((w, i) => {
        setTimeout(() => {
            w.style.transition = `opacity 0.5s ease ${i * 0.08}s, transform 0.5s ease ${i * 0.08}s`;
            w.style.opacity = '1';
            w.style.transform = 'translateY(0)';
        }, i * 80);
    });
}

// ============ SCROLL REVEAL ============
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ============ FOLDER TREE TOGGLE ============
document.querySelectorAll('.tree-line').forEach(line => {
    line.addEventListener('click', () => {
        const item = line.closest('.tree-item');
        const children = item.querySelector('.tree-children');
        const toggle = line.querySelector('.tree-toggle');
        if (!children) return;
        const isOpen = children.style.display !== 'none';
        children.style.display = isOpen ? 'none' : '';
        toggle.textContent = isOpen ? '▸' : '▾';
    });
});

// ============ COPY BUTTON ============
function copyInstall() {
    const text = document.getElementById('installCmd').textContent;
    navigator.clipboard.writeText(text).then(() => {
        const btn = document.querySelector('.copy-btn');
        btn.style.color = 'var(--accent)';
        setTimeout(() => { btn.style.color = ''; }, 1500);
    });
}

// ============ CONSTELLATION PARALLAX ============
document.addEventListener('mousemove', (e) => {
    const cx = (e.clientX / window.innerWidth - 0.5) * 12;
    const cy = (e.clientY / window.innerHeight - 0.5) * 8;
    const stars = document.querySelector('.hero-constellation');
    if (stars) stars.style.transform = `translate(${cx}px, ${cy}px)`;
});
