interface Drag {
  row: HTMLLIElement;
  originalNext: Element | null;
  otherRows: Element[];
  pointerId: number;
  startY: number;
  y: number;
  offsetY: number;
  height: number;
  preview: HTMLLIElement | null;
}

export function enableReordering(
  rows: HTMLUListElement,
  scroller: HTMLElement,
  move: (id: string, position: number) => void,
): () => void {
  let drag: Drag | undefined;
  let frame = 0;

  function arrange(current: Drag) {
    const top = current.y - current.offsetY;
    const center = top + current.height / 2;
    current.preview!.style.transform = `translateY(${top}px)`;
    const next = current.otherRows.find(row => {
      const rect = row.getBoundingClientRect();
      return center < rect.top + rect.height / 2;
    }) ?? null;
    if (current.row.nextElementSibling !== next) rows.insertBefore(current.row, next);
  }

  function autoScroll() {
    if (!drag?.preview) return;
    const { top, bottom } = scroller.getBoundingClientRect();
    const edge = Math.min(65, (bottom - top) / 3);
    const towardTop = Math.max(0, top + edge - drag.y);
    const towardBottom = Math.max(0, drag.y - (bottom - edge));
    const speed = Math.min(18, (towardTop + towardBottom) / 4);
    const before = scroller.scrollTop;
    if (speed) scroller.scrollTop += towardTop ? -speed : speed;
    if (scroller.scrollTop !== before) arrange(drag);
    frame = requestAnimationFrame(autoScroll);
  }

  function finish(drop: boolean) {
    if (!drag) return;
    const current = drag;
    drag = undefined;
    cancelAnimationFrame(frame);
    if (rows.hasPointerCapture(current.pointerId)) rows.releasePointerCapture(current.pointerId);
    if (!current.preview) return;

    current.preview.remove();
    current.row.classList.remove('drag-placeholder');
    rows.classList.remove('drag-active');
    if (drop) move(current.row.dataset.itemId!, Array.from(rows.children).indexOf(current.row));
    else rows.insertBefore(current.row, current.originalNext);
  }

  rows.addEventListener('pointerdown', event => {
    const handle = (event.target as Element).closest('.drag-handle');
    if (!handle || !event.isPrimary || event.button !== 0 || drag) return;
    const row = handle.closest<HTMLLIElement>('.item-row')!;
    const rect = row.getBoundingClientRect();
    drag = {
      row, originalNext: row.nextElementSibling,
      otherRows: Array.from(rows.children).filter(entry => entry !== row),
      pointerId: event.pointerId,
      startY: event.clientY, y: event.clientY,
      offsetY: event.clientY - rect.top, height: rect.height, preview: null,
    };
  });

  rows.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    drag.y = event.clientY;
    if (!drag.preview) {
      if (Math.abs(drag.y - drag.startY) < 5) return;
      rows.setPointerCapture(event.pointerId);
      const rect = drag.row.getBoundingClientRect();
      const preview = drag.row.cloneNode(true) as HTMLLIElement;
      preview.inert = true;
      preview.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      preview.classList.add('drag-preview');
      if (rows.closest('.completed')) preview.classList.add('drag-preview-completed');
      preview.style.left = `${rect.left}px`;
      preview.style.width = `${rect.width}px`;
      document.body.append(preview);
      drag.preview = preview;
      drag.row.classList.add('drag-placeholder');
      rows.classList.add('drag-active');
      frame = requestAnimationFrame(autoScroll);
    }
    arrange(drag);
  });

  rows.addEventListener('pointerup', event => {
    if (drag?.pointerId === event.pointerId) finish(true);
  });
  rows.addEventListener('pointercancel', event => {
    if (drag?.pointerId === event.pointerId) finish(false);
  });
  rows.addEventListener('lostpointercapture', event => {
    if (event.target === rows && drag?.pointerId === event.pointerId) finish(false);
  });
  rows.addEventListener('pointerleave', event => {
    if (drag?.pointerId === event.pointerId && !drag.preview) finish(false);
  });

  return () => finish(false);
}
