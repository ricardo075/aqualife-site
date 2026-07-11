'use strict';

const SITE_CONFIG = {
  whatsappNumber: '25826215524',
  companyName: 'Aqualife / LifePack Limitada'
};

const PRODUCTS = {
  '500ml': { name: 'Aqualife 500 ml', size: '500 ml', image: 'assets/product-500ml-cutout.png' },
  '1500ml': { name: 'Aqualife 1,5 litros', size: '1,5 L', image: 'assets/product-1_5l-cutout.png' },
  '10l': { name: 'Aqualife 10 litros', size: '10 L', image: 'assets/product-10l-cutout.png' },
  '25l': { name: 'Aqualife 25 litros', size: '25 L', image: 'assets/product-25l-cutout.png' }
};

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

let quote = loadQuote();
let toastTimer;

window.addEventListener('DOMContentLoaded', () => {
  $('#year').textContent = new Date().getFullYear();
  setupMenu();
  setupScrollUI();
  setupReveal();
  setupParticles();
  setupHeroControls();
  setupHeroPointer();
  setupHeroCaption();
  setupProductCards();
  setupSolutions();
  setupQuoteForm();
  setupFAQ();
  renderQuote();
});

function setupMenu() {
  const button = $('.menu-toggle');
  const links = $$('.main-menu a');
  button?.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    button.setAttribute('aria-expanded', String(open));
  });
  links.forEach(link => link.addEventListener('click', () => {
    document.body.classList.remove('menu-open');
    button?.setAttribute('aria-expanded', 'false');
  }));
}

function setupScrollUI() {
  const header = $('.site-header');
  const bar = $('#scroll-progress');
  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, window.scrollY / max);
    if (bar) bar.style.width = `${progress * 100}%`;
    header?.classList.toggle('scrolled', window.scrollY > 40);
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
}

function setupReveal() {
  const nodes = $$('.reveal');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -45px' });
  nodes.forEach(node => observer.observe(node));
}

function setupParticles() {
  const canvas = $('#particle-canvas');
  if (!canvas) return;
  const context = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let raf;

  const createParticles = () => {
    const count = window.innerWidth < 700 ? 34 : 72;
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: .7 + Math.random() * 2.6,
      speed: .12 + Math.random() * .45,
      drift: (Math.random() - .5) * .2,
      alpha: .12 + Math.random() * .55,
      phase: Math.random() * Math.PI * 2
    }));
  };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  };

  const draw = time => {
    context.clearRect(0, 0, width, height);
    const paused = $('.hero')?.classList.contains('is-paused');
    particles.forEach(p => {
      if (!paused) {
        p.y -= p.speed;
        p.x += p.drift + Math.sin(time * .0007 + p.phase) * .04;
        if (p.y < -10) { p.y = height + 10; p.x = Math.random() * width; }
      }
      const pulse = .65 + Math.sin(time * .0014 + p.phase) * .35;
      context.beginPath();
      context.arc(p.x, p.y, p.radius * pulse, 0, Math.PI * 2);
      context.fillStyle = `rgba(163,239,255,${p.alpha * pulse})`;
      context.shadowBlur = 10;
      context.shadowColor = 'rgba(64,213,255,.55)';
      context.fill();
    });
    context.shadowBlur = 0;
    raf = requestAnimationFrame(draw);
  };

  resize();
  raf = requestAnimationFrame(draw);
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else raf = requestAnimationFrame(draw);
  });
}

function setupHeroControls() {
  const hero = $('.hero');
  const video = $('#hero-video');
  const toggle = $('#hero-toggle');
  const restart = $('#hero-restart');
  const icon = $('.pause-icon', toggle);
  if (!hero || !toggle) return;

  const setPaused = paused => {
    hero.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-label', paused ? 'Retomar animação' : 'Pausar animação');
    if (icon) icon.textContent = paused ? '▶' : 'Ⅱ';
    if (video) paused ? video.pause() : video.play().catch(() => {});
  };

  toggle.addEventListener('click', () => setPaused(!hero.classList.contains('is-paused')));
  restart?.addEventListener('click', () => {
    hero.classList.remove('is-paused');
    if (video) { video.currentTime = 0; video.play().catch(() => {}); }
    hero.style.setProperty('--hero-duration', '13.999s');
    requestAnimationFrame(() => hero.style.setProperty('--hero-duration', '14s'));
    showToast('Animação reiniciada');
  });
}

function setupHeroPointer() {
  const stage = $('#cinematic-stage');
  if (!stage || matchMedia('(pointer: coarse)').matches) return;
  stage.addEventListener('pointermove', event => {
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    stage.style.transform = `rotateX(${y * -4}deg) rotateY(${x * 6}deg) translateY(-4px)`;
  });
  stage.addEventListener('pointerleave', () => { stage.style.transform = ''; });
}

function setupHeroCaption() {
  const label = $('#stage-product-name');
  if (!label) return;
  const sequence = [
    ['Aqualife 500 ml', 2500],
    ['Aqualife 1,5 litros', 2200],
    ['Aqualife 10 litros', 2200],
    ['Aqualife 25 litros', 3700],
    ['Aqualife · Pureza em movimento', 3400]
  ];
  let index = 0;
  const run = () => {
    label.animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 350, fill: 'both' });
    label.textContent = sequence[index][0];
    setTimeout(() => { index = (index + 1) % sequence.length; run(); }, sequence[index][1]);
  };
  run();
}

function setupProductCards() {
  $$('.product-card').forEach(card => {
    const output = $('output', card);
    $('[data-action="minus"]', card)?.addEventListener('click', () => {
      output.value = String(Math.max(1, Number(output.value || output.textContent) - 1));
      output.textContent = output.value;
    });
    $('[data-action="plus"]', card)?.addEventListener('click', () => {
      output.value = String(Math.min(999, Number(output.value || output.textContent) + 1));
      output.textContent = output.value;
    });
    $('.add-product', card)?.addEventListener('click', () => {
      addToQuote(card.dataset.productId, Number(output.value || output.textContent || 1));
      output.value = '1';
      output.textContent = '1';
    });

    if (!matchMedia('(pointer: coarse)').matches) {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.transform = `perspective(900px) rotateX(${y * -3}deg) rotateY(${x * 4}deg) translateY(-9px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    }
  });
}

function setupSolutions() {
  const select = $('#purpose-select');
  $$('.solution-option').forEach(button => {
    button.addEventListener('click', () => {
      $$('.solution-option').forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      if (select) select.value = button.dataset.solution;
    });
  });
}

function setupQuoteForm() {
  $$('.quick-add button').forEach(button => {
    button.addEventListener('click', () => addToQuote(button.dataset.quickAdd, 1));
  });
  $('#clear-quote')?.addEventListener('click', () => {
    quote = {};
    persistQuote();
    renderQuote();
    showToast('Orçamento limpo');
  });
  $('#quote-dock-button')?.addEventListener('click', () => $('#orcamento')?.scrollIntoView({ behavior: 'smooth' }));

  $('#quote-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    if (Object.keys(quote).length === 0) {
      showToast('Adicione pelo menos um produto ao orçamento');
      $('#produtos')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const data = new FormData(form);
    const lines = Object.entries(quote).map(([id, quantity]) => `• ${PRODUCTS[id].name}: ${quantity} unidade(s)`);
    const message = [
      `Olá, ${SITE_CONFIG.companyName}. Gostaria de solicitar um orçamento.`,
      '',
      `Nome/empresa: ${data.get('name')}`,
      `Telefone: ${data.get('phone')}`,
      `Cidade/zona: ${data.get('location')}`,
      `Tipo de pedido: ${data.get('purpose')}`,
      '',
      'Produtos:',
      ...lines,
      '',
      `Observações: ${data.get('notes') || 'Sem observações adicionais.'}`
    ].join('\n');
    const url = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener');
  });
}

function addToQuote(id, quantity = 1) {
  if (!PRODUCTS[id]) return;
  quote[id] = (quote[id] || 0) + Math.max(1, quantity);
  persistQuote();
  renderQuote();
  showToast(`${PRODUCTS[id].name} adicionado ao orçamento`);
}

function removeFromQuote(id) {
  delete quote[id];
  persistQuote();
  renderQuote();
}

function renderQuote() {
  const container = $('#quote-items');
  if (!container) return;
  const entries = Object.entries(quote).filter(([id, qty]) => PRODUCTS[id] && qty > 0);
  if (!entries.length) {
    container.innerHTML = '<p class="empty-quote">Ainda não adicionou produtos. Use os cartões acima ou os botões abaixo.</p>';
  } else {
    container.innerHTML = entries.map(([id, quantity]) => {
      const product = PRODUCTS[id];
      return `<div class="quote-line">
        <img src="${product.image}" alt="">
        <div><b>${product.name}</b><small>${quantity} unidade(s)</small></div>
        <button type="button" data-remove="${id}" aria-label="Remover ${product.name}">×</button>
      </div>`;
    }).join('');
    $$('[data-remove]', container).forEach(button => button.addEventListener('click', () => removeFromQuote(button.dataset.remove)));
  }
  const totalUnits = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const count = $('#dock-count');
  if (count) count.textContent = `${totalUnits} ${totalUnits === 1 ? 'produto' : 'produtos'}`;
  $('#quote-dock')?.classList.toggle('visible', totalUnits > 0);
}

function persistQuote() {
  try { localStorage.setItem('aqualifeQuote', JSON.stringify(quote)); } catch (_) {}
}

function loadQuote() {
  try {
    const stored = JSON.parse(localStorage.getItem('aqualifeQuote') || '{}');
    return stored && typeof stored === 'object' ? stored : {};
  } catch (_) { return {}; }
}

function setupFAQ() {
  $$('.faq-item > button').forEach(button => {
    button.addEventListener('click', () => {
      const item = button.closest('.faq-item');
      const open = item.classList.toggle('open');
      button.setAttribute('aria-expanded', String(open));
    });
  });
}

function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
