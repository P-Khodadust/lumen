import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

/** Also for links that look like a button. */
export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap transition select-none active:translate-y-px data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        solid: "bg-ink text-ground hover:bg-ink/85",
        // Filled, because it also sits on photos whose brightness changes.
        quiet: "bg-ground text-ink hover:bg-raised",
        ghost: "text-ink hover:bg-ink/10",
      },
      size: {
        default: "min-h-12 px-6",
        small: "min-h-11 px-4 text-[15px]",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "solid", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}
