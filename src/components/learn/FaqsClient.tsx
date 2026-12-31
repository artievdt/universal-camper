'use client';

import Link from 'next/link';
import { ChevronDown, Compass, MessageCircle, Mountain, Phone, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

export interface FaqItem {
  question: string;
  answer: string;
}

interface FaqsClientProps {
  faqs: FaqItem[];
}

export function FaqsClient({ faqs }: FaqsClientProps) {
  const [openIndices, setOpenIndices] = useState<number[]>([0, 1]);

  const toggleItem = (index: number) => {
    setOpenIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const expandAll = () => setOpenIndices(faqs.map((_, idx) => idx));
  const collapseAll = () => setOpenIndices([]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Stylish Question & Answer Accordion */}
        <div className="lg:col-span-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-ink sm:text-2xl">Common Trekking Questions</h2>
              <p className="mt-1 text-xs text-ink-muted">
                Everything you need to know before booking your Himalayan expedition.
              </p>
            </div>

            {faqs.length > 0 && (
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={expandAll}
                  className="rounded-lg bg-primary/10 px-3 py-1.5 font-semibold text-primary transition hover:bg-primary/15"
                >
                  Expand All
                </button>
                <button
                  type="button"
                  onClick={collapseAll}
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 font-semibold text-ink-muted transition hover:text-ink"
                >
                  Collapse All
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openIndices.includes(idx);

              return (
                <div
                  key={faq.question}
                  className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                    isOpen
                      ? 'border-primary/40 bg-surface shadow-md'
                      : 'border-border bg-surface/90 shadow-xs hover:border-primary/30'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6"
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold transition-colors ${
                          isOpen ? 'bg-primary text-white' : 'bg-primary/10 text-primary'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>

                      <h3 className="text-base font-bold leading-snug text-ink sm:text-lg">
                        {faq.question}
                      </h3>
                    </div>

                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-transform duration-200 ${
                        isOpen
                          ? 'rotate-180 border-primary/30 bg-primary/10 text-primary'
                          : 'border-border bg-canvas text-ink-muted'
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-border/60 bg-canvas/40 px-5 pb-6 pt-4 sm:px-6 sm:pl-[4.25rem]">
                      <p className="text-sm leading-relaxed text-ink-muted">{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Sticky Operations & Quick Links Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-5">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-sm">
              <div className="pointer-events-none absolute inset-x-8 top-0 h-0.5 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Mountain className="h-5 w-5" />
              </div>

              <h3 className="mt-4 text-lg font-bold text-ink">Have a route-specific question?</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                Speak directly with our operations desk for altitude fitness checks, custom group
                dates, or last-minute batch availability.
              </p>

              <div className="mt-5 space-y-2.5 text-xs">
                <a
                  href="tel:+918777208318"
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-canvas px-3.5 py-2.5 font-semibold text-ink transition hover:border-primary/40 hover:text-primary"
                >
                  <Phone className="h-4 w-4 text-primary" />
                  +91 8777208318 / +91 9330542026
                </a>

                <a
                  href="https://wa.me/918777208318"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>

                <Link
                  href="/contact"
                  className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-white shadow-xs transition hover:bg-primary-hover"
                >
                  Contact Operations Desk
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-surface/80 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Helpful Trek Resources
              </p>
              <div className="mt-3 space-y-2 text-xs font-semibold">
                <Link
                  href="/upcoming-treks"
                  className="flex items-center justify-between rounded-lg bg-canvas px-3 py-2.5 text-ink transition hover:text-primary"
                >
                  <span className="flex items-center gap-2">
                    <Compass className="h-3.5 w-3.5 text-primary" />
                    2026–2027 Departure Calendar
                  </span>
                  <span>→</span>
                </Link>
                <Link
                  href="/treks"
                  className="flex items-center justify-between rounded-lg bg-canvas px-3 py-2.5 text-ink transition hover:text-primary"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                    Explore All Himalayan Treks
                  </span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
