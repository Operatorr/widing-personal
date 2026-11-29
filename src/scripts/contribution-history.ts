import { initContributionTooltip } from './contribution-tooltip';

export function initContributionHistory() {
  let disposeTooltip = initContributionTooltip();
  const section = document.querySelector<HTMLElement>('#contributions[data-inline-years]');
  if (!section) return disposeTooltip;

  const links = [...section.querySelectorAll<HTMLAnchorElement>('a[data-year]')];
  const calendar = section.querySelector<HTMLElement>('.calendar-area')!;
  const announcement = section.querySelector('#year-announcement')!;
  let activePanel = calendar.querySelector<HTMLElement>('[data-panel]')!;
  const panels = new Map([[activePanel.dataset.panel!, activePanel]]);
  const events = new AbortController();
  let pending: AbortController | undefined;

  async function selectYear(link: HTMLAnchorElement, updateUrl: boolean) {
    const year = link.dataset.year!;
    pending?.abort();
    pending = undefined;
    let panel = panels.get(year);

    if (!panel) {
      const request = new AbortController();
      pending = request;
      announcement.textContent = `Loading daily commit history for ${year}.`;
      calendar.setAttribute('aria-busy', 'true');
      try {
        const response = await fetch(link.href, { signal: request.signal });
        if (!response.ok) throw new Error(`Calendar request failed (${response.status})`);
        const template = document.createElement('template');
        template.innerHTML = await response.text();
        if (request.signal.aborted) return;
        panel = template.content.querySelector<HTMLElement>(`[data-panel="${year}"]`) ?? undefined;
        if (!panel) throw new Error('Calendar was missing from the response');
        panels.set(year, panel);
      } catch {
        if (!request.signal.aborted) location.assign(link.href);
        return;
      } finally {
        if (pending === request) {
          pending = undefined;
          calendar.removeAttribute('aria-busy');
        }
      }
    } else {
      calendar.removeAttribute('aria-busy');
    }

    if (panel !== activePanel) {
      disposeTooltip();
      calendar.replaceChildren(panel);
      activePanel = panel;
      disposeTooltip = initContributionTooltip();
      for (const item of links) {
        item.classList.toggle('selected', item === link);
        if (item === link) item.setAttribute('aria-current', 'true');
        else item.removeAttribute('aria-current');
      }
    }
    announcement.textContent = `Showing daily commit history for ${year}.`;
    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set('year', year);
      history.replaceState(null, '', url);
    }
  }

  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      void selectYear(link, true);
    }, { signal: events.signal });
  }
  const requestedYear = new URLSearchParams(location.search).get('year');
  const link = links.find(item => item.dataset.year === requestedYear);
  if (link) void selectYear(link, false);

  return () => {
    events.abort();
    pending?.abort();
    calendar.removeAttribute('aria-busy');
    disposeTooltip();
  };
}
