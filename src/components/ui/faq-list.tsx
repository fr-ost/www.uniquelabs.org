import { Icon } from "@/components/ui/icons";

/** Questions that open on a click. Works without a script, and the answers are always in the page. */
export function FaqList({ faqs }: { faqs: Array<{ question: string; answer: string }> }) {
  return (
    <div className="divide-y divide-line border-b border-line [&>:first-child>summary]:pt-0">
      {faqs.map((faq) => (
        <details key={faq.question} className="group">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
            <h3 className="text-xl">{faq.question}</h3>
            <span
              aria-hidden
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-raised transition-[background-color,color,rotate] duration-300 ease-out-expo group-open:rotate-45 group-open:bg-signal group-open:text-ink"
            >
              <Icon name="plus" className="h-4 w-4" />
            </span>
          </summary>
          <p className="answer max-w-2xl pb-7 text-lg text-fg-2">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
