/* Text pages. `body` is trusted HTML written here, never user input. */
export const LEARN = ['about', 'families', 'label', 'making-of', 'index-az'];

export const PAGES = {
  about: { title: 'A shop for things that do not exist', nav: 'About the concept', lead: 'CerulixLabs is a storefront design study. The brand is a sketch, the compounds are invented, and every vial was made in 3D.', pic: 'pair', body: `
    <h2>What is real</h2><p>The design. The filters, search, cart, offer and page layouts all work, so you can judge how a catalog like this feels to use.</p>
    <h2>What is not</h2><p>Everything on the shelf. The names mean nothing, the powders are pixels, and there is no stock, no lab and no checkout.</p>` },
  families: { title: 'Five families, five caps', nav: 'The five families', lead: 'Color does the sorting, so you can find a shelf before you read a word.', body: `
    <h2>Structural, in clay</h2><p>Heavy names with hard consonants, such as <a href="#brenolith">Brenolith</a> and <a href="#marrowyn">Marrowyn</a>.</p>
    <h2>Cellular, in mist</h2><p>Cool and watery. <a href="#cyrenth">Cyrenth</a> has the blue powder to match.</p>
    <h2>Signal, in sage</h2><p>Light names that sound like someone speaking quietly, such as <a href="#sylphane">Sylphane</a>.</p>
    <h2>Kinetic, in oat</h2><p>Warm and quick. <a href="#ferrowyn">Ferrowyn</a>, in amber glass, is the best looking of them.</p>
    <h2>Rhythm, in mauve</h2><p>Evening words. Start with <a href="#duskarin">Duskarin</a>.</p>` },
  label: { title: 'How the label is built', nav: 'Reading a label', lead: 'One stripe, one name, one number. Everything else stays small.', body: `
    <ol><li><b>The stripe</b> repeats the cap color, so a vial still says which family it belongs to with the cap out of frame.</li><li><b>The name</b> is set in Instrument Serif italic, as large as the glass allows.</li><li><b>The line below</b> is DM Mono, which gives it a filing-cabinet feel.</li><li><b>The number</b> is decoration. It fills the space where a size would go.</li><li><b>The corner</b> says “Concept design” on every vial.</li></ol>` },
  'making-of': { title: 'How the photos were made', nav: 'Making the photos', lead: 'No camera, no vials, no studio. Each picture is a small 3D scene.', body: `
    <h2>Glass and metal</h2><p>The vial is one curve spun around its center, then given real glass thickness. The collar is brushed metal and the cap is satin plastic.</p>
    <h2>Light</h2><p>Product shots use one large soft light and one narrow one, which draws the long highlight down the shoulder. The wide shots add a low sun shining past modeled leaves.</p>
    <h2>Color</h2><p>The block, wall and cap all come from the family color, mixed with different amounts of warm gray so the page stays calm.</p>` },
  'index-az': { title: 'Every name, A to Z', nav: 'Name index', lead: 'All 32 inventions with their families.', body: '' },
  faq: { title: 'Common questions', nav: 'FAQ', lead: 'The short answers.', faq: [
    ['Can I buy these?', 'No. This is a design concept. The products are fictional and checkout is switched off.'],
    ['Are any of the names real compounds?', 'They were invented for this page. If one ever turns out to match something real, it is a coincidence and has nothing to do with it.'],
    ['How does buy one, get one work here?', 'Add any eligible vial to the cart and a matching one appears beside it for free. It repeats on every pair. Blends are left out. It is there to show how the offer would look and behave.'],
    ['Does anything I type get sent?', 'No. The forms check what you wrote and then stop. Your cart and saved items stay in this browser.'] ] },
  privacy: { title: 'Privacy', nav: 'Privacy', lead: 'This page keeps very little, and sends nothing.', body: `
    <p>Your cart, your saved items and whether you closed the notice bar are kept in this browser’s local storage. Clear your browser data to remove them.</p><p>There are no accounts, no payments and no advertising or analytics cookies.</p>` },
  disclaimer: { title: 'Design concept', nav: 'Disclaimer', lead: 'What this site is, and what it is not.', body: `
    <p>CerulixLabs is a fictional brand made as a design exercise. The products, names, sizes, prices and offers are invented. Nothing shown here exists, is for sale, or should be read as describing any real drug, supplement or chemical.</p>` },
};
