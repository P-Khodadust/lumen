"use client";

import { cn } from "cn";
import Image from "next/image";
import { useState } from "react";
import { Segmented } from "@/components/ui/segmented";

const FRAMES = {
  square: "h-44 w-44",
  portrait: "h-44 w-35",
  wide: "h-36 w-64",
};
const OPTIONS: { value: keyof typeof FRAMES; label: string }[] = [
  { value: "square", label: "Shop" },
  { value: "portrait", label: "Feed" },
  { value: "wide", label: "Banner" },
];

/** One photo in the frame of each place it goes to. */
export function Sizes() {
  const [size, setSize] = useState<keyof typeof FRAMES>("square");
  return (
    <div className="flex grow flex-col justify-end gap-6">
      <div className="flex h-44 grow items-center justify-center">
        <div
          className={cn(
            "relative overflow-hidden rounded-control transition-[width,height] duration-320",
            FRAMES[size],
          )}
        >
          <Image
            src="/use-cases/camera-relit.webp"
            alt="A film camera on an orange block"
            fill
            sizes="16rem"
            className="object-cover object-[50%_62%]"
          />
        </div>
      </div>
      <Segmented label="Where the photo goes" options={OPTIONS} value={size} onChange={setSize} />
    </div>
  );
}
