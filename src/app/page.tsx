import { RelightCanvas } from "@/components/relight/relight-canvas";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <main>
      <section className="relative flex h-svh min-h-160 flex-col overflow-hidden bg-[#9c5a6b] dark:bg-[#2b181d]">
        <RelightCanvas scene="still-life" className="absolute inset-0 size-full" />
        <header className="relative flex items-center justify-between px-5 py-4 md:px-10">
          <span className="font-wide text-lg font-bold">Lumen</span>
          <ThemeToggle />
        </header>
        <div className="relative px-5 pt-6 md:px-10 md:pt-12 lg:my-auto lg:pt-0 lg:pb-24">
          <h1 className="max-w-[11ch] font-wide text-[clamp(2.375rem,5.6vw,5.5rem)]/[1.02] font-semibold tracking-[-0.03em] text-balance">
            Move the light after the shoot
          </h1>
          <p className="mt-5 max-w-[38ch] text-base/relaxed md:text-lg/relaxed">
            Lumen relights product photos you’ve already taken. Upload one picture, place your lamps
            and export every version your shop needs.
          </p>
        </div>
      </section>
    </main>
  );
}
