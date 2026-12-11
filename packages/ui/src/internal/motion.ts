/** Enter/exit for anchored popups (Popover, Menu, Tooltip, Combobox): fade and slight scale from the anchor side. */
export const popupMotion =
  'origin-(--transform-origin) transition-[opacity,scale] duration-(--t1-duration-fast) ease-t1 motion-reduce:transition-none data-[instant]:transition-none data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0'
