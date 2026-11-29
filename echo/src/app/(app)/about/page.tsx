import type { Metadata } from "next";
import Link from "next/link";
import { LinkButton } from "@/components/ui";

export const metadata: Metadata = { title: "About Us" };

const AIMS = [
  ["Awareness", "Help people recognise the environmental consequences of everyday consumption."],
  ["Understanding", "Make individual consumption and waste patterns visible through personalised insights."],
  ["Accountability", "Encourage people to reflect on their habits and take ownership of the choices within their control."],
  ["Action", "Translate awareness into realistic weekly goals and sustainable practices."],
  ["Collective change", "Demonstrate how small, consistent individual actions can contribute to wider environmental progress."],
];

const STATS = [
  ["1.85 lakh tonnes", "of solid waste generated in India every day"],
  ["55 kg", "of household food waste per person, every year"],
  ["4.14 million tonnes", "of plastic waste generated every year"],
  ["7.07 million tonnes", "of textile waste every year, across production and consumption"],
];

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 md:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-forest">About Us</p>
      <h1 className="mt-3 font-display text-5xl font-semibold leading-tight">Making everyday consumption visible</h1>
      <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink-soft">
        <p>
          Climate action is often discussed through large policies and national targets. The consequences of everyday choices, the food we waste, the plastic we discard, the clothes we buy, stay much harder to see.
        </p>
        <p>
          Yet they add up. India generates approximately 1.85 lakh tonnes of solid waste every day. Households waste an estimated 55 kg of food per person each year, the country reports more than 4 million tonnes of plastic waste annually, and textile waste runs to around 7 million tonnes a year. ECHO brings these patterns down to the scale of one person and one week, so they can be understood and changed.
        </p>
      </div>
      <dl className="mt-8 grid gap-3 sm:grid-cols-2">
        {STATS.map(([n, l]) => (
          <div key={n} className="rounded-2xl bg-paper p-4 ring-1 ring-line">
            <dt className="font-display text-2xl font-semibold text-forest">{n}</dt>
            <dd className="text-sm text-ink-soft">{l}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-ink-mute">
        Sources for the food, plastic and textile figures are on the <Link href="/explore" className="underline">Explore India</Link> page and in the <Link href="/methodology#sources" className="underline">methodology</Link>.
      </p>

      <section className="mt-14" aria-labelledby="mission-h">
        <h2 id="mission-h" className="font-display text-2xl font-semibold">
          ECHO&apos;s mission
        </h2>
        <div className="mt-4 rounded-3xl bg-moss p-7 text-ivory md:p-9">
          <p className="font-display text-3xl font-semibold text-ivory">Making every choice count</p>
          <div className="mt-4 space-y-3 leading-relaxed text-ivory/85">
            <p>
              ECHO aims to bridge the gap between environmental awareness and everyday action by helping individuals understand their consumption patterns, recognise the waste they generate and make meaningful, sustainable changes to their daily habits.
            </p>
            <p>Through personalised sustainability scores, behavioural insights and achievable weekly goals, ECHO makes conscious consumption more accessible, practical and achievable.</p>
          </div>
          <div className="my-6 h-px bg-ivory/20" />
          <p className="font-display text-xl font-semibold text-terracotta">Small steps. Collective impact. A bigger ECHO.</p>
        </div>
        <h3 className="mt-8 font-display text-xl font-semibold">What ECHO ultimately wants to achieve</h3>
        <ol className="mt-3 space-y-2">
          {AIMS.map(([t, d], i) => (
            <li key={t} className="flex gap-3 text-ink-soft">
              <span className="font-semibold text-ink">{i + 1}.</span>
              <span>
                <strong className="text-ink">{t}:</strong> {d}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14 rounded-3xl bg-sage-soft p-7 ring-1 ring-sage md:p-9" aria-labelledby="rq-h">
        <h2 id="rq-h" className="font-display text-2xl font-semibold text-moss">
          Research question
        </h2>
        <p className="mt-4 text-xl italic leading-snug text-ink">
          How can an interactive, personalised consumption and waste tracker make individuals more aware of the environmental impact of their everyday habits and encourage more sustainable consumption practices?
        </p>
        <ul className="mt-5 list-disc space-y-1.5 pl-5 text-ink-soft">
          <li>What do people&apos;s everyday consumption and waste patterns look like?</li>
          <li>How aware are they of the environmental implications of these patterns?</li>
          <li>Is there a gap between environmental awareness and actual behaviour?</li>
          <li>Can a personalised score and practical suggestions make climate action more accessible?</li>
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="add-h">
        <h2 id="add-h" className="font-display text-2xl font-semibold">
          How individual consumption adds up
        </h2>
        <p className="mt-3 leading-relaxed text-ink-soft">
          A single bottle or a plate of leftover rice is small. Multiplied across households, cities and a country of more than a billion people, those choices shape national totals of food, plastic and textile waste. Individual change matters, and so does the system around it: collection, recycling, packaging and supply chains. ECHO keeps both in view.
        </p>
      </section>

      <section className="mt-12" aria-labelledby="help-h">
        <h2 id="help-h" className="font-display text-2xl font-semibold">
          How ECHO helps
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-ink-soft">
          <li>
            <strong className="text-ink">Record:</strong> a five-minute questionnaire, then a 90-second weekly check-in and an optional daily log.
          </li>
          <li>
            <strong className="text-ink">Understand:</strong> a transparent score for food, plastic and clothing, with every indicator explained.
          </li>
          <li>
            <strong className="text-ink">Improve:</strong> personalised, mostly free suggestions, measurable goals checked against your own data, and progress over time.
          </li>
        </ol>
      </section>

      <section className="mt-12" aria-labelledby="proto-h">
        <h2 id="proto-h" className="font-display text-2xl font-semibold">
          An academic prototype
        </h2>
        <p className="mt-3 leading-relaxed text-ink-soft">
          ECHO was created as part of an academic project for the course &lsquo;Art and Ecology in the Wake of Climate Change&rsquo; taught at Ashoka University by an undergraduate student. Its scores are experimental and provisional. See the{" "}
          <Link href="/methodology" className="font-semibold text-forest underline">
            methodology
          </Link>{" "}
          for exactly how they&apos;re calculated and what they can&apos;t tell you.
        </p>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <LinkButton href="/start" size="lg">
          Discover My ECHO Score
        </LinkButton>
        <LinkButton href="/explore" size="lg" variant="secondary">
          Explore India&apos;s Story
        </LinkButton>
      </div>
    </article>
  );
}
