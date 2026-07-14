(() => {
  const root = document.documentElement;
  const progress = document.querySelector('.progress span');
  const glow = document.querySelector('.cursor-glow');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? window.scrollY / max : 0;
    if (progress) progress.style.transform = `scaleX(${value})`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  if (glow && !reduceMotion && matchMedia('(pointer:fine)').matches) {
    window.addEventListener('pointermove', (event) => {
      glow.animate({ transform: `translate(${event.clientX - 220}px, ${event.clientY - 220}px)` }, { duration: 900, fill: 'forwards' });
    }, { passive: true });
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!open));
      mobileNav.setAttribute('aria-hidden', String(open));
      document.body.classList.toggle('nav-open', !open);
    });
    mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileNav.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('nav-open');
    }));
  }

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    reveals.forEach((element, index) => {
      element.style.setProperty('--delay', `${Math.min(index % 4, 3) * 55}ms`);
      observer.observe(element);
    });
  } else {
    reveals.forEach(element => element.classList.add('in-view'));
  }

  const time = document.querySelector('#local-time');
  if (time) {
    const tick = () => {
      time.textContent = new Intl.DateTimeFormat('en', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
    };
    tick();
    setInterval(tick, 30000);
  }

  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  const chips = [...document.querySelectorAll('.chip[data-filter]')];
  const items = [...document.querySelectorAll('.menu-item')];
  const search = document.querySelector('#menu-search');
  const count = document.querySelector('#visible-count');
  const empty = document.querySelector('.empty-state');
  const reset = document.querySelector('#reset-menu');

  if (chips.length && items.length) {
    let currentFilter = 'popular';
    const applyFilters = () => {
      const query = (search?.value || '').trim().toLowerCase();
      let visible = 0;
      items.forEach(item => {
        const categories = (item.dataset.category || '').split(' ');
        const matchesCategory = currentFilter === 'all' || categories.includes(currentFilter);
        const matchesSearch = !query || (item.dataset.name || '').includes(query) || item.textContent.toLowerCase().includes(query);
        const show = matchesCategory && matchesSearch;
        item.hidden = !show;
        if (show) visible += 1;
      });
      if (count) count.textContent = String(visible);
      if (empty) empty.hidden = visible !== 0;
    };

    chips.forEach(chip => chip.addEventListener('click', () => {
      currentFilter = chip.dataset.filter || 'all';
      chips.forEach(item => item.classList.toggle('active', item === chip));
      applyFilters();
    }));
    search?.addEventListener('input', () => {
      if (search.value.trim()) {
        currentFilter = 'all';
        chips.forEach(chip => chip.classList.toggle('active', chip.dataset.filter === 'all'));
      }
      applyFilters();
    });
    reset?.addEventListener('click', () => {
      currentFilter = 'all';
      if (search) search.value = '';
      chips.forEach(chip => chip.classList.toggle('active', chip.dataset.filter === 'all'));
      applyFilters();
    });
    applyFilters();
  }

  root.classList.add('ready');
})();
