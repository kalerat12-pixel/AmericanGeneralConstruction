/* Everything you are likely to change before launch. */
export const CONFIG = {
  brand: 'CerulixLabs',
  legalName: '',              // e.g. 'Cerulix Labs LLC' (shown in the footer once set)
  address: '',                // e.g. 'PO Box 123, Fort Wayne, IN 46801'
  email: '',                  // shown in the footer and on Contact once set
  phone: '',

  announcement: 'Free US shipping on every order, for a limited time. No minimum, no code.',
  notice: 'For external use only. Patch test before first use.',

  // Buy one, get one. Switches itself off everywhere the day after `ends`.
  // To exclude a product, set `bogo: false` on it in catalog.js.
  offer: { active: true, ends: '2027-01-15' },

  payments: ['Visa', 'Mastercard', 'American Express', 'Discover'],

  // POST target for checkout. Receives { items: [{ slug, size, qty, free }] },
  // must answer { url: 'https://…' } (for example a Stripe Checkout link).
  // Look prices up on the server; never trust a price sent by a browser.
  checkoutEndpoint: '',

  // POST target for the contact and wholesale forms (Formspree works as is).
  formEndpoint: '',

  // Shows a "sample wording" line on the policy pages until you turn it off.
  draftPolicies: true,
};
