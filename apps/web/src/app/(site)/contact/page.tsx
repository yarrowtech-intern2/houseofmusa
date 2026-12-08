import type { Metadata } from "next";
import { ContactDetailsInline } from "@/components/contact/ContactDetailsInline";
import { ConsultationForm } from "@/components/contact/ConsultationForm";
import { getPublicSiteSettings } from "@/lib/siteSettings";

export const metadata: Metadata = {
  title: "Book a Consultation",
  description: "Tell Haus of Musa about your project and request a consultation.",
};

export default async function ContactPage() {
  const settings = await getPublicSiteSettings();

  return (
    <main className="min-h-screen bg-white px-6 py-32 text-black sm:px-12 lg:px-24">
      <div className="mx-auto max-w-2xl">
        <p className="text-xs uppercase tracking-wide text-black/50">Consultation</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Tell us what you are building.</h1>
        <p className="mt-4 max-w-xl text-base text-black/70">
          Share the problem, timeline, and kind of system you need. The request lands in the admin dashboard as a
          contact lead.
        </p>
        <ContactDetailsInline contactDetails={settings.contactDetails} />

        <div className="mt-12">
          <ConsultationForm contactDetails={settings.contactDetails} />
        </div>
      </div>
    </main>
  );
}
