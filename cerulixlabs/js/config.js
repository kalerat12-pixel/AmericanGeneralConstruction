/* Settings for the CerulixLabs design concept. */
export const CONFIG = {
  brand: 'CerulixLabs',
  announcement: 'Free shipping on every order, for a limited time. No minimum, no code.',
  concept: 'Design concept. Products are fictional and nothing is for sale.',
  // Buy one, get one. Switches itself off everywhere the day after `ends`.
  // To exclude a product, set `bogo: false` on it in catalog.js.
  offer: { active: true, ends: '2027-01-15' },
  payments: ['Visa', 'Mastercard', 'American Express', 'Discover'],
};
