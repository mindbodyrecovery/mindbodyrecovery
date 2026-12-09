"use client";

import React, { useEffect, useRef, useState } from "react";
import { buildAttributedUrl, trackMetaEvent } from "@/lib/tracking";

const CRM_BASE_URL = "https://crm.goboldlabs.com/mindbodyrecovery/book";

interface CrmBookingWidgetProps {
  source?: string;
  concern?: string;
  instanceId?: string;
  loading?: "lazy" | "eager";
  className?: string;
}

export const CrmBookingWidget: React.FC<CrmBookingWidgetProps> = ({
  source = "website_form",
  concern,
  instanceId = "crm-booking-widget",
  loading = "lazy",
  className = "",
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const trackedBookingRef = useRef(false);

  const initialBaseUrl = (() => {
    const params = new URLSearchParams({
      mode: "steps",
      source,
      hide_header: "true",
    });
    if (concern) params.set("concern", concern);
    return `${CRM_BASE_URL}?${params.toString()}`;
  })();

  const [iframeSrc, setIframeSrc] = useState<string>(initialBaseUrl);

  // Forward UTM / fbclid / gclid attribution into Boldlabs CRM
  useEffect(() => {
    const attributed = buildAttributedUrl(CRM_BASE_URL, {
      mode: "steps",
      source,
      hide_header: "true",
      concern,
    });
    setIframeSrc((prev) => (prev === attributed ? prev : attributed));
  }, [source, concern]);

  // Listen for CRM auto-fit resize and booking completion events
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      let data = e.data;
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch {
          // not JSON
        }
      }
      if (!data || typeof data !== "object") return;

      if (data.type === "CRM_FRAME_RESIZE" && data.height) {
        if (iframeRef.current) {
          iframeRef.current.style.height = `${data.height}px`;
        }
        const f = document.getElementById(instanceId);
        if (f) {
          f.style.height = `${data.height}px`;
        }
        return;
      }

      // Forward booking completion events from CRM to Meta Pixel / dataLayer once
      const eventType = String(data.type || data.event || "");
      if (
        !trackedBookingRef.current &&
        /booking_complete|appointment_booked|form_submit|schedule|crm_booking/i.test(eventType)
      ) {
        trackedBookingRef.current = true;
        trackMetaEvent("Schedule", {
          content_name: concern || "Integrative Assessment",
          source,
        });
        trackMetaEvent("Lead", {
          content_name: concern || "Integrative Assessment",
          source,
        });
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [instanceId, source, concern]);

  return (
    <div className={`w-full flex justify-center ${className}`}>
      <iframe
        ref={iframeRef}
        id={instanceId}
        src={iframeSrc}
        width="100%"
        height="380"
        frameBorder="0"
        style={{
          border: "none",
          borderRadius: "12px",
          maxWidth: "580px",
          width: "100%",
          transition: "height 0.25s ease",
        }}
        title="Book Appointment"
        loading={loading}
      />
    </div>
  );
};
