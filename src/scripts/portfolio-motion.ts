export function initPortfolioMotion() {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(0.23, 1, 0.32, 1)';
  const restorers: (() => void)[] = [];

  function animateHeading(heading: HTMLElement) {
    const original = heading.innerHTML;
    const label = heading.innerText.replace(/\s+/g, ' ').trim();
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) nodes.push(walker.currentNode as Text);
    heading.setAttribute('aria-label', label);
    for (const node of nodes) {
      const fragment = document.createDocumentFragment();
      for (const word of node.data.split(/(\s+)/)) {
        if (!word.trim()) {
          fragment.append(word);
          continue;
        }
        const span = document.createElement('span');
        span.className = 'motion-word';
        span.setAttribute('aria-hidden', 'true');
        span.textContent = word;
        fragment.append(span);
      }
      node.replaceWith(fragment);
    }
    const animations = [...heading.querySelectorAll('.motion-word')].map((word, index) =>
      word.animate([{ transform: 'translateY(18px)' }, { transform: 'none' }], {
        duration: 700, delay: index * 35, easing, fill: 'backwards',
      }));
    restorers.push(() => {
      animations.forEach(animation => animation.cancel());
      heading.innerHTML = original;
      heading.removeAttribute('aria-label');
    });
  }

  function animateLanguages(languages: Element) {
    const animations = [...languages.querySelectorAll('.language-meter > span')].map((meter, index) =>
      meter.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], {
        duration: 1100, delay: index * 80, easing, fill: 'backwards',
      }));
    restorers.push(() => animations.forEach(animation => animation.cancel()));
  }

  const observer = new IntersectionObserver(entries => {
    if (reducedMotion.matches) return;
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target instanceof HTMLElement && target.matches('h2')) animateHeading(target);
      else animateLanguages(target);
    }
  });
  const sync = () => {
    observer.disconnect();
    for (const restore of restorers.splice(0)) restore();
    if (!reducedMotion.matches) {
      document.querySelectorAll('.section-head h2, .languages').forEach(element => observer.observe(element));
    }
  };
  reducedMotion.addEventListener('change', sync);
  sync();
  return () => {
    reducedMotion.removeEventListener('change', sync);
    observer.disconnect();
    for (const restore of restorers.splice(0)) restore();
  };
}
