import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

if (typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile();
  } catch {
    // .env may already be loaded by the environment or Prisma CLI
  }
}

const prisma = new PrismaClient();

const HERO_SLIDES = [
  {
    imageUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/05/VIS_5500-HDR-1.webp",
    alt: "Architectural and heritage photography by Vishal Saini",
    caption: "We craft emotional photo projects",
    subcaption: "Photography Studio",
  },
  {
    imageUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/VIS_8254-copy.webp",
    alt: "Emotional portrait and editorial photography",
    caption: "We craft emotional photo projects",
    subcaption: "Photography Studio",
  },
  {
    imageUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/VIS_5935-copy.webp",
    alt: "Fine product photography in warm studio light",
    caption: "We craft emotional photo projects",
    subcaption: "Photography Studio",
  },
  {
    imageUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/1-da-yVIS_9357-copy.webp",
    alt: "Intimate celebration captured in natural light",
    caption: "We craft emotional photo projects",
    subcaption: "Photography Studio",
  },
  {
    imageUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/VIS_6196-copy.webp",
    alt: "Editorial fashion and portrait session",
    caption: "We craft emotional photo projects",
    subcaption: "Photography Studio",
  },
  {
    imageUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/VIS_1643-copy.webp",
    alt: "Timeless portrait storytelling by Vishal Saini",
    caption: "We craft emotional photo projects",
    subcaption: "Photography Studio",
  },
  {
    imageUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/VIS_1028.webp",
    alt: "Manisha and Himanshu wedding celebration frame",
    caption: "We craft emotional photo projects",
    subcaption: "Photography Studio",
  },
  {
    imageUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/VIS_0769-copy.webp",
    alt: "Candid emotion and movement during wedding festivities",
    caption: "We craft emotional photo projects",
    subcaption: "Photography Studio",
  },
  {
    imageUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/VIS_1812-copy.webp",
    alt: "Couple portrait framed in architectural elegance",
    caption: "We craft emotional photo projects",
    subcaption: "Photography Studio",
  },
  {
    imageUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/VIS_4226-copy.webp",
    alt: "Artistic composition and dramatic studio lighting",
    caption: "We craft emotional photo projects",
    subcaption: "Photography Studio",
  },
  {
    imageUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/DSC_9410-copy.webp",
    alt: "Jaipur wedding ceremony storytelling",
    caption: "We craft emotional photo projects",
    subcaption: "Photography Studio",
  },
];

const CATEGORIES = [
  {
    name: "Wedding",
    slug: "wedding",
    coverImage:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/Wedding-copy.webp",
    coverAlt: "Wedding photography by The Flabbergast Creations",
    description:
      "Soulful wedding stories documented with candid grace, vibrant traditions, and timeless editorial framing.",
    visibleInMenu: true,
    order: 1,
  },
  {
    name: "Pre Wedding",
    slug: "pre-wedding",
    coverImage:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/pre-wed-copy.webp",
    coverAlt: "Pre-wedding photography in Jaipur and destination locations",
    description:
      "Intimate couple narratives crafted in golden hour light and iconic architectural backdrops.",
    visibleInMenu: true,
    order: 2,
  },
  {
    name: "Fashion",
    slug: "fashion",
    coverImage:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/fashion-copy.webp",
    coverAlt: "Editorial fashion photography by Vishal Saini",
    description:
      "High-contrast editorial lookbooks, designer campaigns, and expressive studio portraiture.",
    visibleInMenu: true,
    order: 3,
  },
  {
    name: "Architectural",
    slug: "architectural",
    coverImage:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/architecture-copy.webp",
    coverAlt: "Architectural and interior design photography",
    description:
      "Precision architectural and interior photography highlighting geometry, materiality, and ambient light.",
    visibleInMenu: true,
    order: 4,
  },
  {
    name: "Products",
    slug: "products",
    coverImage:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/product-copy.webp",
    coverAlt: "Commercial product and jewelry photography",
    description:
      "Bespoke commercial and jewelry imagery designed for luxury retail, lookbooks, and digital campaigns.",
    visibleInMenu: true,
    order: 5,
  },
  {
    name: "Workshops",
    slug: "workshops",
    coverImage:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/06/Workshops-copy.webp",
    coverAlt: "Photography workshops and creative mentorship",
    description:
      "Hands-on photography workshops and lighting sessions sharing real-world visual storytelling craft.",
    visibleInMenu: true,
    order: 6,
  },
];

const WEDDING_PROJECTS = [
  {
    title: "Manisha & Himanshu",
    slug: "manisha-himanshu",
    coverImage:
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/VIS_1028-scaled.webp",
    coverAlt: "Manisha and Himanshu wedding portrait",
    description:
      "An intimate celebration filled with joyful rituals, warm family moments, and candid portraits framed in golden evening light.",
    client: "Manisha & Himanshu",
    art: "Editorial Wedding Photography",
    tech: "Full-Frame Mirror-less, Natural & Strobed Light",
    projectDate: "December, 2024",
    featured: true,
    order: 1,
    images: [
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/VIS_1028-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/VIS_1048-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/VIS_1000-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/VIS_0976-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/VIS_1043-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/VIS_0947-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/VIS_0949-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/VIS_0935-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/VIS_0888-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/VIS_0876-2048x1363.webp",
    ],
  },
  {
    title: "Vishnu",
    slug: "vishnu",
    coverImage:
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_2377-scaled.webp",
    coverAlt: "Vishnu wedding celebration photography",
    description:
      "Classic royal portraits and vibrant ceremonial details captured across a multi-day celebration in Rajasthan.",
    client: "Vishnu",
    art: "Wedding Portraiture",
    tech: "Prime Lenses, Color Grading",
    projectDate: "December, 2024",
    featured: true,
    order: 2,
    images: [
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_2377-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_2373-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_2374-scaled.webp",
    ],
  },
  {
    title: "Prerana & Atul",
    slug: "prerana-atul",
    coverImage:
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_2766-scaled.webp",
    coverAlt: "Prerana and Atul wedding story",
    description:
      "Heartfelt vows, joyous dance evenings, and understated elegance preserved in an expressive editorial wedding series.",
    client: "Prerana & Atul",
    art: "Documentary Wedding Storytelling",
    tech: "Dual-Body Prime Kit, Ambient Light",
    projectDate: "December, 2024",
    featured: true,
    order: 3,
    images: [
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_2766-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_2644-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_2702-2048x1365.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_2705-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_2889-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_2913-2048x1365.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_5132-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_5106-scaled.webp",
    ],
  },
  {
    title: "Stardom",
    slug: "stardom",
    coverImage:
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC_8812-scaled.webp",
    coverAlt: "Stardom grand wedding celebration",
    description:
      "Grand evening festivities, dramatic architectural lighting, and cinematic couple frames bathed in warm celebration.",
    client: "Stardom Celebration",
    art: "Cinematic Event & Wedding Coverage",
    tech: "High-Speed Sync Strobes, 35mm & 85mm Primes",
    projectDate: "December, 2024",
    featured: true,
    order: 4,
    images: [
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC_8812-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/VIS_5045-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC_7579-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC_7820-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC_7786-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC_7779-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC_7766-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC_7752-2048x1363.webp",
    ],
  },
  {
    title: "Shalini & Abhinav",
    slug: "shalini-abhinav",
    coverImage:
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DDC_8283-scaled.webp",
    coverAlt: "Shalini and Abhinav wedding photography",
    description:
      "From quiet getting-ready moments to joyful pheras, an authentic visual chronicle of Shalini and Abhinav's wedding.",
    client: "Shalini & Abhinav",
    art: "Candid & Fine-Art Wedding",
    tech: "Full-Frame Digital, Editorial Toning",
    projectDate: "December, 2024",
    featured: false,
    order: 5,
    images: [
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DDC_8283-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DDC_8606w-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DDC_8620-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC_6431-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC_6455-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC_6493-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC_6552q-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC_6464-scaled.webp",
    ],
  },
  {
    title: "Himanshu & Kusum",
    slug: "himanshu-kusum",
    coverImage:
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC07233-scaled.webp",
    coverAlt: "Himanshu and Kusum wedding portraits",
    description:
      "Graceful bridal portraits and serene ceremonial compositions bathed in soft natural warmth.",
    client: "Himanshu & Kusum",
    art: "Bridal & Couple Portraiture",
    tech: "85mm f/1.4 Prime, Soft Diffused Fill",
    projectDate: "December, 2024",
    featured: false,
    order: 6,
    images: [
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC07233-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC07311-2048x1365.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/DSC07246-scaled.webp",
    ],
  },
  {
    title: "Nikhil & Nidhi",
    slug: "nikhil-nidhi",
    coverImage:
      "https://theflabbergastcreations.com/wp-content/uploads/2023/06/MONU4790-scaled.jpg",
    coverAlt: "Nikhil and Nidhi wedding photography",
    description:
      "Timeless wedding storytelling set against heritage Rajasthani architecture and vibrant ceremonial hues.",
    client: "Nikhil & Nidhi",
    art: "Heritage Wedding Photography",
    tech: "Full-Frame Prime Lenses, Custom Film LUT",
    projectDate: "June, 2023",
    featured: false,
    order: 7,
    images: [
      "https://theflabbergastcreations.com/wp-content/uploads/2023/06/MONU4790-scaled.jpg",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/NM6_0220tk3-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/NM6_0249w3-2048x1363.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/NM6_0192-scaled.webp",
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/MONU3958-2048x1365.webp",
    ],
  },
];

const TESTIMONIALS = [
  {
    name: "Meera",
    role: "Client",
    avatarUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/05/VIS_8729-150x150.webp",
    avatarAlt: "Meera portrait",
    quote:
      "Amazing experience! Vishal made the shoot fun and effortless. The Flabbergast Creations delivered beautiful, high-quality photos.",
    order: 1,
  },
  {
    name: "Rohan Sinha",
    role: "Client",
    avatarUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/05/1-150x150.webp",
    avatarAlt: "Rohan Sinha portrait",
    quote:
      "Professional, creative, and reliable—Vishal nailed our corporate event photos. The Flabbergast Creations exceeded expectations.",
    order: 2,
  },
  {
    name: "Manisha Saini",
    role: "Client",
    avatarUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/05/DSC_9006-150x150.webp",
    avatarAlt: "Manisha Saini portrait",
    quote:
      "Vishal captured our wedding beautifully. Every photo felt magical. The Flabbergast Creations made our memories timeless. Highly recommended!",
    order: 3,
  },
  {
    name: "Kabir",
    role: "Client",
    avatarUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2024/12/IMG_2766-150x150.webp",
    avatarAlt: "Kabir portrait",
    quote:
      "Vishal's work is pure art. The Flabbergast Creations turned simple moments into stunning memories. Truly impressed!",
    order: 4,
  },
  {
    name: "Ananya",
    role: "Client",
    avatarUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2025/05/VIS_6018-Edit-150x150.webp",
    avatarAlt: "Ananya portrait",
    quote:
      "Loved working with Vishal! He perfectly captured my style. The Flabbergast Creations truly understands visual storytelling.",
    order: 5,
  },
];

const CLIENT_LOGOS = [
  {
    name: "Jewels Emporium",
    logoUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2023/06/chromo-client-1.png",
    alt: "Jewels Emporium brand logo",
    order: 1,
  },
  {
    name: "RiDanKo",
    logoUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2023/06/chromo-client-2.png",
    alt: "RiDanKo brand logo",
    order: 2,
  },
  {
    name: "Sketch",
    logoUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2023/06/chromo-client-3.png",
    alt: "Sketch brand logo",
    order: 3,
  },
  {
    name: "Noor",
    logoUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2023/06/chromo-client-4.png",
    alt: "Noor brand logo",
    order: 4,
  },
  {
    name: "Clayboy.in",
    logoUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2023/06/chromo-client-5.png",
    alt: "Clayboy.in brand logo",
    order: 5,
  },
  {
    name: "Studio Partner",
    logoUrl:
      "https://theflabbergastcreations.com/wp-content/uploads/2023/06/chromo-client-6.png",
    alt: "Studio Partner brand logo",
    order: 6,
  },
];

async function main() {
  const adminEmail = (
    process.env.ADMIN_EMAIL || "theflabbergastcreations@gmail.com"
  )
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const adminName = process.env.ADMIN_NAME || "Vishal Saini";

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      passwordHash,
      role: "ADMIN",
    },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
    },
  });

  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {
      aboutPortraitUrl:
        "https://theflabbergastcreations.com/wp-content/uploads/elementor/thumbs/image3-qyll13vlai2vpjeke71f0lisq444407ylw4rkzn3l0.jpg",
      aboutSecondaryPortraitUrl:
        "https://theflabbergastcreations.com/wp-content/uploads/elementor/thumbs/1-r7xt7jv10pxmdwqqqeqr5xn5kx7we40o2wsa8j93bo.webp",
      videoCoverUrl:
        "https://theflabbergastcreations.com/wp-content/uploads/2023/06/bg1.jpg",
    },
    create: {
      id: "default",
      siteTitle: "The Flabbergast Creations",
      siteTagline: "Photography Studio by Vishal Saini",
      logoUrl:
        "https://theflabbergastcreations.com/wp-content/uploads/2025/06/cropped-Untitled-1.png",
      logoAlt: "The Flabbergast Creations",
      heroCaption: "We craft emotional photo projects",
      heroSubcaption: "Photography Studio",
      galleryEyebrow: "our gallery",
      galleryHeading: "Emotional photo projects",
      aboutHeading: "Vishal Saini",
      aboutSubheading: "light, love, legacy",
      aboutBio:
        "A photographer with a deep passion for capturing stories through the lens—be it architecture, weddings, portraits, or products. With every frame, I aim to blend creativity with clarity, turning fleeting moments into timeless visuals.",
      aboutExtendedBio:
        "A passionate photographer dedicated to telling stories through compelling visuals. My work spans across architectural, pre-wedding, wedding, fashion, product, and portrait photography—each project approached with a focus on detail, emotion, and authenticity. Over the years, I've had the privilege of collaborating with brands like Jewels Emporium, RiDanKo, Sketch, Noor, and Clayboy.in, helping them bring their vision to life through striking imagery. Whether it's capturing the elegance of a product, the essence of a couple's bond, or the beauty in everyday details, I strive to deliver visuals that resonate and remain timeless.",
      aboutPortraitUrl:
        "https://theflabbergastcreations.com/wp-content/uploads/elementor/thumbs/image3-qyll13vlai2vpjeke71f0lisq444407ylw4rkzn3l0.jpg",
      aboutSecondaryPortraitUrl:
        "https://theflabbergastcreations.com/wp-content/uploads/elementor/thumbs/1-r7xt7jv10pxmdwqqqeqr5xn5kx7we40o2wsa8j93bo.webp",
      statsYears: "80+",
      statsPeople: "8080+",
      skillBarsJson: JSON.stringify([
        { label: "Design", percentage: 80 },
        { label: "Photography", percentage: 90 },
        { label: "Videography", percentage: 90 },
      ]),
      videoTitle: "Stories in Motion",
      videoCoverUrl:
        "https://theflabbergastcreations.com/wp-content/uploads/2023/06/bg1.jpg",
      videoUrl: "https://player.vimeo.com/video/375445745",
      address: "A-9 Arya Nagar, Murlipura, Jaipur (Rajasthan)",
      phone: "+91-7240190489",
      email: "theflabbergastcreations@gmail.com",
      googleMapUrl:
        "https://maps.google.com/maps?q=A-9%20Arya%20Nagar%2C%20Murlipura%2C%20Jaipur%28Rajasthan%29&t=m&z=13&output=embed&iwloc=near",
      footerText: "The Flabbergast Creations. All rights reserved.",
      facebookUrl: "https://www.facebook.com/",
      instagramUrl: "https://www.instagram.com/",
      twitterUrl: "https://x.com/",
      youtubeUrl: "",
    },
  });

  if ((await prisma.menuItem.count()) === 0) {
    await prisma.menuItem.createMany({
      data: [
        { label: "Home", href: "/", location: "both", order: 1, visible: true },
        {
          label: "About us",
          href: "/about-us",
          location: "both",
          order: 2,
          visible: true,
        },
        {
          label: "Portfolio",
          href: "/portfolios",
          location: "both",
          order: 3,
          visible: true,
        },
        {
          label: "Contact us",
          href: "/contact-us",
          location: "both",
          order: 4,
          visible: true,
        },
      ],
    });
  }

  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        coverImage: cat.coverImage,
        coverAlt: cat.coverAlt,
        description: cat.description,
        visibleInMenu: cat.visibleInMenu,
        order: cat.order,
      },
      create: cat,
    });
  }

  const weddingCategory = await prisma.category.findUnique({
    where: { slug: "wedding" },
  });

  if (weddingCategory) {
    for (const proj of WEDDING_PROJECTS) {
      const existing = await prisma.project.findUnique({
        where: { slug: proj.slug },
      });

      if (!existing) {
        await prisma.project.create({
          data: {
            title: proj.title,
            slug: proj.slug,
            categoryId: weddingCategory.id,
            coverImage: proj.coverImage,
            coverAlt: proj.coverAlt,
            description: proj.description,
            client: proj.client,
            art: proj.art,
            tech: proj.tech,
            projectDate: proj.projectDate,
            featured: proj.featured,
            published: true,
            order: proj.order,
            images: {
              create: proj.images.map((url, idx) => ({
                url,
                alt: `${proj.title} photography frame ${idx + 1}`,
                caption: "",
                order: idx + 1,
              })),
            },
          },
        });
      }
    }
  }

  if ((await prisma.heroSlide.count()) === 0) {
    await prisma.heroSlide.createMany({
      data: HERO_SLIDES.map((s, idx) => ({
        imageUrl: s.imageUrl,
        alt: s.alt,
        caption: s.caption,
        subcaption: s.subcaption,
        order: idx + 1,
        active: true,
      })),
    });
  }

  if ((await prisma.testimonial.count()) === 0) {
    await prisma.testimonial.createMany({
      data: TESTIMONIALS.map((t) => ({
        ...t,
        active: true,
      })),
    });
  }

  if ((await prisma.clientLogo.count()) === 0) {
    await prisma.clientLogo.createMany({
      data: CLIENT_LOGOS.map((l) => ({
        ...l,
        websiteUrl: "",
        active: true,
      })),
    });
  }

  console.log(
    `Seeded admin (${adminEmail}), 6 categories, 7 wedding projects, 11 hero slides, 5 testimonials, and 6 client logos.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
