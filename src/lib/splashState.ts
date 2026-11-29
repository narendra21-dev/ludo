// Tiny store so screens can react to "the animated splash is finishing".
type Listener = () => void;
let done = false;
const listeners = new Set<Listener>();

export const isSplashDone = () => done;
export const markSplashDone = () => {
  done = true;
  listeners.forEach((f) => f());
  listeners.clear();
};
export const onSplashDone = (f: Listener) => {
  if (done) { f(); return () => {}; }
  listeners.add(f);
  return () => { listeners.delete(f); };
};
