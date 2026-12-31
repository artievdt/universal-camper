// 'use client';

// import { useQuery } from '@tanstack/react-query';
// import Link from 'next/link';
// import { useRouter, useSearchParams } from 'next/navigation';
// import { Calendar, MapPin, RotateCcw, Compass, Clock } from 'lucide-react';
// import { useEffect, useMemo, useState } from 'react';

// import { CommonDropdown } from '@/components/common/CommonDropdown';
// import { BATCH_STATUS_OPTIONS } from '@/lib/enums';
// import { TREK_MONTH_OPTIONS, TREK_LOCATION_OPTIONS } from '@/lib/options';
// import { formatInr } from '@/lib/pricing';
// import type { TrekBatch } from '@/types/domain';
// import { fetchFilteredBatches } from '@/lib/services/trek.service';

// interface UpcomingBatchesClientProps {
//   initialBatches: TrekBatch[];
// }

// type BatchWithImage = TrekBatch & {
//   imageUrl?: string | null;
// };

// export function UpcomingBatchesClient({ initialBatches }: UpcomingBatchesClientProps) {
//   const router = useRouter();
//   const searchParams = useSearchParams();

//   // Filter states initialized from URL
//   const [month, setMonth] = useState(searchParams.get('month') ?? '');
//   const [location, setLocation] = useState(searchParams.get('location') ?? '');
//   const [status, setStatus] = useState(searchParams.get('status') ?? '');
//   const [dateFrom, setDateFrom] = useState(searchParams.get('dateFrom') ?? '');

//   // Build URL query string
//   const queryString = useMemo(() => {
//     const params = new URLSearchParams();

//     if (month) params.set('month', month);
//     if (location) params.set('location', location);
//     if (status) params.set('status', status);
//     if (dateFrom) params.set('dateFrom', dateFrom);

//     return params.toString();
//   }, [month, location, status, dateFrom]);

//   // Sync filters with browser URL
//   useEffect(() => {
//     router.replace(queryString ? `/upcoming-treks?${queryString}` : '/upcoming-treks', {
//       scroll: false,
//     });
//   }, [queryString, router]);

//   // API call via service function
//   const { data, isFetching } = useQuery<{ batches: TrekBatch[]; total: number }>({
//     queryKey: ['upcoming-batches', queryString],
//     queryFn: () =>
//       fetchFilteredBatches({
//         month,
//         location,
//         status,
//         dateFrom,
//       }),
//     placeholderData: (prev) => prev,
//   });

//   const batches = data?.batches ?? initialBatches;

//   // Reset all filters
//   const resetFilters = () => {
//     setMonth('');
//     setLocation('');
//     setStatus('');
//     setDateFrom('');

//     router.replace('/upcoming-treks', { scroll: false });
//   };

//   // Active filter count
//   const activeCount = [month, location, status, dateFrom].filter(Boolean).length;

//   // Resolve image from API
//   const getBatchImage = (batch: TrekBatch) => {
//     return (
//       (batch as BatchWithImage).imageUrl ||
//       'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&q=85'
//     );
//   };

//   return (
//     <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
//       {/* ================= FILTER SECTION ================= */}
//       <section
//         aria-label="Filter upcoming treks"
//         className="relative rounded-3xl border border-border/80 bg-gradient-to-b from-surface via-surface to-canvas/60 p-4 shadow-md sm:p-6"
//       >
//         <div className="pointer-events-none absolute inset-x-10 top-0 h-0.5 rounded-full bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

//         {/* Filter heading */}
//         <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
//           <div>
//             <h2 className="text-lg font-bold text-ink">Find Your Departure</h2>
//             <p className="mt-1 text-xs text-ink-muted">
//               Explore scheduled departures and choose your next adventure.
//             </p>
//           </div>

//           <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">
//             <Calendar className="h-3.5 w-3.5" />
//             Upcoming Departures
//           </span>
//         </div>

//         {/* Dropdown filters */}
//         <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
//           {/* Month */}
//           <div className="space-y-1.5">
//             <label className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
//               <Calendar className="h-3.5 w-3.5 text-primary" />
//               Departure Month
//             </label>

//             <CommonDropdown
//               ariaLabel="Filter by departure month"
//               placeholder="All Departure Months"
//               options={TREK_MONTH_OPTIONS}
//               value={month}
//               onChange={setMonth}
//             />
//           </div>

//           {/* Region */}
//           <div className="space-y-1.5">
//             <label className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
//               <MapPin className="h-3.5 w-3.5 text-primary" />
//               Region
//             </label>

//             <CommonDropdown
//               ariaLabel="Filter by region"
//               placeholder="All Regions"
//               options={TREK_LOCATION_OPTIONS}
//               value={location}
//               onChange={setLocation}
//             />
//           </div>

//           {/* Availability */}
//           <div className="space-y-1.5">
//             <label className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
//               <Compass className="h-3.5 w-3.5 text-primary" />
//               Availability
//             </label>

//             <CommonDropdown
//               ariaLabel="Filter by batch availability"
//               placeholder="All Statuses"
//               options={BATCH_STATUS_OPTIONS}
//               value={status}
//               onChange={setStatus}
//             />
//           </div>

//           {/* Date */}
//           <div className="space-y-1.5">
//             <label className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
//               <Clock className="h-3.5 w-3.5 text-primary" />
//               Departing On or After
//             </label>

//             <input
//               type="date"
//               aria-label="Departing on or after"
//               value={dateFrom}
//               onChange={(event) => setDateFrom(event.target.value)}
//               className="h-11 w-full rounded-lg border border-border bg-canvas px-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
//             />
//           </div>
//         </div>

//         {/* Filter footer */}
//         <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-4">
//           <div className="flex flex-wrap items-center gap-2 text-xs">
//             <span className="inline-flex items-center gap-1.5 rounded-lg bg-canvas px-3 py-2 font-semibold text-ink">
//               <Compass className={`h-3.5 w-3.5 text-primary ${isFetching ? 'animate-spin' : ''}`} />
//               {isFetching
//                 ? 'Updating departures...'
//                 : `Showing ${batches.length} departure${batches.length === 1 ? '' : 's'}`}
//             </span>

//             {month && (
//               <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 font-medium text-primary">
//                 {TREK_MONTH_OPTIONS.find((option) => option.value === month)?.label ?? month}
//               </span>
//             )}

//             {location && (
//               <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 font-medium text-primary">
//                 {TREK_LOCATION_OPTIONS.find((option) => option.value === location)?.label ??
//                   location}
//               </span>
//             )}

//             {status && (
//               <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 font-medium text-primary">
//                 {status}
//               </span>
//             )}

//             {dateFrom && (
//               <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 font-medium text-primary">
//                 From: {dateFrom}
//               </span>
//             )}
//           </div>

//           {activeCount > 0 && (
//             <button
//               type="button"
//               onClick={resetFilters}
//               className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary/10"
//             >
//               <RotateCcw className="h-3.5 w-3.5" />
//               Reset All Filters
//             </button>
//           )}
//         </div>
//       </section>

//       {/* ================= HORIZONTAL TREK CARDS ================= */}
//       <div className="mt-8 space-y-5">
//         {batches.length > 0 ? (
//           batches.map((batch) => (
//             <article
//               key={batch.batchId}
//               className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg md:flex-row"
//             >
//               {/* Trek Image */}
//               <Link
//                 href={`/treks/${batch.trekSlug}`}
//                 className="relative h-56 shrink-0 overflow-hidden bg-canvas md:h-auto md:w-72"
//               >
//                 <img
//                   src={getBatchImage(batch)}
//                   alt={batch.trekName}
//                   loading="lazy"
//                   className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
//                 />

//                 <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent md:bg-gradient-to-r md:from-transparent md:to-black/10" />

//                 <span className="absolute bottom-3 left-3 rounded-lg bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
//                   <MapPin className="mr-1 inline h-3.5 w-3.5" />
//                   {batch.region}
//                 </span>
//               </Link>

//               {/* Trek Details */}
//               <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 p-5 md:flex-row md:items-center md:p-6">
//                 <div className="min-w-0 flex-1">
//                   {/* Batch ID and Status */}
//                   <div className="flex flex-wrap items-center gap-2">
//                     <span className="font-mono text-xs font-bold text-primary">
//                       {batch.batchId}
//                     </span>

//                     <span
//                       className={`rounded-full px-3 py-1 text-[10px] font-bold ${
//                         batch.status === 'Full'
//                           ? 'bg-surface-muted text-ink-muted'
//                           : batch.status === 'Filling Fast'
//                             ? 'bg-accent/15 text-accent'
//                             : 'bg-emerald-500/10 text-emerald-600'
//                       }`}
//                     >
//                       {batch.status === 'Open'
//                         ? '● Available'
//                         : batch.status === 'Filling Fast'
//                           ? '● Filling Fast'
//                           : '● Fully Booked'}
//                     </span>
//                   </div>

//                   {/* Trek Name */}
//                   <h3 className="mt-3 text-xl font-bold text-ink transition-colors group-hover:text-primary">
//                     <Link href={`/treks/${batch.trekSlug}`}>{batch.trekName}</Link>
//                   </h3>

//                   {/* Trek Information */}
//                   <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-4">
//                     <div>
//                       <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
//                         Departure
//                       </p>
//                       <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
//                         <Calendar className="h-3.5 w-3.5 text-primary" />
//                         {batch.departureDateIso}
//                       </p>
//                     </div>

//                     <div>
//                       <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
//                         Return
//                       </p>
//                       <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
//                         <Calendar className="h-3.5 w-3.5 text-primary" />
//                         {batch.returnDateIso}
//                       </p>
//                     </div>

//                     <div>
//                       <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
//                         Duration
//                       </p>
//                       <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
//                         <Clock className="h-3.5 w-3.5 text-primary" />
//                         {batch.durationDays} Days
//                       </p>
//                     </div>

//                     <div>
//                       <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
//                         Pickup Point
//                       </p>
//                       <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
//                         <MapPin className="h-3.5 w-3.5 text-primary" />
//                         {batch.pickupPoint}
//                       </p>
//                     </div>
//                   </div>

//                   {/* Seats */}
//                   <div className="mt-5 flex items-center gap-2 border-t border-border pt-4">
//                     <span
//                       className={`h-2 w-2 rounded-full ${
//                         batch.status === 'Full'
//                           ? 'bg-ink-muted'
//                           : batch.status === 'Filling Fast'
//                             ? 'bg-orange-500'
//                             : 'bg-emerald-500'
//                       }`}
//                     />

//                     <span className="text-xs font-semibold text-ink">
//                       {batch.status === 'Full'
//                         ? 'No seats available'
//                         : `${batch.availableSeats} seats available`}
//                     </span>
//                   </div>
//                 </div>

//                 {/* Price and Booking */}
//                 <div className="flex shrink-0 items-center justify-between gap-4 border-t border-border pt-4 md:w-48 md:flex-col md:items-end md:justify-center md:border-l md:border-t-0 md:pl-5 md:pt-0">
//                   <div className="md:text-right">
//                     <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
//                       Batch Tariff
//                     </p>
//                     <p className="mt-1 font-display text-2xl font-bold text-primary">
//                       {formatInr(batch.priceInr)}
//                     </p>
//                     <p className="text-[10px] text-ink-muted">Per Person</p>
//                   </div>

//                   {batch.status === 'Full' ? (
//                     <Link
//                       href={`/tours/customized?trek=${encodeURIComponent(batch.trekName)}`}
//                       className="rounded-lg border border-border bg-canvas px-4 py-3 text-center text-xs font-bold text-ink transition hover:border-primary hover:text-primary"
//                     >
//                       Waitlist / Custom Date
//                     </Link>
//                   ) : (
//                     <Link
//                       href={`/booking?trek=${encodeURIComponent(batch.trekSlug)}&batch=${encodeURIComponent(batch.batchId)}`}
//                       className="rounded-lg bg-primary px-6 py-3 text-center text-xs font-bold text-white shadow-sm transition hover:bg-primary-hover hover:shadow-md"
//                     >
//                       Book Now →
//                     </Link>
//                   )}
//                 </div>
//               </div>
//             </article>
//           ))
//         ) : (
//           <div className="rounded-2xl border border-border bg-surface p-10 text-center">
//             <Calendar className="mx-auto h-10 w-10 text-primary" />
//             <h3 className="mt-4 text-lg font-bold text-ink">No Upcoming Departures Found</h3>
//             <p className="mt-2 text-sm text-ink-muted">
//               Try changing your filters to explore other departures.
//             </p>
//             <button
//               type="button"
//               onClick={resetFilters}
//               className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white"
//             >
//               Show All Departures
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
