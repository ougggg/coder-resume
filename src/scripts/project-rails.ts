/** Data-driven project selection and geometry-based node connections. */
function initializeProjectRails() {
  const rails = [...document.querySelectorAll<HTMLElement>('[data-node-rail]')];
  let frame: number | null = null;

  const drawRails = () => {
    frame = null;
    rails.forEach(rail => {
      const svg = rail.querySelector<SVGSVGElement>('svg[data-node-lines]');
      if (!svg) return;
      // Clear the previous SVG extent before measuring a rail that may have shrunk.
      svg.style.width = '0px';
      svg.style.height = '0px';
      const width = Math.max(rail.clientWidth, rail.scrollWidth);
      const height = Math.max(rail.clientHeight, rail.scrollHeight);
      const bounds = rail.getBoundingClientRect();
      const points = [...rail.querySelectorAll<HTMLElement>('[data-node-point]')]
        .filter(point => point.getClientRects().length > 0)
        .map(point => {
          const rect = point.getBoundingClientRect();
          return {
            x: rect.left + rect.width / 2 - bounds.left + rail.scrollLeft - rail.clientLeft,
            y: rect.top + rect.height / 2 - bounds.top + rail.scrollTop - rail.clientTop,
          };
        });
      svg.setAttribute('viewBox', `0 0 ${Math.max(width, 1)} ${Math.max(height, 1)}`);
      svg.setAttribute('width', String(width));
      svg.setAttribute('height', String(height));
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      svg.style.width = `${width}px`;
      svg.style.height = `${height}px`;
      let path = svg.querySelector<SVGPathElement>('[data-node-path]');
      if (!path) {
        path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('data-node-path', '');
        path.setAttribute('fill', 'none');
        path.setAttribute('vector-effect', 'non-scaling-stroke');
        svg.append(path);
      }
      path.setAttribute('d', points.length < 2 ? '' : points.map((point, index) =>
        `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' '));
    });
  };
  const schedule = () => {
    if (frame === null) frame = window.requestAnimationFrame(drawRails);
  };

  const keepSelectorInView = (selector: HTMLElement) => {
    const rail = selector.closest<HTMLElement>('[data-node-rail]');
    if (!rail || rail.scrollWidth <= rail.clientWidth) return;
    const bounds = rail.getBoundingClientRect();
    const rect = selector.getBoundingClientRect();
    let left = rail.scrollLeft;
    if (rect.left < bounds.left + 12) left += rect.left - bounds.left - 12;
    else if (rect.right > bounds.right - 12) left += rect.right - bounds.right + 12;
    if (left === rail.scrollLeft) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollTo({
      left,
      behavior: reduced || document.body.classList.contains('is-paused') ? 'auto' : 'smooth',
    });
  };

  document.querySelectorAll<HTMLElement>('[data-project-showcase]').forEach((root, rootIndex) => {
    const selectors = [...root.querySelectorAll<HTMLElement>('[data-project-select]')];
    const panels = selectors.map(selector => root.querySelector<HTMLElement>(
      `[data-project-panel="${CSS.escape(selector.dataset.projectSelect || '')}"]`));
    const tablist = root.querySelector<HTMLElement>('[data-project-tabs]');
    if (!selectors.length || panels.some(panel => !panel) || !tablist) return;
    const validPanels = panels as HTMLElement[];
    const techGroups = [...document.querySelectorAll<HTMLElement>('[data-hero-tech-group]')];

    tablist.setAttribute('role', 'tablist');
    selectors.forEach((selector, index) => {
      selector.id ||= `project-tab-${rootIndex}-${index}`;
      selector.setAttribute('role', 'tab');
      selector.setAttribute('aria-controls', validPanels[index].id);
      validPanels[index].setAttribute('role', 'tabpanel');
      validPanels[index].setAttribute('aria-labelledby', selector.id);
    });
    const select = (index: number, focus = false) => {
      const id = selectors[index].dataset.projectSelect;
      selectors.forEach((selector, current) => {
        selector.setAttribute('aria-selected', String(current === index));
        selector.tabIndex = current === index ? 0 : -1;
        validPanels[current].hidden = current !== index;
      });
      techGroups.forEach(group => {
        group.hidden = group.dataset.heroTechGroup !== id;
      });
      if (focus) selectors[index].focus({ preventScroll: true });
      schedule();
    };
    const hashIndex = () => {
      let hash = '';
      try { hash = decodeURIComponent(window.location.hash.slice(1)); } catch { return -1; }
      return validPanels.findIndex(panel => panel.id === hash);
    };
    selectors.forEach((selector, index) => {
      selector.addEventListener('click', event => {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        select(index);
        keepSelectorInView(selector);
      }, { capture: true });
      selector.addEventListener('keydown', event => {
        let next: number | undefined;
        if (event.key === 'ArrowRight') next = (index + 1) % selectors.length;
        if (event.key === 'ArrowLeft') next = (index + selectors.length - 1) % selectors.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = selectors.length - 1;
        if (event.key === ' ') next = index;
        if (next === undefined) return;
        event.preventDefault();
        select(next, true);
        keepSelectorInView(selectors[next]);
      });
    });
    const initial = hashIndex();
    select(initial < 0 ? 0 : initial);
    root.classList.add('is-enhanced');
    window.addEventListener('hashchange', () => {
      const index = hashIndex();
      if (index < 0) return;
      const wasHidden = validPanels[index].hidden;
      select(index);
      if (wasHidden) validPanels[index].scrollIntoView({ block: 'start', behavior: 'auto' });
    });
  });

  rails.forEach(rail => rail.addEventListener('scroll', schedule, { passive: true }));
  window.addEventListener('resize', schedule, { passive: true });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(schedule);
    rails.forEach(rail => {
      observer.observe(rail);
      rail.querySelectorAll('[data-node-point]').forEach(point => observer.observe(point));
    });
  }
  if (document.fonts) {
    void document.fonts.ready.then(schedule);
    document.fonts.addEventListener('loadingdone', schedule);
  }
  schedule();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeProjectRails, { once: true });
} else {
  initializeProjectRails();
}

export {};
