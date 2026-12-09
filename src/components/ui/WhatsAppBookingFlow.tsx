"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Clock,
  ChevronLeft,
  CheckCircle2,
  MessageCircle,
  Sparkles,
  User,
} from "lucide-react";
import clsx from "clsx";
import { clinicData } from "@/data/clinicData";
import { getPersistedAdParams, trackMetaEvent } from "@/lib/tracking";

interface WhatsAppBookingFlowProps {
  variant?: "light" | "dark";
  initialTherapy?: string;
  source?: string;
  className?: string;
}

const SERVICE_OPTIONS = [
  {
    value: "Foot Reflexology",
    subtitle: "Zonal pressure-point care for tired legs & deep rest",
  },
  {
    value: "Shirodhara",
    subtitle: "Warm herbal oil stream for mental calm & unwinding",
  },
  {
    value: "Podikizhi",
    subtitle: "Heated herbal poultice for neck, shoulder & back ease",
  },
  {
    value: "Ayurveda & Marma Assessment",
    subtitle: "Let Sameer's team assess & recommend the right care",
  },
];

const CONCERN_OPTIONS = [
  {
    value: "Neck, Shoulder or Back Stiffness",
    subtitle: "Long desk hours, knots, or muscular tightness",
  },
  {
    value: "Stress & Mental Overload",
    subtitle: "Persistent tension, fatigue, or difficulty switching off",
  },
  {
    value: "Restless Sleep & Low Energy",
    subtitle: "Waking tired or needing restorative recovery",
  },
  {
    value: "Foot Pain / Tired Legs",
    subtitle: "Heaviness, soreness, or poor lower-limb comfort",
  },
];

const READINESS_OPTIONS = [
  {
    value: "Ready to Visit T. Nagar Clinic This Week",
    subtitle: "Looking for the earliest available slot in Chennai",
  },
  {
    value: "Planning to Visit Next Week",
    subtitle: "Flexible schedule — prefer confirmed date & time",
  },
  {
    value: "First-Time Visitor (Need Guidance)",
    subtitle: "In Chennai — want a short WhatsApp confirmation first",
  },
];

const TIME_SLOTS = [
  "Morning (10:00 AM - 12:30 PM)",
  "Afternoon (2:00 PM - 4:30 PM)",
  "Evening (5:00 PM - 7:30 PM)",
];

function formatLocalIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getQuickDateOptions() {
  const days: { iso: string; label: string; tag?: string }[] = [];
  const now = new Date();

  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const iso = formatLocalIsoDate(d);
    const formatted = d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
    days.push({
      iso,
      label: formatted,
      tag: i === 0 ? "Today" : i === 1 ? "Tomorrow" : undefined,
    });
  }
  return days;
}

function mapInitialTherapy(raw?: string): string {
  if (!raw) return SERVICE_OPTIONS[0].value;
  const lower = raw.toLowerCase();
  if (lower.includes("shirodhara")) return "Shirodhara";
  if (lower.includes("podikizhi")) return "Podikizhi";
  if (lower.includes("marma") || lower.includes("assessment")) {
    return "Ayurveda & Marma Assessment";
  }
  return "Foot Reflexology";
}

export const WhatsAppBookingFlow: React.FC<WhatsAppBookingFlowProps> = ({
  variant = "light",
  initialTherapy,
  source = "meta_ad_chennai",
  className = "",
}) => {
  const isDark = variant === "dark";

  const [quickDates, setQuickDates] = useState<
    { iso: string; label: string; tag?: string }[]
  >([]);
  const minDateIso = quickDates[0]?.iso || "";

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedService, setSelectedService] = useState<string>(() =>
    mapInitialTherapy(initialTherapy)
  );
  const [selectedConcern, setSelectedConcern] = useState<string>(
    CONCERN_OPTIONS[0].value
  );
  const [selectedReadiness, setSelectedReadiness] = useState<string>(
    READINESS_OPTIONS[0].value
  );
  const [selectedDateIso, setSelectedDateIso] = useState<string>("");
  const [selectedSlot, setSelectedSlot] = useState<string>(TIME_SLOTS[0]);
  const [guestName, setGuestName] = useState<string>("");
  const [adRef, setAdRef] = useState<string>(source);
  const [submitted, setSubmitted] = useState<boolean>(false);

  // Compute dates strictly in visitor's browser to avoid static SSR date staleness
  useEffect(() => {
    const dates = getQuickDateOptions();
    setQuickDates(dates);
    setSelectedDateIso((prev) => prev || dates[1]?.iso || dates[0]?.iso || "");
  }, []);

  useEffect(() => {
    if (initialTherapy) {
      setSelectedService(mapInitialTherapy(initialTherapy));
    }
  }, [initialTherapy]);

  useEffect(() => {
    const adParams = getPersistedAdParams();
    const campaign = adParams.utm_campaign || adParams.utm_source;
    if (campaign) {
      setAdRef(`${source} (${campaign})`);
    } else {
      setAdRef(source);
    }
  }, [source]);

  const formattedSelectedDate = useMemo(() => {
    const match = quickDates.find((d) => d.iso === selectedDateIso);
    if (match) {
      return match.tag ? `${match.tag} (${match.label})` : match.label;
    }
    if (!selectedDateIso) return "Flexible";
    const parsed = new Date(`${selectedDateIso}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return selectedDateIso;
    return parsed.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }, [quickDates, selectedDateIso]);

  const automationDigits = clinicData.socials.automationPhone.replace(/\D/g, "");

  const whatsappUrl = useMemo(() => {
    const lines = [
      "Hello Mind Body Recovery! I would like to book a session at Shanta Ayurveda Hospital, T. Nagar, Chennai.",
      "",
      `1. Therapy: ${selectedService}`,
      `2. Primary Concern: ${selectedConcern}`,
      `3. Visit Plan: ${selectedReadiness}`,
      `4. Preferred Date: ${formattedSelectedDate}`,
      `5. Preferred Time: ${selectedSlot}`,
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
    selectedReadiness,
    formattedSelectedDate,
    selectedSlot,
    guestName,
    adRef,
  ]);

  const handleConfirmClick = () => {
    setSubmitted(true);
    trackMetaEvent("Schedule", {
      content_name: selectedService,
      concern: selectedConcern,
      visit_readiness: selectedReadiness,
      preferred_date: selectedDateIso,
      preferred_slot: selectedSlot,
      source,
    });
    trackMetaEvent("Lead", {
      content_name: selectedService,
      concern: selectedConcern,
      source,
    });
    trackMetaEvent("Contact", {
      content_name: "WhatsApp Qualification Booking",
      method: "whatsapp",
      source,
    });
  };

  const stepLabels = ["Q1 · Therapy", "Q2 · Concern", "Q3 · Visit", "Date & Time"];

  return (
    <div
      className={clsx(
        "w-full max-w-[580px] mx-auto rounded-2xl border p-4 sm:p-6 transition-colors",
        isDark
          ? "bg-[#1B1E15]/95 border-[#C79A45]/30 text-[#F6F1E4]"
          : "bg-white border-[#E5E7EB] text-[#231F19] shadow-[0_8px_30px_rgba(0,0,0,0.06)]",
        className
      )}
    >
      {/* Top Progress Header */}
      <div className="mb-5">
        <div className="flex items-center justify-between text-[11px] font-sans mb-2.5">
          <span
            className={clsx(
              "uppercase tracking-wider font-semibold inline-flex items-center gap-1.5",
              isDark ? "text-[#D4A752]" : "text-[#8C5B41]"
            )}
          >
            <Sparkles size={12} className="text-[#C79A45]" />
            <span>
              {step <= 3 ? `Qualification Question ${step} of 3` : "Select Date & Time"}
            </span>
          </span>
          <span className={isDark ? "text-[#F6F1E4]/55" : "text-[#231F19]/55"}>
            30-Sec Quick Check
          </span>
        </div>

        {/* 4-Segment Progress Bar */}
        <div className="grid grid-cols-4 gap-1.5">
          {stepLabels.map((label, idx) => {
            const stepNum = (idx + 1) as 1 | 2 | 3 | 4;
            const isActiveOrDone = step >= stepNum;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setStep(stepNum);
                }}
                className="text-left group focus:outline-none"
                aria-label={`Go to ${label}`}
              >
                <div
                  className={clsx(
                    "h-1.5 rounded-full transition-all duration-300",
                    isActiveOrDone
                      ? "bg-[#C79A45]"
                      : isDark
                      ? "bg-[#F6F1E4]/15 group-hover:bg-[#F6F1E4]/30"
                      : "bg-[#E5E7EB] group-hover:bg-[#C79A45]/40"
                  )}
                />
                <span
                  className={clsx(
                    "block text-[10px] mt-1 font-sans truncate transition-colors",
                    step === stepNum
                      ? isDark
                        ? "text-[#F6F1E4] font-semibold"
                        : "text-[#231F19] font-semibold"
                      : isDark
                      ? "text-[#F6F1E4]/45"
                      : "text-[#231F19]/45"
                  )}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Step Body */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <h3 className="font-display text-lg sm:text-xl font-semibold leading-snug">
              1. Which therapy are you most interested in?
            </h3>

            <div className="grid grid-cols-1 gap-2.5 pt-1">
              {SERVICE_OPTIONS.map((opt) => {
                const active = selectedService === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSelectedService(opt.value);
                      setStep(2);
                    }}
                    className={clsx(
                      "w-full p-3.5 rounded-xl border text-left transition-all duration-200 flex items-center justify-between gap-3",
                      active
                        ? isDark
                          ? "bg-[#C79A45]/15 border-[#C79A45] ring-1 ring-[#C79A45]/50"
                          : "bg-[#FAF7F2] border-[#C79A45] ring-1 ring-[#C79A45]/40"
                        : isDark
                        ? "bg-[#12140D]/70 border-[#F6F1E4]/15 hover:border-[#C79A45]/60"
                        : "bg-[#FAFAFA] border-[#E5E7EB] hover:border-[#C79A45]"
                    )}
                  >
                    <div>
                      <p className="font-display text-sm font-semibold">{opt.value}</p>
                      <p
                        className={clsx(
                          "text-xs font-sans mt-0.5",
                          isDark ? "text-[#F6F1E4]/65" : "text-[#231F19]/65"
                        )}
                      >
                        {opt.subtitle}
                      </p>
                    </div>
                    <CheckCircle2
                      size={18}
                      className={clsx(
                        "shrink-0 transition-opacity",
                        active ? "text-[#C79A45] opacity-100" : "opacity-20"
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <h3 className="font-display text-lg sm:text-xl font-semibold leading-snug">
              2. What brings you in right now?
            </h3>

            <div className="grid grid-cols-1 gap-2.5 pt-1">
              {CONCERN_OPTIONS.map((opt) => {
                const active = selectedConcern === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSelectedConcern(opt.value);
                      setStep(3);
                    }}
                    className={clsx(
                      "w-full p-3.5 rounded-xl border text-left transition-all duration-200 flex items-center justify-between gap-3",
                      active
                        ? isDark
                          ? "bg-[#C79A45]/15 border-[#C79A45] ring-1 ring-[#C79A45]/50"
                          : "bg-[#FAF7F2] border-[#C79A45] ring-1 ring-[#C79A45]/40"
                        : isDark
                        ? "bg-[#12140D]/70 border-[#F6F1E4]/15 hover:border-[#C79A45]/60"
                        : "bg-[#FAFAFA] border-[#E5E7EB] hover:border-[#C79A45]"
                    )}
                  >
                    <div>
                      <p className="font-display text-sm font-semibold">{opt.value}</p>
                      <p
                        className={clsx(
                          "text-xs font-sans mt-0.5",
                          isDark ? "text-[#F6F1E4]/65" : "text-[#231F19]/65"
                        )}
                      >
                        {opt.subtitle}
                      </p>
                    </div>
                    <CheckCircle2
                      size={18}
                      className={clsx(
                        "shrink-0 transition-opacity",
                        active ? "text-[#C79A45] opacity-100" : "opacity-20"
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setStep(1)}
              className={clsx(
                "inline-flex items-center gap-1 text-xs font-sans pt-1 transition-colors",
                isDark
                  ? "text-[#F6F1E4]/60 hover:text-[#C79A45]"
                  : "text-[#231F19]/60 hover:text-[#8C5B41]"
              )}
            >
              <ChevronLeft size={14} />
              <span>Back to Therapy</span>
            </button>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <h3 className="font-display text-lg sm:text-xl font-semibold leading-snug">
              3. When are you planning to visit our T. Nagar clinic?
            </h3>

            <div className="grid grid-cols-1 gap-2.5 pt-1">
              {READINESS_OPTIONS.map((opt) => {
                const active = selectedReadiness === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSelectedReadiness(opt.value);
                      setStep(4);
                    }}
                    className={clsx(
                      "w-full p-3.5 rounded-xl border text-left transition-all duration-200 flex items-center justify-between gap-3",
                      active
                        ? isDark
                          ? "bg-[#C79A45]/15 border-[#C79A45] ring-1 ring-[#C79A45]/50"
                          : "bg-[#FAF7F2] border-[#C79A45] ring-1 ring-[#C79A45]/40"
                        : isDark
                        ? "bg-[#12140D]/70 border-[#F6F1E4]/15 hover:border-[#C79A45]/60"
                        : "bg-[#FAFAFA] border-[#E5E7EB] hover:border-[#C79A45]"
                    )}
                  >
                    <div>
                      <p className="font-display text-sm font-semibold">{opt.value}</p>
                      <p
                        className={clsx(
                          "text-xs font-sans mt-0.5",
                          isDark ? "text-[#F6F1E4]/65" : "text-[#231F19]/65"
                        )}
                      >
                        {opt.subtitle}
                      </p>
                    </div>
                    <CheckCircle2
                      size={18}
                      className={clsx(
                        "shrink-0 transition-opacity",
                        active ? "text-[#C79A45] opacity-100" : "opacity-20"
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className={clsx(
                "inline-flex items-center gap-1 text-xs font-sans pt-1 transition-colors",
                isDark
                  ? "text-[#F6F1E4]/60 hover:text-[#C79A45]"
                  : "text-[#231F19]/60 hover:text-[#8C5B41]"
              )}
            >
              <ChevronLeft size={14} />
              <span>Back to Concern</span>
            </button>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="step-4"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {/* Compact Summary Chip Bar */}
            <div
              className={clsx(
                "p-2.5 rounded-xl border text-[11px] font-sans flex flex-wrap items-center gap-x-2 gap-y-1",
                isDark
                  ? "bg-[#12140D]/80 border-[#C79A45]/30 text-[#F6F1E4]/85"
                  : "bg-[#FAF7F2] border-[#E4DEC9] text-[#231F19]/85"
              )}
            >
              <span className="font-semibold text-[#C79A45]">{selectedService}</span>
              <span className="opacity-40">&bull;</span>
              <span>{selectedConcern}</span>
            </div>

            {/* Preferred Date Picker */}
            <div className="space-y-2">
              <label
                htmlFor={`booking-date-${variant}`}
                className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
              >
                <Calendar size={13} className="text-[#C79A45]" />
                <span>Preferred Booking Date</span>
              </label>

              <div className="grid grid-cols-3 gap-2">
                {quickDates.map((d) => {
                  const active = selectedDateIso === d.iso;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setSelectedDateIso(d.iso)}
                      className={clsx(
                        "p-2 rounded-lg border text-center transition-all text-xs font-sans",
                        active
                          ? "bg-[#C79A45] border-[#C79A45] text-[#12140D] font-semibold shadow-sm"
                          : isDark
                          ? "bg-[#12140D]/70 border-[#F6F1E4]/15 text-[#F6F1E4]/85 hover:border-[#C79A45]/60"
                          : "bg-[#FAFAFA] border-[#E5E7EB] text-[#231F19] hover:border-[#C79A45]"
                      )}
                    >
                      {d.tag && (
                        <span
                          className={clsx(
                            "block text-[9.5px] uppercase tracking-wider font-semibold",
                            active
                              ? "text-[#12140D]/80"
                              : isDark
                              ? "text-[#C79A45]"
                              : "text-[#8C5B41]"
                          )}
                        >
                          {d.tag}
                        </span>
                      )}
                      <span>{d.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <span
                  className={clsx(
                    "text-[11px] font-sans shrink-0",
                    isDark ? "text-[#F6F1E4]/60" : "text-[#231F19]/60"
                  )}
                >
                  Or choose another date:
                </span>
                <input
                  id={`booking-date-${variant}`}
                  type="date"
                  min={minDateIso}
                  value={selectedDateIso}
                  onChange={(e) => setSelectedDateIso(e.target.value)}
                  className={clsx(
                    "text-xs font-sans px-2.5 py-1.5 rounded-lg border focus:outline-none focus:border-[#C79A45]",
                    isDark
                      ? "bg-[#12140D] border-[#F6F1E4]/20 text-[#F6F1E4] [color-scheme:dark]"
                      : "bg-[#FAFAFA] border-[#D1D5DB] text-[#231F19]"
                  )}
                />
              </div>
            </div>

            {/* Preferred Time Slot */}
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Clock size={13} className="text-[#C79A45]" />
                <span>Preferred Time Slot</span>
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const active = selectedSlot === slot;
                  const [period, hours] = slot.split(" (");
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={clsx(
                        "p-2.5 rounded-lg border text-center transition-all font-sans",
                        active
                          ? "bg-[#C79A45] border-[#C79A45] text-[#12140D] font-semibold shadow-sm"
                          : isDark
                          ? "bg-[#12140D]/70 border-[#F6F1E4]/15 text-[#F6F1E4]/85 hover:border-[#C79A45]/60"
                          : "bg-[#FAFAFA] border-[#E5E7EB] text-[#231F19] hover:border-[#C79A45]"
                      )}
                    >
                      <span className="block text-xs font-semibold">{period}</span>
                      <span
                        className={clsx(
                          "block text-[10px]",
                          active ? "text-[#12140D]/80" : "opacity-65"
                        )}
                      >
                        ({hours}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Name Field */}
            <div>
              <label
                htmlFor={`guest-name-${variant}`}
                className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 mb-1.5"
              >
                <User size={13} className="text-[#C79A45]" />
                <span>Your Name (Optional)</span>
              </label>
              <input
                id={`guest-name-${variant}`}
                type="text"
                placeholder="Enter your name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                maxLength={80}
                className={clsx(
                  "w-full px-3.5 py-2.5 rounded-xl border text-sm font-sans focus:outline-none focus:border-[#C79A45] transition-colors",
                  isDark
                    ? "bg-[#12140D] border-[#F6F1E4]/20 text-[#F6F1E4] placeholder:text-[#F6F1E4]/35"
                    : "bg-[#FAFAFA] border-[#D1D5DB] text-[#231F19] placeholder:text-[#231F19]/40"
                )}
              />
            </div>

            {/* Direct WhatsApp Redirect CTA */}
            <div className="pt-1 space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleConfirmClick}
                className="w-full py-3.5 px-5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] active:scale-[0.98] text-white font-sans font-semibold text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-[0_6px_22px_rgba(37,211,102,0.35)] transition-all duration-200 group"
              >
                <MessageCircle size={17} className="shrink-0" />
                <span>Confirm &amp; Book on WhatsApp</span>
                <span className="transition-transform duration-200 group-hover:translate-x-1">
                  &rarr;
                </span>
              </a>

              {submitted && (
                <p
                  className={clsx(
                    "text-xs text-center font-sans",
                    isDark ? "text-[#D4A752]" : "text-[#3E5336]"
                  )}
                >
                  Opening WhatsApp with your details... If it didn&apos;t open, tap the green
                  button above.
                </p>
              )}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className={clsx(
                    "inline-flex items-center gap-1 text-xs font-sans transition-colors",
                    isDark
                      ? "text-[#F6F1E4]/60 hover:text-[#C79A45]"
                      : "text-[#231F19]/60 hover:text-[#8C5B41]"
                  )}
                >
                  <ChevronLeft size={14} />
                  <span>Back</span>
                </button>
                <span
                  className={clsx(
                    "text-[10.5px] font-sans",
                    isDark ? "text-[#F6F1E4]/50" : "text-[#231F19]/55"
                  )}
                >
                  Sends directly to +91 63743 67559
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
