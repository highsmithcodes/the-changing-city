
const cities = [
  {
    name: "Denver",
    region: "Colorado",
    description:
      "Explore buildings, construction permits, and urban development over time.",
    href: "https://denver.thechangingcity.com",
    available: true,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 sm:px-10">
        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-6">
          <a
            href="/"
            className="text-lg font-semibold tracking-tight"
          >
            TheChangingCity
          </a>

          <img
            src="/thechangingcity.png"
            alt="TheChangingCity"
            className="h-20 w-auto object-contain"
          />
        </header>

        {/* Main content */}
        <div className="flex flex-1 flex-col">
          <section className="max-w-3xl py-24 sm:py-32">
            <p className="mb-5 text-sm font-medium tracking-wide text-zinc-500 dark:text-zinc-400">
              UNDERSTANDING OUR CITIES
            </p>

            <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
              Explore how cities grow, one building at a time.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
              Explore the buildings, construction, and development
              that shape our cities. Discover how neighborhoods
              change over time through public data and interactive maps.
            </p>
          </section>

          {/* Cities */}
          <section className="pb-24">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-wide">
                EXPLORE CITIES
              </h2>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {cities.length} available
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {cities.map((city) => (
                <a
                  key={city.name}
                  href={city.href}
                  className="group rounded-xl border border-zinc-200 bg-white p-6 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
                >
                  <div className="mb-8 flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {city.region.toUpperCase()}
                    </span>

                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-400">
                      Available
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold tracking-tight">
                    {city.name}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {city.description}
                  </p>

                  <div className="mt-8 text-sm font-medium text-zinc-950 transition-transform group-hover:translate-x-1 dark:text-zinc-50">
                    Explore {city.name} →
                  </div>
                </a>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="flex flex-col gap-4 border-t border-zinc-200 py-8 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} TheChangingCity</span>

          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="/privacy-policy" className="hover:text-zinc-950 dark:hover:text-zinc-50">
              Privacy
            </a>
            <a href="/terms-of-use" className="hover:text-zinc-950 dark:hover:text-zinc-50">
              Terms
            </a>
            <a href="/data-sources" className="hover:text-zinc-950 dark:hover:text-zinc-50">
              Data Sources
            </a>
            <a href="/methodology" className="hover:text-zinc-950 dark:hover:text-zinc-50">
              Methodology
            </a>
          </nav>
        </footer>
      </div>
    </main>
  );
}
