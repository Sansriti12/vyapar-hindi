import React from "react";
import Link from "next/link";

export function InfoPageLayout({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
        <p className="text-xs font-bold tracking-wider text-[#C81E1E] uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
          {title}
        </h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
          {children}
        </div>
        <div className="mt-8 border-t border-slate-200 pt-5">
          <Link
            href="/"
            className="text-xs font-bold text-[#0F2942] hover:text-[#C81E1E]"
          >
            ← मुख्य पृष्ठ पर लौटें
          </Link>
        </div>
      </div>
    </div>
  );
}
