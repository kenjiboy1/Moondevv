import { ArrowRight } from 'lucide-react';
import { PageRoute, ScriptProduct } from '../types/moondev';
import { ReviewsMarquee } from '../components/ReviewsMarquee';
import { HeroShowcase } from '../components/HeroShowcase';

interface HomePageProps {
  scripts: ScriptProduct[];
  onNavigate: (route: PageRoute, slug?: string) => void;
}

const CAPABILITIES = [
  {
    index: '01.',
    title: 'Event-gedreven architectuur',
    desc: 'Geen overbodige 0ms loops of zware NUI-polls. Alle resources blijven tussen 0.00ms en 0.01ms idle bij volle serverbelasting.',
  },
  {
    index: '02.',
    title: 'Server-side validatie & anti-dupe',
    desc: 'Elke aankoop, voertuigspawn en bankoverschrijving wordt atomair via oxmysql en server-callbacks geverifieerd.',
  },
  {
    index: '03.',
    title: 'Uniforme framework bridge',
    desc: 'Eén schone integratielaag voor ESX Legacy, QBCore en Qbox. Migreer je server zonder scripts opnieuw te configureren.',
  },
  {
    index: '04.',
    title: 'Volledige documentatie & updates',
    desc: 'Elke module wordt geleverd met SQL-migraties, NL/EN-locales, export-referentie en compatibiliteitspatches via Keymaster.',
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-[#232329]/80 py-16 lg:py-24">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3 text-sm font-medium text-[#D4D4D8]">
              <span className="h-[1.5px] w-7 bg-[#8B5CF6]" aria-hidden="true" />
              <span>Software voor FiveM Roleplay</span>
            </div>

            <h1 className="mt-6 text-[clamp(2.25rem,4.2vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#F4F4F5]">
              FiveM scripts en server-architectuur op maat.
            </h1>

            <p className="mt-5 max-w-[54ch] text-base leading-[1.65] text-[#C4C4CC]">
              Wij bouwen stabiele Lua- en TypeScript-systemen voor serieuze
              roleplay-servers. Volledig geoptimaliseerd, gedocumenteerd en
              direct inzetbaar.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('scripts')}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#8B5CF6] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED] whitespace-nowrap"
              >
                <span>Bekijk scripts</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('remakes')}
                className="inline-flex h-11 items-center rounded-lg border border-[#32323e] bg-[#111114]/88 px-5 text-sm font-medium text-[#E4E4E7] backdrop-blur-md transition-colors hover:border-[#464656] hover:bg-[#191921] whitespace-nowrap"
              >
                Bekijk remakes
              </button>
            </div>

            <p className="mt-7 text-[13px] text-[#A1A1AA]">
              Ondersteunt ESX, QBCore en Qbox · 1.420 leden op Discord (gg/moondev)
            </p>
          </div>

          <div className="lg:col-span-6">
            <HeroShowcase />
          </div>
        </div>
      </section>

      {/* Recensies */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-6">
          <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#F4F4F5] sm:text-[28px]">
            Recensies
          </h2>
          <ReviewsMarquee />
        </div>
      </section>

      {/* Architecture / Capabilities — framed in clean dark-glass container so text stays crystal clear over the banner */}
      <section className="pb-16 lg:pb-20">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="rounded-2xl border border-[#2a2a36] bg-[#0D0D10]/88 p-8 backdrop-blur-md lg:p-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#F4F4F5] sm:text-[28px]">
                  Gebouwd voor productie-servers.
                </h2>
                <p className="mt-3 text-sm leading-[1.65] text-[#B4B4BE]">
                  Van 64 slots tot 300+ gelijktijdige spelers: elke MoonDev-module is
                  getest op query-efficiëntie, thread-gebruik en veilige event-handling.
                </p>
                <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[#262630] pt-6">
                  <div>
                    <p className="font-mono text-2xl font-semibold text-[#F4F4F5] tabular-nums">
                      3
                    </p>
                    <p className="mt-1 text-xs text-[#9A9AA5]">Frameworks (ESX / QB / Qbox)</p>
                  </div>
                  <div>
                    <p className="font-mono text-2xl font-semibold text-[#F4F4F5] tabular-nums">
                      0.00ms
                    </p>
                    <p className="mt-1 text-xs text-[#9A9AA5]">Streefwaarde idle</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
                {CAPABILITIES.map((cap) => (
                  <div key={cap.index} className="border-t border-[#262630] pt-5">
                    <p className="font-mono text-xs font-medium text-[#A78BFA] tabular-nums">
                      {cap.index}
                    </p>
                    <h3 className="mt-2 text-base font-semibold text-[#F4F4F5]">
                      {cap.title}
                    </h3>
                    <p className="mt-2 text-sm leading-[1.6] text-[#B4B4BE]">
                      {cap.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-[#232329]/85 bg-[#0D0D10]/82 backdrop-blur-md py-14">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#F4F4F5]">
              Klaar om je server te upgraden?
            </h2>
            <p className="mt-2 text-sm text-[#B4B4BE]">
              Bekijk de volledige script-catalogus of ontdek onze nieuwste Today Remake.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('docs')}
              className="inline-flex h-11 items-center rounded-lg border border-[#32323e] bg-[#14141a] px-5 text-sm font-medium text-[#E4E4E7] transition-colors hover:bg-[#1c1c25] whitespace-nowrap"
            >
              Lees documentatie
            </button>
            <button
              type="button"
              onClick={() => onNavigate('remakes')}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#8B5CF6] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED] whitespace-nowrap"
            >
              <span>Bekijk remakes</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
