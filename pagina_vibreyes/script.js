/* =========================================
   VIBREYES — SCRIPT PRINCIPAL
   ========================================= */

'use strict';

// ---- CURSOR PERSONALIZADO ----
const cursorDot  = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');

if (window.matchMedia('(pointer: fine)').matches) {
  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;
  let raf;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left  = mouseX + 'px';
    cursorDot.style.top   = mouseY + 'px';
  });

  function animateCursor() {
    ringX += (mouseX - ringX) * 0.14;
    ringY += (mouseY - ringY) * 0.14;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top  = ringY + 'px';
    raf = requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll('a, button, .faq-q, .feature-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursorRing.style.width  = '52px';
      cursorRing.style.height = '52px';
      cursorRing.style.borderColor = 'rgba(0,229,255,.8)';
    });
    el.addEventListener('mouseleave', () => {
      cursorRing.style.width  = '32px';
      cursorRing.style.height = '32px';
      cursorRing.style.borderColor = 'rgba(0,229,255,.5)';
    });
  });
} else {
  // Sin cursor custom en móviles
  if (cursorDot)  cursorDot.style.display  = 'none';
  if (cursorRing) cursorRing.style.display = 'none';
}


// ---- PARTÍCULAS DE FONDO ----
const canvas = document.getElementById('particles-canvas');
const ctx    = canvas.getContext('2d');

let particles = [];
const PARTICLE_COUNT = 70;
const COLORS = ['rgba(0,229,255,', 'rgba(124,58,237,', 'rgba(255,255,255,'];

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
  constructor() { this.init(); }
  init() {
    this.x    = Math.random() * canvas.width;
    this.y    = Math.random() * canvas.height;
    this.vx   = (Math.random() - .5) * .3;
    this.vy   = (Math.random() - .5) * .3;
    this.r    = Math.random() * 1.5 + .5;
    this.col  = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.alpha = Math.random() * .5 + .1;
    this.life = Math.random() * 200 + 100;
    this.age  = 0;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.age++;
    if (this.age > this.life) this.init();
    if (this.x < 0 || this.x > canvas.width)  this.vx *= -1;
    if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
  }
  draw() {
    const fade = Math.sin((this.age / this.life) * Math.PI);
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = this.col + (this.alpha * fade) + ')';
    ctx.fill();
  }
}

for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

function connectParticles() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(0,229,255,${0.04 * (1 - dist / 120)})`;
        ctx.lineWidth = .5;
        ctx.stroke();
      }
    }
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  connectParticles();
  requestAnimationFrame(animateParticles);
}
animateParticles();


// ---- NAVBAR SCROLL ----
const navbar = document.getElementById('navbar');
function updateNav() {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
}
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

// Nav links active state
const sections    = document.querySelectorAll('section[id]');
const navLinks    = document.querySelectorAll('.nav-link');

const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(l => l.classList.remove('active'));
      const link = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
      if (link) link.classList.add('active');
    }
  });
}, { threshold: .4 });

sections.forEach(s => navObserver.observe(s));


// ---- NAV TOGGLE MÓVIL ----
const navToggle = document.getElementById('navToggle');
const navLinksEl = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  const open = navLinksEl.classList.toggle('open');
  navToggle.classList.toggle('open', open);
  navbar.classList.toggle('menu-open', open);
});

navLinksEl.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinksEl.classList.remove('open');
    navToggle.classList.remove('open');
    navbar.classList.remove('menu-open');
  });
});


// ---- SCROLL REVEAL ----
const revealEls = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: .12, rootMargin: '0px 0px -60px 0px' });

revealEls.forEach(el => revealObs.observe(el));


// ---- CONTADORES ESTADÍSTICAS HERO ----
function animateCounter(el) {
  const target = +el.dataset.target;
  const duration = 1800;
  const start    = performance.now();

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 4);
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  }
  requestAnimationFrame(step);
}

const statNums = document.querySelectorAll('.stat-num');
const heroObs  = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) {
    statNums.forEach(n => animateCounter(n));
    heroObs.disconnect();
  }
}, { threshold: .5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) heroObs.observe(heroStats);


// ---- FAQ ACCORDION ----
const faqItems = document.querySelectorAll('.faq-item');

faqItems.forEach(item => {
  const btn = item.querySelector('.faq-q');
  const ans = item.querySelector('.faq-a');

  btn.addEventListener('click', () => {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';

    // Cerrar todos primero
    faqItems.forEach(other => {
      other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      other.querySelector('.faq-a').classList.remove('open');
    });

    // Abrir el actual si estaba cerrado
    if (!isOpen) {
      btn.setAttribute('aria-expanded', 'true');
      ans.classList.add('open');
    }
  });
});


// ---- FORMULARIO ----
const form        = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();

    const nombre   = form.nombre.value.trim();
    const correo   = form.correo.value.trim();
    const pregunta = form.pregunta.value.trim();

    if (!nombre || !correo || !pregunta) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.style.opacity = '.6';
    submitBtn.style.pointerEvents = 'none';

    fetch('https://formspree.io/f/xlgolqkp', {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre:   nombre,
        email:    correo,
        pregunta: pregunta
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data.ok) {
        form.reset();
        formSuccess.classList.add('show');
        setTimeout(() => formSuccess.classList.remove('show'), 6000);
      } else {
        alert('Hubo un error al enviar. Intenta de nuevo.');
      }
    })
    .catch(() => alert('Error de red. Verifica tu conexión.'))
    .finally(() => {
      submitBtn.style.opacity = '';
      submitBtn.style.pointerEvents = '';
    });
  });
}


// ---- SMOOTH SCROLL PARA TODOS LOS ANCLAS INTERNOS ----
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
    const y = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: y, behavior: 'smooth' });
  });
});


// ---- TECH BANNER DUPLICAR PARA LOOP SIN FIN ----
const bannerInner = document.querySelector('.tech-banner-inner');
if (bannerInner) {
  // Clonar los nodos en lugar de duplicar innerHTML para que las imágenes carguen bien
  const original = Array.from(bannerInner.children);
  original.forEach(el => {
    const clone = el.cloneNode(true);
    bannerInner.appendChild(clone);
  });
}


// ---- EASTER EGG: KONAMI CODE ----
const KONAMI = [38,38,40,40,37,39,37,39,66,65];
let konamiIdx = 0;
document.addEventListener('keydown', e => {
  if (e.keyCode === KONAMI[konamiIdx]) {
    konamiIdx++;
    if (konamiIdx === KONAMI.length) {
      konamiIdx = 0;
      triggerEasterEgg();
    }
  } else {
    konamiIdx = 0;
  }
});

function triggerEasterEgg() {
  const msg = document.createElement('div');
  msg.style.cssText = `
    position:fixed; inset:0; z-index:9998; display:flex;
    align-items:center; justify-content:center;
    background:rgba(6,10,16,.95); font-family:'Orbitron',sans-serif;
    font-size:1.2rem; color:#00e5ff; letter-spacing:.1em;
    animation: fadeInOut 3s ease forwards;
  `;
  msg.innerHTML = '<div style="text-align:center"><div style="font-size:3rem;margin-bottom:16px">👁️</div>Bienvenido al equipo Vibreyes 🚀<br><span style="font-size:.7rem;color:#64748b;font-family:\'Share Tech Mono\'">// secret activated</span></div>';
  document.body.appendChild(msg);

  const style = document.createElement('style');
  style.textContent = `@keyframes fadeInOut { 0%{opacity:0} 15%{opacity:1} 80%{opacity:1} 100%{opacity:0} }`;
  document.head.appendChild(style);

  setTimeout(() => { msg.remove(); style.remove(); }, 3000);
}


// ---- PARALLAX SUTIL EN HERO ----
window.addEventListener('scroll', () => {
  const heroVisual = document.querySelector('.hero-visual');
  if (!heroVisual) return;
  const scrolled = window.scrollY;
  heroVisual.style.transform = `translateY(${scrolled * .08}px)`;
}, { passive: true });


// ---- LOG CONSOLA ----
console.log('%cVIBREYES v1.0.0', 'color:#00e5ff;font-family:monospace;font-size:1.2rem;font-weight:bold;');
console.log('%cTecnología para una movilidad más inteligente.', 'color:#7c3aed;font-family:monospace;');
console.log('%c© 2025 Proyecto Vibreyes — San Luis Potosí, México', 'color:#64748b;font-family:monospace;font-size:.8rem;');