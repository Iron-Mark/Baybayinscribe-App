import { baybayinAnswers } from "@/lib/baybayin-answers";

export function BaybayinFaq() {
  return (
    <div className="flex flex-col gap-6">
      {baybayinAnswers.map((item, index) => (
        <section key={item.question} aria-labelledby={`baybayin-q-${index}`}>
          <h2 id={`baybayin-q-${index}`} className="text-lg font-medium text-card-foreground">
            {item.question}
          </h2>
          <p className="mt-1 text-sm leading-6 text-blue-100">{item.answer}</p>
        </section>
      ))}
    </div>
  );
}
