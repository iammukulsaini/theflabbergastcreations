import Link from "next/link";
import Image from "next/image";
import type { NavMenuItem, SiteSettingsData } from "@/lib/site-data";
import { CurrentYear } from "./CurrentYear";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
    </svg>
  );
}

function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
      <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3v6Z" />
    </svg>
  );
}

interface SiteFooterProps {
  settings: SiteSettingsData;
  menuItems: NavMenuItem[];
}

export function SiteFooter({ settings, menuItems }: SiteFooterProps) {
  const footerLinks = menuItems.filter(
    (item) => item.location === "footer" || item.location === "both"
  );

  const socials = [
    { name: "Facebook", href: settings.facebookUrl, Icon: FacebookIcon },
    { name: "Twitter", href: settings.twitterUrl, Icon: TwitterIcon },
    { name: "Instagram", href: settings.instagramUrl, Icon: InstagramIcon },
    { name: "YouTube", href: settings.youtubeUrl, Icon: YoutubeIcon },
  ].filter((s) => Boolean(s.href && s.href.trim() && s.href !== "#"));

  return (
    <footer className="mt-auto bg-[#efece6] text-[#100f17]">
      <div className="mx-auto max-w-[1300px] px-6 py-16 md:px-10 md:py-20">
        {/* Top Row: TFC Logo + Navigation */}
        <div className="flex flex-col gap-6 border-b border-[#dfddd7] pb-12 md:flex-row md:items-center md:justify-between">
          <Link href="/" className="inline-flex items-center">
            {settings.logoUrl ? (
              <div className="relative h-14 w-24">
                <Image
                  src={settings.logoUrl}
                  alt={settings.logoAlt || settings.siteTitle}
                  fill
                  sizes="96px"
                  className="object-contain object-left"
                />
              </div>
            ) : (
              <span className="font-display text-3xl text-[#100f17]">
                {settings.siteTitle}
              </span>
            )}
          </Link>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-8 gap-y-2"
          >
            {footerLinks.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                target={item.openInNewTab ? "_blank" : undefined}
                rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                className="font-display text-[17px] text-[#100f17] transition-colors hover:text-[#c1994f]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Middle Row: Address & Direct Contact */}
        <div className="grid gap-8 py-12 md:grid-cols-12">
          <div className="md:col-span-5 text-[15px] leading-relaxed text-[#7d7d84]">
            <p>{settings.address}</p>
          </div>

          <div className="md:col-span-7 space-y-2">
            <a
              href={`tel:${settings.phone.replace(/\s+/g, "")}`}
              className="block font-display text-xl text-[#100f17] transition-colors hover:text-[#c1994f]"
            >
              {settings.phone}
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="inline-block border-b border-[#100f17]/40 pb-0.5 text-sm text-[#7d7d84] transition-colors hover:border-[#c1994f] hover:text-[#100f17]"
            >
              {settings.email}
            </a>
          </div>
        </div>

        {/* Bottom Row: Copyright + Circular White Social Buttons */}
        <div className="flex flex-col gap-5 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#7d7d84]">
            Copyright &copy; <CurrentYear /> {settings.footerText}
          </p>

          {socials.length > 0 && (
            <div className="flex items-center gap-3">
              {socials.map(({ name, href, Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#100f17] shadow-xs transition-all hover:bg-[#100f17] hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
