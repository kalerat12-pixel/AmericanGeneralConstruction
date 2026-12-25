/**
 * PINE LAKE WATER PARK — SITE DATA
 * ---------------------------------------------------------------
 * This is the ONLY file you should need to edit each year to update
 * season dates, hours, prices, attractions, or FAQ answers.
 * Every page reads from this file at load time — nothing else in
 * the site needs to change when the season rolls over.
 *
 * When updating for a new season:
 *   1. Update SITE_DATA.season (dates, phases)
 *   2. Update SITE_DATA.pricing if rates changed
 *   3. Update SITE_DATA.attractions if anything new opened/closed
 *   4. Double-check FAQ answers that reference dates/prices
 * Then just re-deploy — no HTML/CSS edits required.
 */

window.SITE_DATA = {
  business: {
    name: "Pine Lake Water Park",
    shortName: "Pine Lake",
    phone: "(260) 334-5649",
    phoneHref: "tel:+12603345649",
    email: "andy@pinelakewaterpark.com",
    address: {
      line1: "4640 W State Rd 218",
      city: "Berne",
      state: "IN",
      stateFull: "Indiana",
      zip: "46711",
    },
    addressFull: "4640 W State Rd 218, Berne, IN 46711",
    directionsNote: "About 50 minutes south of Fort Wayne, Indiana",
    mapsHref:
      "https://www.google.com/maps/search/?api=1&query=4640+W+State+Rd+218%2C+Berne%2C+IN+46711",
    mapsEmbedSrc:
      "https://maps.google.com/maps?q=4640%20W%20State%20Rd%20218%2C%20Berne%2C%20IN%2046711&t=&z=14&ie=UTF8&output=embed",
  },

  booking: {
    fareharborUrl: "https://fareharbor.com/embeds/book/pinelakewaterpark/?full-items=yes",
  },

  waivers: {
    intro:
      "Every guest (or a parent/guardian for anyone under 18) needs a signed waiver on file before entering the park. Fill yours out from home and check-in at the gate takes seconds instead of minutes.",
    languages: [
      {
        label: "English",
        href: "https://www.smartwaiver.com/w/pinelakewaterpark/",
      },
      {
        label: "Español (Spanish)",
        href: "https://www.smartwaiver.com/w/pinelakewaterpark/es/",
      },
      {
        label: "မြန်မာ (Burmese)",
        href: "https://www.smartwaiver.com/w/pinelakewaterpark/",
      },
    ],
    note:
      "Waiver links open our secure SmartWaiver page in a new tab. If a language-specific link above doesn't load directly, choose your language from the selector on the SmartWaiver page itself.",
  },

  season: {
    year: 2026,
    openDateDisplay: "Saturday, May 23, 2026",
    openDateISO: "2026-05-23",
    closeDateDisplay: "Labor Day, Monday, September 7, 2026",
    closeDateISO: "2026-09-07",
    regularPhase: {
      label: "May 23 – August 16, 2026",
      description: "Open daily",
    },
    latePhase: {
      label: "August 17 – September 7, 2026",
      description: "Weekends only (plus Labor Day itself)",
    },
    deepWaterCloseTime: "6:00 PM",
    shallowCloseTime: "8:00 PM",
    foodCloseTime: "7:00 PM",
    snackCloseTime: "8:00 PM",
    jumpTowerHours: "3:00 PM – 4:00 PM daily",
  },

  hours: [
    { days: "Monday – Saturday", time: "10:00 AM – 8:00 PM" },
    { days: "Sunday", time: "12:00 PM – 8:00 PM" },
  ],

  pricing: {
    admission: [
      { group: "Ages 10 & up", price: "$12.00" },
      { group: "Ages 4–9", price: "$10.00" },
      { group: "Ages 3 & under", price: "Free" },
    ],
    groupRate:
      "Groups of 20 or more save $2 per person with a reservation made at least 24 hours in advance. Email andy@pinelakewaterpark.com to book.",
    seasonPasses: [
      { type: "Individual Season Pass", price: "$150" },
      { type: "Family Season Pass", price: "$300" },
    ],
    paymentNote:
      "Cash is always welcome. Credit card payments include a 3% convenience fee.",
    refundPolicy:
      "No refunds are issued for any reason, including weather. We do watch the skies closely and follow a strict lightning safety policy to keep swimming open as much as possible.",
  },

  attractions: [
    {
      name: "Black Hole",
      slug: "black-hole",
      image: "https://img1.wsimg.com/isteam/ip/bceac29c-bba0-416a-8f86-e3f196cd85f6/IMG_4728.JPG/:/rs=w:1600,cg:true,m",
      imageAlt:
        "Riders climbing the wooden tower next to the enclosed black tube slide at Pine Lake's Black Hole attraction",
      description:
        "A dark, twisting tube slide that drops you out of daylight and straight into the lake. You won't see the splash coming — that's the point.",
      badge: null,
    },
    {
      name: "Jump Tower",
      slug: "jump-tower",
      image: "https://img1.wsimg.com/isteam/ip/bceac29c-bba0-416a-8f86-e3f196cd85f6/IMG_4692.JPG/:/rs=w:1600,cg:true,m",
      imageAlt:
        "Pine Lake's 30-foot wooden jump tower rising above the lake with swimmers on the platforms and dock below",
      description:
        "Our 30-foot tower is the park's biggest dare. It's open daily from 3:00–4:00 PM only, so plan your afternoon around it.",
      badge: "Open 3–4 PM daily",
    },
    {
      name: "Cable Ride",
      slug: "cable-ride",
      image: "https://img1.wsimg.com/isteam/ip/bceac29c-bba0-416a-8f86-e3f196cd85f6/IMG_4712.JPG/:/rs=w:1600,cg:true,m",
      imageAlt: "A rider swinging out over Pine Lake on the cable ride before dropping into the water",
      description:
        "Grab the handle, run, and swing out over open water before letting go. Simple idea, huge grin every time.",
      badge: null,
    },
    {
      name: "Log Walk",
      slug: "log-walk",
      image: "https://img1.wsimg.com/isteam/ip/bceac29c-bba0-416a-8f86-e3f196cd85f6/IMG_4745.JPG/:/rs=w:1600,cg:true,m",
      imageAlt: "Kids balancing and climbing across a floating log walk connected to a rope bridge on Pine Lake",
      description:
        "A line of floating logs daring you to cross without a swim. Balance, wobble, laugh, repeat.",
      badge: null,
    },
    {
      name: "Bobbers",
      slug: "bobbers",
      image: null,
      imageAlt: null,
      description:
        "Our two-man bobbers have been bouncing swimmers into the lake since 1967 — a Pine Lake original that's outlasted just about everything else here.",
      badge: "Since 1967",
    },
    {
      name: "Racer Slide",
      slug: "racer-slide",
      image: "https://img1.wsimg.com/isteam/ip/bceac29c-bba0-416a-8f86-e3f196cd85f6/fullsizeoutput_128d.jpeg/:/rs=w:1600,cg:true,m",
      imageAlt: "Two swimmers racing side by side down Pine Lake's dual-lane Racer Slide into the water",
      description:
        "Two lanes, one winner. Race a friend side-by-side down the slide and settle the score with a splash.",
      badge: null,
    },
    {
      name: "Curly Slide",
      slug: "curly-slide",
      image: null,
      imageAlt: null,
      description:
        "A twisting, curling ride down to the water that spins you around more than you expect.",
      badge: null,
    },
    {
      name: "Splash Pad",
      slug: "splash-pad",
      image: null,
      imageAlt: null,
      description:
        "Gentle sprays and shallow, splashy fun built for our smallest guests — no deep water required.",
      badge: "Family-friendly",
    },
    {
      name: "Kiddie Slides",
      slug: "kiddie-slides",
      image: null,
      imageAlt: null,
      description:
        "Right-sized slides for little ones just getting started, close to shore where parents can watch every second.",
      badge: "Family-friendly",
    },
    {
      name: "Duck Boat",
      slug: "duck-boat",
      image: null,
      imageAlt: null,
      description: "A playful paddle around the water for guests who'd rather float than fly down a slide.",
      badge: null,
    },
    {
      name: "Drop Slide",
      slug: "drop-slide",
      image: null,
      imageAlt: null,
      description: "A steep, fast drop straight down to the lake for guests chasing the biggest thrill on the water.",
      badge: null,
    },
    {
      name: "Rainbow Rider",
      slug: "rainbow-rider",
      image: null,
      imageAlt: null,
      description:
        "Our newest slide for 2026, bursting with color from top to bottom. Riders must be at least 48\" tall to climb aboard.",
      badge: "New for 2026 · 48\" height minimum",
    },
  ],

  faqs: [
    {
      category: "Visiting & Tickets",
      items: [
        {
          q: "What are your hours and season dates?",
          a: "We're open daily Monday–Saturday 10:00 AM–8:00 PM and Sunday 12:00 PM–8:00 PM, starting May 23, 2026. From August 17 through Labor Day (September 7, 2026) we switch to weekends only. Deep-water attractions like the Jump Tower, Cable Ride, and Log Walk close around 6:00 PM; shallow attractions stay open until 8:00 PM.",
        },
        {
          q: "How much does admission cost?",
          a: "$12.00 for ages 10 and up, $10.00 for ages 4–9, and free for ages 3 and under. Cash is welcome; credit card payments include a 3% convenience fee.",
        },
        {
          q: "Do you offer group discounts?",
          a: "Yes — groups of 20 or more save $2 per person with a reservation made at least 24 hours in advance. Email andy@pinelakewaterpark.com to set it up.",
        },
        {
          q: "Do you sell season passes?",
          a: "Individual season passes are $150 and family season passes are $300 for the 2026 season.",
        },
        {
          q: "What's your refund policy?",
          a: "No refunds are issued for any reason, including weather. We monitor conditions closely and follow a strict lightning safety policy to maximize swim time.",
        },
        {
          q: "Do you take credit cards?",
          a: "Yes, though credit card payments include a 3% convenience fee. Cash is always accepted with no fee.",
        },
        {
          q: "When do you close for the season?",
          a: "We close for the season on Labor Day, September 7, 2026. The last two weeks of August are weekends-only.",
        },
        {
          q: "Is there re-entry if I leave for the day?",
          a: "Yes, re-entry is free — come and go as you need to.",
        },
      ],
    },
    {
      category: "Safety & Rules",
      items: [
        {
          q: "How deep is the lake?",
          a: "Pine Lake is a real, natural lake — not a pool — with a maximum depth of about 18 feet. You may encounter typical lake fish and wildlife.",
        },
        {
          q: "How do you tell swimmers from non-swimmers?",
          a: "We use color-coded wristbands to identify swimmers versus non-swimmers. Non-swimmers must have a partner with them at all times, and kids need to stay with an adult.",
        },
        {
          q: "Are life jackets available?",
          a: "Yes, rental life jackets are available for $1 plus a refundable $4 deposit. Life jackets and other flotation devices are not permitted on deep-water attractions like the Jump Tower, Cable Ride, or Log Walk.",
        },
        {
          q: "Can I bring my own float or raft?",
          a: "Floats and rafts are welcome, but only in the designated roped-off float area.",
        },
        {
          q: "Is there a height requirement for any attractions?",
          a: "Our new-for-2026 slide has a 48\" height minimum. Most other attractions don't have a strict height rule, but younger or smaller swimmers should stick to the Splash Pad and Kiddie Slides.",
        },
        {
          q: "What happens if there's lightning?",
          a: "Swimming stops immediately at the first sign of lightning and stays closed for 30 minutes after the last strike or thunder we hear. No refunds are given for weather-related closures, so keep an eye on the forecast before you head out.",
        },
        {
          q: "Are pets allowed?",
          a: "Only ADA-recognized service animals are permitted. Emotional support and companion animals are not allowed on the grounds.",
        },
        {
          q: "Is alcohol allowed?",
          a: "No, alcohol is not permitted anywhere on the grounds.",
        },
      ],
    },
    {
      category: "What to Bring",
      items: [
        {
          q: "Can I bring a cooler?",
          a: "Coolers aren't allowed inside the park itself. Grills are permitted in the parking lot only, and picnic tables are first-come, first-served.",
        },
        {
          q: "Is food available at the park?",
          a: "Yes — we serve burgers, brats, hot dogs, popcorn, candy, and beverages. Hot food service ends by 7:00 PM; ice cream and drinks are available until 8:00 PM.",
        },
        {
          q: "Should I fill out a waiver before I arrive?",
          a: "Yes, please. Every guest needs a signed waiver on file, and completing it online ahead of time makes check-in much faster. Waivers are available in English, Spanish, and Burmese on our Waivers page.",
        },
      ],
    },
    {
      category: "Planning Your Trip",
      items: [
        {
          q: "Where are you located?",
          a: "4640 W State Rd 218, Berne, IN 46711 — about 50 minutes south of Fort Wayne, Indiana.",
        },
        {
          q: "Where can we stay nearby?",
          a: "For camping, try Ouabache State Park or the KOA, both in Bluffton, or Amishville Campground in Geneva. The closest hotel is the Clock Tower Inn in Berne, with more options in Decatur, Bluffton, and Portland, Indiana.",
        },
      ],
    },
  ],

  history: {
    intro:
      "Pine Lake didn't start out as a water park — it started as a hole in the ground.",
    timeline: [
      {
        year: "1908",
        text:
          "Farmer Levi Augsburger dug a sand quarry on his land. Natural springs had other plans, and the pit slowly filled into a lake.",
      },
      {
        year: "1918",
        text:
          "Abraham Biberstein bought the property, and locals started swimming in the spring-fed water.",
      },
      {
        year: "1922",
        text:
          "Lawrence Yager and Clayton Smith leased the lake and opened the Berne Swimming Club, charging $2 for a season pass.",
      },
      {
        year: "1933",
        text:
          "The property sold at auction for $2,400 to Dr. Daley D. Jones, Lawrence Yager, and Everett Schug, who renamed it Pine Lake.",
      },
      {
        year: "Late 1930s",
        text:
          "The Yager family took full ownership and added a 40-foot diving tower — an early sign of the thrill-seeking spirit that still defines the park.",
      },
      {
        year: "1965",
        text:
          "A tornado tore through and destroyed key structures at the park.",
      },
      {
        year: "1965–present",
        text:
          "Glenn and Judy Scholer bought in and rebuilt Pine Lake into a modern water park, built on a simple philosophy: keep prices low and family fun front and center.",
      },
      {
        year: "1967",
        text: "The two-man bobbers were added — and they're still bouncing swimmers today.",
      },
      {
        year: "1971–72",
        text: "The dual-lane Racer Slide arrived, giving friends and siblings a reason to race.",
      },
    ],
    closing:
      "More than a century after Levi Augsburger's quarry first filled with spring water, Pine Lake is still family-operated and still known for giving local teens their first summer job. The tower's taller, the slides have multiplied, but the reason people keep coming back hasn't changed: a natural lake, a hot Indiana summer, and a good place to jump in.",
  },
}
