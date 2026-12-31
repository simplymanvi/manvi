import type { Metadata } from "next";
import { ViewTransition } from "react";
import { Wordmark } from "@/app/components/wordmark";
import { contact, stories } from "@/lib/stories";

export const metadata: Metadata = {
  title: "Info",
  description: "Stylist and creative consultant based in Paris. Fashion editor of Exhibition Magazine.",
};

const excluded = new Set(["Personal work", "Portrait"]);
const names = [...new Set(stories.map((story) => story.publication).filter((name) => !excluded.has(name)))].sort((a, b) =>
  a.localeCompare(b),
);

export default function InfoPage() {
  return (
    <ViewTransition enter="page-fade" exit="page-fade" default="none">
      <main className="grid-8 gap-y-12 px-safe pt-(--bar) pb-[calc(var(--edge)*4)]">
        <h1 className="sr-only">Info</h1>
        <div className="col-span-full md:col-span-3 md:col-start-3 lg:col-span-4 lg:col-start-3">
          <Wordmark className="h-auto w-full max-w-[22rem]" />
          <div className="mt-[12vh] flex max-w-[34rem] flex-col gap-4 text-pretty">
            <p>Manvi Bhatnagar is a stylist and creative consultant based in Paris, France.</p>
            <p>
              Originally from New Delhi, India, she pursued a degree in creative direction at Istituto Marangoni, leading her to previous
              experiences at Purple, Vogue and Elle magazines.
            </p>
            <p>She is currently the fashion editor of Exhibition Magazine.</p>
          </div>
        </div>
        <dl className="col-span-full grid grid-cols-[auto_1fr] content-start gap-x-4 gap-y-0.5 md:col-span-2 md:col-start-6 lg:col-start-7">
          <dt className="text-muted">Email</dt>
          <dd>
            <a href={`mailto:${contact.email}`} className="link">
              {contact.email}
            </a>
          </dd>
          <dt className="text-muted">Instagram</dt>
          <dd>
            <a href={contact.instagram} target="_blank" rel="noreferrer" className="link">
              {contact.instagramHandle}
            </a>
          </dd>
          <dt className="text-muted">Profile</dt>
          <dd>
            <a href={contact.modelsCom} target="_blank" rel="noreferrer" className="link">
              Models.com
            </a>
          </dd>
          <dt className="text-muted">Based in</dt>
          <dd>Paris</dd>
        </dl>
        <section className="col-span-full md:col-span-3 md:col-start-3 lg:col-span-4 lg:col-start-3" aria-labelledby="worked-with">
          <h2 id="worked-with" className="text-muted">
            Publications and clients
          </h2>
          <p className="mt-2 max-w-[60ch]">{names.join(", ")}</p>
        </section>
      </main>
    </ViewTransition>
  );
}
