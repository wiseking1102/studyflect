import type { Metadata } from "next";
import { BookOpenCheck, ClipboardList, LineChart, ShieldCheck } from "lucide-react";
import { ReadingProgress } from "@/components/marketing/reading-progress";
import { INDEPENDENCE_NOTICE } from "@/config/brand";

export const metadata: Metadata = { title: "How it works" };

const steps = [
  {
    icon: ShieldCheck,
    title: "1. Try a sample without an account",
    body: "One question, with full review. Nothing is stored until you choose to create an account.",
  },
  {
    icon: ClipboardList,
    title: "2. Choose four subjects",
    body: "Pick the four subjects you plan to sit, then take a short diagnostic. It sets your first topic list.",
  },
  {
    icon: BookOpenCheck,
    title: "3. Practise by topic, or sit a full mock",
    body: "Practice mode gives feedback after each answer. Mock mode uses the exam rules stored in the database: question counts, duration and options.",
  },
  {
    icon: LineChart,
    title: "4. Review and repeat",
    body: "Results show correct, wrong and unanswered counts. The review explains every option, and wrong answers become revision items.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <ReadingProgress />
      <div className="mx-auto w-full max-w-3xl px-4 py-14">
        <h1 className="text-[1.75rem]">How it works</h1>
        <p className="measure mt-3 text-ink-muted">
          Four steps, from your first sample question to a study list that
          changes as you improve.
        </p>

        <ol className="mt-10 space-y-8">
          {steps.map((step) => (
            <li key={step.title} className="flex gap-4">
              <step.icon aria-hidden="true" className="mt-1 size-6 shrink-0 text-primary" />
              <div>
                <h2 className="text-[1.375rem] font-semibold">{step.title}</h2>
                <p className="measure mt-1 text-ink-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <section className="mt-12 border-t border-border pt-8">
          <h2 className="text-[1.375rem]">What the exam screen does</h2>
          <ul className="measure mt-3 space-y-2 text-ink-muted">
            <li>The server sets the start time and the expiry. Your clock only displays it.</li>
            <li>Answers save as you go. Unsent answers queue on your device and retry.</li>
            <li>You can flag questions and use the map to jump between them.</li>
            <li>The whole paper loads at the start, so a weak connection does not block navigation.</li>
            <li>Submit is safe to press twice. Expiry submits once, even if the browser is closed.</li>
          </ul>
        </section>

        <section className="mt-10 border-t border-border pt-8">
          <h2 className="text-[1.375rem]">Exam rules come from configuration</h2>
          <p className="measure mt-2 text-ink-muted">
            Question counts, duration and option labels live in the database as
            an exam template. We publish the template we use on every results
            page, so you can check it. If the official manual changes, we update
            the template, not the screen.
          </p>
          <p className="measure mt-3 text-sm text-ink-muted">
            {INDEPENDENCE_NOTICE}
          </p>
        </section>
      </div>
    </>
  );
}
