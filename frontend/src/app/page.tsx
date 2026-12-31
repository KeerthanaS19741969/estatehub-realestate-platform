import AuthGate from "./AuthGate";
import Navbar from "./Navbar";
import { Suspense } from "react";
import PropertiesList from "./PropertiesList";

export default function Home() {
  return (
     <AuthGate>
    <main className="min-h-screen bg-gray-50">
     <Navbar />

      <section className="bg-blue-600 px-8 py-20 text-center text-white">
        <h2 className="text-4xl font-bold">
          Find Your Dream Property
        </h2>

        <p className="mt-4 text-lg">
          Discover the perfect place to call home.
        </p>
      </section>

      <section id="properties" className="px-8 py-12">
    <h2 className="mb-6 text-3xl font-bold text-gray-800">
        Available Properties
    </h2>
        <Suspense
          fallback={
            <p className="text-gray-600">
              Loading properties...
            </p>
          }
        >
          <PropertiesList />
        </Suspense>
      </section>

      <footer className="bg-gray-800 px-8 py-6 text-center text-white">
        © 2026 EstateHub. All rights reserved.
      </footer>
    </main>
    </AuthGate>
  );
}
