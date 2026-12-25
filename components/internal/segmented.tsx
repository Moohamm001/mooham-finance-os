"use client";

import { clsx } from "clsx";
import { ToggleGroup } from "radix-ui";
import { forwardRef, useCallback, type ComponentPropsWithoutRef } from "react";

// Follow the DOM state Radix commits. No extra child or replacement event handler:
// controlled values, empty selections, disabled items and asChild all stay native.
function trackSelection(root: HTMLElement) {
  let last: HTMLElement | undefined;
  let position = "";
  const items = () => Array.from(root.querySelectorAll<HTMLElement>(".rx-toggle-item"))
    .filter(item => item.closest(".rx-toggle-group") === root);
  function update() {
    const selected = items().find(item => item.dataset.state === "on");
    if (!selected || !selected.offsetWidth) {
      delete root.dataset.rxPill;
      last = undefined;
      position = "";
      return;
    }
    const rect = selected.getBoundingClientRect();
    const rail = root.getBoundingClientRect();
    const x = rect.left - rail.left - root.clientLeft + root.scrollLeft;
    const y = rect.top - rail.top - root.clientTop + root.scrollTop;
    const dimensions = [x, y, rect.width, rect.height];
    const key = dimensions.join(",");
    if (key === position && last === selected) return;
    root.dataset.rxPill = last && last !== selected ? "slide" : "still";
    ["x", "y", "width", "height"].forEach((name, i) =>
      root.style.setProperty("--rx-pill-" + name, dimensions[i] + "px"));
    if (root.scrollWidth > root.clientWidth && (rect.left < rail.left || rect.right > rail.right))
      root.scrollLeft += rect.left - rail.left + (rect.width - root.clientWidth) / 2;
    last = selected;
    position = key;
  }
  function fit() {
    // Measure the uncompressed group so a narrow panel adapts even on a wide screen.
    delete root.dataset.compact;
    if (root.scrollWidth > root.clientWidth + 1 && root.dataset.orientation !== "vertical") {
      for (const item of items()) {
        const hasLabel = Array.from(item.childNodes).some(node =>
          node.nodeType === Node.TEXT_NODE ? node.textContent?.trim() :
          node instanceof HTMLElement && !node.matches(".sr-only, [aria-hidden=true]") && node.innerText.trim());
        item.toggleAttribute("data-with-label", hasLabel);
      }
      root.dataset.compact = "";
    }
    update();
  }
  const sizes = new ResizeObserver(fit);
  function observe() {
    sizes.disconnect();
    sizes.observe(root);
    items().forEach(item => sizes.observe(item));
    fit();
  }
  const changes = new MutationObserver(records =>
    records.some(record => record.type === "childList") ? observe() : update());
  changes.observe(root, { subtree: true, childList: true, attributes: true,
    attributeFilter: ["data-state", "dir", "class", "hidden"] });
  observe();
  return () => {
    sizes.disconnect();
    changes.disconnect();
    delete root.dataset.rxPill;
    delete root.dataset.compact;
    for (const prop of ["x", "y", "width", "height"]) root.style.removeProperty("--rx-pill-" + prop);
  };
}

export const GroupRoot = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof ToggleGroup.Root>>(
  function GroupRoot({ className, ...props }, ref) {
    const single = props.type === "single";
    const attach = useCallback((node: HTMLDivElement | null) => {
      if (!node) return;
      const release: unknown = typeof ref === "function" ? ref(node) : undefined;
      if (ref && typeof ref !== "function") ref.current = node;
      const disconnect = single ? trackSelection(node) : undefined;
      return () => {
        disconnect?.();
        if (typeof release === "function") release();
        else if (typeof ref === "function") ref(null);
        else if (ref) ref.current = null;
      };
    }, [ref, single]);
    return <ToggleGroup.Root {...props} ref={attach} className={clsx("rx-toggle-group", className)} />;
  },
);
