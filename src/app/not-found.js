import Link from "next/link";
import s from "./not-found.module.css";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className={`shell ${s.wrap}`}>
      <div className="page-meta">
        <span>Error 404</span>
        <span>No route</span>
      </div>

      <p className={s.code}>Nothing at this address</p>
      <h1 className={`page-title ${s.title}`}>
        OFF THE <em>MAP.</em>
      </h1>
      <p className={s.lede}>
        The address may be old, or the link may have moved. The work, the notes and the brief are
        one step away.
      </p>

      <div className={s.actions}>
        <Link href="/work" className="btn">
          See the work ↗
        </Link>
        <Link href="/brief" className="btn btn-quiet">
          Read the brief
        </Link>
      </div>

      <div className={s.links}>
        <Link href="/">Home</Link>
        <Link href="/about">About</Link>
        <Link href="/activity">Activity</Link>
        <Link href="/notes">Notes</Link>
        <Link href="/contact">Contact</Link>
      </div>
    </div>
  );
}
