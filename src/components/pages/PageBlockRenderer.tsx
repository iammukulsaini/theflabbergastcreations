import { BlurImage } from "@/components/common/BlurImage";

export interface PageBlockRecord {
  id: string;
  type: string;
  data: string;
}

function safeParseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function PageBlockRenderer({ blocks }: { blocks: PageBlockRecord[] }) {
  return (
    <div className="space-y-14">
      {blocks.map((block) => {
        if (block.type === "text") {
          const data = safeParseJson<{ heading?: string; body?: string }>(
            block.data,
            {}
          );
          return (
            <section key={block.id} className="mx-auto max-w-3xl space-y-4">
              {data.heading && (
                <h2 className="font-display text-3xl text-[#100f17]">
                  {data.heading}
                </h2>
              )}
              {data.body && (
                <div className="whitespace-pre-line text-base leading-relaxed text-[#7d7d84]">
                  {data.body}
                </div>
              )}
            </section>
          );
        }

        if (block.type === "image") {
          const data = safeParseJson<{
            url?: string;
            alt?: string;
            caption?: string;
          }>(block.data, {});
          if (!data.url) return null;
          return (
            <figure key={block.id} className="space-y-3">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#dfddd7]">
                <BlurImage
                  src={data.url}
                  alt={data.alt || "Portfolio image"}
                  fill
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="object-cover"
                />
              </div>
              {data.caption && (
                <figcaption className="text-center text-xs text-[#7d7d84]">
                  {data.caption}
                </figcaption>
              )}
            </figure>
          );
        }

        if (block.type === "gallery") {
          const data = safeParseJson<{
            images?: Array<{ url: string; alt?: string }>;
          }>(block.data, {});
          const imgs = data.images ?? [];
          if (imgs.length === 0) return null;
          return (
            <div
              key={block.id}
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {imgs.map((img, i) => (
                <div
                  key={`${block.id}-${i}`}
                  className="relative aspect-[4/3] overflow-hidden bg-[#dfddd7]"
                >
                  <BlurImage
                    src={img.url}
                    alt={img.alt || `Gallery image ${i + 1}`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          );
        }

        if (block.type === "video") {
          const data = safeParseJson<{ url?: string; title?: string }>(
            block.data,
            {}
          );
          if (!data.url) return null;
          return (
            <div
              key={block.id}
              className="relative aspect-video w-full overflow-hidden bg-black"
            >
              <iframe
                src={data.url}
                title={data.title || "Embedded video"}
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          );
        }

        if (block.type === "two-column") {
          const data = safeParseJson<{
            leftHeading?: string;
            leftBody?: string;
            rightImageUrl?: string;
            rightImageAlt?: string;
            rightBody?: string;
          }>(block.data, {});
          return (
            <div
              key={block.id}
              className="grid items-center gap-10 md:grid-cols-2"
            >
              <div className="space-y-4">
                {data.leftHeading && (
                  <h2 className="font-display text-3xl text-[#100f17]">
                    {data.leftHeading}
                  </h2>
                )}
                {data.leftBody && (
                  <p className="whitespace-pre-line text-base leading-relaxed text-[#7d7d84]">
                    {data.leftBody}
                  </p>
                )}
              </div>
              {data.rightImageUrl ? (
                <div className="relative aspect-[4/3] overflow-hidden bg-[#dfddd7]">
                  <BlurImage
                    src={data.rightImageUrl}
                    alt={data.rightImageAlt || data.leftHeading || "Feature"}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="whitespace-pre-line text-base leading-relaxed text-[#7d7d84]">
                  {data.rightBody}
                </div>
              )}
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
