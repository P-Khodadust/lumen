/** The paper colors of the example photos. */
const COLORS = [
  { name: "Rose", hex: "#E88BA4" },
  { name: "Ochre", hex: "#D8A03C" },
  { name: "Teal", hex: "#2C6B74", dark: true },
  { name: "Rust", hex: "#DD6A3B" },
  { name: "Sky", hex: "#86AEDB" },
  { name: "Sage", hex: "#9DB794" },
];

/** Color cards that open under the pointer. */
export function Colors() {
  return (
    <ul className="flex h-44 grow items-stretch overflow-hidden rounded-control max-md:h-88 max-md:flex-col">
      {COLORS.map(({ name, hex, dark }) => (
        <li
          key={hex}
          style={{ background: hex, color: dark ? "#fff" : "#1c1c1c" }}
          className="flex min-w-0 flex-1 flex-wrap content-end gap-x-2 p-3 text-sm transition-[flex-grow] duration-320 hover:grow-[2.2] max-md:content-center"
        >
          <span className="font-medium">{name}</span>
          <span>{hex}</span>
        </li>
      ))}
    </ul>
  );
}
