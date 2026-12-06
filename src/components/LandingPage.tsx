import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Compass, Headphones, Layers, MapPin, X } from 'lucide-react';
import {
  METHOD_PLATES,
  MONUMENTS_CATALOG,
  getCatalogSnapshot,
  type MonumentEntry,
} from '../data/monuments';
import { resolveAssetUrl } from '../utils/assetUrl';

type CatalogFilter = 'all' | 'available' | 'upcoming';

interface LandingPageProps {
  onEnterMonument: (monumentId: string, autoStartTour?: boolean) => void;
}

const ImageWithFallback: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}> = ({ src, alt, className = '', fallbackTitle }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#E7E0D3] text-[#4A433B] p-8 text-center ${className}`}
      >
        <Layers className="w-7 h-7 opacity-55 mb-2" aria-hidden="true" />
        <span className="font-display text-sm tracking-wide">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={resolveAssetUrl(src)}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterMonument }) => {
  const [filter, setFilter] = useState<CatalogFilter>('all');
  const [selectedDossier, setSelectedDossier] = useState<MonumentEntry | null>(null);

  const snapshot = useMemo(() => getCatalogSnapshot(MONUMENTS_CATALOG), []);
  const {
    totalCount,
    availableMonuments: allAvailable,
    availableCount,
    upcomingCount,
    editionCode,
    featuredMonument,
    citiesSummary,
    totalTourStops,
    totalDetailPlates,
    totalStructuresCount,
  } = snapshot;

  // Present newest / featured active monuments first so every update appears immediately
  const orderedAvailable = useMemo(() => {
    const rest = allAvailable.filter((m) => m.id !== featuredMonument.id).reverse();
    return featuredMonument.status === 'available' ? [featuredMonument, ...rest] : allAvailable;
  }, [allAvailable, featuredMonument]);

  const availableMonuments = useMemo(
    () => (filter === 'upcoming' ? [] : orderedAvailable),
    [filter, orderedAvailable]
  );

  const upcomingMonuments = useMemo(
    () => (filter === 'available' ? [] : snapshot.upcomingMonuments),
    [filter, snapshot.upcomingMonuments]
  );

  useEffect(() => {
    if (!selectedDossier) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedDossier(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDossier]);

  return (
    <div
      id="top"
      className="h-full w-full overflow-y-auto overflow-x-hidden bg-[#F8F5EF] text-[#1C1917] scroll-smooth"
    >
      {/* Top Bar Contract: 1-row, 3 zones (Wordmark — concise single-line links — 1 primary CTA) */}
      <header className="sticky top-0 z-30 h-16 bg-[#F8F5EF]/95 border-b border-[#DED6C7]">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
          <a
            href="#top"
            className="font-display text-base sm:text-lg font-semibold tracking-wide text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8A5A24]"
          >
            Archivio Monumenti 3D
          </a>

          <nav
            aria-label="Navigazione principale"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#544D44]"
          >
            <a
              href="#collezione"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Collezione ({availableCount})
            </a>
            <a
              href={`#${featuredMonument.id}`}
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {featuredMonument.shortTitle ?? featuredMonument.title}
            </a>
            <a
              href="#metodo"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Metodo 3D
            </a>
            {upcomingCount > 0 && (
              <a
                href="#prossime-opere"
                className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Prossime Opere
              </a>
            )}
          </nav>

          <button
            type="button"
            onClick={() => onEnterMonument(featuredMonument.id, false)}
            className="inline-flex items-center gap-2 rounded-md bg-[#1C1917] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#F8F5EF] hover:bg-[#332E2A] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A5A24]"
          >
            <span>Entra in 3D</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main>
        {/* 1. EXHIBITION MARQUEE HERO */}
        <section className="mx-auto max-w-[1280px] px-6 lg:px-10 pt-10 pb-14 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-5 flex flex-col justify-between py-1">
              <div>
                <p className="text-xs font-medium tracking-wider text-[#6E655A]">
                  Collezione Architettonica · Edizione {editionCode} · Scala reale 1:1
                </p>

                <h1 className="mt-4 font-display text-[clamp(2.15rem,3.6vw,3.35rem)] font-semibold leading-[1.12] tracking-tight text-[#1C1917] [text-wrap:balance]">
                  Architettura sacra da esplorare in scala reale
                </h1>

                <p className="mt-5 max-w-prose text-[15px] sm:text-base leading-relaxed text-[#464039]">
                  Un archivio digitale dedicato alla ricostruzione tridimensionale fedele dei grandi
                  monumenti europei. Esplora subito{' '}
                  {orderedAvailable.map((monument, index) => {
                    const isLast = index === orderedAvailable.length - 1;
                    const isPenultimate = index === orderedAvailable.length - 2;
                    return (
                      <React.Fragment key={monument.id}>
                        <strong className="font-semibold text-[#1C1917]">
                          {monument.title} ({monument.city})
                        </strong>
                        {!isLast && (isPenultimate ? ' e ' : ', ')}
                      </React.Fragment>
                    );
                  })}
                  , navigabili in scala 1:1 con guida vocale italiana.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-[#DED6C7]">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onEnterMonument(featuredMonument.id, false)}
                    className="inline-flex items-center justify-center gap-2.5 rounded-md bg-[#8A5A24] px-6 py-3 text-sm font-semibold text-[#FBF9F5] hover:bg-[#71481B] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
                  >
                    <Compass className="w-4 h-4" aria-hidden="true" />
                    <span>Esplora {featuredMonument.shortTitle ?? featuredMonument.title}</span>
                  </button>

                  <a
                    href="#collezione"
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-[#C9BFA9] bg-[#F3EEE4] px-5 py-3 text-sm font-medium text-[#1C1917] hover:bg-[#E9E2D4] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A5A24]"
                  >
                    <ArrowRight className="w-4 h-4 text-[#8A5A24]" aria-hidden="true" />
                    <span>Scegli tra {availableCount} monumenti 3D</span>
                  </a>
                </div>

                <p className="mt-3.5 text-xs text-[#6E655A]">
                  Accesso immediato dal browser · WebGL in tempo reale · Schermo sempre attivo
                  durante la visita
                </p>
              </div>
            </div>

            {/* Primary Focal Photograph Column */}
            <figure className="lg:col-span-7 flex flex-col">
              <div className="relative flex-1 min-h-[280px] sm:min-h-[380px] overflow-hidden rounded-lg border border-[#DED6C7] bg-[#E8E1D5]">
                <ImageWithFallback
                  src={featuredMonument.imageUrl}
                  alt={featuredMonument.imageAlt}
                  fallbackTitle={featuredMonument.title}
                  className="h-full w-full lg:h-full object-cover object-center"
                />
              </div>
              <figcaption className="mt-2.5 flex items-center justify-between gap-4 text-xs text-[#645C52]">
                <span className="italic">{featuredMonument.imageCaption}</span>
                <span className="font-mono tabular-nums shrink-0 text-[#7A7064]">
                  {featuredMonument.accessionCode} · In evidenza
                </span>
              </figcaption>
            </figure>
          </div>

          {/* Full-Width Operational & Quantitative Proof Ribbon (automatically derived from catalog) */}
          <dl className="mt-10 grid grid-cols-2 lg:grid-cols-4 border-y border-[#DED6C7] divide-y lg:divide-y-0 lg:divide-x divide-[#DED6C7]">
            <div className="py-4 lg:pr-6">
              <dt className="text-xs text-[#6E655A]">Scala reale modellata</dt>
              <dd className="mt-1 font-mono text-lg font-medium tabular-nums text-[#1C1917]">
                1:1 · {citiesSummary}
              </dd>
            </div>
            <div className="py-4 lg:px-6">
              <dt className="text-xs text-[#6E655A]">Percorsi con voce italiana</dt>
              <dd className="mt-1 font-mono text-lg font-medium tabular-nums text-[#1C1917]">
                {totalTourStops} tappe guidate
              </dd>
            </div>
            <div className="py-4 lg:px-6">
              <dt className="text-xs text-[#6E655A]">Schede e corpi architettonici</dt>
              <dd className="mt-1 font-mono text-lg font-medium tabular-nums text-[#1C1917]">
                {totalDetailPlates} schede · {totalStructuresCount} complessi 3D
              </dd>
            </div>
            <div className="py-4 lg:pl-6">
              <dt className="text-xs text-[#6E655A]">Strutture nel catalogo</dt>
              <dd className="mt-1 font-mono text-lg font-medium tabular-nums text-[#1C1917]">
                {availableCount} attive · {upcomingCount} in programma
              </dd>
            </div>
          </dl>
        </section>

        {/* 2. SCALABLE MONUMENT COLLECTION CATALOG */}
        <section
          id="collezione"
          className="border-t border-[#DED6C7] bg-[#F2EDE3] py-16 lg:py-20"
        >
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#D8CFC0]">
              <div>
                <p className="text-xs font-medium tracking-wider text-[#6E655A]">
                  01. Catalogo Monumenti
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] [text-wrap:balance]">
                  Strutture disponibili e prossime edizioni
                </h2>
                <p className="mt-2 max-w-2xl text-sm sm:text-[15px] leading-relaxed text-[#524B42]">
                  Catalogo dinamico aggiornato automaticamente: seleziona un monumento attivo
                  per entrare immediatamente nello spazio 3D o consulta le schede delle prossime
                  ricostruzioni.
                </p>
              </div>

              {/* Real working segmented filter control */}
              <div
                role="tablist"
                aria-label="Filtra monumenti del catalogo"
                className="inline-flex items-center gap-1 self-start md:self-auto rounded-lg bg-[#E6DFD2] p-1 border border-[#D8CFC0]"
              >
                {(
                  [
                    { id: 'all', label: `Tutti (${totalCount})` },
                    { id: 'available', label: `Disponibili (${availableCount})` },
                    { id: 'upcoming', label: `In preparazione (${upcomingCount})` },
                  ] as Array<{ id: CatalogFilter; label: string }>
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(tab.id)}
                      className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#FBF9F5] text-[#1C1917] shadow-xs'
                          : 'text-[#5A5248] hover:text-[#1C1917]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Quick-Jump Strip for All Active Monuments */}
            {orderedAvailable.length > 0 && filter !== 'upcoming' && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#DED6C7] pb-5 text-xs">
                <span className="font-medium text-[#645C52]">
                  Accesso rapido modelli attivi:
                </span>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  {orderedAvailable.map((monument) => (
                    <a
                      key={monument.id}
                      href={`#${monument.id}`}
                      className="inline-flex items-center gap-2 font-medium text-[#1C1917] hover:text-[#8A5A24] transition-colors"
                    >
                      <span className="font-mono tabular-nums text-[#8A5A24]">
                        {monument.accessionCode}
                      </span>
                      <span>{monument.shortTitle ?? monument.title}</span>
                      <span className="text-[#6E655A]">({monument.city})</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Available Interactive 3D Monument Spreads */}
            {availableMonuments.length > 0 && (
              <div className="mt-10 space-y-8">
                {availableMonuments.map((monument) => (
                  <article
                    key={monument.id}
                    id={monument.id}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 rounded-lg border border-[#D5CCB9] bg-[#FBF9F5] p-6 lg:p-8 scroll-mt-24"
                  >
                    <div className="lg:col-span-6 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E655A]">
                          <span className="font-mono tabular-nums text-[#8A5A24] font-medium">
                            {monument.accessionCode}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#1C1917]">Disponibile in 3D</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {monument.city}, {monument.country}
                          </span>
                          {typeof monument.tourStopsCount === 'number' &&
                            typeof monument.detailPlatesCount === 'number' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {monument.tourStopsCount} tappe · {monument.detailPlatesCount}{' '}
                                  schede
                                </span>
                              </>
                            )}
                        </div>

                        <h3 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                          {monument.title}
                        </h3>
                        <p className="mt-1 text-sm text-[#645C52]">{monument.subtitle}</p>

                        <p className="mt-4 text-[15px] leading-relaxed text-[#3E3831]">
                          {monument.summary}
                        </p>

                        {monument.structures && monument.structures.length > 0 && (
                          <div className="mt-5 border-t border-[#E6DFD2] pt-4">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E655A]">
                              Strutture e complessi 3D inclusi
                            </p>
                            <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1.5 text-xs text-[#2F2A24]">
                              {monument.structures.map((structure) => (
                                <li key={structure} className="flex items-start gap-2">
                                  <span aria-hidden="true" className="text-[#8A5A24] font-semibold">
                                    ·
                                  </span>
                                  <span>{structure}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#E6DFD2] pt-5">
                          {monument.specs.map((spec) => (
                            <div key={spec.label}>
                              <dt className="text-xs text-[#6E655A]">{spec.label}</dt>
                              <dd className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#1C1917]">
                                {spec.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      <div className="mt-7 flex flex-wrap items-center gap-3 pt-5 border-t border-[#E6DFD2]">
                        <button
                          type="button"
                          onClick={() => onEnterMonument(monument.id, false)}
                          className="inline-flex items-center gap-2 rounded-md bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#35302B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>Entra nel modello 3D</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onEnterMonument(monument.id, true)}
                          className="inline-flex items-center gap-2 rounded-md border border-[#C9BFA9] px-4 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#EFEAE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Headphones className="w-4 h-4 text-[#8A5A24]" aria-hidden="true" />
                          <span>Avvia tour narrato</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedDossier(monument)}
                          className="px-2 py-2 text-sm font-medium text-[#8A5A24] hover:text-[#684116] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Scheda tecnica
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-6 flex flex-col justify-between gap-4">
                      <div className="overflow-hidden rounded-md border border-[#E2DACB] bg-[#EAE3D6] aspect-[16/10]">
                        <ImageWithFallback
                          src={monument.imageUrl}
                          alt={monument.imageAlt}
                          fallbackTitle={monument.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs leading-relaxed text-[#524B42]">
                        {monument.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span aria-hidden="true" className="text-[#8A5A24] font-semibold">
                              —
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Upcoming / Expandable Monument Grid */}
            {upcomingMonuments.length > 0 && (
              <div id="prossime-opere" className="mt-12 scroll-mt-24">
                <div className="mb-6 flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-lg font-semibold text-[#1C1917]">
                    Prossime architetture in programma ({upcomingMonuments.length})
                  </h3>
                  <span className="text-xs text-[#6E655A]">
                    Seleziona un monumento per la scheda monografica
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                  {upcomingMonuments.map((monument) => (
                    <article
                      key={monument.id}
                      id={monument.id}
                      className="group flex flex-col justify-between rounded-lg border border-[#D8CFC0] bg-[#FBF9F5] overflow-hidden transition-colors hover:border-[#B9AC96]"
                    >
                      <div>
                        <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#E5DDD0] bg-[#E8E1D5]">
                          <ImageWithFallback
                            src={monument.imageUrl}
                            alt={monument.imageAlt}
                            fallbackTitle={monument.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </div>

                        <div className="p-6">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E655A]">
                            <span className="font-mono tabular-nums text-[#8A5A24]">
                              {monument.accessionCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {monument.city}, {monument.country}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{monument.era}</span>
                          </div>

                          <h4 className="mt-2.5 font-display text-xl font-semibold text-[#1C1917]">
                            {monument.title}
                          </h4>
                          <p className="mt-1 text-xs text-[#6E655A]">{monument.style}</p>

                          <p className="mt-3 text-sm leading-relaxed text-[#474139]">
                            {monument.summary}
                          </p>
                        </div>
                      </div>

                      <div className="px-6 pb-6 pt-4 border-t border-[#ECE6DA] flex items-center justify-between gap-4">
                        <span className="text-xs text-[#6E655A]">
                          In preparazione · {monument.specs[0]?.value}
                        </span>

                        <button
                          type="button"
                          onClick={() => setSelectedDossier(monument)}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C1917] hover:text-[#8A5A24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>Consulta scheda</span>
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 3. METHODOLOGY & ARCHIVAL PLATES */}
        <section
          id="metodo"
          className="border-t border-[#DED6C7] bg-[#F8F5EF] py-16 lg:py-20 scroll-mt-20"
        >
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wider text-[#6E655A]">
                02. Metodo di Ricostruzione
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] [text-wrap:balance]">
                Fedeltà storica, materiali fotografici e narrazione guidata
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#524B42]">
                Ogni nuova struttura aggiunta alla piattaforma condivide lo stesso motore 3D in
                scala reale, lo studio dei materiali lapidei e l’esperienza di visita assistita.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
              {METHOD_PLATES.map((plate) => (
                <article key={plate.index} className="flex flex-col">
                  <div className="aspect-[4/3] overflow-hidden rounded-md border border-[#DED6C7] bg-[#EAE3D6]">
                    <ImageWithFallback
                      src={plate.imageUrl}
                      alt={plate.imageAlt}
                      fallbackTitle={plate.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="mt-2 text-xs italic text-[#6E655A]">{plate.caption}</p>
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#1C1917]">
                    {plate.index}. {plate.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A443C]">
                    {plate.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* 4. QUIET INSTITUTIONAL FOOTER */}
      <footer className="border-t border-[#DED6C7] bg-[#F2EDE3] py-10">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-base font-semibold text-[#1C1917]">
              Archivio Monumenti 3D
            </p>
            <p className="mt-1 text-xs text-[#645C52]">
              Collezione interattiva di architetture storiche in scala reale 1:1 · Edizione{' '}
              {editionCode} ({availableCount} opere attive).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#544D44]">
            <a href="#collezione" className="hover:text-[#1C1917] transition-colors">
              Catalogo
            </a>
            <a href="#metodo" className="hover:text-[#1C1917] transition-colors">
              Metodo 3D
            </a>
            {orderedAvailable.map((monument) => (
              <button
                key={monument.id}
                type="button"
                onClick={() => onEnterMonument(monument.id, false)}
                className="text-[#8A5A24] hover:text-[#6B4316] transition-colors cursor-pointer"
              >
                {monument.shortTitle ?? monument.title} 3D
              </button>
            ))}
          </div>
        </div>
      </footer>

      {/* MUSEUM ACCESSION DOSSIER MODAL */}
      {selectedDossier && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dossier-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14110E]/70 p-4 sm:p-6"
          onClick={() => setSelectedDossier(null)}
        >
          <div
            className="relative max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[#D4CBB8] bg-[#FBF9F5] text-[#1C1917] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E5DDD0] bg-[#FBF9F5]/95 px-6 py-4">
              <div className="flex items-center gap-2 text-xs text-[#6E655A]">
                <span className="font-mono tabular-nums text-[#8A5A24] font-medium">
                  {selectedDossier.accessionCode}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {selectedDossier.status === 'available'
                    ? 'Modello 3D disponibile'
                    : 'Scheda di edizione in preparazione'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDossier(null)}
                aria-label="Chiudi scheda monografica"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#544D44] hover:bg-[#EFEAE0] hover:text-[#1C1917] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="aspect-[16/9] w-full overflow-hidden rounded-md border border-[#E2DACB] bg-[#EAE3D6]">
                <ImageWithFallback
                  src={selectedDossier.imageUrl}
                  alt={selectedDossier.imageAlt}
                  fallbackTitle={selectedDossier.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-2 text-xs italic text-[#6E655A]">{selectedDossier.imageCaption}</p>

              <div className="mt-6">
                <h3
                  id="dossier-title"
                  className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]"
                >
                  {selectedDossier.title}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-[#645C52]">
                  <MapPin className="w-3.5 h-3.5 text-[#8A5A24]" aria-hidden="true" />
                  <span>
                    {selectedDossier.city}, {selectedDossier.country} · {selectedDossier.era} ·{' '}
                    {selectedDossier.style}
                  </span>
                </p>

                <p className="mt-4 text-[15px] leading-relaxed text-[#3E3831]">
                  {selectedDossier.curatorialNote}
                </p>

                <dl className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-[#E5DDD0] py-4">
                  {selectedDossier.specs.map((spec) => (
                    <div key={spec.label}>
                      <dt className="text-xs text-[#6E655A]">{spec.label}</dt>
                      <dd className="mt-1 font-mono text-sm font-medium tabular-nums text-[#1C1917]">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                {selectedDossier.structures && selectedDossier.structures.length > 0 && (
                  <div className="mt-5 border-b border-[#E5DDD0] pb-5">
                    <h4 className="text-sm font-semibold text-[#1C1917]">
                      Complessi e strutture incluse nel modello
                    </h4>
                    <ul className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#3E3831]">
                      {selectedDossier.structures.map((structure) => (
                        <li key={structure} className="flex items-start gap-2">
                          <span aria-hidden="true" className="text-[#8A5A24] font-semibold">
                            ·
                          </span>
                          <span>{structure}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-semibold text-[#1C1917]">
                      Elementi architettonici chiave
                    </h4>
                    <ul className="mt-3 space-y-2 text-sm text-[#3E3831]">
                      {selectedDossier.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span aria-hidden="true" className="text-[#8A5A24]">
                            —
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {selectedDossier.plannedMilestones && (
                    <div>
                      <h4 className="text-sm font-semibold text-[#1C1917]">
                        Fasi previste per il rilascio 3D
                      </h4>
                      <ol className="mt-3 space-y-2 text-sm text-[#3E3831]">
                        {selectedDossier.plannedMilestones.map((step, i) => (
                          <li key={step} className="flex items-start gap-2">
                            <span className="font-mono text-xs tabular-nums text-[#8A5A24] pt-0.5">
                              0{i + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>

                <div className="mt-8 pt-5 border-t border-[#E5DDD0] flex flex-wrap items-center justify-between gap-4">
                  {selectedDossier.status === 'available' ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          const id = selectedDossier.id;
                          setSelectedDossier(null);
                          onEnterMonument(id, false);
                        }}
                        className="inline-flex items-center gap-2 rounded-md bg-[#8A5A24] px-5 py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#71481B] transition-colors cursor-pointer"
                      >
                        <span>Entra nel modello 3D</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const id = selectedDossier.id;
                          setSelectedDossier(null);
                          onEnterMonument(id, true);
                        }}
                        className="inline-flex items-center gap-2 rounded-md border border-[#C9BFA9] px-4 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
                      >
                        <Headphones className="w-4 h-4 text-[#8A5A24]" aria-hidden="true" />
                        <span>Avvia Tour Guidato</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-4 w-full">
                      <p className="text-xs text-[#645C52]">
                        Questo monumento sarà integrato in una prossima edizione della collezione.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDossier(null);
                          onEnterMonument(featuredMonument.id, false);
                        }}
                        className="inline-flex items-center gap-2 rounded-md bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#332E2A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>
                          Esplora ora {featuredMonument.shortTitle ?? featuredMonument.title} 3D
                        </span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
