"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Tabs as RadixTabs } from "./internal/primitives";
import { useFocusRecovery } from "./internal/use-focus-recovery";

type TabViewProps<T extends string> = {
  label: string;
  items: readonly { value: T; label: ReactNode; content: ReactNode }[];
} & (
  | { value: T; onValueChange: (value: T) => void }
  | { value?: never; onValueChange?: never }
);

export function TabView<T extends string>({ label, items, value, onValueChange }: TabViewProps<T>) {
  const [selected, setSelected] = useState<T>();
  const active = items.find(item => item.value === (value ?? selected)) ?? items[0];
  const activeTab = useRef<HTMLButtonElement>(null);
  const focusProps = useFocusRecovery(() => activeTab.current);

  useLayoutEffect(() => {
    const tab = activeTab.current;
    const list = tab?.parentElement;
    if (!tab || !list) return;
    // Keep the active tab in view when the list narrows, including at high zoom.
    const reveal = () => {
      list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2 });
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(list);
    observer.observe(tab);
    return () => observer.disconnect();
  }, [active?.value]);

  if (!active) return null;

  return (
    <RadixTabs.Root
      {...focusProps}
      className="min-w-0"
      value={active.value}
      onValueChange={next => {
        const item = items.find(item => item.value === next);
        if (item) (onValueChange ?? setSelected)(item.value);
      }}
    >
      <RadixTabs.List aria-label={label}>
        {items.map(item => (
          <RadixTabs.Trigger
            key={item.value}
            value={item.value}
            ref={item === active ? activeTab : undefined}
          >
            {item.label}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {items.map(item => (
        <RadixTabs.Content
          key={item.value}
          value={item.value}
          forceMount
          hidden={item !== active}
        >
          {item.content}
        </RadixTabs.Content>
      ))}
    </RadixTabs.Root>
  );
}
