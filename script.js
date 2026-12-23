const navLinks = [...document.querySelectorAll('.top-nav nav a')];
const sections = [...document.querySelectorAll('.section')];
const progress = document.querySelector('.scroll-progress');
const yearEl = document.querySelector('#year');

if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

/* Reveal elements smoothly once on scroll */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in-view');
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* Keep the active navigation item aligned with the section below the fixed header. */
function updateActiveNavigation() {
  const headerHeight = document.querySelector('.top-nav').offsetHeight;
  const activationPoint = window.scrollY + headerHeight + 1;
  let currentSection = sections[0];

  sections.forEach(section => {
    if (section.getBoundingClientRect().top + window.scrollY <= activationPoint) {
      currentSection = section;
    }
  });

  let activeSection = currentSection.id;
  if (activeSection === 'home' || activeSection === 'about') activeSection = 'about';
  if (['apparel', 'social', 'films', 'automotive'].includes(activeSection)) {
    activeSection = 'projects';
  }

  navLinks.forEach(link => {
    link.classList.toggle('active', link.dataset.section === activeSection);
  });
}

window.addEventListener('scroll', updateActiveNavigation, { passive: true });
window.addEventListener('resize', updateActiveNavigation, { passive: true });
updateActiveNavigation();

/* Scroll progress bar */
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
}, { passive: true });

/* Animate skill bars when visible */
const skillObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const level = entry.target.dataset.level;
    entry.target.querySelector('.bar span').style.width = `${level}%`;
    skillObserver.unobserve(entry.target);
  });
}, { threshold: 0.4 });

document.querySelectorAll('.skill-row').forEach(row => skillObserver.observe(row));

/* Interactive pointer effects (desktop only) */
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canHover && !prefersReduced) {
  /* 3D tilt on profile card + sparkle & portrait parallax */
  const profileCard = document.querySelector('#profileCard');
  if (profileCard) {
    const sparkA = profileCard.querySelector('.spark-a');
    const sparkB = profileCard.querySelector('.spark-b');
    const portrait = profileCard.querySelector('.portrait');

    profileCard.addEventListener('pointermove', event => {
      const rect = profileCard.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      profileCard.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
      if (sparkA) sparkA.style.transform = `translate(${x * -14}px, ${y * -14}px) rotate(${x * 28}deg)`;
      if (sparkB) sparkB.style.transform = `translate(${x * 12}px, ${y * 12}px) rotate(${-x * 28}deg)`;
      if (portrait) portrait.style.transform = `translateZ(24px) translate(${x * 8}px, ${y * 4}px)`;
    });

    profileCard.addEventListener('pointerleave', () => {
      profileCard.style.transform = '';
      if (sparkA) sparkA.style.transform = '';
      if (sparkB) sparkB.style.transform = '';
      if (portrait) portrait.style.transform = '';
    });
  }

  /* Magnetic tilt on holographic Folio & Me stickers */
  document.querySelectorAll('.holo-wrap[data-tilt]').forEach(badge => {
    const strength = Number(badge.dataset.tilt) || 6;
    badge.addEventListener('pointermove', event => {
      const rect = badge.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      badge.style.transform = `rotate(${-3 + x * strength * 0.45}deg) translate(${x * strength}px, ${y * strength}px)`;
    });

    badge.addEventListener('pointerleave', () => {
      badge.style.transform = '';
    });
  });

  /* Smart Parking IoT multi-layer parallax (without image shadows) */
  const deviceStage = document.querySelector('#deviceStage');
  if (deviceStage) {
    const layers = deviceStage.querySelectorAll('img[data-depth]');
    deviceStage.addEventListener('pointermove', event => {
      const rect = deviceStage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      layers.forEach(img => {
        const depth = Number(img.dataset.depth) || 10;
        const baseRotate = img.classList.contains('device-mobile') ? ' rotate(-4deg)' : '';
        img.style.transform = `translate(${x * depth}px, ${y * depth * 0.7}px)${baseRotate}`;
      });
    });

    deviceStage.addEventListener('pointerleave', () => {
      layers.forEach(img => {
        img.style.transform = '';
      });
    });
  }

  /* Soft cursor spotlight inside project cards */
  document.querySelectorAll('.interactive-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });
}

/* Lightbox preview */
const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox.querySelector('img');

function closeLightbox() {
  lightbox.classList.remove('open');
  lightboxImage.src = '';
}

document.querySelectorAll('[data-preview]').forEach(card => {
  const openPreview = () => {
    lightboxImage.src = card.dataset.preview;
    lightbox.classList.add('open');
  };
  card.addEventListener('click', openPreview);
  card.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPreview();
    }
  });
});

lightbox.querySelector('button').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', event => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
});