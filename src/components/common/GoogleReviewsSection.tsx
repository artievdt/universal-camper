import Script from 'next/script';

export function GoogleReviewsSection() {
  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8 mt-10">
      <div className="elfsight-app-70cdfa16-6d68-451a-b687-c11117ef0172" data-elfsight-app-lazy />
      <Script src="https://elfsightcdn.com/platform.js" strategy="afterInteractive" />
    </div>
  );
}
