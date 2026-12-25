import { useLayoutEffect, useRef, type FocusEvent } from "react";

// Recover focus only when an update removes or hides the control the user was on.
export function useFocusRecovery(getTarget: () => HTMLElement | null) {
  const previous = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const element = previous.current;
    if (!element) return;
    if (element.isConnected && !element.closest("[hidden], [inert]") && !element.matches(":disabled")) return;
    previous.current = null;
    const { activeElement, body } = element.ownerDocument;
    if (activeElement === body || activeElement === element) getTarget()?.focus();
  });

  return {
    onFocusCapture(event: FocusEvent<HTMLElement>) {
      previous.current = event.currentTarget.contains(event.target) ? event.target : null;
    },
    onBlurCapture(event: FocusEvent<HTMLElement>) {
      if (event.target.isConnected) previous.current = null;
    },
  };
}
