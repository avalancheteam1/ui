/** Shared look of a social input row: one bordered control with an icon segment on the left (SocialHandleInput, SocialLinksInput). */
export const socialGroupClasses =
  'flex h-control-md min-w-0 items-center rounded-control border border-input bg-surface-2 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus has-[input[aria-invalid=true]]:border-tone-danger has-[input:disabled]:opacity-50'

/** The input inside the group: the group draws border, background and focus ring. */
export const socialGroupInputClasses = 'h-full min-w-0 flex-1 rounded-none border-0 bg-transparent focus-visible:outline-none disabled:opacity-100'

/** The icon segment on the left. */
export const socialGroupIconClasses = 'flex h-full shrink-0 items-center rounded-s-control border-e border-input px-3 text-fg'
