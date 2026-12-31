// import { Suspense } from 'react';
// import { PageBanner } from '@/components/common/PageBanner';
// import { UpcomingBatchesClient } from '@/components/treks/UpcomingBatchesClient';
// import { getAllBatches } from '@/lib/repositories/batch.repository';
// import { buildPageMetadata } from '@/lib/seo';

// export const metadata = buildPageMetadata({
//   title: 'Upcoming Treks & Departure Calendar',
//   description:
//     'Check upcoming fixed departure dates, live seat availability, pickup hubs, and tariffs across Uttarakhand, Himachal, Kashmir, West Bengal, and Nepal.',
//   path: '/upcoming-treks',
// });

// export default async function UpcomingTreksPage() {
//   const initialBatches = await getAllBatches();

//   return (
//     <>
//       <PageBanner
//         eyebrow="2026–2027 Departure Calendar"
//         title="Upcoming Treks & Fixed Batches"
//         subtitle="Filter live scheduled departures across winter snow summits, spring flower valleys, summer glacier crossings, and Khumbu expeditions."
//         image="/images/official/expedition-kedarkantha-group.jpg"
//         imageAlt="Universal Camper trekking group on snow trail"
//         breadcrumbs={[
//           { name: 'Home', href: '/' },
//           { name: 'Upcoming Treks', href: '/upcoming-treks' },
//         ]}
//       />

//       <Suspense
//         fallback={
//           <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
//             <div className="rounded-3xl border border-border bg-surface p-8 text-center text-sm text-ink-muted">
//               Loading departure schedule...
//             </div>
//           </div>
//         }
//       >
//         <UpcomingBatchesClient initialBatches={initialBatches} />
//       </Suspense>
//     </>
//   );
// }

import React from 'react';

function UpcomingBatch() {
  return <div>UpcomingBatch</div>;
}

export default UpcomingBatch;
