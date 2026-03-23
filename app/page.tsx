import Link from 'next/link';

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-emerald-50 via-white to-emerald-50 font-sans">
      <div className="pointer-events-none absolute inset-0 opacity-60">
        <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-emerald-200 blur-3xl" />
        <div className="absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-lime-200 blur-3xl" />
      </div>

      <main className="relative mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-20 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/70 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-sm backdrop-blur">
          Kerala-first energy insights
        </div>

        <h1 className="mt-6 text-5xl font-semibold tracking-tight text-gray-900 sm:text-6xl">
          Nexora
        </h1>
        <p className="mt-4 text-lg font-medium text-emerald-800 sm:text-xl">
          Your AI Energy Advisor for Smarter Kerala Homes
        </p>

        <p className="mt-6 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
          KSEB bills are rising, and ACs and fans are often the biggest hidden
          drivers. Nexora helps you audit your usage, estimate savings, and pick
          smarter upgrades—without guesswork.
        </p>

        <div className="mt-10 flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex w-full items-center justify-center rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 sm:w-auto"
          >
            Start Energy Audit
          </Link>
          <div className="text-xs text-gray-500">
            Focused on <span className="font-semibold text-gray-700">AC</span>{' '}
            and <span className="font-semibold text-gray-700">Ceiling Fan</span>{' '}
            savings.
          </div>
        </div>
      </main>
    </div>
  );
}
