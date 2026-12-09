import type { Metadata } from "next";
import { ChennaiAdLanding } from "@/components/landing/ChennaiAdLanding";

export const metadata: Metadata = {
  title: "Foot Reflexology & Ayurvedic Bodywork in T. Nagar, Chennai | Mind Body Recovery",
  description:
    "Targeted Foot Reflexology, Shirodhara, Podikizhi, and Marma care with Sameer at Shanta Ayurveda Hospital, T. Nagar, Chennai. Book your session online.",
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: "https://mindbodyrecovery.in/chennai",
  },
  openGraph: {
    title: "Foot Reflexology & Ayurvedic Bodywork | Mind Body Recovery Chennai",
    description:
      "Release stiffness, settle nervous system overload, and experience restorative hands-on care at Shanta Ayurveda Hospital, T. Nagar, Chennai.",
    url: "https://mindbodyrecovery.in/chennai",
    siteName: "Mind Body Recovery",
    images: [
      {
        url: "/assets/brand/og-share.jpg",
        width: 1200,
        height: 630,
        alt: "Mind Body Recovery Chennai — Foot Reflexology & Ayurvedic Care",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
};

export default function ChennaiLandingPage() {
  return <ChennaiAdLanding />;
}
