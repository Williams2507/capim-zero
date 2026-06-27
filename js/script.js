/* =========================================================
   CAPIM ZERO — script.js
   Funcionalidades:
   1. Menu responsivo (hamburguer)
   2. Scroll reveal (IntersectionObserver)
   3. Calculadora de bodes (elemento-assinatura)
   4. Validação do formulário de contato
   5. Sombra no cabeçalho ao rolar a página
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. MENU RESPONSIVO ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');

  menuToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('is-open');
    menuToggle.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('is-open');
      menuToggle.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- 2. SCROLL REVEAL ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* ---------- 3. CALCULADORA DE BODES ---------- */
  const calcForm = document.getElementById('calcForm');
  const grassBarFill = document.getElementById('grassBarFill');
  const grassLabel = document.getElementById('grassLabel');
  const numGoatsEl = document.getElementById('numGoats');
  const numDaysEl = document.getElementById('numDays');
  const calcCta = document.getElementById('calcCta');
  const areaContatoInput = document.getElementById('areaContato');

  // m² que 1 bode consegue limpar, e dias médios de serviço, por tipo de mato
  const RATIOS = {
    leve:  { m2PorBode: 150, dias: 5  },
    medio: { m2PorBode: 100, dias: 9  },
    denso: { m2PorBode: 60,  dias: 13 }
  };

  // estado inicial da barra: mato 100% intacto
  grassBarFill.style.width = '100%';

  calcForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const area = parseFloat(document.getElementById('area').value);
    const tipoMato = document.getElementById('mato').value;

    if (!area || area <= 0) return;

    const ratio = RATIOS[tipoMato];
    const goats = Math.max(2, Math.ceil(area / ratio.m2PorBode));
    const days = ratio.dias;

    numGoatsEl.textContent = goats;
    numDaysEl.textContent = days;

    // anima a barra de grama "sendo comida"
    grassBarFill.style.width = '100%';
    grassLabel.textContent = 'Mato ainda intacto';
    requestAnimationFrame(() => {
      setTimeout(() => {
        grassBarFill.style.width = '6%';
        grassLabel.textContent = `Estimativa: terreno limpo em ${days} dias`;
      }, 120);
    });

    // pré-preenche o pedido de orçamento
    calcCta.href = `#contato`;
    calcCta.addEventListener('click', () => {
      if (areaContatoInput) areaContatoInput.value = area;
      const mensagem = document.getElementById('mensagem');
      if (mensagem && !mensagem.value) {
        mensagem.value = `Tenho um terreno de ${area} m² com mato ${tipoMato}. Gostaria de um orçamento para aproximadamente ${goats} bodes.`;
      }
    }, { once: true });
  });

  /* ---------- 4. VALIDAÇÃO DO FORMULÁRIO DE CONTATO ---------- */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  const toast = document.getElementById('toast');

  function showError(field, message) {
    const wrap = field.closest('.field');
    wrap.classList.add('has-error');
    wrap.querySelector('.error-msg').textContent = message;
  }
  function clearError(field) {
    const wrap = field.closest('.field');
    wrap.classList.remove('has-error');
    wrap.querySelector('.error-msg').textContent = '';
  }
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    setTimeout(() => toast.classList.remove('is-visible'), 3200);
  }

  function validateField(field) {
    const value = field.value.trim();
    clearError(field);

    if (field.hasAttribute('required') && !value) {
      showError(field, 'Esse campo é obrigatório.');
      return false;
    }
    if (field.type === 'email' && value) {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (!emailOk) { showError(field, 'Digite um e-mail válido.'); return false; }
    }
    if (field.type === 'tel' && value) {
      const digits = value.replace(/\D/g, '');
      if (digits.length < 10) { showError(field, 'Digite um telefone com DDD.'); return false; }
    }
    if (field.type === 'number' && value) {
      if (Number(value) <= 0) { showError(field, 'Informe uma área válida.'); return false; }
    }
    return true;
  }

  if (contactForm) {
    const fields = Array.from(contactForm.querySelectorAll('input, textarea'));

    fields.forEach(field => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.closest('.field').classList.contains('has-error')) validateField(field);
      });
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      fields.forEach(field => { if (!validateField(field)) valid = false; });

      if (!valid) {
        showToast('Verifique os campos destacados.');
        return;
      }

      formSuccess.classList.add('is-visible');
      showToast('Pedido enviado com sucesso!');
      contactForm.reset();
      setTimeout(() => formSuccess.classList.remove('is-visible'), 6000);
    });
  }

  /* ---------- 6. CARROSSEL DE IMAGENS ---------- */
  const track      = document.getElementById('carouselTrack');
  const prevBtn    = document.getElementById('carouselPrev');
  const nextBtn    = document.getElementById('carouselNext');
  const dots       = document.querySelectorAll('.carousel-dot');
  const totalSlides = dots.length;
  let currentSlide  = 0;
  let autoplayTimer;

  function goToSlide(index) {
    currentSlide = (index + totalSlides) % totalSlides;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === currentSlide);
      dot.setAttribute('aria-selected', String(i === currentSlide));
    });
  }

  function startAutoplay() {
    autoplayTimer = setInterval(() => goToSlide(currentSlide + 1), 4500);
  }
  function resetAutoplay() {
    clearInterval(autoplayTimer);
    startAutoplay();
  }

  prevBtn.addEventListener('click', () => { goToSlide(currentSlide - 1); resetAutoplay(); });
  nextBtn.addEventListener('click', () => { goToSlide(currentSlide + 1); resetAutoplay(); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { goToSlide(i); resetAutoplay(); }));

  // Touch/swipe support
  let touchStartX = 0;
  const carousel = document.getElementById('carousel');
  carousel.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) { goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1); resetAutoplay(); }
  });

  startAutoplay();

  /* ---------- CABEÇALHO COM SOMBRA AO ROLAR ---------- */
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    header.style.boxShadow = window.scrollY > 10 ? '0 8px 24px rgba(0,0,0,.25)' : 'none';
  });

});
