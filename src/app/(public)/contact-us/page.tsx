import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { getSiteSettings } from "@/lib/site-data";
import { PageTitleBanner } from "@/components/common/PageTitleBanner";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with The Flabbergast Creations in Jaipur for wedding, pre-wedding, fashion, architectural, and product photography bookings.",
};

export default async function ContactUsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="bg-[#f7f5f1]">
      <PageTitleBanner title="Contact us" />

      <section className="mx-auto max-w-[1300px] px-6 py-16 md:px-10 md:py-24">
        <div className="grid gap-14 lg:grid-cols-12">
          {/* Left Column (~40%): Heading & Gold Outline Icons */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#7d7d84]">
                Contact Us
              </p>
              <h2 className="font-display text-4xl font-normal leading-[1.1] text-[#100f17] sm:text-5xl">
                Have questions?
                <br />
                Get in touch!
              </h2>
              <p className="text-[16px] leading-[1.65] text-[#7d7d84]">
                Planning a wedding, fashion campaign, architectural showcase, or
                product shoot in Jaipur or beyond? Share your dates and story
                below.
              </p>
            </div>

            <div className="space-y-4 pt-2 text-[15px]">
              <div className="flex items-start gap-3.5 text-[#7d7d84]">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#c1994f]" />
                <span>{settings.address}</span>
              </div>

              <a
                href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                className="flex items-center gap-3.5 font-medium text-[#100f17] transition-colors hover:text-[#c1994f]"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#c1994f]" />
                <span>{settings.phone}</span>
              </a>

              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-3.5 text-[#7d7d84] transition-colors hover:text-[#100f17]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#c1994f]" />
                <span>{settings.email}</span>
              </a>
            </div>
          </div>

          {/* Right Column (~60%): Bottom-Border Form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Full-Width Embedded Google Map directly above Footer */}
      {settings.googleMapUrl && (
        <section aria-label="Studio Location Map" className="w-full">
          <iframe
            title="The Flabbergast Creations Studio Map"
            src={settings.googleMapUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-[380px] w-full border-0 md:h-[440px]"
          />
        </section>
      )}
    </div>
  );
}
