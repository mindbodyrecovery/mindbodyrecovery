"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Calendar, Clock, MessageCircle, User } from "lucide-react";
import clsx from "clsx";
import { clinicData } from "@/data/clinicData";
import { getPersistedAdParams, trackMetaEvent } from "@/lib/tracking";

interface WhatsAppBookingFlowProps {
  variant?: "light" | "dark";
  embedded?: boolean;
  initialTherapy?: string;
  source?: string;
  className?: string;
}

const THERAPIES = [
  "Foot Reflexology",
  "Shirodhara",
  "Podikizhi",
  "Ayurveda & Care",
];

const CONCERNS = [
  "Neck / Back Pain",
  "Stress & Fatigue",
  "Better Sleep",
  "Foot / Leg Pain",
];

const VISIT_PLANS = [
  "This Week",
  "Next Week",
  "Just Enquiring",
];

const TIME_SLOTS = [
  { label: "Morning", sub: "10 AM - 1 PM", value: "Morning (10 AM - 1 PM)" },
  { label: "Afternoon", sub: "2 PM - 5 PM", value: "Afternoon (2 PM - 5 PM)" },
  { label: "Evening", sub: "5 PM - 8 PM", value: "Evening (5 PM - 8 PM)" },
];

function formatLocalIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function mapInitialTherapy(raw?: string): string {
  if (!raw) return THERAPIES[0];
  const lower = raw.toLowerCase();
  if (lower.includes("shirodhara")) return "Shirodhara";
  if (lower.includes("podikizhi")) return "Podikizhi";
  if (lower.includes("marma") || lower.includes("ayurveda") || lower.includes("assessment")) {
    return "Ayurveda & Care";
  }
  return "Foot Reflexology";
}

export const WhatsAppBookingFlow: React.FC<WhatsAppBookingFlowProps> = ({
  variant = "light",
  embedded = false,
  initialTherapy,
  source = "meta_ad_chennai",
  className = "",
}) => {
  const isDark = variant === "dark";

  const [todayIso, setTodayIso] = useState<string>("");
  const [tomorrowIso, setTomorrowIso] = useState<string>("");
  const [todayShort, setTodayShort] = useState<string>("Today");
  const [tomorrowShort, setTomorrowShort] = useState<string>("Tomorrow");

  const [selectedService, setSelectedService] = useState<string>(() =>
    mapInitialTherapy(initialTherapy)
  );
  const [selectedConcern, setSelectedConcern] = useState<string>(CONCERNS[0]);
  const [selectedVisit, setSelectedVisit] = useState<string>(VISIT_PLANS[0]);
  const [selectedDateIso, setSelectedDateIso] = useState<string>("");
  const [selectedSlot, setSelectedSlot] = useState<string>(TIME_SLOTS[0].value);
  const [guestName, setGuestName] = useState<string>("");
  const [adRef, setAdRef] = useState<string>(source);
  const [opened, setOpened] = useState<boolean>(false);

  useEffect(() => {
    if (initialTherapy) {
      setSelectedService(mapInitialTherapy(initialTherapy));
    }
  }, [initialTherapy]);

  // Populate today / tomorrow strictly on client to avoid hydration mismatch
  useEffect(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

    const tIso = formatLocalIsoDate(today);
    const tmIso = formatLocalIsoDate(tomorrow);
    setTodayIso(tIso);
    setTomorrowIso(tmIso);
    setTodayShort(today.toLocaleDateString("en-IN", { day: "numeric", month: "short" }));
    setTomorrowShort(tomorrow.toLocaleDateString("en-IN", { day: "numeric", month: "short" }));
    setSelectedDateIso((prev) => prev || tmIso);

    const adParams = getPersistedAdParams();
    const campaign = adParams.utm_campaign || adParams.utm_source;
    setAdRef(campaign ? `${source} (${campaign})` : source);
  }, [source]);

  const readableDate = useMemo(() => {
    if (!selectedDateIso) return "Tomorrow";
    if (selectedDateIso === todayIso) return `Today (${todayShort})`;
    if (selectedDateIso === tomorrowIso) return `Tomorrow (${tomorrowShort})`;
    const d = new Date(`${selectedDateIso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return selectedDateIso;
    return d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  }, [selectedDateIso, todayIso, tomorrowIso, todayShort, tomorrowShort]);

  const automationDigits = clinicData.socials.automationPhone.replace(/\D/g, "");

  const whatsappUrl = useMemo(() => {
    const lines = [
      "Hello Mind Body Recovery! I want to book an appointment in T. Nagar, Chennai.",
      "",
      `Therapy: ${selectedService}`,
      `Main Need: ${selectedConcern}`,
      `Visit Plan: ${selectedVisit}`,
      `Date: ${readableDate}`,
      `Time: ${selectedSlot}`,
    ];
    if (guestName.trim()) {
      lines.push(`Name: ${guestName.trim()}`);
    }
    lines.push(`Ref: ${adRef}`);

    return `https://wa.me/${automationDigits}?text=${encodeURIComponent(lines.join("\n"))}`;
  }, [
    automationDigits,
    selectedService,
    selectedConcern,
    selectedVisit,
    readableDate,
    selectedSlot,
    guestName,
    adRef,
  ]);

  const handleBookClick = () => {
    setOpened(true);
    trackMetaEvent("Schedule", {
      content_name: selectedService,
      concern: selectedConcern,
      visit_plan: selectedVisit,
      preferred_date: selectedDateIso,
      preferred_slot: selectedSlot,
      source,
    });
    trackMetaEvent("Lead", {
      content_name: selectedService,
      source,
    });
    trackMetaEvent("Contact", {
      content_name: "WhatsApp Quick Booking",
      method: "whatsapp",
      source,
    });
  };

  const pillClass = (active: boolean) =>
    clsx(
      "px-3 py-2.5 rounded-xl border text-xs sm:text-[13px] font-sans transition-colors text-center cursor-pointer select-none",
      active
        ? "bg-[#C79A45] border-[#C79A45] text-[#12140D] font-semibold shadow-sm"
        : isDark
        ? "bg-[#12140D]/80 border-[#F6F1E4]/15 text-[#F6F1E4]/85 hover:border-[#C79A45]/60"
        : "bg-[#F7F7F8] border-[#E2E4E8] text-[#231F19] hover:border-[#C79A45] hover:bg-[#FAF7F2]"
    );

  const labelClass = clsx(
    "block text-xs font-semibold font-sans mb-2",
    isDark ? "text-[#F6F1E4]/90" : "text-[#231F19]"
  );

  return (
    <div
      className={clsx(
        "w-full",
        !embedded &&
          clsx(
            "max-w-[560px] mx-auto rounded-2xl border p-5 sm:p-6",
            isDark
              ? "bg-[#1B1E15]/95 border-[#C79A45]/30 text-[#F6F1E4]"
              : "bg-white border-[#E5E7EB] text-[#231F19] shadow-[0_8px_30px_rgba(0,0,0,0.06)]"
          ),
        className
      )}
    >
      <div className="space-y-4">
        {/* 1. Therapy */}
        <div>
          <span className={labelClass}>1. Pick Therapy</span>
          <div className="grid grid-cols-2 gap-2">
            {THERAPIES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSelectedService(item)}
                className={pillClass(selectedService === item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Primary Concern */}
        <div>
          <span className={labelClass}>2. What brings you in?</span>
          <div className="grid grid-cols-2 gap-2">
            {CONCERNS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSelectedConcern(item)}
                className={pillClass(selectedConcern === item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Visit Readiness */}
        <div>
          <span className={labelClass}>3. When do you plan to visit Chennai clinic?</span>
          <div className="grid grid-cols-3 gap-2">
            {VISIT_PLANS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSelectedVisit(item)}
                className={pillClass(selectedVisit === item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* 4. Date & Time */}
        <div className="space-y-3 pt-1">
          <div>
            <span className={clsx(labelClass, "flex items-center gap-1.5")}>
              <Calendar size={13} className="text-[#C79A45]" />
              <span>Pick Date</span>
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => todayIso && setSelectedDateIso(todayIso)}
                className={pillClass(Boolean(todayIso) && selectedDateIso === todayIso)}
              >
                <span className="block leading-tight">Today</span>
                <span className="block text-[10px] opacity-75">{todayShort}</span>
              </button>

              <button
                type="button"
                onClick={() => tomorrowIso && setSelectedDateIso(tomorrowIso)}
                className={pillClass(Boolean(tomorrowIso) && selectedDateIso === tomorrowIso)}
              >
                <span className="block leading-tight">Tomorrow</span>
                <span className="block text-[10px] opacity-75">{tomorrowShort}</span>
              </button>

              <input
                type="date"
                aria-label="Pick another booking date"
                min={todayIso || undefined}
                value={selectedDateIso}
                onChange={(e) => setSelectedDateIso(e.target.value)}
                className={clsx(
                  "px-2 py-2 rounded-xl border text-xs font-sans text-center focus:outline-none focus:border-[#C79A45]",
                  selectedDateIso &&
                    selectedDateIso !== todayIso &&
                    selectedDateIso !== tomorrowIso
                    ? "bg-[#C79A45]/20 border-[#C79A45] font-semibold"
                    : isDark
                    ? "bg-[#12140D]/80 border-[#F6F1E4]/15 text-[#F6F1E4] [color-scheme:dark]"
                    : "bg-[#F7F7F8] border-[#E2E4E8] text-[#231F19]"
                )}
              />
            </div>
          </div>

          <div>
            <span className={clsx(labelClass, "flex items-center gap-1.5")}>
              <Clock size={13} className="text-[#C79A45]" />
              <span>Pick Time</span>
            </span>
            <div className="grid grid-cols-3 gap-2">
              {TIME_SLOTS.map((slot) => {
                const active = selectedSlot === slot.value;
                return (
                  <button
                    key={slot.value}
                    type="button"
                    onClick={() => setSelectedSlot(slot.value)}
                    className={pillClass(active)}
                  >
                    <span className="block leading-tight">{slot.label}</span>
                    <span className="block text-[10px] opacity-75">{slot.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Name (Optional) */}
        <div className="relative">
          <User
            size={14}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C79A45] pointer-events-none"
          />
          <input
            type="text"
            aria-label="Your Name"
            placeholder="Your Name (optional)"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            maxLength={80}
            className={clsx(
              "w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-sm font-sans focus:outline-none focus:border-[#C79A45] transition-colors",
              isDark
                ? "bg-[#12140D] border-[#F6F1E4]/20 text-[#F6F1E4] placeholder:text-[#F6F1E4]/40"
                : "bg-[#F7F7F8] border-[#E2E4E8] text-[#231F19] placeholder:text-[#231F19]/45"
            )}
          />
        </div>

        {/* Instant WhatsApp Redirect CTA */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleBookClick}
          className="w-full py-3.5 px-5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] active:scale-[0.99] text-white font-sans font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_6px_22px_rgba(37,211,102,0.32)] transition-colors group"
        >
          <MessageCircle size={18} className="shrink-0" />
          <span>Book on WhatsApp</span>
          <span className="transition-transform duration-200 group-hover:translate-x-1">
            &rarr;
          </span>
        </a>

        {opened && (
          <p
            className={clsx(
              "text-xs text-center font-sans",
              isDark ? "text-[#D4A752]" : "text-[#3E5336]"
            )}
          >
            Opening WhatsApp... If it didn&apos;t open, tap &ldquo;Book on WhatsApp&rdquo; above.
          </p>
        )}
      </div>
    </div>
  );
};
