import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="shell py-20 md:py-28">
      <div className="flex items-baseline justify-between gap-4 border-b border-concrete/15 pb-4">
        <p className="label text-concrete/55">Error 404 / No route</p>
        <p className="label text-concrete/35">Surface</p>
      </div>

      <p className="mono mt-14 text-[10px] uppercase tracking-[0.12em] text-oxide">
        The descent stops here
      </p>
      <h1 className="type-h1 mt-4 max-w-3xl">No page at this depth.</h1>
      <p className="mt-6 max-w-xl text-[17px] leading-8 text-concrete/60">
        The address may be old, or the link may have been cut. The work and the brief are both one
        step away.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/work" className="btn">
          See the work
        </Link>
        <Link href="/brief" className="btn btn-quiet">
          Read the brief
        </Link>
      </div>

      <div className="mt-16 flex flex-wrap gap-6 border-t border-concrete/15 pt-5">
        <Link href="/" className="link-underline">
          Home
        </Link>
        <Link href="/contact" className="link-underline">
          Contact
        </Link>
      </div>
    </div>
  );
}
