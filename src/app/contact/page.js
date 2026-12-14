import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import EmailCopy from "@/components/EmailCopy";
import { SITE } from "@/data/site";
import s from "./contact.module.css";

export const metadata = {
  title: "Contact",
  description:
    "Contact Vignesh T about full-stack developer internships, full-time roles or project work.",
  alternates: { canonical: "/contact" },
};

const CHANNELS = [
  { label: "GitHub", value: SITE.socials.github.user, href: SITE.socials.github.href, external: true },
  {
    label: "LinkedIn",
    value: "vignesh-t-web-dev",
    href: SITE.socials.linkedin.href,
    external: true,
  },
  { label: "LeetCode", value: SITE.socials.leetcode.user, href: SITE.socials.leetcode.href, external: true },
  { label: "Résumé", value: "Download PDF", href: SITE.resume, download: true },
];

export default function ContactPage() {
  return (
    <main>
      <header className={s.hero}>
        <div className="shell">
          <div className={s.topline}>
            <p className="label text-concrete/55">Contact / 05</p>
            <p className="label text-concrete/35">Open to work / Full-stack</p>
          </div>

          <div className={`${s.heroGrid} grid12`}>
            <div className="col-span-12 lg:col-span-8">
              <h1 className="type-h1">
                What are you
                <br />
                building?
              </h1>
              <p className={s.lead}>
                I&apos;m finishing an ECE degree and looking for a full-stack developer role or
                internship. Email is the fastest route. The form below reaches the same inbox.
              </p>
            </div>

            <div className="col-span-12 mt-9 lg:col-span-3 lg:col-start-10 lg:mt-1">
              <dl className={s.facts}>
                <div className={s.fact}>
                  <dt className={s.factLabel}>Status</dt>
                  <dd className={`${s.factValue} ${s.status}`}>
                    <span className={s.dot} aria-hidden="true" />
                    <span>{SITE.availability}</span>
                  </dd>
                </div>
                <div className={s.fact}>
                  <dt className={s.factLabel}>Based</dt>
                  <dd className={s.factValue}>{SITE.location}</dd>
                </div>
                <div className={s.fact}>
                  <dt className={s.factLabel}>Focus</dt>
                  <dd className={s.factValue}>React + ASP.NET Core</dd>
                </div>
              </dl>
            </div>
          </div>

          <EmailCopy />
        </div>
      </header>

      <section className="shell py-16 md:py-24">
        <div className="grid12">
          <div className="col-span-12 lg:col-span-4">
            <p className="label text-concrete/50">01 / Direct</p>
            <h2 className="type-h3 mt-4">Other channels.</h2>

            <ul className={s.channels}>
              {CHANNELS.map((channel) => (
                <li key={channel.label}>
                  <a
                    href={channel.href}
                    className={s.channel}
                    {...(channel.external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    {...(channel.download ? { download: "Vignesh-T-Resume.pdf" } : {})}
                  >
                    <span className={s.channelLabel}>{channel.label}</span>
                    <span className={s.channelValue}>{channel.value}</span>
                    <span className={s.channelArrow} aria-hidden="true">
                      {channel.download ? "↓" : "↗"}
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <p className={s.channelNote}>
              The résumé is the short version. <Link href="/brief">The brief</Link> is the one-screen
              version for a first pass.
            </p>
          </div>

          <div className="col-span-12 mt-14 lg:col-span-7 lg:col-start-6 lg:mt-0">
            <p className="label text-concrete/50">02 / Form</p>
            <h2 className="type-h3 mt-4">Or leave a message.</h2>
            <ContactForm />
          </div>
        </div>
      </section>

      <section className="shell pb-16 md:pb-24">
        <div className={s.briefRow}>
          <p className={s.briefText}>Hiring and short on time? The whole profile fits on one page.</p>
          <Link href="/brief" className={s.briefLink}>
            Open the brief →
          </Link>
        </div>
      </section>
    </main>
  );
}
