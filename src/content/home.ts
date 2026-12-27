/**
 * The parts of the home page that editors change in Sanity. These texts fill a new project
 * (scripts/seed-sanity.ts), and the site shows them while no project is connected.
 */
export const editableHome = {
  hero: {
    headline: "Move the light after the shoot",
    text: "Lumen relights product photos you’ve already taken. Upload one picture, place your lamps and export every version your shop needs.",
  },
  features: {
    headline: "A studio you can move with one finger",
    compare: {
      title: "Compare any two lights",
      text: "Drag across the photo to see it before and after.",
    },
    warmth: {
      title: "Set the lamp’s color",
      text: "From candle to cloudy sky, and every step between.",
    },
    folder: {
      title: "Relight a whole folder",
      text: "Give a full collection the same quality of light at once.",
    },
    sizes: {
      title: "Get every size from one photo",
      text: "Lumen extends the backdrop, so the product is never cut off.",
    },
    colors: {
      title: "Keep your brand colors exact",
      text: "Lock a color, and it stays the same in every light.",
    },
  },
  testimonials: {
    headline: "What studios say",
    items: [
      {
        quote:
          "We photograph forty new mugs every month. Now one person shoots them in a morning, and we light them over coffee.",
        name: "Marta Lindqvist",
        role: "Founder of Kiln Street",
        image: "/scenes/still-life/step-3.webp",
      },
      {
        quote:
          "Our photographer checked the shadow angles with a ruler and had nothing to correct.",
        name: "Owen Achebe",
        role: "Art director at Pedal & Pine",
        image: "/use-cases/chair-relit.webp",
      },
      {
        quote:
          "The autumn campaign uses photos from March. We changed the sun and kept everything else.",
        name: "Ines Carvalho",
        role: "Brand lead at Little Vessel",
        image: "/use-cases/skincare-relit.webp",
      },
      {
        quote:
          "Old wood is hard to light. Now you can see the grain of every bowl, even on a phone.",
        name: "Tomasz Berg",
        role: "Head of online sales at Nineteen Spoons",
        image: "/use-cases/fruit-relit.webp",
      },
    ],
  },
  pricing: {
    headline: "Pay for the photos you relight",
    note: "Yearly plans cost 20% less.",
    plans: [
      {
        name: "Solo",
        text: "For one person with one shop",
        monthly: 20,
        yearly: 16,
        details: [{ label: "Photos", value: "50 a month" }, { label: "Lamps", value: "2 per photo" }, { label: "Export", value: "2,048 px" }, { label: "People", value: "1" }],
      },
      {
        name: "Shop",
        text: "For teams with new products every week",
        monthly: 60,
        yearly: 48,
        details: [{ label: "Photos", value: "500 a month" }, { label: "Lamps", value: "Unlimited" }, { label: "Export", value: "8,192 px" }, { label: "People", value: "5, with shared presets" }],
      },
      {
        name: "Studio",
        text: "For studios and large catalogs",
        monthly: 190,
        yearly: 152,
        details: [{ label: "Photos", value: "5,000 a month" }, { label: "Lamps", value: "Unlimited" }, { label: "Export", value: "Original size" }, { label: "People", value: "Unlimited, with an API" }],
      },
    ],
  },
  faq: {
    headline: "Questions people ask first",
    items: [
      {
        question: "Do I need a special camera?",
        answer:
          "No. Any photo in even light works, including one from a phone. Photos with hard shadows work less well, because Lumen has to remove those shadows first.",
      },
      {
        question: "Does Lumen change my product?",
        answer:
          "It only changes the light. Shape, texture and printed text stay the way you shot them, and you can lock your brand colors.",
      },
      {
        question: "Which files can I upload?",
        answer: "JPEG, PNG, TIFF and RAW files of up to 200 MB each.",
      },
      {
        question: "Can I cancel at any time?",
        answer:
          "Yes. Your plan runs until the end of the month or year you paid for, and every photo you exported stays yours.",
      },
      {
        question: "Do you train your AI on my photos?",
        answer: "Only if you allow it. The setting is off when you sign up.",
      },
      {
        question: "Is Lumen a real product?",
        answer:
          "No. Lumen is a portfolio project, so its customers, numbers and prices are invented. The light at the top of this page is real, though. Your browser works it out while you move it.",
      },
    ],
  },
};
export type EditableHome = typeof editableHome;

/** The parts that belong to a scene or an animation. They only change together with the code. */
export const home = {
  story: {
    headline: "Shoot once, light it later",
    steps: [
      {
        title: "Upload one flat photo",
        text: "Any evenly lit shot works, even one from your phone.",
        image: "/scenes/still-life/step-1.webp",
        alt: "The jug, cup and pears in flat light, without shadows",
      },
      {
        title: "Lumen reads the surfaces",
        text: "It works out the shape and finish of every object, so glaze shines and paper stays matte.",
        image: "/scenes/still-life/step-2.webp",
        alt: "The same photo as a surface map, where each color is a direction",
      },
      {
        title: "Place your lamps",
        text: "Move a lamp and its shadows follow. Add a second one for a cool edge.",
        image: "/scenes/still-life/step-3.webp",
        alt: "The same photo with a warm lamp on the left and a blue one on the right",
      },
      {
        title: "Export every version",
        text: "Save each light as a preset, then export the photo for your shop, your campaign and your feed.",
        image: "/scenes/still-life/step-4.webp",
        alt: "The same photo four times, each in a different light",
      },
    ],
  },
  useCases: {
    headline: "Light that suits the product",
    items: [
      {
        name: "Furniture",
        light: "Late sun through a window",
        image: "chair",
        alt: "A brown leather lounge chair with window shadows across a yellow backdrop",
      },
      {
        name: "Watches",
        light: "Soft panels that bring out the metal",
        image: "watch",
        alt: "An engraved brass pocket watch that stands on a teal block",
      },
      {
        name: "Electronics",
        light: "One bright lamp from above",
        image: "camera",
        alt: "A black film camera with a leather strap on an orange block",
      },
      {
        name: "Food",
        light: "Low morning sun",
        image: "fruit",
        alt: "Apples and lemons in a rough wooden bowl in front of light blue paper",
      },
      {
        name: "Skincare",
        light: "Sun through leaves",
        image: "skincare",
        alt: "Cream and clay colored bottles on a green block under leaf shadows",
      },
    ],
  },
  stats: [
    { before: "Since January, shops have relit", value: 2418000, after: "photos with Lumen." },
    { before: "Each one took about", value: 11, after: "seconds." },
    { before: "They planned", value: 9300, after: "reshoots and never needed them." },
  ],
  earlyAccess: {
    headline: "Your next shoot needs one lamp",
    text: "Leave your email address, and you can relight your first ten photos for free.",
  },
  customers: "Small shops and large studios relight with Lumen",
};
