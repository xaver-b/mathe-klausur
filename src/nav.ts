// Aufräumen beim Seitenwechsel (Timer, Tastatur-Listener usw.).
let cleanup: (() => void) | null = null;
export function onLeave(fn: () => void) {
  const prev = cleanup;
  cleanup = () => {
    prev?.();
    fn();
  };
}
export function leave() {
  cleanup?.();
  cleanup = null;
}
