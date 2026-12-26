(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 1. Colour by chapter header ---------- */
  const nav = document.querySelector('[data-nav]');
  const bands = [...document.querySelectorAll('[data-chapter-band]')];

  const syncHeaderChapter = () => {
    if (!nav || !bands.length) return;
    const probeY = nav.offsetHeight * 0.65;
    let active = bands[0].dataset.chapterBand;
    for (const band of bands) {
      const rect = band.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        active = band.dataset.chapterBand;
        break;
      }
    }
    if (nav.dataset.chapter !== active) {
      nav.dataset.chapter = active;
    }
  };

  let navQueued = false;
  const onScrollNav = () => {
    if (navQueued) return;
    navQueued = true;
    requestAnimationFrame(() => {
      navQueued = false;
      syncHeaderChapter();
    });
  };
  window.addEventListener('scroll', onScrollNav, { passive: true });
  window.addEventListener('resize', syncHeaderChapter);
  syncHeaderChapter();

  /* ---------- 2. Mobile menu ---------- */
  const toggleBtn = document.querySelector('.site-nav__toggle');
  const mobileMenu = document.getElementById('menu-movil');
  const closeBtn = document.querySelector('.mobile-menu__close');

  if (toggleBtn && mobileMenu && closeBtn) {
    const closeMenu = () => {
      mobileMenu.hidden = true;
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.focus();
    };
    const openMenu = () => {
      mobileMenu.hidden = false;
      toggleBtn.setAttribute('aria-expanded', 'true');
      closeBtn.focus();
    };
    toggleBtn.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', closeMenu);
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.hidden = true;
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileMenu.hidden) closeMenu();
    });
  }

  /* ---------- Quick bar: aparece cuando los botones de la portada salen de pantalla ---------- */
  const quickBar = document.querySelector('[data-quick-bar]');
  const heroActions = document.querySelector('[data-hero-actions]');
  if (quickBar && heroActions) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        quickBar.classList.toggle('is-visible', !entry.isIntersecting);
      }).observe(heroActions);
    } else {
      quickBar.classList.add('is-visible');
    }
  }

  /* ---------- 3. Live Lima 24h status & clock ---------- */
  const statusEl = document.querySelector('[data-lima-status]');
  const clockEl = document.querySelector('[data-lima-clock]');
  const heroStatusEl = document.querySelector('[data-hero-status]');

  const updateLimaTime = () => {
    try {
      const now = new Date();
      const timeText = new Intl.DateTimeFormat('es-PE', {
        timeZone: 'America/Lima',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }).format(now);
      const dayText = new Intl.DateTimeFormat('es-PE', {
        timeZone: 'America/Lima',
        weekday: 'long'
      }).format(now);

      if (statusEl) {
        statusEl.textContent = `Abierto ahora (${dayText}, ${timeText} en Lima): 24 horas, lunes a domingo incluidos feriados.`;
      }
      if (heroStatusEl) {
        heroStatusEl.textContent = `Abierto ahora (${timeText}), también domingos y feriados.`;
      }
      if (clockEl) {
        clockEl.textContent = `${timeText} · Abierto 24 h`;
      }
    } catch (_) {
      /* Fallback text remains in HTML */
    }
  };
  updateLimaTime();
  setInterval(updateLimaTime, 30000);

  /* ---------- 4. Live Thing: Verificador de categoría Reeves + WhatsApp ---------- */
  const categoryBtns = [...document.querySelectorAll('.menu-list__row')];
  const paymentBtns = [...document.querySelectorAll('[data-payment]')];
  const phoneBtns = [...document.querySelectorAll('[data-phone]')];
  const resultTitle = document.querySelector('[data-result-title]');
  const resultNote = document.querySelector('[data-result-note]');
  const waLink = document.querySelector('[data-wa-link]');

  if (categoryBtns.length && resultTitle && resultNote && waLink) {
    let state = {
      category: categoryBtns[0].dataset.category,
      benefit: categoryBtns[0].dataset.benefit,
      note: categoryBtns[0].dataset.note,
      payment: paymentBtns[0] ? paymentBtns[0].dataset.payment : 'Yape',
      phone: phoneBtns[0] ? phoneBtns[0].dataset.phone : '51992926075',
      phoneLabel: phoneBtns[0] ? phoneBtns[0].dataset.phoneLabel : '+51 992 926 075'
    };

    const renderVerifier = () => {
      resultTitle.textContent = `${state.category}: ${state.benefit}`;
      resultNote.textContent = `${state.note} Pago elegido: ${state.payment}. Línea: ${state.phoneLabel}.`;
      const msg = `Hola Reeves Gym, consulto por la categoría ${state.category} (${state.benefit}) en Calle Teodoro Cárdenas 332 y deseo pagar con ${state.payment}.`;
      waLink.href = `https://wa.me/${state.phone}?text=${encodeURIComponent(msg)}`;
    };

    categoryBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        categoryBtns.forEach((item) => {
          const active = item === btn;
          item.classList.toggle('is-selected', active);
          item.setAttribute('aria-selected', String(active));
        });
        state.category = btn.dataset.category;
        state.benefit = btn.dataset.benefit;
        state.note = btn.dataset.note;
        renderVerifier();
      });

      btn.addEventListener('keydown', (e) => {
        let targetIdx = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') targetIdx = (idx + 1) % categoryBtns.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') targetIdx = (idx - 1 + categoryBtns.length) % categoryBtns.length;
        else if (e.key === 'Home') targetIdx = 0;
        else if (e.key === 'End') targetIdx = categoryBtns.length - 1;
        if (targetIdx !== null) {
          e.preventDefault();
          categoryBtns[targetIdx].focus();
          categoryBtns[targetIdx].click();
        }
      });
    });

    paymentBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        paymentBtns.forEach((item) => {
          const active = item === btn;
          item.classList.toggle('is-selected', active);
          item.setAttribute('aria-pressed', String(active));
        });
        state.payment = btn.dataset.payment;
        renderVerifier();
      });
    });

    phoneBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        phoneBtns.forEach((item) => {
          const active = item === btn;
          item.classList.toggle('is-selected', active);
          item.setAttribute('aria-pressed', String(active));
        });
        state.phone = btn.dataset.phone;
        state.phoneLabel = btn.dataset.phoneLabel;
        renderVerifier();
      });
    });

    renderVerifier();
  }

  /* ---------- 5. Step 9 Motion: staggered reveals & heading line rises ---------- */
  const revealEls = [...document.querySelectorAll('[data-reveal]')];
  if (revealEls.length && 'IntersectionObserver' in window && !reducedMotion.matches) {
    const revealIo = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        revealIo.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-in');
      } else {
        revealIo.observe(el);
      }
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  const lineHeadings = [...document.querySelectorAll('[data-lines]')];
  if (lineHeadings.length && 'IntersectionObserver' in window && !reducedMotion.matches) {
    const restore = (el) => {
      if (!el.dataset.text) return;
      el.textContent = el.dataset.text;
      el.classList.remove('is-split', 'is-in');
    };

    const splitHeading = (el) => {
      const text = el.textContent.trim().replace(/\s+/g, ' ');
      el.dataset.text = text;
      el.textContent = '';
      const words = text.split(' ').map((word) => {
        const span = document.createElement('span');
        span.style.display = 'inline-block';
        span.textContent = word;
        el.append(span, ' ');
        return span;
      });
      const lines = [];
      for (const w of words) {
        const last = lines.at(-1);
        if (last && Math.abs(last.top - w.offsetTop) < 4) last.words.push(w.textContent);
        else lines.push({ top: w.offsetTop, words: [w.textContent] });
      }
      el.textContent = '';
      lines.forEach((line, i) => {
        const mask = document.createElement('span');
        const inner = document.createElement('span');
        mask.className = 'line';
        inner.style.setProperty('--i', i);
        inner.textContent = line.words.join(' ');
        mask.append(inner);
        el.append(mask, ' ');
      });
      el.classList.add('is-split');
    };

    const lineIo = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        lineIo.unobserve(entry.target);
        entry.target.classList.add('is-in');
        const lastInner = entry.target.querySelector('.line:last-of-type > span');
        if (lastInner) {
          lastInner.addEventListener('transitionend', () => restore(entry.target), { once: true });
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });

    document.fonts.ready.then(() => {
      lineHeadings.forEach((el) => {
        splitHeading(el);
        lineIo.observe(el);
      });
    });

    let lastW = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      lineHeadings
        .filter((el) => el.matches('.is-split:not(.is-in)'))
        .forEach((el) => {
          lineIo.unobserve(el);
          restore(el);
        });
    });
  }
})();
