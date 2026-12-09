"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { CrmBookingWidget } from "@/components/ui/CrmBookingWidget";
import { WhatsAppBookingFlow } from "@/components/ui/WhatsAppBookingFlow";
import { trackMetaEvent } from "@/lib/tracking";

interface AssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialConcern?: string;
  source?: string;
  bookingMode?: "crm" | "whatsapp";
}

export const AssessmentModal: React.FC<AssessmentModalProps> = ({
  isOpen,
  onClose,
  initialConcern = "",
  source = "website_modal",
  bookingMode = "crm",
}) => {
  useEffect(() => {
    if (isOpen) {
      trackMetaEvent("InitiateCheckout", {
        content_name: initialConcern || "Clinical Assessment Booking",
        source,
      });
    }
  }, [isOpen, initialConcern, source]);

  const isWhatsApp = bookingMode === "whatsapp";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink-950/85 backdrop-blur-md"
          />

          {/* Modal Window */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            className={`relative w-full ${
              isWhatsApp ? "max-w-[520px]" : "max-w-[660px]"
            } bg-[#141A10] border border-[#C79A45]/40 rounded-2xl p-5 sm:p-6 text-[#F6F1E4] shadow-2xl z-10 my-4 sm:my-6`}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="sticky sm:absolute top-0 sm:top-4 right-0 sm:right-4 float-right sm:float-none z-20 p-2 text-[#F6F1E4]/75 hover:text-white transition-colors focus:outline-none rounded-full bg-black/50 hover:bg-black/80"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            {/* Header */}
            <div className="mb-4 pr-8">
              <span className="text-[10px] uppercase tracking-widest text-[#C79A45] font-semibold block mb-1">
                Mind Body Recovery &middot; T. Nagar, Chennai
              </span>
              <h3 className="font-display text-2xl text-[#F6F1E4] tracking-tight">
                Book Your Session
              </h3>
              <p className="text-xs text-[#F6F1E4]/70 font-sans mt-1">
                {isWhatsApp
                  ? "Pick your options below — sends straight to our clinic WhatsApp."
                  : "Select your preferred date, time, and service at Mind Body Recovery, Chennai."}
              </p>
            </div>

            {/* Booking Form: Clean Single-View WhatsApp Flow or Boldlabs CRM */}
            {isWhatsApp ? (
              <WhatsAppBookingFlow
                variant="dark"
                embedded={true}
                initialTherapy={initialConcern}
                source={source}
              />
            ) : (
              <CrmBookingWidget
                source={source}
                concern={initialConcern}
                instanceId="crm-booking-widget-modal"
                loading="eager"
                className="rounded-xl overflow-hidden"
              />
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
