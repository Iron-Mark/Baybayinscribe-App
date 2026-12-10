import { baybayinAnswers } from "@/lib/baybayin-answers";

export function HomeAnswers() {
  return (
    <section aria-labelledby="baybayin-answers" className="mb-8 w-full max-w-3xl">
      <h2
        id="baybayin-answers"
        className="mb-2 text-2xl font-medium uppercase text-card-foreground"
      >
        Baybayin in short
      </h2>
      <div>
        {baybayinAnswers.map((item) => (
          <details key={item.question} className="border-b border-blue-400/30 py-2">
            <summary className="cursor-pointer text-base font-medium text-card-foreground">
              {item.question}
            </summary>
            <p className="pt-1 text-sm leading-6 text-blue-100">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
