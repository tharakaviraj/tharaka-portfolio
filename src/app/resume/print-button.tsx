'use client';

export default function PrintResumeButton() {
  return (
    <button id="resume-print-button" type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-300 px-5 text-xs font-bold text-[#062016] shadow-[0_12px_34px_-15px_rgba(52,211,153,.6)] transition hover:bg-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200">
      Print / Save as PDF <span aria-hidden="true">↓</span>
    </button>
  );
}
