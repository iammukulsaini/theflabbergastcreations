"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useToast } from "@/components/admin/ToastProvider";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type { SiteSettingsData, SkillBar } from "@/lib/site-data";

export interface HeroSlideDraft {
  uid: string;
  imageUrl: string;
  alt: string;
  caption: string;
  subcaption: string;
  active: boolean;
}

export interface TestimonialDraft {
  uid: string;
  name: string;
  role: string;
  avatarUrl: string;
  avatarAlt: string;
  quote: string;
  active: boolean;
}

export interface ClientLogoDraft {
  uid: string;
  name: string;
  logoUrl: string;
  alt: string;
  websiteUrl: string;
  active: boolean;
}

type TabKey =
  | "general"
  | "hero"
  | "about"
  | "testimonials"
  | "logos"
  | "contact";

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "general", label: "General & Brand" },
  { key: "hero", label: "Hero Slider" },
  { key: "about", label: "About & Skills" },
  { key: "testimonials", label: "Testimonials" },
  { key: "logos", label: "Client Logos" },
  { key: "contact", label: "Video, Contact & Social" },
];

function moveArrayItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length || from === to) return arr;
  const copy = [...arr];
  const [moved] = copy.splice(from, 1);
  copy.splice(to, 0, moved);
  return copy;
}

export function SettingsManager({
  initialSettings,
  initialSlides,
  initialTestimonials,
  initialLogos,
}: {
  initialSettings: SiteSettingsData;
  initialSlides: HeroSlideDraft[];
  initialTestimonials: TestimonialDraft[];
  initialLogos: ClientLogoDraft[];
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("general");
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<SiteSettingsData>(initialSettings);
  const [slides, setSlides] = useState<HeroSlideDraft[]>(initialSlides);
  const [testimonials, setTestimonials] =
    useState<TestimonialDraft[]>(initialTestimonials);
  const [logos, setLogos] = useState<ClientLogoDraft[]>(initialLogos);
  const { showToast } = useToast();

  const updateField = <K extends keyof SiteSettingsData>(
    key: K,
    val: SiteSettingsData[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: val }));
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          skillBars: settings.skillBars,
          heroSlides: slides.filter((s) => s.imageUrl.trim() !== ""),
          testimonials: testimonials.filter(
            (t) => t.name.trim() !== "" && t.quote.trim() !== ""
          ),
          clientLogos: logos.filter(
            (l) => l.name.trim() !== "" && l.logoUrl.trim() !== ""
          ),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save settings", "error");
        return;
      }
      showToast("All site settings saved & static pages revalidated");
    } catch {
      showToast("Network error saving settings", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-[#c69e50]">
            Global Configuration
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#f5f3ee] md:text-4xl">
            Site Settings
          </h1>
          <p className="mt-2 text-sm text-[#a1a4a8]">
            Manage branding, hero slider, studio bio, stats, skill bars,
            testimonials, client logos, video showcase, contact details, and
            social links.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSaveAll}
          className="inline-flex items-center justify-center gap-2 bg-[#c69e50] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0a0a0a] transition-colors hover:bg-[#b78d3d] disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>Save Settings</span>
            </>
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`border px-4 py-2 text-xs uppercase tracking-[0.16em] transition-colors ${
              activeTab === tab.key
                ? "border-[#c69e50] bg-[#c69e50] text-[#0a0a0a] font-semibold"
                : "border-white/15 bg-[#141416] text-[#d1d3d5] hover:border-white/30"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: GENERAL & BRAND */}
      {activeTab === "general" && (
        <div className="border border-white/10 bg-[#141416] p-6 space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Site Title
              </label>
              <input
                type="text"
                value={settings.siteTitle}
                onChange={(e) => updateField("siteTitle", e.target.value)}
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Tagline
              </label>
              <input
                type="text"
                value={settings.siteTagline}
                onChange={(e) => updateField("siteTagline", e.target.value)}
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
            </div>
          </div>

          <ImageUploadField
            label="Studio Logo"
            value={settings.logoUrl}
            onChange={(url) => updateField("logoUrl", url)}
            altValue={settings.logoAlt}
            onAltChange={(alt) => updateField("logoAlt", alt)}
            folder="home-page-media/branding"
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Home Gallery Eyebrow
              </label>
              <input
                type="text"
                value={settings.galleryEyebrow}
                onChange={(e) => updateField("galleryEyebrow", e.target.value)}
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Home Gallery Heading
              </label>
              <input
                type="text"
                value={settings.galleryHeading}
                onChange={(e) => updateField("galleryHeading", e.target.value)}
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
              Footer Copyright Suffix (current year is added automatically)
            </label>
            <input
              type="text"
              value={settings.footerText}
              onChange={(e) => updateField("footerText", e.target.value)}
              className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* TAB 2: HERO SLIDER */}
      {activeTab === "hero" && (
        <div className="space-y-6">
          <div className="border border-white/10 bg-[#141416] p-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Default Hero Caption
              </label>
              <input
                type="text"
                value={settings.heroCaption}
                onChange={(e) => updateField("heroCaption", e.target.value)}
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Default Hero Headline
              </label>
              <input
                type="text"
                value={settings.heroSubcaption}
                onChange={(e) => updateField("heroSubcaption", e.target.value)}
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-[#f5f3ee]">
              Hero Slides ({slides.length})
            </h2>
            <button
              type="button"
              onClick={() =>
                setSlides((prev) => [
                  ...prev,
                  {
                    uid: `slide-${Date.now()}`,
                    imageUrl: "",
                    alt: "",
                    caption: settings.heroCaption,
                    subcaption: settings.heroSubcaption,
                    active: true,
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 border border-[#c69e50] px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#c69e50] hover:bg-[#c69e50] hover:text-[#0a0a0a]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Slide</span>
            </button>
          </div>

          <div className="space-y-4">
            {slides.map((slide, idx) => (
              <div
                key={slide.uid}
                className="border border-white/10 bg-[#141416] p-5 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-xs uppercase tracking-[0.18em] text-[#c69e50]">
                    Slide #{idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 text-xs text-[#d1d3d5] mr-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slide.active}
                        onChange={(e) =>
                          setSlides((prev) =>
                            prev.map((s, i) =>
                              i === idx ? { ...s, active: e.target.checked } : s
                            )
                          )
                        }
                        className="accent-[#c69e50]"
                      />
                      <span>Active</span>
                    </label>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        setSlides((prev) => moveArrayItem(prev, idx, idx - 1))
                      }
                      className="p-1 text-[#a1a4a8] hover:text-white disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === slides.length - 1}
                      onClick={() =>
                        setSlides((prev) => moveArrayItem(prev, idx, idx + 1))
                      }
                      className="p-1 text-[#a1a4a8] hover:text-white disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSlides((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-1 text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <ImageUploadField
                  label="Slide Photo"
                  value={slide.imageUrl}
                  onChange={(url) =>
                    setSlides((prev) =>
                      prev.map((s, i) =>
                        i === idx ? { ...s, imageUrl: url } : s
                      )
                    )
                  }
                  altValue={slide.alt}
                  onAltChange={(alt) =>
                    setSlides((prev) =>
                      prev.map((s, i) => (i === idx ? { ...s, alt } : s))
                    )
                  }
                  folder="home-page-media/hero"
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    value={slide.caption}
                    onChange={(e) =>
                      setSlides((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, caption: e.target.value } : s
                        )
                      )
                    }
                    placeholder="Caption"
                    className="w-full border border-white/15 bg-[#0a0a0a] px-3 py-2 text-xs text-[#f5f3ee]"
                  />
                  <input
                    type="text"
                    value={slide.subcaption}
                    onChange={(e) =>
                      setSlides((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, subcaption: e.target.value } : s
                        )
                      )
                    }
                    placeholder="Headline"
                    className="w-full border border-white/15 bg-[#0a0a0a] px-3 py-2 text-xs text-[#f5f3ee]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ABOUT, STATS & SKILLS */}
      {activeTab === "about" && (
        <div className="border border-white/10 bg-[#141416] p-6 space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Photographer / Studio Heading
              </label>
              <input
                type="text"
                value={settings.aboutHeading}
                onChange={(e) => updateField("aboutHeading", e.target.value)}
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Subheading
              </label>
              <input
                type="text"
                value={settings.aboutSubheading}
                onChange={(e) => updateField("aboutSubheading", e.target.value)}
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
              Home About Snippet Bio
            </label>
            <textarea
              rows={3}
              value={settings.aboutBio}
              onChange={(e) => updateField("aboutBio", e.target.value)}
              className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
              About Us Page Extended Bio
            </label>
            <textarea
              rows={4}
              value={settings.aboutExtendedBio}
              onChange={(e) => updateField("aboutExtendedBio", e.target.value)}
              className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <ImageUploadField
              label="Primary Portrait"
              value={settings.aboutPortraitUrl}
              onChange={(url) => updateField("aboutPortraitUrl", url)}
              folder="home-page-media/about"
            />
            <ImageUploadField
              label="Secondary Overlapping Portrait"
              value={settings.aboutSecondaryPortraitUrl}
              onChange={(url) => updateField("aboutSecondaryPortraitUrl", url)}
              folder="home-page-media/about"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 border-t border-white/10 pt-5">
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Stat: Years
              </label>
              <input
                type="text"
                value={settings.statsYears}
                onChange={(e) => updateField("statsYears", e.target.value)}
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Stat: People
              </label>
              <input
                type="text"
                value={settings.statsPeople}
                onChange={(e) => updateField("statsPeople", e.target.value)}
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
              />
            </div>
          </div>

          {/* Skill Bars */}
          <div className="border-t border-white/10 pt-5 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs uppercase tracking-[0.18em] text-[#c69e50]">
                Skill Bars (About Us page)
              </label>
              <button
                type="button"
                onClick={() =>
                  updateField("skillBars", [
                    ...settings.skillBars,
                    { label: "New Skill", percentage: 85 },
                  ])
                }
                className="inline-flex items-center gap-1 border border-white/15 px-3 py-1.5 text-xs text-[#f5f3ee] hover:border-[#c69e50]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Skill</span>
              </button>
            </div>

            {settings.skillBars.map((skill: SkillBar, idx: number) => (
              <div
                key={idx}
                className="grid gap-3 sm:grid-cols-12 items-center"
              >
                <input
                  type="text"
                  value={skill.label}
                  onChange={(e) => {
                    const copy = [...settings.skillBars];
                    copy[idx] = { ...copy[idx], label: e.target.value };
                    updateField("skillBars", copy);
                  }}
                  placeholder="Skill name"
                  className="sm:col-span-7 border border-white/15 bg-[#0a0a0a] px-3 py-2 text-sm text-[#f5f3ee]"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={skill.percentage}
                  onChange={(e) => {
                    const copy = [...settings.skillBars];
                    copy[idx] = {
                      ...copy[idx],
                      percentage: Number(e.target.value) || 0,
                    };
                    updateField("skillBars", copy);
                  }}
                  className="sm:col-span-4 border border-white/15 bg-[#0a0a0a] px-3 py-2 text-sm text-[#f5f3ee]"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateField(
                      "skillBars",
                      settings.skillBars.filter((_, i) => i !== idx)
                    )
                  }
                  aria-label="Remove skill"
                  className="sm:col-span-1 p-2 text-red-400 hover:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: TESTIMONIALS */}
      {activeTab === "testimonials" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-[#f5f3ee]">
              Client Testimonials ({testimonials.length})
            </h2>
            <button
              type="button"
              onClick={() =>
                setTestimonials((prev) => [
                  ...prev,
                  {
                    uid: `test-${Date.now()}`,
                    name: "",
                    role: "Client",
                    avatarUrl: "",
                    avatarAlt: "",
                    quote: "",
                    active: true,
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 border border-[#c69e50] px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#c69e50] hover:bg-[#c69e50] hover:text-[#0a0a0a]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Testimonial</span>
            </button>
          </div>

          {testimonials.map((t, idx) => (
            <div
              key={t.uid}
              className="border border-white/10 bg-[#141416] p-5 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs uppercase tracking-[0.18em] text-[#c69e50]">
                  Testimonial #{idx + 1}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      setTestimonials((prev) =>
                        moveArrayItem(prev, idx, idx - 1)
                      )
                    }
                    className="p-1 text-[#a1a4a8] hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === testimonials.length - 1}
                    onClick={() =>
                      setTestimonials((prev) =>
                        moveArrayItem(prev, idx, idx + 1)
                      )
                    }
                    className="p-1 text-[#a1a4a8] hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTestimonials((prev) =>
                        prev.filter((_, i) => i !== idx)
                      )
                    }
                    className="p-1 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={t.name}
                  onChange={(e) =>
                    setTestimonials((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, name: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Client Name"
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2 text-sm text-[#f5f3ee]"
                />
                <input
                  type="text"
                  value={t.role}
                  onChange={(e) =>
                    setTestimonials((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, role: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Role (e.g. Client)"
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2 text-sm text-[#f5f3ee]"
                />
              </div>

              <textarea
                rows={2}
                value={t.quote}
                onChange={(e) =>
                  setTestimonials((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, quote: e.target.value } : item
                    )
                  )
                }
                placeholder="Client quote..."
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2 text-sm text-[#f5f3ee]"
              />

              <ImageUploadField
                label="Client Avatar"
                value={t.avatarUrl}
                onChange={(url) =>
                  setTestimonials((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, avatarUrl: url } : item
                    )
                  )
                }
                folder="home-page-media/testimonials"
              />
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: CLIENT LOGOS */}
      {activeTab === "logos" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-[#f5f3ee]">
              Client Logos ({logos.length})
            </h2>
            <button
              type="button"
              onClick={() =>
                setLogos((prev) => [
                  ...prev,
                  {
                    uid: `logo-${Date.now()}`,
                    name: "",
                    logoUrl: "",
                    alt: "",
                    websiteUrl: "",
                    active: true,
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 border border-[#c69e50] px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#c69e50] hover:bg-[#c69e50] hover:text-[#0a0a0a]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Logo</span>
            </button>
          </div>

          {logos.map((logo, idx) => (
            <div
              key={logo.uid}
              className="border border-white/10 bg-[#141416] p-5 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs uppercase tracking-[0.18em] text-[#c69e50]">
                  Logo #{idx + 1}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      setLogos((prev) => moveArrayItem(prev, idx, idx - 1))
                    }
                    className="p-1 text-[#a1a4a8] hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === logos.length - 1}
                    onClick={() =>
                      setLogos((prev) => moveArrayItem(prev, idx, idx + 1))
                    }
                    className="p-1 text-[#a1a4a8] hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLogos((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="p-1 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={logo.name}
                  onChange={(e) =>
                    setLogos((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, name: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Brand Name"
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2 text-sm text-[#f5f3ee]"
                />
                <input
                  type="text"
                  value={logo.websiteUrl}
                  onChange={(e) =>
                    setLogos((prev) =>
                      prev.map((item, i) =>
                        i === idx
                          ? { ...item, websiteUrl: e.target.value }
                          : item
                      )
                    )
                  }
                  placeholder="Optional Website URL (https://...)"
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2 text-sm text-[#f5f3ee]"
                />
              </div>

              <ImageUploadField
                label="Brand Logo Image"
                value={logo.logoUrl}
                onChange={(url) =>
                  setLogos((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, logoUrl: url } : item
                    )
                  )
                }
                altValue={logo.alt}
                onAltChange={(alt) =>
                  setLogos((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, alt } : item
                    )
                  )
                }
                folder="home-page-media/logos"
              />
            </div>
          ))}
        </div>
      )}

      {/* TAB 6: VIDEO, CONTACT & SOCIALS */}
      {activeTab === "contact" && (
        <div className="border border-white/10 bg-[#141416] p-6 space-y-6">
          <div className="space-y-4 border-b border-white/10 pb-6">
            <h2 className="font-display text-2xl text-[#f5f3ee]">
              Video Section
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                  Video Title
                </label>
                <input
                  type="text"
                  value={settings.videoTitle}
                  onChange={(e) => updateField("videoTitle", e.target.value)}
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                  YouTube or Vimeo URL
                </label>
                <input
                  type="text"
                  value={settings.videoUrl}
                  onChange={(e) => updateField("videoUrl", e.target.value)}
                  placeholder="https://player.vimeo.com/video/..."
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
                />
              </div>
            </div>

            <ImageUploadField
              label="Video Backdrop Cover Image"
              value={settings.videoCoverUrl}
              onChange={(url) => updateField("videoCoverUrl", url)}
              folder="home-page-media/video"
            />
          </div>

          <div className="space-y-4 border-b border-white/10 pb-6">
            <h2 className="font-display text-2xl text-[#f5f3ee]">
              Studio Contact Details
            </h2>
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Studio Address
              </label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) => updateField("address", e.target.value)}
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Google Maps Embed URL
              </label>
              <input
                type="text"
                value={settings.googleMapUrl}
                onChange={(e) => updateField("googleMapUrl", e.target.value)}
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl text-[#f5f3ee]">
              Social Links
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                  Instagram URL
                </label>
                <input
                  type="text"
                  value={settings.instagramUrl}
                  onChange={(e) => updateField("instagramUrl", e.target.value)}
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                  Facebook URL
                </label>
                <input
                  type="text"
                  value={settings.facebookUrl}
                  onChange={(e) => updateField("facebookUrl", e.target.value)}
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                  Twitter / X URL
                </label>
                <input
                  type="text"
                  value={settings.twitterUrl}
                  onChange={(e) => updateField("twitterUrl", e.target.value)}
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                  YouTube URL
                </label>
                <input
                  type="text"
                  value={settings.youtubeUrl}
                  onChange={(e) => updateField("youtubeUrl", e.target.value)}
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee]"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
