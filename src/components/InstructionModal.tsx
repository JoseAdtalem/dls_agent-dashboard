"use client";

import { useEffect } from "react";

type InstructionModalProps = {
  isOpen: boolean;
  onClose: () => void;
  demoVideoUrl: string;
};

export default function InstructionModal({ isOpen, onClose, demoVideoUrl }: InstructionModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Instructions and demo">
      <div className="modal-panel">
        <h2>How to use this template</h2>
        <ol>
          <li>Edit item entries in `src/data/items.json`.</li>
          <li>Update links, tags, and images for your portfolio or store listings.</li>
          <li>Run a build and deploy the `out` folder to your CDN.</li>
        </ol>
        <video className="modal-video" src={demoVideoUrl} controls playsInline />
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
