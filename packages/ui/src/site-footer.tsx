'use client'

import type { ComponentProps, ReactNode } from 'react'
import { Heading } from './heading'
import { useLabels, type LabelsOf } from './labels'
import { AppLink } from './link-provider'
import { SOCIAL_PLATFORM_LABELS, SocialIcon, type SocialPlatform } from './social-icon'
import { Team1Wordmark } from './team1-logo'
import { cn } from './utils'

export interface SiteFooterLink {
  href: string
  label: string
}

export interface SiteFooterColumn {
  title: string
  links: SiteFooterLink[]
}

export interface SiteFooterSocial {
  platform: SocialPlatform
  href: string
  /** Accessible name. Default: `labels.social` of the platform name ("Discord", "X"). */
  label?: string
}

/** Props to spread onto your router link in `renderLink`. */
export type SiteFooterLinkProps = Pick<ComponentProps<'a'>, 'className' | 'children'>

export interface SiteFooterProps extends Omit<ComponentProps<'footer'>, 'children'> {
  /** Brand at the start, above the socials. Default: the team1 wordmark; `null` hides it. */
  logo?: ReactNode
  /** Link columns, each with a heading. Two per row on phones, side by side from `sm`. */
  columns?: SiteFooterColumn[]
  /** Icon-only links to social profiles (plain `<a>`, same tab), named by `label` or the platform. */
  socials?: SiteFooterSocial[]
  /** Bottom line: copyright, privacy policy, imprint. */
  legal?: ReactNode
  /** Render a router link for column links: `(link, props) => <Link to={link.href} {...props} />`. Default is a plain `<a>`. */
  renderLink?: (link: SiteFooterLink, props: SiteFooterLinkProps) => ReactNode
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'siteFooter'>
}

const defaultRenderLink = (link: SiteFooterLink, props: SiteFooterLinkProps) => <AppLink href={link.href} {...props} />

const linkClass =
  'inline-flex min-h-control-md items-center md:pointer-fine:min-h-8 rounded-chip text-sm text-fg-muted transition-colors duration-(--t1-duration) ease-t1 motion-reduce:transition-none hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'

/** Site footer: brand and social links, link columns under headings, and a legal line. */
export function SiteFooter({ logo, columns = [], socials = [], legal, renderLink = defaultRenderLink, labels, className, ...props }: SiteFooterProps) {
  const l = useLabels('siteFooter', labels)
  return (
    <footer {...props} className={cn('border-t border-border bg-surface', className)}>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-4">
          {logo === undefined ? <Team1Wordmark /> : logo}
          {socials.length > 0 && (
            <ul aria-label={l.socials} className="flex flex-wrap gap-1">
              {socials.map((s) => (
                <li key={`${s.platform}|${s.href}`}>
                  <a
                    href={s.href}
                    aria-label={s.label ?? l.social(SOCIAL_PLATFORM_LABELS[s.platform])}
                    className="flex size-control-md items-center justify-center rounded-control text-fg-muted transition-colors duration-(--t1-duration) ease-t1 motion-reduce:transition-none hover:bg-surface-2 hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                  >
                    <SocialIcon platform={s.platform} size={18} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        {columns.length > 0 && (
          <nav aria-label={l.nav} className="grid grid-cols-2 gap-8 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
            {columns.map((c) => (
              <div key={c.title} className="flex min-w-0 flex-col gap-3">
                <Heading as="h2" size="sm" stop={false} className="text-fg-strong">
                  {c.title}
                </Heading>
                <ul className="flex flex-col gap-1">
                  {c.links.map((link) => (
                    <li key={`${link.href}|${link.label}`}>{renderLink(link, { className: linkClass, children: link.label })}</li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        )}
      </div>
      {legal != null && (
        <div className="border-t border-border">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 text-xs text-fg-muted sm:px-6">{legal}</div>
        </div>
      )}
    </footer>
  )
}
