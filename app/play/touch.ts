// Small drifts while lifting a finger should count as a tap.
export const tapSlop = 16;

// Pointer capture keeps small slips on the original toy, but lets a child
// change their mind by dragging away before lifting their finger.
export function releasedOnToy(x: number, y: number, box: Pick<DOMRect, "left" | "right" | "top" | "bottom">) {
  return (
    x >= box.left - tapSlop && x <= box.right + tapSlop && y >= box.top - tapSlop && y <= box.bottom + tapSlop
  );
}

export function pageSwipe(dx: number, dy: number, startedOnTarget: boolean) {
  return !startedOnTarget && Math.abs(dx) >= 72 && Math.abs(dx) > 1.45 * Math.abs(dy);
}
