'use client'

import { createContext, createElement, use, type ComponentProps, type ElementType, type ReactNode } from 'react'

const LinkContext = createContext<ElementType | null>(null)

export interface LinkProviderProps {
  /** Your router's link. It gets `href`, `className`, `ref` and the other `<a>` props, as `next/link` takes them; wrap a link that names its target differently (`to`). */
  component: ElementType
  children?: ReactNode
}

/** Registers the app's router link once: library components with an `href` then navigate through it. */
export function LinkProvider({ component, children }: LinkProviderProps) {
  return <LinkContext value={component}>{children}</LinkContext>
}

/** Paths and queries of this app. Other origins, `mailto:`, `#anchors`, downloads and new tabs are the browser's job. */
const isInternal = ({ href, target, download }: AppLinkProps) =>
  !!href && /^(?:\/(?![/\\])|\?)/.test(href) && (!target || target === '_self') && (download === undefined || download === false)

export type AppLinkProps = ComponentProps<'a'>

/** The registered router link for a path inside the app, a plain `<a>` for everything else and without a `LinkProvider`. */
export function AppLink(props: AppLinkProps) {
  const routerLink = use(LinkContext)
  return createElement(routerLink && isInternal(props) ? routerLink : 'a', props)
}
