
import AuthGate from "./AuthGate";
import Navbar from "./Navbar";
import { Suspense } from "react";
import PropertiesList from "./PropertiesList";

export default function Home() {
  return (
    <AuthGate>
      <main className="min-h-screen bg-white">
        <Navbar />

        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 px-6 py-24 text-white md:py-32">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative mx-auto max-w-6xl text-center">
            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium text-blue-100">
              FIND A PLACE YOU'LL LOVE
            </span>

            <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
              Discover a Place
              <span className="block text-cyan-300">
                You'll Call Home
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-blue-100 md:text-lg">
              Explore properties, discover new neighbourhoods and
              find the perfect space for your next chapter.
            </p>

            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <a
                href="#properties"
                className="rounded-xl bg-cyan-400 px-8 py-4 font-bold text-slate-950 shadow-lg transition hover:bg-cyan-300"
              >
                Explore Properties →
              </a>

              <a
                href="/properties/create"
                className="rounded-xl border border-white/40 px-8 py-4 font-semibold text-white transition hover:bg-white/10"
              >
                List Your Property
              </a>
            </div>

            <div className="mt-16 grid grid-cols-1 gap-5 border-t border-white/15 pt-8 sm:grid-cols-3">
              <div>
                <p className="text-2xl font-bold">Explore</p>
                <p className="mt-1 text-sm text-blue-200">
                  Properties across locations
                </p>
              </div>

              <div>
                <p className="text-2xl font-bold">Discover</p>
                <p className="mt-1 text-sm text-blue-200">
                  Homes that match your needs
                </p>
              </div>

              <div>
                <p className="text-2xl font-bold">Connect</p>
                <p className="mt-1 text-sm text-blue-200">
                  Direct property inquiries
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Properties Section */}
        <section
          id="properties"
          className="mx-auto max-w-7xl scroll-mt-20 px-5 py-16 md:px-8 md:py-20"
        >
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                Find your perfect match
              </p>

              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
                Explore Properties
              </h2>

              <p className="mt-3 max-w-xl text-gray-500">
                Browse available properties and find the right
                place for your lifestyle and budget.
              </p>
            </div>

            <span className="text-sm font-medium text-gray-500">
              Your next chapter starts here.
            </span>
          </div>

          <Suspense
            fallback={
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-10 text-center">
                <p className="font-medium text-gray-600">
                  Loading properties...
                </p>
              </div>
            }
          >
            <PropertiesList />
          </Suspense>
        </section>

        {/* Footer */}
        <footer className="bg-slate-950 px-6 py-10 text-white">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-extrabold">
                Estate<span className="text-cyan-400">Hub</span>
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Find your place. Begin your story.
              </p>
            </div>

            <p className="text-sm text-slate-400">
              © 2026 EstateHub. All rights reserved.
            </p>
          </div>
        </footer>
      </main>
    </AuthGate>
  );
}
