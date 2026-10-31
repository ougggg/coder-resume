/** Keep native fragment navigation useful when supporting content is collapsed. */
function initializeReadingPath() {
  const resolveTarget = (hash: string): HTMLElement | null => {
    if (!hash || hash === '#') return null;
    try {
      return document.getElementById(decodeURIComponent(hash.slice(1)));
    } catch {
      return null;
    }
  };

  const reveal = (target: HTMLElement, expandProject = false): boolean => {
    const ancestors: HTMLDetailsElement[] = [];
    let element: HTMLElement | null = target;
    while (element) {
      if (element instanceof HTMLDetailsElement) ancestors.unshift(element);
      element = element.parentElement;
    }
    let changed = false;
    ancestors.forEach(details => {
      if (!details.open) {
        details.open = true;
        changed = true;
      }
    });

    const project = target.closest<HTMLElement>('.project-card');
    const isProjectHeading = project?.getAttribute('aria-labelledby') === target.id;
    if (project && (expandProject || isProjectHeading)) {
      const implementation = project.querySelector<HTMLDetailsElement>('.project-disclosure');
      if (implementation && !implementation.open) {
        implementation.open = true;
        changed = true;
      }
    }
    return changed;
  };

  const scrollAfterReveal = (target: HTMLElement, event?: MouseEvent) => {
    // Existing tab handlers may reveal their panel later in the same event.
    // Leave prevented tab clicks alone so switching tabs never scrolls the page.
    window.requestAnimationFrame(() => {
      if (event?.defaultPrevented || !target.isConnected) return;
      target.scrollIntoView({ block: 'start', behavior: 'auto' });
    });
  };

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
    if (!anchor) return;
    const target = resolveTarget(anchor.getAttribute('href') || '');
    if (!target) return;
    const wasHidden = !!target.closest('[hidden]');
    const changed = reveal(target, anchor.hasAttribute('data-open-project'));
    if (changed || wasHidden) scrollAfterReveal(target, event);
  }, { capture: true });

  const revealHash = () => {
    const target = resolveTarget(window.location.hash);
    if (!target) return;
    const belongsToReadingSection = !!target.closest('[data-reading-disclosure]');
    if (reveal(target) || belongsToReadingSection) scrollAfterReveal(target);
  };
  window.addEventListener('hashchange', revealHash);
  revealHash();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeReadingPath, { once: true });
} else {
  initializeReadingPath();
}

export {};
