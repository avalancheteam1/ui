import { describe, expect, it } from 'vitest'
import { normalizeSocialValue as n, socialDisplay, socialUrl } from '../src/social/socials'

describe('normalizeSocialValue', () => {
  it('reduces every shape people paste to one stored handle', () => {
    for (const v of ['foo', '@foo', 't.me/foo', 'https://t.me/foo', 'https://telegram.me/foo/', 'http://www.t.me/foo?x=1', 'https://t.me/s/foo']) {
      expect(n('telegram', v)).toBe('foo')
    }
    for (const v of ['foo', '@foo', 'x.com/foo', 'https://twitter.com/foo?s=20', 'https://x.com/foo/status/123']) {
      expect(n('x', v)).toBe('foo')
    }
    expect(n('github', 'https://github.com/foo/repo')).toBe('foo')
    expect(n('tiktok', 'https://www.tiktok.com/@foo/video/1')).toBe('foo')
    // Share links carry a code, not a handle: kept as a link instead of becoming a bogus handle.
    expect(n('tiktok', 'vm.tiktok.com/ZSabc123/')).toBe('https://vm.tiktok.com/ZSabc123/')
    expect(n('tiktok', 'https://vt.tiktok.com/ZSabc123/')).toBe('https://vt.tiktok.com/ZSabc123/')
    expect(n('instagram', 'first.last')).toBe('first.last') // dots in a bare handle are not a host
    expect(n('reddit', 'u/foo')).toBe('foo')
    expect(n('reddit', 'https://old.reddit.com/user/foo/')).toBe('foo')
    expect(n('bluesky', 'https://bsky.app/profile/foo.bsky.social')).toBe('foo.bsky.social')
    expect(n('bluesky', '@foo.bsky.social')).toBe('foo.bsky.social')
  })

  it('keeps the path where the handle alone is not enough', () => {
    expect(n('linkedin', 'https://de.linkedin.com/in/foo/')).toBe('foo')
    expect(n('linkedin', 'https://linkedin.com/company/acme')).toBe('company/acme')
    expect(n('youtube', 'chan')).toBe('@chan')
    expect(n('youtube', 'https://youtube.com/@chan')).toBe('@chan')
    expect(n('youtube', 'https://youtube.com/channel/UCabc')).toBe('channel/UCabc')
  })

  it('stores URL platforms as https URLs', () => {
    expect(n('website', 'example.com')).toBe('https://example.com')
    expect(n('linktree', '@foo')).toBe('https://linktr.ee/foo')
    expect(n('linktree', 'https://bio.link/foo')).toBe('https://bio.link/foo')
    expect(n('discord', 'discord.gg/abc')).toBe('https://discord.gg/abc')
    expect(n('discord', '@foo.bar')).toBe('foo.bar')
    expect(n('buildersHub', 'a@b.co')).toBe('a@b.co')
  })

  it('turns a link to another site into a URL instead of guessing a handle', () => {
    expect(n('x', 'example.com/foo')).toBe('https://example.com/foo')
    expect(n('telegram', 'https://example.com/foo')).toBe('https://example.com/foo')
  })

  it('is idempotent and never invents data', () => {
    for (const [p, v] of [['telegram', 'https://t.me/foo'], ['linkedin', 'company/acme'], ['youtube', 'chan'], ['discord', 'discord.gg/abc'], ['x', 'example.com/a']] as const) {
      expect(n(p, n(p, v))).toBe(n(p, v))
    }
    expect(n('github', '   ')).toBe('')
    expect(n('github', null)).toBe('')
  })
})

describe('socialUrl / socialDisplay', () => {
  it('gives every stored value a clickable URL where one exists', () => {
    expect(socialUrl('telegram', '@foo')).toBe('https://t.me/foo')
    expect(socialUrl('tiktok', 'foo')).toBe('https://tiktok.com/@foo')
    expect(socialUrl('linkedin', 'foo')).toBe('https://linkedin.com/in/foo')
    expect(socialUrl('linkedin', 'company/acme')).toBe('https://linkedin.com/company/acme')
    expect(socialUrl('youtube', '@chan')).toBe('https://youtube.com/@chan')
    expect(socialUrl('discord', 'https://discord.gg/abc')).toBe('https://discord.gg/abc')
    expect(socialUrl('discord', '123456789012345678')).toBe('https://discord.com/users/123456789012345678')
    expect(socialUrl('discord', 'foo')).toBeNull()
    expect(socialUrl('buildersHub', 'a@b.co')).toBeNull()
    expect(socialUrl('x', '')).toBeNull()
  })

  it('shows a short handle', () => {
    expect(socialDisplay('telegram', 'https://t.me/foo')).toBe('foo')
    expect(socialDisplay('x', 'x.com/foo')).toBe('foo')
    expect(socialDisplay('github', 'foo')).toBe('foo')
    expect(socialDisplay('reddit', 'foo')).toBe('u/foo')
    expect(socialDisplay('website', 'https://www.example.com/a/')).toBe('example.com/a')
  })
})
