import React from "react";

export const AgencyCredit: React.FC<{ className?: string }> = ({ className = "" }) => (
  <span className={className}>
    Designed and developed by{" "}
    <a
      href="https://goboldlabs.com"
      target="_blank"
      rel="noopener noreferrer"
      className="text-[#C79A45] hover:text-[#D4A752] font-medium transition-colors underline underline-offset-4 decoration-[#C79A45]/40 hover:decoration-[#C79A45]"
    >
      Boldlabs
    </a>
  </span>
);
