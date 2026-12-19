import { useEffect, useRef } from 'react';

type EventMapOf<T> = T extends Window ? WindowEventMap : T extends Document ? DocumentEventMap : never;

// Listens for `type` events on `target`. The listener is registered once per
// target and event type; the latest handler is read from a ref, so passing a
// new handler on each render does not re-register it.
export const useEventListener = <T extends Window | Document, K extends keyof EventMapOf<T> & string>(
  target: T,
  type: K,
  handler: (event: EventMapOf<T>[K]) => void,
) => {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    // The DOM types addEventListener's event as Event for a generic target; EventMapOf<T> names the real type
    const listener = (event: Event) => handlerRef.current(event as EventMapOf<T>[K]);
    target.addEventListener(type, listener);
    return () => {
      target.removeEventListener(type, listener);
    };
  }, [target, type]);
};

const useWindowEvent = <K extends keyof WindowEventMap>(type: K, handler: (event: WindowEventMap[K]) => void) => {
  useEventListener(window, type, handler);
};

export default useWindowEvent;
