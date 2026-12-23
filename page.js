(() => {
  document.addEventListener('DOMContentLoaded', () => {
    // One duplicate keeps the loop seamless while screen readers get one list.
    const platforms = document.querySelector('.platform-logos');
    if (platforms) {
      const duplicate = platforms.cloneNode(true);
      duplicate.setAttribute('aria-hidden', 'true');
      platforms.after(duplicate);
      platforms.parentElement.classList.add('is-looping');
    }

    const wordmark = document.querySelector('.brandname .line');
    if ('IntersectionObserver' in window) {
      const reveal = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        reveal.disconnect();
        wordmark.animate([
          { transform: 'translateY(25%)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 }
        ], { duration: 850, easing: 'ease-out' });
      });
      reveal.observe(wordmark);
    }

    const header = document.querySelector('#header');
    const opener = header.querySelector('button.menu-open');
    const close = header.querySelector('.close-menu');
    const menu = header.querySelector('.header-menu-box');
    const mobile = matchMedia('(max-width: 1024px)');
    function setMenu(open) {
      header.classList.toggle('menu-open', open);
      menu.inert = mobile.matches && !open;
      opener.setAttribute('aria-expanded', String(open));
      if (open) close.focus();
      else if (mobile.matches) opener.focus({preventScroll:true});
    }
    menu.inert = mobile.matches;
    opener.onclick = () => setMenu(true);
    close.onclick = () => setMenu(false);
    mobile.addEventListener('change', () => setMenu(false));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && header.classList.contains('menu-open')) setMenu(false);
    });

    // Reserve the header's space so showing it never changes scroll geometry.
    const spacer = document.createElement('div');
    header.after(spacer);
    let lastY = scrollY;
    window.addEventListener('scroll', () => {
      const y = scrollY;
      if (y === lastY || header.classList.contains('menu-open')) return;
      const show = y > 500 && y < lastY;
      if (show !== header.classList.contains('header-stick')) {
        spacer.style.height = show ? header.offsetHeight + 'px' : '0';
        header.classList.toggle('header-stick', show);
      }
      lastY = y;
    }, {passive:true});
  });
})();

// Keep the progress line and step markers in sync in both scroll directions.
document.addEventListener('DOMContentLoaded', () => {
  const list = document.querySelector('.agency-steps');
  if (!list) return;
  const steps = Array.from(list.children);
  let frame = 0;
  function render() {
    frame = 0;
    const rect = list.getBoundingClientRect();
    const height = window.innerHeight;
    const offset = parseFloat(getComputedStyle(list, '::before').top);
    const revealDelay = height * .1;
    const cursor = height * .78 - revealDelay - offset;
    const progress = (cursor - rect.top) / Math.max(1, rect.height - offset);
    // Use layout positions so the animated translation cannot shift the trigger.
    const positions = steps.map(step => {
      const top = rect.top + step.offsetTop;
      return {top, bottom: top + step.offsetHeight};
    });
    list.style.setProperty('--progress', Math.max(0, Math.min(1, progress)));
    positions.forEach(({top, bottom}, index) => {
      const step = steps[index];
      step.classList.toggle('is-reached', top <= cursor);
      step.classList.toggle('is-upcoming', top >= height - revealDelay);
      step.classList.toggle('is-past', bottom < height * .18);
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  render();
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      window.addEventListener('scroll', schedule, {passive: true});
    } else {
      window.removeEventListener('scroll', schedule);
    }
    schedule();
  }, {rootMargin: '200px'});
  observer.observe(list);
  window.addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(list);
});

// FAQ search covers all categories. Filters narrow the list and clear the search.
document.addEventListener('DOMContentLoaded', () => {
  const faq = document.querySelector('.lrr-faq');
  if (!faq) return;
  const search = faq.querySelector('.faq-search');
  const filters = faq.querySelectorAll('.faq-tab');
  const groups = faq.querySelectorAll('.faq-group');
  const status = faq.querySelector('.faq-status');

  function showQuestions(category) {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    filters.forEach(button => {
      button.setAttribute('aria-pressed', String(category === button.dataset.category));
    });
    groups.forEach(group => {
      const selected = category === 'all' || group.dataset.group === category;
      let visible = 0;
      group.querySelectorAll('.faq-item').forEach(item => {
        item.hidden = !selected || !item.textContent.toLowerCase().includes(query);
        if (item.hidden) item.open = false;
        else visible++;
      });
      group.hidden = visible === 0;
      count += visible;
    });
    status.textContent = count === 0 ? 'No matching questions. Try another search or contact our team.'
      : '';
  }

  filters.forEach(button => button.addEventListener('click', () => {
    search.value = '';
    showQuestions(button.dataset.category);
  }));
  search.addEventListener('input', () => showQuestions('all'));
  faq.querySelector('.faq-tools').hidden = false;
  showQuestions('all');
});

// Reveal the studio photo on entry, then let it move behind the copy.
document.addEventListener('DOMContentLoaded', () => {
  const backdrop = document.querySelector('.why-backdrop');
  if (!backdrop) return;

  let frame = 0;
  function renderBackdrop() {
    frame = 0;
    const {top, height} = backdrop.getBoundingClientRect();
    const viewport = window.innerHeight;
    const progress = Math.max(0, Math.min(1, (viewport - top) / (viewport + height)));
    const crop = Math.max(0, 1 - progress * 2);
    // Limit travel to the image overhang and the part outside the viewport.
    const travel = Math.min(300, height * .4);
    // On tall phones, keep moving while the entire photo is in view.
    const overhang = height * .09;
    const visibleFraction = (viewport - height) / (viewport + height);
    const limit = visibleFraction > 0 ? Math.min(travel, overhang / visibleFraction) : travel;
    const shift = (2 * progress - 1) * limit;

    backdrop.style.setProperty('--crop-x', (crop * 25) + '%');
    backdrop.style.setProperty('--crop-y', (crop * 10) + '%');
    backdrop.style.setProperty('--curve', (crop * 4) + '%');
    backdrop.style.setProperty('--shift', shift + 'px');
  }

  function scheduleBackdrop() {
    if (!frame) frame = requestAnimationFrame(renderBackdrop);
  }

  renderBackdrop();
  const visibility = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      window.addEventListener('scroll', scheduleBackdrop, { passive: true });
    } else {
      window.removeEventListener('scroll', scheduleBackdrop);
    }
    scheduleBackdrop();
  }, { rootMargin: '180px' });
  visibility.observe(backdrop);
  new ResizeObserver(scheduleBackdrop).observe(backdrop);
  window.addEventListener('resize', scheduleBackdrop);
});

// The wrappers stay in place so the reveal never changes its own scroll trigger.
document.addEventListener('DOMContentLoaded', () => {
  const link = document.querySelector('.process-connect');
  if (!link) return;
  const parts = Array.from(link.children);
  const mobile = matchMedia('(max-width: 640px)');
  let frame = 0;
  function update() {
    frame = 0;
    const range = innerHeight * (mobile.matches ? .3 : .4);
    const positions = parts.map(part => part.getBoundingClientRect().top);
    positions.forEach((top, i) => {
      const t = Math.min(1, Math.max(0, (innerHeight - top) / range));
      const eased = t < .5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3;
      parts[i].style.setProperty('--reveal', eased);
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  update();
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) window.addEventListener('scroll', schedule, { passive:true });
    else window.removeEventListener('scroll', schedule);
    schedule();
  }, {rootMargin: '150px'}).observe(link);
  window.addEventListener('resize', schedule);
});
