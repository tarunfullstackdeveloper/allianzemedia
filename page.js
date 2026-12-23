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
    const cursor = height * .78 - offset;
    const progress = (cursor - rect.top) / Math.max(1, rect.height - offset);
    const positions = steps.map(step => step.getBoundingClientRect());
    list.style.setProperty('--progress', Math.max(0, Math.min(1, progress)));
    positions.forEach(({top, bottom}, index) => {
      const step = steps[index];
      step.classList.toggle('is-reached', top <= cursor);
      step.classList.toggle('is-upcoming', top >= height);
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
