import { CourseNav } from "@/components/course/CourseNav";
import { BaybayinFaq } from "@/components/faq/BaybayinFaq";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqJsonLd, resolveSiteOrigin } from "@/lib/site-seo";

export default function FaqPage() {
  return (
    <div className="container mx-auto w-full max-w-3xl p-4 pb-10">
      <JsonLd data={faqJsonLd(resolveSiteOrigin())} />
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-blue-200">Baybayin questions</h1>
        <p className="mt-2 text-sm leading-6 text-blue-100">
          Short answers for the Tagalog Baybayin taught in BaybayInscribe. A consonant already includes a, so bata is ᜊᜆ. Nga is one character, ᜅ.
        </p>
        <CourseNav omit="/faq" className="mt-4" />
      </header>
      <BaybayinFaq />
    </div>
  );
}
