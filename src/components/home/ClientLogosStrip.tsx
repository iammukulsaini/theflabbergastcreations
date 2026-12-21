import { BlurImage } from "@/components/common/BlurImage";

export interface ClientLogoItem {
  id: string;
  name: string;
  logoUrl: string;
  alt: string;
  websiteUrl: string;
}

export function ClientLogosStrip({
  logos,
}: {
  logos: ClientLogoItem[];
  title?: string;
}) {
  if (logos.length === 0) return null;

  return (
    <section
      aria-label="Brands and Clients"
      className="bg-white py-12 md:py-16"
    >
      <div className="mx-auto max-w-[1300px] px-6 md:px-10">
        <div className="grid grid-cols-2 items-center gap-8 sm:grid-cols-3 lg:grid-cols-6">
          {logos.map((logo) => {
            const img = (
              <div className="relative mx-auto h-16 w-40 opacity-35 transition-opacity duration-300 hover:opacity-85">
                <BlurImage
                  src={logo.logoUrl}
                  alt={logo.alt || logo.name}
                  fill
                  sizes="160px"
                  className="object-contain"
                />
              </div>
            );

            return logo.websiteUrl ? (
              <a
                key={logo.id}
                href={logo.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={logo.name}
                className="block py-2"
              >
                {img}
              </a>
            ) : (
              <div key={logo.id} className="py-2">
                {img}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
