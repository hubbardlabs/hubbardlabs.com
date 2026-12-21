// Site-wide settings shared by the layout, endpoints and astro.config.mjs.
export const site = {
  name: 'Hubbard Labs',
  url: 'https://hubbardlabs.com',
  host: 'hubbardlabs.com',
  /** Google Analytics 4 measurement ID. Loaded on production builds only. */
  ga4: 'G-06BV10B64R',
  /** IndexNow key. Public by design: it is served at /<key>.txt for verification. */
  indexNowKey: '46bf0b36e8532c87e8a578147c71a9c5',
};
