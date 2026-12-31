'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ChevronDown,
  Compass,
  Heart,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SafeImage } from '@/components/common/SafeImage';
import { useAuth } from '@/components/providers/AuthProvider';
import { useCart } from '@/components/providers/CartProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { buildTrekHref, formatDifficultyLabel, getImageUrl } from '@/lib/helper';
import {
  TREK_DURATION_OPTIONS,
  TREK_GRADE_OPTIONS,
  TREK_MONTH_OPTIONS,
  TREK_SEASON_OPTIONS,
} from '@/lib/options';
import { formatInr } from '@/lib/pricing';
import { fetchTrekLocations } from '@/lib/services/trek.service';
import type { CompanyInfo, Trek, TrekBatch } from '@/types/domain';

interface HeaderProps {
  company: CompanyInfo;
  popularTreks: Trek[];
  leavingSoonBatches: TrekBatch[];
}

const TOURS_MENU_LINKS = [
  { label: 'Corporate Tours', href: '/tours/corporate' },
  { label: 'Customized Private Treks', href: '/tours/customized' },
  { label: 'Group Departures', href: '/tours/group' },
  { label: 'School & College Programs', href: '/tours/school-college' },
];

const LEARN_MENU_LINKS = [
  { label: 'Blogs & Field Notes', href: '/blogs' },
  { label: 'Best Time to Visit', href: '/learn/best-time-to-visit' },
  { label: 'Packing Checklist', href: '/learn/packing-checklist' },
  { label: 'Fitness Guide', href: '/learn/fitness-guide' },
  { label: 'FAQs', href: '/learn/faqs' },
];

const ABOUT_MENU_LINKS = [
  { label: 'Our Story & Team', href: '/about' },
  { label: 'Safety & Certifications', href: '/about/safety-certifications' },
  { label: 'Awards & Reviews', href: '/about/awards-reviews' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact Us', href: '/contact' },
];

export function Header({ company, popularTreks, leavingSoonBatches }: HeaderProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const { itemCount: cartCount, openDrawer } = useCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<'treks' | 'tours' | 'learn' | 'about' | null>(
    'treks'
  );
  const [openMenu, setOpenMenu] = useState<'treks' | 'tours' | 'learn' | 'about' | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openDropdown = (key: 'treks' | 'tours' | 'learn' | 'about') => {
    clearTimer();
    setOpenMenu(key);
  };

  const scheduleClose = () => {
    clearTimer();
    closeTimerRef.current = setTimeout(() => setOpenMenu(null), 160);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const { data: locationOptions = [] } = useQuery({
    queryKey: ['trek-locations'],
    queryFn: ({ signal }) => fetchTrekLocations(signal),
    enabled: openMenu === 'treks' || mobileOpen,
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/treks?q=${encodeURIComponent(trimmed)}` : '/treks');
    setMobileOpen(false);
  };

  const topTreks = popularTreks.slice(0, 5);
  const waHref = `https://wa.me/${company.contacts.whatsappNumber}`;
  const primaryPhone = company.contacts.phones[0] ?? '+91 8777208318';
  const secondaryPhone = company.contacts.phones[1] ?? '+91 9330542026';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-primary text-white shadow-md">
        <div className="border-b border-white/10 bg-black/25">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 text-xs text-secondary-light sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={`tel:${primaryPhone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 font-medium transition hover:text-white whitespace-nowrap"
              >
                <Phone className="h-3.5 w-3.5 text-accent" />
                <span className="tabular-nums">{primaryPhone}</span>
              </a>
              <a
                href={`tel:${secondaryPhone.replace(/\s+/g, '')}`}
                className="hidden items-center gap-1.5 transition hover:text-white sm:inline-flex whitespace-nowrap"
              >
                <span className="tabular-nums">{secondaryPhone}</span>
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-white transition hover:text-accent whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5 text-accent" />
                <span>WhatsApp Us</span>
              </a>
            </div>

            <div className="relative w-full sm:w-80 md:w-[400px] lg:w-[440px]">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 h-4 w-4 text-secondary-light/80" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Global trek and destination search"
                  placeholder="Search treks, months, regions (Kedarkantha, Nepal, Jan)..."
                  className="w-full rounded-lg border border-white/20 bg-white/10 py-1.5 pl-10 pr-20 text-xs text-white placeholder:text-secondary-light/75 focus:border-accent focus:bg-white/15 focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 rounded bg-primary px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-primary-hover"
                >
                  Search
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex shrink-0 items-center py-0.5 focus:outline-none focus:ring-2 focus:ring-secondary"
            aria-label="Universal Camper Homepage"
          >
            <img
              src="/assets/aistudio/Universal-camper-Logo-1_0905e824.webp"
              alt="Universal Camper"
              className="h-16 w-auto object-contain sm:h-[76px] lg:h-[84px]"
            />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
            <div
              className="relative"
              onMouseEnter={() => openDropdown('treks')}
              onMouseLeave={scheduleClose}
            >
              <Link
                href="/treks"
                onClick={() => setOpenMenu(null)}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10 whitespace-nowrap shrink-0"
              >
                <span>Treks</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-secondary-light transition-transform ${
                    openMenu === 'treks' ? 'rotate-180' : ''
                  }`}
                />
              </Link>

              {openMenu === 'treks' && (
                <div className="fixed left-1/2 top-[138px] z-50 w-[min(94vw,1120px)] -translate-x-1/2 pt-2">
                  <div className="grid grid-cols-12 gap-6 rounded-xl border border-border bg-surface p-6 text-ink shadow-2xl">
                    <div className="col-span-5 border-r border-border pr-6">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                        By Month
                      </p>
                      <div className="mt-2 grid grid-cols-4 gap-1">
                        {TREK_MONTH_OPTIONS.map((item) => (
                          <Link
                            key={item.value}
                            href={`/treks/category/month/${encodeURIComponent(item.value)}`}
                            onClick={() => setOpenMenu(null)}
                            className="rounded px-2 py-1 text-xs font-medium text-ink-muted transition hover:bg-canvas hover:text-primary"
                          >
                            {item.label.slice(0, 3)}
                          </Link>
                        ))}
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                            By Season
                          </p>
                          <ul className="mt-1.5 space-y-1">
                            {TREK_SEASON_OPTIONS.map((item) => (
                              <li key={item.value}>
                                <Link
                                  href={`/treks/category/season/${encodeURIComponent(item.value)}`}
                                  onClick={() => setOpenMenu(null)}
                                  className="block text-xs font-medium text-ink-muted hover:text-primary"
                                >
                                  {item.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                            By Difficulty
                          </p>
                          <ul className="mt-1.5 space-y-1">
                            {TREK_GRADE_OPTIONS.map((item) => (
                              <li key={item.value}>
                                <Link
                                  href={`/treks/category/grade/${encodeURIComponent(item.value)}`}
                                  onClick={() => setOpenMenu(null)}
                                  className="block text-xs font-medium text-ink-muted hover:text-primary"
                                >
                                  {item.label}
                                </Link>
                              </li>
                            ))}
                          </ul>

                          <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-primary">
                            By Duration
                          </p>
                          <ul className="mt-1.5 space-y-1">
                            {TREK_DURATION_OPTIONS.map((item) => (
                              <li key={item.value}>
                                <Link
                                  href={`/treks/category/duration/${encodeURIComponent(item.value)}`}
                                  onClick={() => setOpenMenu(null)}
                                  className="block text-xs font-medium text-ink-muted hover:text-primary"
                                >
                                  {item.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="col-span-3 border-r border-border pr-6">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                        Regions
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {locationOptions.length > 0 ? (
                          locationOptions.map((loc) => (
                            <li key={loc.value}>
                              <Link
                                href={`/treks?location=${encodeURIComponent(loc.value)}`}
                                onClick={() => setOpenMenu(null)}
                                className="block rounded-md px-2 py-1 text-sm font-medium text-ink transition hover:bg-canvas hover:text-primary"
                              >
                                {loc.label}
                              </Link>
                            </li>
                          ))
                        ) : (
                          <li className="text-xs text-ink-muted">Explore all Himalayan states</li>
                        )}
                      </ul>

                      <Link
                        href="/suggest-trek"
                        onClick={() => setOpenMenu(null)}
                        className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                      >
                        Suggest Me a Trek
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <div className="col-span-4">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                          Featured Treks
                        </p>
                        <Link
                          href="/treks"
                          onClick={() => setOpenMenu(null)}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          View All →
                        </Link>
                      </div>

                      <div className="mt-2.5 space-y-2">
                        {topTreks.map((t) => {
                          const thumb = getImageUrl(t.thumbnail);
                          return (
                            <Link
                              key={t._id}
                              href={buildTrekHref(t)}
                              onClick={() => setOpenMenu(null)}
                              className="flex items-center justify-between gap-3 rounded-lg p-1.5 transition hover:bg-canvas"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md bg-surface-muted">
                                  {thumb ? (
                                    <SafeImage
                                      src={thumb}
                                      alt={t.name}
                                      sizes="56px"
                                      className="object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center text-primary/40">
                                      <Compass className="h-4 w-4" />
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-ink">{t.name}</p>
                                  <p className="truncate text-[11px] text-ink-muted">
                                    {[t.stateId, formatDifficultyLabel(t.grade)]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </p>
                                </div>
                              </div>
                              <span className="shrink-0 text-xs font-bold tabular-nums text-primary">
                                {t.price ? formatInr(Number(t.price)) : ''}
                              </span>
                            </Link>
                          );
                        })}

                        {leavingSoonBatches.length > 0 && (
                          <Link
                            href="/upcoming-treks"
                            onClick={() => setOpenMenu(null)}
                            className="mt-2 block rounded-lg border border-border bg-canvas px-3 py-2 text-xs font-semibold text-primary hover:border-primary"
                          >
                            {leavingSoonBatches.length} upcoming departures available →
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/upcoming-treks"
              className="rounded-lg px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              Upcoming Treks
            </Link>

            <div
              className="relative"
              onMouseEnter={() => openDropdown('tours')}
              onMouseLeave={scheduleClose}
            >
              <Link
                href="/tours/corporate"
                onClick={() => setOpenMenu(null)}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10 whitespace-nowrap shrink-0"
              >
                <span>Tours &amp; Customization</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-secondary-light transition-transform ${
                    openMenu === 'tours' ? 'rotate-180' : ''
                  }`}
                />
              </Link>
              {openMenu === 'tours' && (
                <div className="absolute left-0 top-full z-50 w-60 pt-2">
                  <div className="rounded-xl border border-border bg-surface p-2 text-ink shadow-xl">
                    {TOURS_MENU_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-ink transition hover:bg-canvas hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/trek-updates"
              className="rounded-lg px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              Trek Updates &amp; Weather
            </Link>

            <div
              className="relative"
              onMouseEnter={() => openDropdown('learn')}
              onMouseLeave={scheduleClose}
            >
              <Link
                href="/blogs"
                onClick={() => setOpenMenu(null)}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10 whitespace-nowrap shrink-0"
              >
                <span>Learn</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-secondary-light transition-transform ${
                    openMenu === 'learn' ? 'rotate-180' : ''
                  }`}
                />
              </Link>
              {openMenu === 'learn' && (
                <div className="absolute left-0 top-full z-50 w-56 pt-2">
                  <div className="rounded-xl border border-border bg-surface p-2 text-ink shadow-xl">
                    {LEARN_MENU_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-ink transition hover:bg-canvas hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div
              className="relative"
              onMouseEnter={() => openDropdown('about')}
              onMouseLeave={scheduleClose}
            >
              <Link
                href="/about"
                onClick={() => setOpenMenu(null)}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10 whitespace-nowrap shrink-0"
              >
                <span>About</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-secondary-light transition-transform ${
                    openMenu === 'about' ? 'rotate-180' : ''
                  }`}
                />
              </Link>
              {openMenu === 'about' && (
                <div className="absolute right-0 top-full z-50 w-56 pt-2">
                  <div className="rounded-xl border border-border bg-surface p-2 text-ink shadow-xl">
                    {ABOUT_MENU_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-ink transition hover:bg-canvas hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishlistCount})`}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white transition hover:bg-white/10"
            >
              <Heart className="h-4 w-4" />
              {wishlistCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold tabular-nums text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open trek bag (${cartCount})`}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white transition hover:bg-white/10"
            >
              <ShoppingBag className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold tabular-nums text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <Link
              href={user ? '/account' : '/login'}
              className="hidden items-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10 sm:inline-flex whitespace-nowrap shrink-0"
            >
              <User className="h-3.5 w-3.5" />
              <span>{user ? user.fullName.split(' ')[0] : 'Login / Register'}</span>
            </Link>

            <Link
              href="/booking"
              className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-primary-hover sm:text-sm whitespace-nowrap shrink-0"
            >
              Book Now
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex rounded-lg border border-white/20 p-2 text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="ml-auto flex h-full w-full max-w-sm flex-col overflow-y-auto bg-surface p-5 text-ink shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="font-display text-base font-bold text-primary">
                Universal Camper
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg border border-border p-1.5 text-ink-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {[
                {
                  key: 'treks' as const,
                  label: 'Treks',
                  links: [
                    { label: 'All Treks', href: '/treks' },
                    { label: 'Upcoming Treks', href: '/upcoming-treks' },
                    { label: 'Trek Updates & Weather', href: '/trek-updates' },
                    { label: 'Suggest Me a Trek', href: '/suggest-trek' },
                    ...TREK_SEASON_OPTIONS.map((s) => ({
                      label: `${s.label} Treks`,
                      href: `/treks/category/season/${s.value}`,
                    })),
                  ],
                },
                { key: 'tours' as const, label: 'Tours & Customization', links: TOURS_MENU_LINKS },
                { key: 'learn' as const, label: 'Learn', links: LEARN_MENU_LINKS },
                { key: 'about' as const, label: 'About', links: ABOUT_MENU_LINKS },
              ].map((section) => (
                <div key={section.key} className="rounded-lg border border-border/70">
                  <button
                    type="button"
                    onClick={() =>
                      setMobileSection(mobileSection === section.key ? null : section.key)
                    }
                    className="flex w-full items-center justify-between px-3.5 py-2.5 text-sm font-semibold text-ink"
                  >
                    <span>{section.label}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        mobileSection === section.key ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {mobileSection === section.key && (
                    <div className="space-y-1 border-t border-border/60 px-3.5 py-2">
                      {section.links.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-md px-2 py-1.5 text-sm text-ink-muted hover:bg-canvas hover:text-primary"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <div className="grid grid-cols-2 gap-2 pt-3">
                <Link
                  href="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-border py-2.5 text-xs font-semibold text-ink"
                >
                  <Heart className="h-3.5 w-3.5" />
                  Wishlist ({wishlistCount})
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-border py-2.5 text-xs font-semibold text-ink"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Bag ({cartCount})
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href={user ? '/account' : '/login'}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center rounded-lg border border-primary/30 bg-primary/5 py-2.5 text-xs font-semibold text-primary"
                >
                  {user ? user.fullName.split(' ')[0] : 'Login / Register'}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    router.push('/booking');
                  }}
                  className="flex items-center justify-center rounded-lg bg-accent py-2.5 text-xs font-semibold text-white"
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
