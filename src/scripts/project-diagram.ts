/** Recompute edges on content/viewport changes; no continuous render loop. */
function initializeProjectDiagrams() {
  document.querySelectorAll<HTMLElement>('[data-system-diagram]').forEach(root => {
    const canvas = root.querySelector<HTMLElement>('[data-diagram-canvas]');
    const svg = canvas?.querySelector<SVGSVGElement>('.diagram-connections');
    if (!canvas || !svg) return;
    const nodes = [...root.querySelectorAll<HTMLElement>('[data-diagram-node]')];
    const edges = [...svg.querySelectorAll<SVGPathElement>('[data-diagram-edge]')];
    const controls = [...root.querySelectorAll<HTMLButtonElement>('[data-diagram-thread]')];
    const descriptions = [...root.querySelectorAll<HTMLElement>('[data-diagram-description]')];
    let frame: number | undefined;

    const draw = () => {
      frame = undefined;
      const bounds = canvas.getBoundingClientRect();
      svg.setAttribute('viewBox', `0 0 ${Math.max(1, bounds.width)} ${Math.max(1, bounds.height)}`);
      svg.setAttribute('width', String(bounds.width));
      svg.setAttribute('height', String(bounds.height));
      const stream = root.classList.contains('project-diagram--streams');
      edges.forEach(edge => {
        const start = nodes.find(node => node.dataset.diagramNode === edge.dataset.from)?.getBoundingClientRect();
        const end = nodes.find(node => node.dataset.diagramNode === edge.dataset.to)?.getBoundingClientRect();
        if (!start || !end) return;
        const sameRow = Math.abs(start.top - end.top) < 10;
        if (sameRow) {
          const rightward = start.left < end.left;
          const x1 = (rightward ? start.right : start.left) - bounds.left;
          const y1 = start.top + start.height / 2 - bounds.top;
          const x2 = (rightward ? end.left : end.right) - bounds.left;
          const y2 = end.top + end.height / 2 - bounds.top;
          const middle = (x1 + x2) / 2;
          edge.setAttribute('d', `M${x1},${y1} C${middle},${y1} ${middle},${y2} ${x2},${y2}`);
        } else {
          const x1 = start.left + start.width / 2 - bounds.left;
          const y1 = start.bottom - bounds.top;
          const x2 = end.left + end.width / 2 - bounds.left;
          const y2 = end.top - bounds.top;
          const middle = stream ? y1 + (y2 - y1) / 2 : Math.max(y1 + 8, (y1 + y2) / 2);
          edge.setAttribute('d', `M${x1},${y1} C${x1},${middle} ${x2},${middle} ${x2},${y2}`);
        }
      });
    };
    const schedule = () => { if (frame === undefined) frame = window.requestAnimationFrame(draw); };
    const select = (control: HTMLButtonElement) => {
      const active = new Set((control.dataset.diagramNodes || '').split(' '));
      controls.forEach(button => button.setAttribute('aria-pressed', String(button === control)));
      nodes.forEach(node => node.classList.toggle('is-focused', active.has(node.dataset.diagramNode || '')));
      edges.forEach(edge => edge.classList.toggle('is-focused', active.has(edge.dataset.from || '') && active.has(edge.dataset.to || '')));
      descriptions.forEach(description => { description.hidden = description.dataset.diagramDescription !== control.dataset.diagramThread; });
      schedule();
    };
    controls.forEach((control, index) => {
      control.addEventListener('click', () => select(control));
      control.addEventListener('keydown', event => {
        let next: number | undefined;
        if (event.key === 'ArrowRight') next = (index + 1) % controls.length;
        if (event.key === 'ArrowLeft') next = (index + controls.length - 1) % controls.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = controls.length - 1;
        if (next === undefined) return;
        event.preventDefault();
        controls[next].focus({ preventScroll: true });
        select(controls[next]);
      });
    });
    if (controls[0]) select(controls[0]);
    root.classList.add('is-enhanced');
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(schedule);
      observer.observe(canvas);
      nodes.forEach(node => observer.observe(node));
    }
    window.addEventListener('resize', schedule, { passive: true });
    void document.fonts?.ready.then(schedule);
    document.fonts?.addEventListener('loadingdone', schedule);
    schedule();
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeProjectDiagrams, { once: true });
else initializeProjectDiagrams();

export {};
