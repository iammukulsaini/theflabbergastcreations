"use client";

import { motion } from "framer-motion";
import type { SkillBar } from "@/lib/site-data";

export function SkillBars({ skills }: { skills: SkillBar[] }) {
  return (
    <div className="space-y-7">
      {skills.map((skill, idx) => (
        <div key={`${skill.label}-${idx}`} className="space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-display text-lg text-[#100f17]">
              {skill.label}
            </span>
            <span className="font-display text-lg text-[#100f17]">
              {skill.percentage}%
            </span>
          </div>
          <div className="h-[4px] w-full overflow-hidden bg-[#e2dfd9]">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{
                width: `${Math.min(100, Math.max(0, skill.percentage))}%`,
              }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.9, delay: idx * 0.12, ease: "easeOut" }}
              className="h-full bg-[#c1994f]"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
