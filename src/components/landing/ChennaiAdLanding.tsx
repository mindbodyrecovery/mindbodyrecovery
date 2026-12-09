"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import clsx from "clsx";
import {
  Calendar,
  Phone,
  Menu,
  X,
  Footprints,
  Droplets,
  Flame,
  Sparkles,
  CheckCircle2,
  MapPin,
  Users,
  Award,
  Heart,
} from "lucide-react";
import { clinicData } from "@/data/clinicData";
import {
  ScrollProgressBar,
  BlurReveal,
  SlideIn,
  FadeUp,
  ZoomReveal,
  StaggerReveal,
  CountUp,
} from "@/components/ui/ScrollAnimations";
import { BandageFrame } from "@/components/ui/BandageFrame";
import { LassoImageNode } from "@/components/ui/LassoImageNode";
import { NeuronHeadingConnector } from "@/components/ui/NeuronHeadingConnector";
import { RelaxSynapseWeb } from "@/components/ui/RelaxSynapseWeb";
import { RelaxMobileSynapseWeb } from "@/components/ui/RelaxMobileSynapseWeb";
import {
  PhotoPolaroid,
  ReviewNote,
  YouTubeFacade,
  ClinicalDisclaimer,
} from "@/components/sections/RealStories";
import { ContactSection } from "@/components/sections/ContactSection";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { AgencyCredit } from "@/components/ui/AgencyCredit";
import { trackMetaEvent } from "@/lib/tracking";

const SynapticScrollSpine = dynamic(
  () => import("@/components/ui/SynapticScrollSpine").then((mod) => mod.SynapticScrollSpine),
  { ssr: false }
);

const AssessmentModal = dynamic(
  () => import("@/components/ui/AssessmentModal").then((mod) => mod.AssessmentModal),
  { ssr: false }
);

interface AdTherapyCard {
  id: string;
  title: string;
  modality: string;
  image: string;
  alt: string;
  shortDesc: string;
  idealFor: string;
  icon: React.ReactNode;
}

const AD_THERAPIES: AdTherapyCard[] = [
  {
    id: "foot-reflexology",
    title: "Foot Reflexology",
    modality: "Reflexology",
    image: "/assets/relax/foot-reflexology.webp",
    alt: "Clinical Foot Reflexology session at Mind Body Recovery Chennai",
    shortDesc:
      "Zonal nerve stimulation across pedal pressure points to release lower-limb tension, ease restlessness, and support internal balance.",
    idealFor: "Tired legs, restless sleep, daily work stress",
    icon: <Footprints size={20} className="text-[#C79A45]" />,
  },
  {
    id: "shirodhara",
    title: "Shirodhara",
    modality: "Ayurveda",
    image: "/assets/relax/shirodhara.webp",
    alt: "Warm herbal oil Shirodhara therapy in T. Nagar, Chennai",
    shortDesc:
      "Rhythmic warm herbal oil cascade across the forehead to quiet mental overthinking and settle an overworked nervous system.",
    idealFor: "Overthinking, head tension, difficulty unwinding",
    icon: <Droplets size={20} className="text-[#C79A45]" />,
  },
  {
    id: "podikizhi",
    title: "Podikizhi",
    modality: "Ayurveda",
    image: "/assets/relax/Podikizhi.webp",
    alt: "Warm herbal poultice Podikizhi bodywork session",
    shortDesc:
      "Warm herbal poultice bundles rhythmically applied along shoulders, neck, and back for deep muscular ease and flexibility.",
    idealFor: "Neck & shoulder knots, lower back stiffness",
    icon: <Flame size={20} className="text-[#C79A45]" />,
  },
  {
    id: "ayurveda-marma",
    title: "Ayurveda & Marma Care",
    modality: "Pulse & Vital Points",
    image: "/assets/relax/nodes/node-pulse.webp",
    alt: "Sameer conducting Nadi Pariksha pulse assessment and Marma care",
    shortDesc:
      "Constitutional pulse check paired with gentle Marma vital-point restoration and warm herbal oils tailored to your body.",
    idealFor: "Low daily energy, full-body constitutional reset",
    icon: <Sparkles size={20} className="text-[#C79A45]" />,
  },
];

// Coordinates aligned 1:1 with RelaxSynapseWeb endpoints for crisp axon connections
const AD_SESSION_NODES = [
  {
    imageSrc: "/assets/relax/nodes/node-shirodhara.webp",
    alt: "Ayurvedic Shirodhara Oil Cascade",
    shapeIndex: 0,
    width: 150,
    height: 135,
    tilt: 0,
    desktopPos: "top-[102px] left-[335px]",
    mobileSize: 120,
    objectPosition: "object-center",
  },
  {
    imageSrc: "/assets/relax/nodes/node-pulse.webp",
    alt: "Pulse Assessment & Nadi Pariksha",
    shapeIndex: 1,
    width: 150,
    height: 150,
    tilt: -4,
    desktopPos: "top-[145px] right-[5px]",
    mobileSize: 115,
    objectPosition: "object-center",
  },
  {
    imageSrc: "/assets/relax/nodes/node-podikizhi.webp",
    alt: "Podikizhi Herbal Poultice Massage",
    shapeIndex: 2,
    width: 145,
    height: 140,
    tilt: 3,
    desktopPos: "top-[425px] left-[140px]",
    mobileSize: 115,
    objectPosition: "object-center",
  },
  {
    imageSrc: "/assets/relax/herbal-foot-therapy.webp",
    alt: "Traditional Herbal Foot Therapy",
    shapeIndex: 3,
    width: 135,
    height: 135,
    tilt: -6,
    desktopPos: "top-[258px] left-[68px]",
    mobileSize: 110,
    objectPosition: "object-center",
  },
  {
    imageSrc: "/assets/relax/foot-reflexology.webp",
    alt: "Targeted Foot Reflexology Zone Work",
    shapeIndex: 4,
    width: 130,
    height: 130,
    tilt: 5,
    desktopPos: "top-[340px] right-[75px]",
    mobileSize: 110,
    objectPosition: "object-center",
  },
  {
    imageSrc: "/assets/relax/nodes/node-fire-cupping.webp",
    alt: "Restorative Bodywork & Myofascial Release",
    shapeIndex: 5,
    width: 150,
    height: 115,
    tilt: -2,
    desktopPos: "bottom-[12px] left-[378px]",
    mobileSize: 115,
    objectPosition: "object-center",
  },
  {
    imageSrc: "/assets/relax/nodes/node-intake-vitals.webp",
    alt: "1-on-1 Clinical Assessment & Listening",
    shapeIndex: 6,
    width: 115,
    height: 115,
    tilt: 6,
    desktopPos: "top-[65px] left-[25px]",
    mobileSize: 100,
    objectPosition: "object-center",
  },
  {
    imageSrc: "/assets/relax/nodes/node-joint-mobilization.webp",
    alt: "Leg & Foot Articular Mobilization",
    shapeIndex: 0,
    width: 135,
    height: 135,
    tilt: 4,
    desktopPos: "top-[10px] right-[95px]",
    mobileSize: 110,
    objectPosition: "object-center",
  },
  {
    imageSrc: "/assets/relax/nodes/node-yoga-breath.webp",
    alt: "Guided Breathwork & Settling",
    shapeIndex: 7,
    width: 120,
    height: 120,
    tilt: 3,
    desktopPos: "bottom-[80px] right-[30px]",
    mobileSize: 105,
    objectPosition: "object-center",
  },
];

export const ChennaiAdLanding: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedTherapyId, setSelectedTherapyId] = useState<string>(AD_THERAPIES[0].id);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalConcern, setModalConcern] = useState(AD_THERAPIES[0].title);
  const [modalSource, setModalSource] = useState("meta_ad_chennai_modal");

  const activeTherapy =
    AD_THERAPIES.find((t) => t.id === selectedTherapyId) || AD_THERAPIES[0];

  useEffect(() => {
    trackMetaEvent("ViewContent", {
      content_name: "Chennai Foot Reflexology & Ayurveda Ad Page",
      content_category: "Reflexology & Ayurveda",
    });

    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (href && href.startsWith("#") && href.length > 1) {
        const element = document.querySelector(href);
        if (element) {
          e.preventDefault();
          const targetY = element.getBoundingClientRect().top + window.scrollY - 70;
          window.scrollTo({ top: targetY, behavior: "smooth" });
        }
      }
    };

    document.addEventListener("click", handleAnchorClick);
    return () => document.removeEventListener("click", handleAnchorClick);
  }, []);

  const handleOpenBookingModal = (
    concernName?: string,
    sourceOrigin: string = "meta_ad_chennai_modal"
  ) => {
    const chosen = concernName || activeTherapy.title;
    setModalConcern(chosen);
    setModalSource(sourceOrigin);
    setModalOpen(true);
  };

  const navLinks = [
    { label: "Services", href: "#concerns" },
    { label: "How It Works", href: "#relax" },
    { label: "Reviews", href: "#stories" },
    { label: "Book & Map", href: "#contact" },
  ];

  return (
    <main className="relative min-h-screen bg-ink-950 text-parchment-50 selection:bg-gold-500/30 overflow-x-hidden">
      {/* Continuous Biological Scroll Spine */}
      <SynapticScrollSpine />

      {/* Floating WhatsApp Quick Action (Tagged for Meta Ad Chennai traffic) */}
      <FloatingWhatsApp
        sourceTag="meta_ad_chennai"
        defaultMessage="Hello! I came from your Foot Reflexology & Ayurvedic Bodywork page and would like to book a session in Chennai."
      />

      {/* Sticky Floating Book Session CTA Button */}
      <aside
        aria-label="Sticky quick booking action"
        className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 select-none pointer-events-auto"
      >
        <button
          type="button"
          onClick={() =>
            handleOpenBookingModal(activeTherapy.title, "meta_ad_chennai_sticky")
          }
          aria-label="Book your Foot Reflexology or Ayurvedic session"
          className="group relative flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-full bg-[#C79A45] hover:bg-[#D4A752] active:scale-95 text-[#12140D] font-sans font-semibold text-xs sm:text-[13px] tracking-wide transition-all duration-300 shadow-[0_6px_24px_rgba(199,154,69,0.45)] hover:shadow-[0_8px_28px_rgba(199,154,69,0.65)] border border-[#F7E1A6]/80"
        >
          <Calendar
            size={15}
            className="text-[#12140D] transition-transform duration-300 group-hover:scale-110 shrink-0"
          />
          <span>Book Session</span>
          <span className="transition-transform duration-300 group-hover:translate-x-0.5 shrink-0">
            &rarr;
          </span>
        </button>
      </aside>

      {/* Top Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* Distraction-Free Meta Ad Header */}
      <header
        className={clsx(
          "fixed top-0 left-0 right-0 z-40 transition-all duration-300",
          scrolled
            ? "bg-[#12140D]/95 backdrop-blur-md border-b border-[#F6F1E4]/15 py-3 shadow-lg"
            : "bg-gradient-to-b from-[#12140D]/95 via-[#12140D]/60 to-transparent py-4 sm:py-5"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <a
            href="#hero"
            className="flex items-center space-x-3 group focus:outline-none"
            aria-label="Mind Body Recovery Chennai Home"
          >
            <img
              src="/assets/brand/logo-trimmed.webp"
              alt="Mind Body Recovery"
              width={125}
              height={48}
              decoding="async"
              className="h-10 sm:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105 filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
            />
          </a>

          <nav className="hidden md:flex items-center space-x-1 bg-[#12140D]/75 border border-[#F6F1E4]/20 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-lg">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-[#F6F1E4] hover:text-[#C79A45] font-sans text-xs uppercase tracking-wider font-semibold transition-all px-3 py-1.5 rounded-full hover:bg-white/10"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center space-x-4">
            <a
              href={`tel:${clinicData.phone}`}
              onClick={() =>
                trackMetaEvent("Contact", {
                  content_name: "Chennai Ad Header Phone",
                  method: "phone",
                })
              }
              className="text-xs text-[#F6F1E4] hover:text-[#C79A45] flex items-center space-x-2 transition-all bg-[#12140D]/75 border border-[#F6F1E4]/20 backdrop-blur-md px-3.5 py-2 rounded-xl shadow-md font-medium"
            >
              <Phone size={13} className="text-[#C79A45]" />
              <span className="tracking-wide font-sans">{clinicData.phoneDisplay}</span>
            </a>

            <button
              onClick={() => handleOpenBookingModal()}
              className="px-4 py-2 bg-white hover:bg-[#F6F1E4] text-[#12140D] text-xs uppercase tracking-wider font-semibold transition-all duration-300 flex items-center gap-2 rounded-xl shadow-lg hover:shadow-xl active:scale-95 group border border-white"
            >
              <Calendar
                size={14}
                className="text-[#12140D] transition-transform duration-300 group-hover:scale-110"
              />
              <span>Book Session</span>
              <span className="font-sans text-xs transition-transform duration-300 group-hover:translate-x-0.5">
                &rarr;
              </span>
            </button>
          </div>

          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={() => handleOpenBookingModal()}
              className="px-3 py-1.5 bg-white text-[#12140D] text-[11px] uppercase tracking-wider font-semibold rounded-lg shadow-sm active:scale-95 border border-white inline-flex items-center gap-1"
            >
              <span>Book</span>
              <span className="text-[10px]">&rarr;</span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#F6F1E4] hover:text-[#C79A45] focus:outline-none bg-[#12140D]/80 border border-[#F6F1E4]/20 rounded-xl backdrop-blur-md shadow-md"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-[#12140D] border-b border-[#F6F1E4]/15 px-6 py-6 space-y-4">
            <nav className="flex flex-col space-y-3">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-base text-[#F6F1E4]/90 hover:text-[#C79A45] py-1 border-b border-[#F6F1E4]/5 font-display"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="pt-4 flex flex-col space-y-3">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleOpenBookingModal();
                }}
                className="w-full py-3 bg-white hover:bg-[#F6F1E4] text-[#12140D] text-xs uppercase tracking-wider font-semibold text-center flex items-center justify-center gap-2 rounded-xl shadow-md active:scale-95 border border-white group"
              >
                <Calendar size={15} />
                <span>Book Your Session</span>
                <span>&rarr;</span>
              </button>
              <a
                href={`tel:${clinicData.phone}`}
                onClick={() =>
                  trackMetaEvent("Contact", {
                    content_name: "Chennai Ad Mobile Drawer Phone",
                    method: "phone",
                  })
                }
                className="text-center text-xs text-[#F6F1E4]/70 hover:text-[#C79A45] py-1"
              >
                Call Clinic: {clinicData.phoneDisplay}
              </a>
            </div>
          </div>
        )}
      </header>

      {/* ─── SECTION 1: FAST-LOAD AD HERO (Zero video download, instant LCP photography) ─── */}
      <section
        id="hero"
        className="relative min-h-[92svh] flex items-center overflow-hidden bg-[#12140D] text-[#F6F1E4] pt-28 pb-20 lg:pt-32 lg:pb-24 border-b border-[#F6F1E4]/10"
      >
        {/* Subtle ambient sanctuary glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 72% 45%, rgba(199,154,69,0.12) 0%, rgba(147,165,121,0.06) 35%, rgba(18,20,13,0) 70%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Ad Message Match + Conversion CTAs (6 cols) */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B1E15] border border-[#C79A45]/40">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C79A45] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C79A45]" />
                </span>
                <span className="text-[11px] uppercase tracking-widest text-[#D4A752] font-medium font-sans">
                  Mind Body Recovery &middot; T. Nagar, Chennai
                </span>
              </div>

              <h1 className="hero-title font-display text-4xl sm:text-5xl lg:text-[3.5rem] text-[#F6F1E4] font-semibold italic tracking-tight leading-[1.06]">
                Foot Reflexology &amp; Ayurvedic Bodywork.
              </h1>

              <p className="hero-subtitle font-sans text-base sm:text-lg text-[#F6F1E4]/85 max-w-xl leading-relaxed font-light">
                Release deep muscular stiffness, calm mental overload, and restore natural rest with
                hands-on Foot Reflexology, Shirodhara, and warm herbal Podikizhi guided by Sameer
                at Mind Body Recovery.
              </p>

              {/* Micro Proof Strip */}
              <div className="hero-subtitle grid grid-cols-3 gap-3 max-w-lg pt-1">
                <div className="p-3 rounded-xl bg-[#1B1E15] border border-[#F6F1E4]/10 border-l-2 border-l-[#C79A45]">
                  <span className="font-display text-lg sm:text-xl text-[#C79A45] font-semibold block leading-tight">
                    25,000+
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-[#F6F1E4]/75 font-sans">
                    Sessions &amp; counting
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#1B1E15] border border-[#F6F1E4]/10">
                  <span className="font-display text-lg sm:text-xl text-[#F6F1E4] font-semibold block leading-tight">
                    T. Nagar
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-[#F6F1E4]/75 font-sans">
                    Chennai Sanctuary
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#1B1E15] border border-[#F6F1E4]/10">
                  <span className="font-display text-lg sm:text-xl text-[#F6F1E4] font-semibold block leading-tight">
                    1-on-1
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-[#F6F1E4]/75 font-sans">
                    By Prior Booking
                  </span>
                </div>
              </div>

              {/* Primary CTAs */}
              <div className="hero-cta-group flex flex-row flex-wrap items-center gap-3 sm:gap-4 pt-1">
                <button
                  onClick={() => handleOpenBookingModal("Foot Reflexology & Ayurveda Session")}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:px-6 sm:py-3.5 bg-white hover:bg-[#F6F1E4] text-[#12140D] font-semibold text-xs sm:text-sm uppercase tracking-wider rounded-xl transition-all duration-300 shadow-xl hover:shadow-[0_8px_24px_rgba(255,255,255,0.22)] active:scale-[0.97] group border border-white"
                >
                  <Calendar
                    size={15}
                    className="text-[#12140D] transition-transform duration-300 group-hover:scale-110 shrink-0"
                  />
                  <span>Book Your Session</span>
                  <span className="font-sans text-sm transition-transform duration-300 group-hover:translate-x-1 shrink-0">
                    &rarr;
                  </span>
                </button>

                <a
                  href="#concerns"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 sm:px-5 sm:py-3.5 rounded-xl border border-[#F6F1E4]/25 hover:border-[#C79A45]/70 bg-white/5 hover:bg-white/10 text-[#F6F1E4] hover:text-white text-xs sm:text-sm uppercase tracking-wider font-medium transition-all duration-300 backdrop-blur-md active:scale-[0.97] group"
                >
                  <span>Explore Therapies</span>
                  <span className="text-xs transition-transform duration-300 group-hover:translate-x-1 opacity-70">
                    &rarr;
                  </span>
                </a>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#F6F1E4]/65 font-sans pt-1">
                <MapPin size={13} className="text-[#C79A45] shrink-0" />
                <span>Mind Body Recovery &middot; 23A, N Boag Rd, Drivers Colony, T. Nagar, Chennai</span>
              </div>
            </div>

            {/* Right Column: Crisp BandageFrame Visual Composition (6 cols, <1s LCP) */}
            <div className="lg:col-span-6 relative flex justify-center">
              <div className="relative w-full max-w-[540px]">
                <BandageFrame
                  variant="gold"
                  tapePosition="top-left-bottom-right"
                  className="w-full shadow-2xl"
                  innerClassName="p-1.5 bg-[#1B1E15] border border-[#C79A45]/60 rounded-2xl"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#12140D]">
                    <img
                      src="/assets/relax/foot-reflexology.webp"
                      alt="Hands-on Foot Reflexology therapy at Mind Body Recovery Chennai"
                      fetchPriority="high"
                      loading="eager"
                      decoding="sync"
                      width={1200}
                      height={900}
                      className="w-full h-full object-cover filter saturate-95 contrast-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#12140D]/75 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#12140D]/90 backdrop-blur-md border border-[#C79A45]/40 text-[11px] text-[#F6F1E4] font-sans">
                        Mind Body Recovery &middot; Zonal Reflexology &amp; Herbal Care
                      </span>
                    </div>
                  </div>
                </BandageFrame>

                {/* Overlapping Shirodhara Floating Badge Card */}
                <div className="hidden sm:block absolute -bottom-7 -left-6 w-[165px] z-30">
                  <div
                    className="p-1.5 bg-[#FAF7F2] rounded-xl shadow-2xl border border-[#E4DEC9]"
                    style={{ transform: "rotate(-3deg)" }}
                  >
                    <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#12140D]">
                      <img
                        src="/assets/relax/shirodhara.webp"
                        alt="Ayurvedic Shirodhara oil stream therapy"
                        loading="eager"
                        decoding="async"
                        width={400}
                        height={300}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="text-[10px] font-serif italic text-[#3E5336] text-center pt-1 font-medium">
                      Shirodhara &amp; Podikizhi
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: INTERACTIVE THERAPIES & CONCERNS (Same Neural Axon Design as ConcernPicker) ─── */}
      <section
        id="concerns"
        className="relative py-24 lg:py-28 bg-[#F4F4F6] text-[#231F19] overflow-hidden border-b border-[#E5E7EB]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <BlurReveal className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#C79A45]/10 border border-[#C79A45]/30 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#C79A45] animate-pulse" />
              <span className="text-[10.5px] uppercase tracking-widest text-[#8C5B41] font-medium font-sans">
                Mind Body Recovery &middot; Hands-On Therapies in Chennai
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#231F19] font-semibold tracking-tight mb-4 leading-[1.1]">
              Choose the restorative care your body needs.
            </h2>
            <p className="font-sans text-base sm:text-lg text-[#231F19]/80 font-light">
              Select a modality below to explore its benefits and reserve your 1-on-1 appointment.
            </p>
          </BlurReveal>

          {/* 4 Focused Therapy Cards Connected by Animated Neural Filament */}
          <div className="relative mb-10">
            {/* Desktop Horizontal Neural Axon */}
            <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-8 hidden lg:block pointer-events-none z-0">
              <svg className="w-full h-8 overflow-visible" viewBox="0 0 1200 32" fill="none">
                <defs>
                  <linearGradient id="ad-therapies-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#C79A45" stopOpacity="0.85" />
                    <stop offset="50%" stopColor="#8C5B41" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#C79A45" stopOpacity="0.85" />
                  </linearGradient>
                </defs>
                <path
                  d="M 150 16 C 250 28, 350 4, 450 16 C 550 28, 650 4, 750 16 C 850 28, 950 4, 1050 16"
                  stroke="url(#ad-therapies-grad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeOpacity="0.7"
                />
                <circle cx="150" cy="16" r="4.5" fill="#C79A45" />
                <circle cx="450" cy="16" r="4.5" fill="#C79A45" />
                <circle cx="750" cy="16" r="4.5" fill="#C79A45" />
                <circle cx="1050" cy="16" r="4.5" fill="#C79A45" />
                <circle r="3.5" fill="#FFFFFF">
                  <animateMotion
                    dur="3.2s"
                    repeatCount="indefinite"
                    path="M 150 16 C 250 28, 350 4, 450 16 C 550 28, 650 4, 750 16 C 850 28, 950 4, 1050 16"
                  />
                </circle>
              </svg>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
              {AD_THERAPIES.map((therapy, idx) => {
                const isSelected = therapy.id === selectedTherapyId;
                return (
                  <BlurReveal key={therapy.id} delay={idx * 0.08} blur={12} y={22} className="h-full">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTherapyId(therapy.id);
                        trackMetaEvent("ViewContent", {
                          content_name: therapy.title,
                          content_category: therapy.modality,
                        });
                      }}
                      className={clsx(
                        "w-full h-full p-4 sm:p-5 rounded-xl border text-left transition-all duration-300 relative flex flex-col justify-between group",
                        isSelected
                          ? "bg-[#FFFFFF] border-[#C79A45] shadow-lg ring-1 ring-[#C79A45]/50 scale-[1.02]"
                          : "bg-[#FFFFFF]/95 border-[#E5E7EB] hover:border-[#231F19]/35 hover:bg-[#FFFFFF] shadow-sm"
                      )}
                    >
                      <div>
                        {/* Therapy Thumbnail */}
                        <div className="relative aspect-[16/10] w-full rounded-lg overflow-hidden mb-4 bg-[#12140D]">
                          <img
                            src={therapy.image}
                            alt={therapy.alt}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#12140D]/85 text-[#D4A752] text-[10px] font-sans uppercase tracking-wider font-semibold backdrop-blur-sm">
                            {therapy.modality}
                          </span>
                        </div>

                        <div className="flex items-center justify-between mb-2">
                          <div className="p-2 rounded-xl bg-[#F4F4F6] border border-[#231F19]/10">
                            {therapy.icon}
                          </div>
                          <span className="text-xs font-display font-medium text-[#231F19]/45">
                            0{idx + 1}
                          </span>
                        </div>

                        <h3 className="font-display text-lg sm:text-xl font-semibold text-[#231F19] mb-2">
                          {therapy.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-[#231F19]/75 font-sans leading-relaxed mb-3">
                          {therapy.shortDesc}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-[#E5E7EB] text-[11px] font-sans text-[#5A6351]">
                        <strong className="text-[#8C5B41] font-medium">Ideal for:</strong>{" "}
                        {therapy.idealFor}
                      </div>
                    </button>
                  </BlurReveal>
                );
              })}
            </div>
          </div>

          {/* Focused CTA Bar synced to active selection */}
          <FadeUp delay={0.18} className="flex flex-col items-center justify-center pt-2 gap-2.5">
            <button
              onClick={() => handleOpenBookingModal(activeTherapy.title)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#C79A45] hover:bg-[#D4A752] text-[#12140D] font-semibold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 shadow-md active:scale-95 group"
            >
              <span>Book {activeTherapy.title}</span>
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                &rarr;
              </span>
            </button>
            <p className="text-xs text-[#5A6351] font-sans">
              Unsure which session fits best? Start with Sameer&apos;s pulse &amp; symptom assessment.
            </p>
          </FadeUp>
        </div>
      </section>

      {/* ─── SECTION 3: SIGNATURE BIOLOGICAL SYNAPSE ORBIT & PROOF STATS (Dark #0B0F07) ─── */}
      <section
        id="relax"
        className="relative py-24 lg:py-32 bg-[#0B0F07] text-[#F6F1E4] overflow-hidden border-b border-[#F6F1E4]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          {/* Top Step Header */}
          <div className="flex items-center space-x-4 mb-10 lg:mb-14">
            <div className="flex items-center space-x-2.5">
              <span className="w-7 h-7 rounded-full border border-[#C79A45]/60 bg-[#C79A45]/10 text-[#C79A45] flex items-center justify-center text-xs font-display font-medium">
                01
              </span>
              <span className="text-xs uppercase tracking-widest text-[#F6F1E4] font-medium">
                INTEGRATIVE CARE
              </span>
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-[#C79A45]/40 via-[#C79A45]/10 to-transparent" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center relative">
            <NeuronHeadingConnector
              headingId="relax-heading-node"
              somaId="relax-soma"
              variant="dark"
              className="hidden md:block"
            />

            {/* Left Column: What Happens During Your Visit */}
            <SlideIn from="left" className="lg:col-span-4 space-y-6">
              <div>
                <BlurReveal delay={0.05}>
                  <div className="flex items-center gap-3.5 mb-2 relative">
                    <h2 className="font-display text-4xl sm:text-5xl text-[#F6F1E4] font-semibold tracking-tight leading-[1.02]">
                      First, you slow down.
                    </h2>
                    <span
                      id="relax-heading-node"
                      className="relative flex items-center justify-center w-6 h-6 shrink-0"
                      title="Neural Synapse Terminal"
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-[#C79A45] shadow-[0_0_12px_#C79A45] animate-pulse" />
                      <span className="absolute w-1.5 h-1.5 rounded-full bg-white" />
                      <span className="absolute w-6 h-6 rounded-full border border-[#C79A45]/30 animate-ping opacity-75" />
                    </span>
                  </div>
                </BlurReveal>
              </div>

              <FadeUp delay={0.12}>
                <p className="text-sm sm:text-base text-[#F6F1E4]/85 font-sans leading-relaxed max-w-sm">
                  Every visit at Mind Body Recovery begins with listening — understanding
                  your daily habits, tension patterns, and constitution before hands-on care begins.
                </p>
              </FadeUp>

              {/* Compact 3-Step Visit Guide */}
              <FadeUp delay={0.18} className="space-y-3 max-w-sm">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-[#12180E]/90 border border-[#C79A45]/25">
                  <CheckCircle2 size={16} className="text-[#C79A45] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-[#F6F1E4]">
                      1. Personal Assessment &amp; Nadi Pariksha
                    </p>
                    <p className="text-[11px] text-[#F6F1E4]/70 font-sans">
                      Map stress tension, stiffness points, and sleep habits.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-xl bg-[#12180E]/90 border border-[#C79A45]/25">
                  <CheckCircle2 size={16} className="text-[#C79A45] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-[#F6F1E4]">
                      2. Reflexology &amp; Ayurvedic Bodywork
                    </p>
                    <p className="text-[11px] text-[#F6F1E4]/70 font-sans">
                      Focused foot zones, warm herbal oils, or heated poultice care.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-xl bg-[#12180E]/90 border border-[#C79A45]/25">
                  <CheckCircle2 size={16} className="text-[#C79A45] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-[#F6F1E4]">
                      3. Calming Home Recovery Plan
                    </p>
                    <p className="text-[11px] text-[#F6F1E4]/70 font-sans">
                      Practical daily habits to maintain calm between sessions.
                    </p>
                  </div>
                </div>
              </FadeUp>

              <FadeUp delay={0.22}>
                <button
                  onClick={() => handleOpenBookingModal()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl bg-[#C79A45] hover:bg-[#D4A752] text-[#12140D] text-xs uppercase tracking-wider font-semibold transition-all duration-300 shadow-md active:scale-95 group"
                >
                  <span>Begin Your Journey</span>
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    &rarr;
                  </span>
                </button>
              </FadeUp>
            </SlideIn>

            {/* Right Column: Synapse Orbit Stage with Reflexology & Ayurveda Nodes */}
            <FadeUp delay={0.2} className="lg:col-span-8 relative">
              <div className="relative w-full h-[750px] max-w-[860px] mx-auto hidden md:block">
                <RelaxSynapseWeb />

                <div
                  id="relax-soma"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[360px] z-20 flex flex-col items-center"
                >
                  <BandageFrame
                    variant="gold"
                    tapePosition="top-left-bottom-right"
                    className="w-full shadow-2xl"
                    innerClassName="p-1.5 bg-[#12180E] border border-[#C79A45] rounded-xl"
                  >
                    <ZoomReveal delay={0.3}>
                      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg">
                        <img
                          src={clinicData.relax.centerImage}
                          alt="Sameer facilitating restorative care"
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover filter saturate-95 contrast-105"
                        />
                        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3.5 py-0.5 rounded-full bg-[#12180E]/90 backdrop-blur-sm border border-[#C79A45]/40 text-center max-w-[92%] shadow-md">
                          <span className="text-[10.5px] text-[#F6F1E4]/90 font-sans truncate block">
                            {clinicData.relax.centerCaption}
                          </span>
                        </div>
                      </div>
                    </ZoomReveal>
                  </BandageFrame>
                </div>

                {AD_SESSION_NODES.map((node) => (
                  <div key={node.imageSrc} className={`absolute ${node.desktopPos} z-30`}>
                    <LassoImageNode
                      imageSrc={node.imageSrc}
                      imageAlt={node.alt}
                      shapeIndex={node.shapeIndex}
                      width={node.width}
                      height={node.height}
                      tiltDeg={node.tilt}
                      objectPosition={node.objectPosition}
                    />
                  </div>
                ))}

                <div className="absolute top-[20px] left-[175px] z-30 pointer-events-none">
                  <div className="w-[125px] p-2 rounded-lg bg-[#141A10]/95 border border-[#C79A45]/30 text-left shadow-md">
                    <span className="text-[9px] text-[#93A579] font-medium block">Breathe In</span>
                    <p className="text-[10px] text-[#F6F1E4]/90 font-sans leading-tight">
                      Let go of what you can&apos;t control.
                    </p>
                  </div>
                </div>

                <div className="absolute bottom-[40px] left-[225px] z-30 pointer-events-none">
                  <div className="w-[135px] p-2 rounded-lg bg-[#141A10]/95 border border-[#C79A45]/30 text-left shadow-md">
                    <p className="font-sans text-[10px] text-[#F6F1E4] leading-tight">
                      Relaxation is the foundation of healing.
                    </p>
                  </div>
                </div>
              </div>

              {/* Mobile / Tablet Orbit Constellation */}
              <div className="md:hidden relative py-4">
                <RelaxMobileSynapseWeb />

                <div
                  id="relax-soma-mobile"
                  className="w-[280px] sm:w-[320px] mx-auto relative z-20 mb-8"
                >
                  <BandageFrame
                    variant="gold"
                    tapePosition="top-left-bottom-right"
                    className="w-full"
                    caption={clinicData.relax.centerCaption}
                  >
                    <ZoomReveal delay={0.08} blur={12}>
                      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg">
                        <img
                          src={clinicData.relax.centerImage}
                          alt="Sameer facilitating restorative care"
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </ZoomReveal>
                  </BandageFrame>
                </div>

                <StaggerReveal
                  staggerDelay={0.05}
                  className="grid grid-cols-2 sm:grid-cols-3 gap-4 place-items-center relative z-20 px-2 pt-2"
                >
                  {AD_SESSION_NODES.slice(0, 6).map((node, i) => (
                    <div
                      key={node.imageSrc}
                      className={clsx(
                        "transition-transform duration-300",
                        i % 2 === 1 ? "translate-y-2.5" : "-translate-y-1"
                      )}
                    >
                      <LassoImageNode
                        imageSrc={node.imageSrc}
                        imageAlt={node.alt}
                        shapeIndex={node.shapeIndex}
                        width={node.mobileSize || 95}
                        height={node.mobileSize || 95}
                        tiltDeg={node.tilt}
                        objectPosition={node.objectPosition}
                      />
                    </div>
                  ))}
                </StaggerReveal>
              </div>
            </FadeUp>
          </div>

          {/* 3 Animated Proof Metric Panels from ProofStats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 pt-12 border-t border-[#F6F1E4]/10">
            <BlurReveal
              delay={0.05}
              className="p-6 bg-[#1B1E15] rounded-lg border-l-2 border-[#C79A45] border-t border-r border-b border-[#F6F1E4]/15 flex items-center justify-between"
            >
              <div>
                <span className="font-display text-3xl sm:text-4xl text-[#C79A45] font-semibold block mb-1">
                  <CountUp end={30} suffix="+" duration={2} />
                </span>
                <h3 className="font-display text-base text-[#F6F1E4] font-medium">Therapists</h3>
                <p className="text-xs text-[#F6F1E4]/70 font-sans">
                  mentored &amp; trained in clinical bodywork
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#12140D] border border-[#F6F1E4]/20 flex items-center justify-center text-[#C79A45] shrink-0">
                <Users size={18} />
              </div>
            </BlurReveal>

            <BlurReveal
              delay={0.15}
              className="p-6 bg-[#1B1E15] rounded-lg border-l-2 border-[#C79A45] border-t border-r border-b border-[#F6F1E4]/15 flex items-center justify-between"
            >
              <div>
                <span className="font-display text-3xl sm:text-4xl text-[#C79A45] font-semibold block mb-1">
                  <CountUp end={10} suffix="+" duration={2} />
                </span>
                <h3 className="font-display text-base text-[#F6F1E4] font-medium">Experts</h3>
                <p className="text-xs text-[#F6F1E4]/70 font-sans">
                  consulting specialists in holistic health
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#12140D] border border-[#F6F1E4]/20 flex items-center justify-center text-[#C79A45] shrink-0">
                <Award size={18} />
              </div>
            </BlurReveal>

            <BlurReveal
              delay={0.25}
              className="p-6 bg-[#1B1E15] rounded-lg border-l-2 border-[#C79A45] border-t border-r border-b border-[#F6F1E4]/15 flex items-center justify-between"
            >
              <div>
                <div className="flex flex-wrap items-baseline gap-2 mb-1">
                  <span className="font-display text-3xl sm:text-4xl text-[#C79A45] font-semibold">
                    <CountUp end={25000} suffix="+" duration={2.2} format={true} />
                  </span>
                  <span className="text-[11px] font-sans font-medium text-[#C79A45] bg-[#C79A45]/15 border border-[#C79A45]/30 px-2 py-0.5 rounded-full">
                    and counting
                  </span>
                </div>
                <h3 className="font-display text-base text-[#F6F1E4] font-medium">
                  Lives changing
                </h3>
                <p className="text-xs text-[#F6F1E4]/70 font-sans">
                  sessions &amp; community outreach touched
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#12140D] border border-[#F6F1E4]/20 flex items-center justify-center text-[#C79A45] shrink-0">
                <Heart size={18} />
              </div>
            </BlurReveal>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: POLICY-SAFE PATIENT STORIES & MEET SAMEER (Light #FAFAFA) ─── */}
      <section
        id="stories"
        className="relative py-20 lg:py-28 bg-[#FAFAFA] text-[#231F19] overflow-hidden border-b border-[#E5E7EB]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <BlurReveal className="text-center max-w-3xl mx-auto mb-12" blur={10}>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#C79A45]/10 border border-[#C79A45]/30 mb-2.5">
              <span className="w-2 h-2 rounded-full bg-[#C79A45] animate-pulse" />
              <span className="text-[10.5px] uppercase tracking-widest text-[#8C5B41] font-medium font-sans">
                Mind Body Recovery &middot; Verified Client Reflections
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#231F19] font-semibold tracking-tight leading-[1.12]">
              Hear from the people who&apos;ve experienced it.
            </h2>
            <p className="mt-2.5 text-xs sm:text-sm text-[#5A6351] font-sans max-w-lg mx-auto">
              Honest reflections from clients who visited Sameer&apos;s team for reflexology,
              relaxation, and calm recovery.
            </p>
          </BlurReveal>

          {/* Policy-Safe Stories Grid (No medication/disease claim triggers for Meta Ads) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Reviews */}
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
              <SlideIn from="left" delay={0.1}>
                <ReviewNote
                  quote="After foot reflexology sessions with Sameer, I saw a remarkable improvement in my rest and felt much more balanced overall. Truly grateful!"
                  author="Nihaza"
                  location="Sri Lanka"
                  tagline="Remarkable improvement"
                  tilt={-1.5}
                  clipPosition="top-left"
                />
              </SlideIn>
              <SlideIn from="left" delay={0.18}>
                <div className="flex items-center gap-4">
                  <div className="w-[105px] shrink-0">
                    <PhotoPolaroid
                      src="/assets/reviews/review-choi.webp"
                      alt="Sameer with Choi from Hong Kong"
                      caption="Hong Kong"
                      tilt={-3}
                      clipPosition="top-left"
                    />
                  </div>
                  <ReviewNote
                    quote="Dealing with neck and shoulder stiffness from long hours. The team took time to understand and explained clearly. I felt much more relaxed after sessions."
                    author="Choi"
                    location="Taiwan"
                    tagline="Health Has No Borders."
                    tilt={1.5}
                    clipPosition="top-right"
                  />
                </div>
              </SlideIn>
            </div>

            {/* Center Featured Video Facade */}
            <div className="lg:col-span-4 max-w-[260px] mx-auto w-full">
              <ZoomReveal delay={0.12}>
                <YouTubeFacade />
              </ZoomReveal>
            </div>

            {/* Right Reviews */}
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
              <SlideIn from="right" delay={0.1}>
                <ReviewNote
                  quote="Such a peaceful place! I felt relaxed the moment I walked in. The personalised care and calming environment made a real difference. Highly recommend!"
                  author="Dilija"
                  location="Chennai"
                  tagline="Peaceful & calming"
                  tilt={1.5}
                  variant="parchment"
                  clipPosition="top-left"
                />
              </SlideIn>
              <SlideIn from="right" delay={0.18}>
                <div className="flex items-center gap-4">
                  <ReviewNote
                    quote="I was feeling quite stressed and mentally tired. Sameer took the time to understand what I was going through. The sessions were very calming, and I left feeling relaxed."
                    author="Wright"
                    location="America"
                    tagline="People. Progress. Wellness."
                    tilt={-1.5}
                    clipPosition="top-left"
                  />
                  <div className="w-[105px] shrink-0">
                    <PhotoPolaroid
                      src="/assets/reviews/review-wright.webp"
                      alt="Sameer with Wright from Singapore"
                      caption="Singapore"
                      tilt={3}
                      clipPosition="top-right"
                    />
                  </div>
                </div>
              </SlideIn>
            </div>
          </div>

          {/* Meet Sameer Founder Trust Block */}
          <div
            id="doctor"
            className="mt-20 pt-16 border-t border-[#E5E7EB] grid grid-cols-1 lg:grid-cols-12 gap-10 items-center max-w-5xl mx-auto"
          >
            <FadeUp delay={0.1} className="lg:col-span-5 flex justify-center">
              <BandageFrame
                variant="gold"
                tapePosition="top-left-bottom-right"
                className="w-full max-w-[280px]"
                innerClassName="p-1.5 bg-white border border-[#C79A45]/80 rounded-2xl shadow-xl"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#1A1F16]">
                  <img
                    src={clinicData.doctor.portrait}
                    alt={clinicData.doctor.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-[50%_15%]"
                  />
                </div>
              </BandageFrame>
            </FadeUp>

            <SlideIn from="right" delay={0.15} className="lg:col-span-7 space-y-4">
              <h3 className="font-display text-3xl sm:text-4xl text-[#231F19] font-semibold tracking-tight">
                Guided by{" "}
                <span className="font-script text-5xl text-[#C79A45] font-bold ml-1">Sameer</span>
              </h3>
              <p className="font-serif italic text-lg sm:text-xl text-[#231F19]/90 font-light leading-relaxed">
                &ldquo;Where tired bodies and overloaded minds come to recover.&rdquo;
              </p>
              <div className="space-y-1 pt-2 border-t border-[#E5E7EB]">
                <p className="text-xs uppercase tracking-wider font-semibold text-[#8C5B41]">
                  Founder, Mind Body Recovery &middot; {clinicData.doctor.credentials}
                </p>
                <p className="text-xs text-[#5A6351] font-sans leading-relaxed">
                  Mind Body Recovery clinical practice &amp; retreats &middot; 23A, N Boag Rd,
                  Drivers Colony, T. Nagar, Chennai.
                </p>
              </div>
              <div className="pt-2">
                <button
                  onClick={() => handleOpenBookingModal()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C79A45] hover:bg-[#D4A752] text-[#12140D] font-semibold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 shadow-md active:scale-95 group"
                >
                  <Calendar size={14} />
                  <span>Book With Sameer&apos;s Team</span>
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    &rarr;
                  </span>
                </button>
              </div>
            </SlideIn>
          </div>

          <ClinicalDisclaimer />
        </div>
      </section>

      {/* ─── SECTION 5: 3-QUESTION QUALIFICATION BOOKING & LIVE T. NAGAR MAP ─── */}
      <ContactSection
        bookingMode="whatsapp"
        source="meta_ad_chennai"
        concern={activeTherapy.title}
        headline="Reserve Your Session"
        subhead="Pick your therapy, date & time below — takes 10 seconds and sends straight to Mind Body Recovery on WhatsApp."
      />

      {/* ─── MINIMAL COMPLIANT AD FOOTER (Retains Privacy/Terms without off-funnel nav links) ─── */}
      <footer className="bg-[#12140D] text-[#F6F1E4]/75 border-t border-[#F6F1E4]/15 pt-10 pb-28 sm:pb-12 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <img
              src="/assets/brand/logo-trimmed.webp"
              alt="Mind Body Recovery"
              width={110}
              height={42}
              loading="lazy"
              className="h-9 w-auto object-contain"
            />
            <span className="text-[#F6F1E4]/55">
              &copy; 2026 Mind Body Recovery &middot; T. Nagar, Chennai
            </span>
          </div>

          <div className="flex items-center flex-wrap justify-center sm:justify-end gap-x-5 gap-y-2 text-[#F6F1E4]/70">
            <Link href="/privacy" className="hover:text-[#C79A45] transition-colors">
              Privacy Policy
            </Link>
            <span>&middot;</span>
            <Link href="/terms" className="hover:text-[#C79A45] transition-colors">
              Terms &amp; Conditions
            </Link>
            <span className="hidden sm:inline">&middot;</span>
            <AgencyCredit className="text-[#F6F1E4]/60" />
          </div>
        </div>
      </footer>

      {/* Assessment Modal */}
      <AssessmentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialConcern={modalConcern}
        source={modalSource}
        bookingMode="whatsapp"
      />
    </main>
  );
};
