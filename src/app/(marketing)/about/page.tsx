import type { Metadata } from "next";
import { INDEPENDENCE_NOTICE, PRODUCT_NAME } from "@/config/brand";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14">
      <h1 className="text-[1.75rem]">About {PRODUCT_NAME}</h1>
      <p className="measure mt-3 text-ink-muted">
        {PRODUCT_NAME} is a small team building a practice tool for candidates
        who will sit the computer-based UTME. We started from one problem: many
        candidates practise with a paper booklet, then meet a computer screen for
        the first time in the hall.
      </p>

      <section className="mt-8">
        <h2 className="text-[1.375rem]">What we care about</h2>
        <ul className="measure mt-3 space-y-2 text-ink-muted">
          <li>
            The screen should feel calm. An exam hall with a good tutor in it,
            not a dashboard full of charts.
          </li>
          <li>
            Feedback must teach. A score without review does not change what you
            do next.
          </li>
          <li>
            Content needs a source and a rights record. If we cannot show where
            an item came from and who approved it, it does not publish.
          </li>
          <li>
            We collect the minimum. No NIN, no biometrics, no registration
            credentials.
          </li>
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-[1.375rem]">Who we are not</h2>
        <p className="measure mt-2 text-ink-muted">{INDEPENDENCE_NOTICE}</p>
        <p className="measure mt-2 text-ink-muted">
          We do not sell predicted or leaked questions, and we do not promise a
          score or an admission.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-[1.375rem]">Where this build is</h2>
        <p className="measure mt-2 text-ink-muted">
          This is an early build. The learning product comes first. Payments,
          offline packs and event features sit behind flags until the legal,
          content and operating work is done.
        </p>
      </section>
    </div>
  );
}
