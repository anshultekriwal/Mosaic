import type { Metadata } from "next";
import { LinkButton } from "@/components/ui";
import { SURVEY } from "@/lib/content/survey";

export const metadata: Metadata = { title: "About ECHO" };

export default function AboutPage() {
  const willing = SURVEY.findings[0];
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-forest">About ECHO</p>
      <h1 className="mt-3 font-display text-5xl font-semibold leading-tight">Making everyday consumption visible.</h1>
      <p className="mt-6 text-xl leading-relaxed text-ink-soft">
        Climate action is often discussed through large policies and national targets. The consequences of everyday choices, the food we waste, the plastic we discard, the clothes we buy, stay much harder to see.
      </p>

      <Section title="Our mission">
        ECHO, short for <em>Every Choice Has an Impact</em>, is a personal consumption and waste tracker for food, plastic and clothing. It turns ordinary habits into something you can see, understand and change, without judgement, and with suggestions that respect budgets, households and the infrastructure people actually have.
      </Section>

      <Section title="The research question">
        <blockquote className="border-l-4 border-sage pl-5 font-display text-2xl italic leading-snug text-ink">
          How can an interactive, personalised consumption and waste tracker make individuals more aware of the environmental impact of their everyday habits and encourage more sustainable consumption practices?
        </blockquote>
        <ul className="mt-5 list-disc space-y-1 pl-5">
          <li>What do people&apos;s everyday consumption and waste patterns look like?</li>
          <li>How aware are they of the environmental implications of these patterns?</li>
          <li>Is there a gap between environmental awareness and actual behaviour?</li>
          <li>Can a personalised score and practical suggestions make climate action more accessible?</li>
        </ul>
      </Section>

      <Section title="How individual consumption adds up">
        A single bottle or a plate of leftover rice is small. Multiplied across households, cities and a country of more than a billion people, those choices shape national totals of food, plastic and textile waste. Individual change matters, and so does the system around it: collection, recycling, packaging and supply chains. ECHO keeps both in view.
      </Section>

      <Section title="The awareness–action gap">
        In ECHO&apos;s survey of {SURVEY.responses} people, most said they were moderately or very aware of their environmental impact, and most were already doing something about it. Yet convenience, cost, missing infrastructure and hard-to-find alternatives still got in the way. {willing.n} of {willing.of} said they&apos;d be willing to change with simple, personalised suggestions. ECHO is designed around that gap.
      </Section>

      <Section title="How ECHO helps">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <strong>Record:</strong> a five-minute questionnaire, then a 90-second weekly check-in and optional one-tap logging.
          </li>
          <li>
            <strong>Understand:</strong> a transparent score for food, plastic and clothing, with every indicator explained.
          </li>
          <li>
            <strong>Improve:</strong> personalised, mostly free suggestions, measurable goals checked against your own data, and progress over time.
          </li>
        </ol>
      </Section>

      <Section title="An academic prototype">
        ECHO was created for <em>Art and Ecology in the Wake of Climate Change</em>. Its scores are experimental and provisional. See the <a href="/methodology" className="font-semibold text-forest underline">methodology</a> for exactly how they&apos;re calculated and what they can&apos;t tell you.
      </Section>

      <div className="mt-12 flex flex-wrap gap-3">
        <LinkButton href="/start" size="lg">
          Discover my ECHO Score
        </LinkButton>
        <LinkButton href="/explore" size="lg" variant="secondary">
          Explore India&apos;s story
        </LinkButton>
      </div>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <div className="mt-3 leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}
