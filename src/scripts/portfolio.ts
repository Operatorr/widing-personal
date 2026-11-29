import { initContributionHistory } from './contribution-history';
import { initPhotoGallery } from './photo-gallery';
import { initPortfolioMotion } from './portfolio-motion';
import { initProjectCardLayout } from './project-card-layout';

export function initPortfolio() {
  const cleanups = [
    initContributionHistory(),
    initPhotoGallery(),
    initProjectCardLayout(),
    initPortfolioMotion(),
  ];
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    cleanups.forEach(cleanup => cleanup());
    window.removeEventListener('pagehide', onPageHide);
    document.removeEventListener('astro:before-swap', dispose);
  };
  const onPageHide = (event: PageTransitionEvent) => {
    dispose();
    if (event.persisted) window.addEventListener('pageshow', initPortfolio, { once: true });
  };
  window.addEventListener('pagehide', onPageHide, { once: true });
  document.addEventListener('astro:before-swap', dispose, { once: true });
}
