/* Text pages. `body` is trusted HTML written here, never user input. */
export const LEARN = ['peptides-101', 'layering', 'patch-testing', 'storage', 'ingredients'];

export const PAGES = {
  'peptides-101': { title: 'Peptides, explained without the lab coat', nav: 'Peptides 101', lead: 'Short chains of amino acids, the same units that proteins are made from. Here is what the names on our bottles mean.', body: `
    <h2>Three families worth knowing</h2>
    <p><b>Carrier peptides</b> hold on to a mineral. Copper tripeptide-1 is the famous one, and the copper is why the serum is blue.</p>
    <p><b>Signal peptides</b>, such as palmitoyl pentapeptide-4 and the pair in <a href="#matrix-duo">Matrix Duo</a>, are attached to a fatty acid so they mix with skin oils.</p>
    <p><b>Expression-line peptides</b>, such as <a href="#hexapeptide-8">acetyl hexapeptide-8</a>, are used where the face folds most.</p>
    <h2>What to expect</h2>
    <p>Serums change how skin looks and feels, slowly. Hydration shows the same day. For texture and fine lines, give one product eight to twelve weeks before you judge it, and change one thing at a time so you know what did the work.</p>
    <h2>What peptides are not</h2>
    <p>Ours are cosmetic ingredients for the surface of the skin. They are not medicines, they are not for injection, and they do not treat a condition. If something on your skin worries you, see a dermatologist.</p>` },
  layering: { title: 'What goes on first', nav: 'Layering order', lead: 'Thin to thick, water before oil. That rule covers nearly everything.', body: `
    <h2>Morning</h2>
    <ol><li>Rinse or a gentle cleanse</li><li><a href="#vitamin-c-15">Vitamin C 15</a> or <a href="#niacinamide-10">Niacinamide 10</a></li><li>A hydrator such as <a href="#hyaluronic-5">Hyaluronic 5</a>, on damp skin</li><li>Moisturiser</li><li>Sunscreen, every day</li></ol>
    <h2>Evening</h2>
    <ol><li>Cleanse</li><li>One peptide serum, such as <a href="#copper-peptide">Copper Peptide</a></li><li>A barrier step such as <a href="#ceramide-np">Ceramide NP</a></li><li>Moisturiser</li><li>Two drops of <a href="#squalane">Squalane</a> if you are dry</li></ol>
    <h2>Keep these apart</h2>
    <p>Use Copper Peptide at a different time of day from pure vitamin C and from acids such as <a href="#mandelic-5">Mandelic 5</a>. Morning for one, evening for the other is the simplest fix.</p>` },
  'patch-testing': { title: 'Patch test in three steps', nav: 'Patch testing', lead: 'Two days of patience beats two weeks of a sore face.', body: `
    <ol><li>Put a small drop on the inside of your forearm or behind your ear.</li><li>Leave it alone, and do not wash the spot, for 24 hours.</li><li>Check again at 48 hours. If there is no redness, itching or swelling, try it on your face.</li></ol>
    <h2>If your skin reacts</h2><p>Rinse with cool water and stop using the product. See a doctor if it spreads, blisters or does not settle.</p>
    <h2>Ask first if</h2><p>You are pregnant or breastfeeding, use a prescription cream, or have broken or freshly treated skin. Your doctor or pharmacist can check the ingredient list with you.</p>` },
  storage: { title: 'Keeping a bottle at its best', nav: 'Storage', lead: 'Light, heat and air are what age a serum. All three are easy to avoid.', body: `
    <h2>Everyday</h2><p>Close the cap straight after use, keep the dropper from touching your skin, and store bottles upright in a drawer or cupboard. A steamy bathroom shelf is the worst seat in the house.</p>
    <h2>Vitamin C</h2><p><a href="#vitamin-c-15">Vitamin C 15</a> starts pale and slowly turns amber. Once it is deep orange or brown it has oxidised, and it is time for a new one.</p>
    <h2>Copper Peptide</h2><p>Blue is correct. If the colour turns green or fades, stop using it.</p>` },
  ingredients: { title: 'Ingredient index', nav: 'Ingredient index', lead: 'Every active we use, by its INCI name, and the bottles you will find it in.', body: '' },
  faq: { title: 'Common questions', nav: 'FAQ', lead: 'The short answers.', faq: [
    ['How does buy one, get one work?', 'Add any eligible bottle to your bag and a second one of the same product and size is added free. It repeats: two paid bottles bring two free ones. There is no code. Blends are not included.'],
    ['Where should I start?', 'With one product. <a href="#niacinamide-10">Niacinamide 10</a> suits most people, and <a href="#hyaluronic-5">Hyaluronic 5</a> is hard to get wrong. Or open <b>Find your formula</b> at the bottom right.'],
    ['Can I use two peptides together?', 'Yes. Peptide serums layer well with each other. Keep Copper Peptide away from pure vitamin C and acids in the same routine.'],
    ['How long does a bottle last?', 'A 30ml bottle is roughly 600 drops. At five drops twice a day, that is about two months.'],
    ['Are these the peptides people inject?', 'No. Everything here is a cosmetic serum or oil for the surface of the skin. Never inject or swallow them.'],
    ['Where do you ship?', 'Within the United States, with tracking. See <a href="#shipping">Shipping</a>.'] ] },
  about: { title: 'Good formulas, plainly labelled', nav: 'About', lead: 'CerulixLabs makes single-minded serums: one main active per bottle, named on the front.', pic: 'pair', body: `
    <h2>One bottle, one job</h2><p>You should be able to read a label and know what it is for. So the active is the name, the skin concern is the colour of the cap, and the key ingredients are listed by their proper names.</p>
    <h2>Five colours, five concerns</h2><p>Clay for firming, mist for hydration, sage for barrier, oat for tone, mauve for scalp. Once you know yours, you can find it on a crowded shelf half asleep.</p>` },
  shipping: { title: 'Shipping', nav: 'Shipping', policy: true, lead: 'US addresses only, tracked from door to door.', body: `
    <h2>Cost</h2><p>Shipping is free on every order while the banner at the top of the site says so.</p><h2>Tracking</h2><p>You get a tracking link by email when your parcel leaves us.</p><h2>If something goes wrong</h2><p>If a parcel arrives damaged or goes missing, send your order number through the <a href="#contact">contact form</a> and we will sort it out.</p>` },
  returns: { title: 'Returns and refunds', nav: 'Returns', policy: true, lead: 'If it is not right, tell us.', body: `
    <h2>Unopened bottles</h2><p>Unopened bottles can be returned within 30 days of delivery for a refund to the original payment method.</p><h2>Free bottles</h2><p>If you return the paid half of a buy one, get one pair, please return the free bottle too.</p><h2>Reactions and faults</h2><p>If a product arrived faulty or did not agree with your skin, get in touch before sending anything back.</p>` },
  terms: { title: 'Terms of service', nav: 'Terms', policy: true, lead: 'The agreement between you and us when you use this site.', body: `
    <h2>Using the products</h2><p>Our products are cosmetics for external use. Follow the directions on the label.</p><h2>Prices and offers</h2><p>Prices are in US dollars. Offers apply while they are shown on the site and to eligible items only.</p><h2>Orders</h2><p>We may cancel and refund an order if an item is out of stock or was priced in error.</p>` },
  privacy: { title: 'Privacy', nav: 'Privacy', policy: true, lead: 'This site keeps very little.', body: `
    <h2>In your browser</h2><p>Your bag, saved items and whether you closed the notice bar are kept in this browser’s local storage. They are not sent anywhere until you check out. Clear your browser data to remove them.</p><h2>Forms</h2><p>What you type in the contact or wholesale form is used to answer you.</p><h2>Tracking</h2><p>This site sets no advertising or analytics cookies.</p>` },
  disclaimer: { title: 'Cosmetic use', nav: 'Disclaimer', policy: true, lead: 'What our products are, and what they are not.', body: `
    <p>CerulixLabs products are cosmetics, intended for external use to cleanse, beautify or alter the appearance of skin and hair. They are not drugs. They are not intended to diagnose, treat, cure or prevent any disease, and they are not for injection or ingestion.</p><p>The guides on this site are general information, not medical advice.</p>` },
};
