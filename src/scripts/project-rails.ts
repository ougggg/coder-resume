/** Native chapter navigation and geometry-based hero node connections. */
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

  const chapters = [...document.querySelectorAll<HTMLElement>('[data-case-study]')];
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-case-link]')];
  let currentCase = '';
  let navigationFrame: number | null = null;
  const updateChapter = () => {
    navigationFrame = null;
    const readingLine = (document.querySelector<HTMLElement>('.navbar')?.offsetHeight || 80) + 100;
    let current = chapters[0]?.dataset.caseStudy;
    chapters.forEach(chapter => {
      if (chapter.getBoundingClientRect().top <= readingLine) current = chapter.dataset.caseStudy;
    });
    if (!current || current === currentCase) return;
    currentCase = current;
    links.forEach(link => {
      if (link.dataset.caseLink === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  const scheduleNavigation = () => {
    if (navigationFrame === null) navigationFrame = window.requestAnimationFrame(updateChapter);
  };
  window.addEventListener('scroll', scheduleNavigation, { passive: true });
  window.addEventListener('resize', scheduleNavigation, { passive: true });
  window.addEventListener('hashchange', scheduleNavigation);
  scheduleNavigation();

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
