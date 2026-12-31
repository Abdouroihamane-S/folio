document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- Mobile nav toggle ---------- */
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

/* ---------- Terminal typing effect ---------- */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const typedEl = document.getElementById('typedCmd');
const cursorEl = document.getElementById('cursor');
const outputEl = document.getElementById('terminalOutput');
const command = 'whoami --verbose';

function typeCommand(){
  if(reduceMotion){
    typedEl.textContent = command;
    outputEl.hidden = false;
    return;
  }
  let i = 0;
  const speed = 65;
  function step(){
    if(i <= command.length){
      typedEl.textContent = command.slice(0, i);
      i++;
      setTimeout(step, speed);
    } else {
      setTimeout(() => {
        outputEl.hidden = false;
        cursorEl.style.display = 'none';
      }, 300);
    }
  }
  step();
}
window.addEventListener('DOMContentLoaded', () => setTimeout(typeCommand, 500));

/* ---------- Scroll reveal ---------- */
const revealTargets = document.querySelectorAll(
  '.about, .skills, .projects, .contact, .section__title, .section__eyebrow, .section__lead'
);
revealTargets.forEach(el => el.classList.add('reveal'));

if('IntersectionObserver' in window){
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealTargets.forEach(el => observer.observe(el));
} else {
  revealTargets.forEach(el => el.classList.add('is-visible'));
}

/* ---------- Sticky nav shadow on scroll ---------- */
const nav = document.getElementById('nav');
const toTop = document.getElementById('toTop');
window.addEventListener('scroll', () => {
  toTop.classList.toggle('is-shown', window.scrollY > 500);
  nav.style.boxShadow = window.scrollY > 8 ? '0 6px 24px -12px rgba(0,0,0,.25)' : 'none';
});

/* ---------- Contact form validation + envoi via Formspree ---------- */
// 1. Créez un compte gratuit sur https://formspree.io
// 2. Créez un formulaire, copiez son ID (ex: xrgpqjkw)
// 3. Remplacez la valeur ci-dessous par : https://formspree.io/f/VOTRE_ID
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mlgynaov';

const form = document.getElementById('contactForm');
const status = document.getElementById('formStatus');
const submitBtn = form.querySelector('button[type="submit"]');

const fields = {
  name: { input: document.getElementById('name'), error: document.getElementById('nameError') },
  email: { input: document.getElementById('email'), error: document.getElementById('emailError') },
  message: { input: document.getElementById('message'), error: document.getElementById('messageError') },
};

function validateField(key){
  const { input, error } = fields[key];
  let message = '';

  if(!input.value.trim()){
    message = 'Ce champ est requis.';
  } else if(key === 'email'){
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!pattern.test(input.value.trim())) message = 'Adresse e-mail invalide.';
  } else if(key === 'message' && input.value.trim().length < 10){
    message = 'Votre message est un peu court (10 caractères minimum).';
  }

  error.textContent = message;
  input.setAttribute('aria-invalid', String(!!message));
  input.style.borderColor = message ? 'var(--err)' : '';
  return !message;
}

Object.keys(fields).forEach(key => {
  fields[key].input.addEventListener('blur', () => validateField(key));
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const results = Object.keys(fields).map(validateField);
  const allValid = results.every(Boolean);

  if(!allValid){
    status.textContent = 'Merci de corriger les champs indiqués.';
    status.style.color = 'var(--err)';
    return;
  }

  if(FORMSPREE_ENDPOINT.includes('VOTRE_ID')){
    status.textContent = 'Formulaire non connecté : ajoutez votre ID Formspree dans script.js.';
    status.style.color = 'var(--err)';
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Envoi en cours…';
  status.textContent = '';

  try{
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: new FormData(form),
    });

    if(response.ok){
      status.textContent = 'Message envoyé — merci, je vous réponds bientôt !';
      status.style.color = 'var(--ok)';
      form.reset();
    } else {
      status.textContent = 'Erreur lors de l\'envoi. Réessayez dans un instant.';
      status.style.color = 'var(--err)';
    }
  } catch(err){
    status.textContent = 'Erreur réseau. Vérifiez votre connexion et réessayez.';
    status.style.color = 'var(--err)';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Envoyer le message';
  }
});

/* ---------- Thème clair / sombre ---------- */
document.getElementById('themeToggle').addEventListener('click', () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
});

/* ---------- Images facultatives : le visuel de secours reste si le fichier manque ---------- */
document.querySelectorAll('.avatar img, .cover img').forEach(img => {
  if (img.complete && !img.naturalWidth) img.remove();
  else img.addEventListener('error', () => img.remove());
});

/* ---------- Lien actif + fermeture du menu avec Échap ---------- */
if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) navLinks.querySelectorAll('a').forEach(a =>
      a.classList.toggle('is-active', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navLinks.classList.contains('is-open')) { navToggle.click(); navToggle.focus(); }
});
