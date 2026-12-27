import type { PortableTextBlock } from "next-sanity";

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  /** Year, month and day. */
  publishedAt: string;
  cover: { src: string; alt: string };
  body: PortableTextBlock[];
};

/** Turns plain lines into the format that Sanity stores. Lines that start with # are headings. */
const write = (...lines: string[]): PortableTextBlock[] =>
  lines.map((line, index) => ({
    _type: "block",
    _key: `block-${index}`,
    style: line.startsWith("# ") ? "h2" : "normal",
    markDefs: [],
    children: [{ _type: "span", _key: "text", marks: [], text: line.replace(/^# /, "") }],
  }));

/** The first posts. They fill a new Sanity project, and show while no project is connected. */
export const posts: Post[] = [
  {
    slug: "where-to-put-the-lamp-for-glazed-pottery",
    title: "Where to put the lamp for glazed pottery",
    excerpt: "Glaze mirrors your lamp. Three habits turn that from a problem into the best part.",
    publishedAt: "2026-12-18",
    cover: {
      src: "/posts/pottery.webp",
      alt: "A white glazed jug with a warm lamp on its left and a cool one on its right",
    },
    body: write(
      "Glaze is a mirror with a color under it. When you move the lamp, two things change at once: the shading on the clay and the bright reflection in the glaze. Good pottery photos look after both.",
      "# Start high and to one side",
      "Imagine a clock face behind the pot and put the lamp at ten o’clock, a little above the rim. The light now grazes the body, so you can see how it curves, and the shadow falls away to the other side.",
      "A lamp right next to the camera does the opposite. It flattens the shape and puts the reflection in the middle of the pot, where it hides the glaze.",
      "# Use a lamp that is wider than the pot",
      "The highlight on the glaze is a small picture of your lamp. A bare bulb leaves a hard white dot. A large, soft panel leaves a wide and calm highlight that follows the form.",
      "As a rule of thumb, take a panel that is at least as wide as the pot is tall, and bring it as close as the frame allows.",
      "# Check that the shadow agrees",
      "The highlight and the shadow should point at the same lamp. When they don’t, people notice that something is wrong, even if they can’t say what. Follow a line from the shadow through the pot. If it doesn’t end near the highlight’s lamp, move one of the two.",
    ),
  },
  {
    slug: "make-a-window-with-one-lamp",
    title: "Make a window with one lamp",
    excerpt: "Late sun on a wall sells furniture. You need a small lamp, some cardboard and distance.",
    publishedAt: "2026-11-27",
    cover: {
      src: "/posts/chair-relit.webp",
      alt: "A leather lounge chair in front of a yellow wall with the shadow of a window on it",
    },
    body: write(
      "A slanted patch of light with bars across it says a lot without words: late afternoon, a quiet room, time to sit down. You can build it in a room that has no window at all.",
      "# Take a small lamp and move it back",
      "The sun looks tiny from here, and that is why its shadows have clear edges. Copy that with a small, bare lamp, and place it as far away as the room allows. With a big soft panel the bars would blur until nothing is left of them.",
      "# Put cardboard bars in the way",
      "Cut strips as wide as two fingers and tape them into a grid. Hold it between the lamp and the wall. Close to the wall, the shadows get sharp and small. Close to the lamp, they get soft and large. Somewhere between the two it starts to look like a real window.",
      "# Leave some blue in the shadows",
      "Outdoors, warm sun does only half of the work. The sky fills the shadows with cooler light. Add a weak bluish light from the other side, just enough to see into the dark parts. Without it, the scene looks like a lamp in a cellar.",
    ),
  },
  {
    slug: "take-a-flat-photo-that-is-easy-to-relight",
    title: "Take a flat photo that is easy to relight",
    excerpt: "The best starting point looks a little boring. Here is how to get it, even with a phone.",
    publishedAt: "2026-11-06",
    cover: {
      src: "/posts/camera-plain.webp",
      alt: "A film camera on an orange block in flat, even light",
    },
    body: write(
      "New light needs a clean start. If the photo already has a strong shadow, that shadow has to go before another one can take its place. So the ideal photo to upload is a boring one.",
      "# Surround the product with light",
      "A cloudy day next to a large window is almost perfect. Put a white card or a bed sheet on the dark side, so the light comes back from there. When you can hardly tell where the light comes from, you are done.",
      "# Protect the brightest spot",
      "Pure white has no detail left, and nothing can bring it back. Look at the brightest part of the product and make the photo darker until you see texture there. A photo that is slightly too dark is much easier to save.",
      "# Leave space around it",
      "New shadows need somewhere to fall. Leave at least a hand’s width of background on every side. You can always crop later.",
      "# Keep all of it sharp",
      "Scratches, threads and pores show what a surface is made of. Rest the phone or camera on something solid. If your camera lets you choose the aperture, start at f/8, so the front and the back of the product are both in focus.",
    ),
  },
];
