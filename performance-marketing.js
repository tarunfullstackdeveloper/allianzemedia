const hero = document.querySelector('[data-hero]');
const replay = hero.querySelector('[data-play-animation]');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateMotionPreference() {
  replay.textContent = motionPreference.matches ? 'Play chart animation' : 'Replay chart animation';
  if (motionPreference.matches) hero.classList.remove('is-playing', 'is-replaying');
}

replay.hidden = false;
updateMotionPreference();
motionPreference.addEventListener('change', updateMotionPreference);
if (!motionPreference.matches) hero.classList.add('is-playing');

replay.addEventListener('click', () => {
  hero.classList.remove('is-playing');
  // Flush the previous animation so the bars restart on every click.
  void hero.offsetWidth;
  hero.classList.add('is-playing', 'is-replaying');
});

const goalTabs = document.querySelector('[data-goal-tabs]');
const tabs = Array.from(goalTabs.querySelectorAll('button'));
const panels = tabs.map(tab => document.getElementById(tab.dataset.panel));

function selectGoal(index) {
  tabs.forEach((tab, tabIndex) => {
    const selected = tabIndex === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[tabIndex].hidden = !selected;
  });
}

goalTabs.setAttribute('role', 'tablist');
goalTabs.setAttribute('aria-label', 'Campaign goals');
tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.addEventListener('click', () => selectGoal(index));
});
selectGoal(0);
goalTabs.hidden = false;

goalTabs.addEventListener('keydown', event => {
  const current = tabs.indexOf(event.target);
  const destinations = {
    ArrowLeft: (current + tabs.length - 1) % tabs.length,
    ArrowRight: (current + 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  };
  const next = destinations[event.key];
  if (current === -1 || next === undefined) return;
  event.preventDefault();
  selectGoal(next);
  tabs[next].focus();
});

if ('IntersectionObserver' in window && !motionPreference.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add('is-visible');
      observer.unobserve(target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
}
