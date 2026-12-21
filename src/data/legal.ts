// One place for the facts the legal pages depend on. Review these before launch.
export const legal = {
  operator: 'Brandon Hubbard',
  brand: 'Hubbard Labs',
  site: 'hubbardlabs.com',
  location: 'Los Angeles, California, USA',
  governingLaw: 'the State of California',
  venue: 'Los Angeles County, California',
  /** Inbox for legal, privacy and accessibility requests. Confirm it receives mail before launch. */
  email: 'legal@hubbardlabs.com',
  /** Shown as "Last updated" on every legal page. */
  updated: '2026-12-20',
};

export const legalPages = [
  { href: '/legal/terms/', title: 'Terms of Use', short: 'Terms' },
  { href: '/legal/privacy/', title: 'Privacy Policy', short: 'Privacy' },
  { href: '/legal/cookies/', title: 'Cookie Policy', short: 'Cookies' },
  { href: '/legal/accessibility/', title: 'Accessibility Statement', short: 'Accessibility' },
  { href: '/legal/disclaimer/', title: 'Disclaimer', short: 'Disclaimer' },
];

export const fmtLegalDate = (d: string) =>
  new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
