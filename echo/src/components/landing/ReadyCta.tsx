import { ArrowRight, FlaskConical } from "lucide-react";
import { LinkButton } from "@/components/ui";

/** The closing call to action, shared by the home page and Explore India. */
export function ReadyCta() {
  return (
    <section aria-labelledby="cta-h" className="relative overflow-hidden bg-forest py-24 text-center text-ivory">
      <svg aria-hidden className="absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 opacity-15" viewBox="0 0 100 100">
        {[10, 18, 26, 34, 42, 50].map((r) => (
          <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="#B9D9AF" strokeWidth="0.3" />
        ))}
      </svg>
      <div className="relative mx-auto flex max-w-2xl flex-col items-center px-4">
        <h2 id="cta-h" className="font-display text-4xl font-semibold md:text-6xl">
          Ready to see your ECHO?
        </h2>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <LinkButton href="/start" size="lg">
            Start My Journey <ArrowRight className="h-4 w-4" />
          </LinkButton>
          <LinkButton href="/start?demo=1" variant="outline-light" size="lg">
            <FlaskConical className="h-4 w-4" /> Explore The Demo
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
