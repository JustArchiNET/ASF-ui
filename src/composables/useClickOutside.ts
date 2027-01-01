import useEventListener from './useEventListener';

/** Calls back for every click that is not inside of an element matching the selector. */
export default function useClickOutside(selector: string, callback: () => void) {
  useEventListener('click', (event) => {
    // Unlike the target, the path still contains all parents if the click replaced the clicked element
    const isInside = event.composedPath().some(target => target instanceof Element && target.matches(selector));
    if (!isInside) callback();
  });
}
