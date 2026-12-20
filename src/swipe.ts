export function enableItemSwipe(
  row: HTMLLIElement,
  toggle: HTMLButtonElement,
  remove: () => void,
  openActions: () => void,
) {
  let start: { id: number; x: number; y: number } | undefined;
  let swiping = false;
  let ignoreTap = false;

  toggle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    ignoreTap = false;
    if (event.pointerType === 'mouse') return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });

  toggle.addEventListener('pointermove', event => {
    if (event.pointerId !== start?.id) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (!swiping) {
      if (Math.max(Math.abs(x), Math.abs(y)) < 10) return;
      if (Math.abs(x) <= Math.abs(y) * 1.5) {
        start = undefined;
        return;
      }
      swiping = true;
      ignoreTap = true;
      toggle.setPointerCapture(event.pointerId);
    }
    row.dataset.swipe = x < 0 ? 'delete' : 'actions';
    row.style.setProperty('--swipe-offset', `${Math.max(-120, Math.min(120, x))}px`);
  });

  // Claim horizontal touch movement so it doesn't suppress the next tap as a scroll gesture.
  toggle.addEventListener('touchmove', event => {
    if (swiping && event.touches.length === 1 && event.cancelable) event.preventDefault();
  }, { passive: false });

  function finish(event: PointerEvent) {
    if (event.pointerId !== start?.id) return;
    const x = event.clientX - start.x;
    const threshold = Math.min(100, row.clientWidth * 0.3);
    const activate = event.type === 'pointerup' && swiping && Math.abs(x) >= threshold;
    start = undefined;
    swiping = false;
    delete row.dataset.swipe;
    row.style.removeProperty('--swipe-offset');
    if (activate) {
      // Let the browser finish dispatching the touch before removing or covering its target.
      requestAnimationFrame(() => {
        if (!row.isConnected) return;
        if (x < 0) remove();
        else openActions();
      });
    }
  }

  toggle.addEventListener('pointerup', finish);
  toggle.addEventListener('pointercancel', finish);
  toggle.addEventListener('lostpointercapture', event => {
    if (event.target === toggle) finish(event);
  });
  toggle.addEventListener('click', event => {
    if (ignoreTap && event.detail) event.stopImmediatePropagation();
  }, { capture: true });
}
