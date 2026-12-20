import { ArrowRight } from 'lucide-react';
import { CodeFile, PageRoute, ScriptProduct } from '../types/moondev';
import { CodeBlock } from '../components/CodeBlock';

interface HomePageProps {
  scripts: ScriptProduct[];
  onNavigate: (route: PageRoute, slug?: string) => void;
}

const HERO_CODE_FILES: CodeFile[] = [
  {
    filename: 'server/garage.lua',
    language: 'lua',
    code: `RegisterNetEvent('moondev:garage:parkVehicle')
AddEventHandler('moondev:garage:parkVehicle', function(plate, props)
    local src = source
    local player = exports['moondev-core']:GetPlayer(src)
    if not player then return end

    MySQL.Async.execute('UPDATE player_vehicles SET state = 1, mods = @mods WHERE plate = @plate', {
        ['@mods'] = json.encode(props),
        ['@plate'] = plate
    })
    TriggerClientEvent('moondev:notify', src, 'Voertuig geparkeerd', 'success')
end)`,
  },
  {
    filename: 'main.lua',
    language: 'lua',
    code: `CreateThread(function()
    local fw = exports['moondev-core']:GetFramework()
    print(('[moondev] Core bridge gestart op %s'):format(fw))

    exports['moondev-core']:RegisterCallback('garage:list', function(src, cb)
        local player = exports['moondev-core']:GetPlayer(src)
        if not player then return cb({}) end
        cb(FetchPlayerVehicles(player.citizenid))
    end)
end)`,
  },
  {
    filename: 'config.lua',
    language: 'lua',
    code: `Config = {}
Config.Framework = 'auto'       -- ESX, QBCore of Qbox
Config.Locale = 'nl'
Config.SaveDamage = true
Config.UseTarget = true`,
  },
];

const RESMON_ROWS = [
  { name: 'moondev-core', ms: '0.00ms', version: 'v1.4.2' },
  { name: 'moondev-hud', ms: '0.01ms', version: 'v2.1.0' },
  { name: 'moondev-garage', ms: '0.00ms', version: 'v1.4.2' },
];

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

export function HomePage({ scripts, onNavigate }: HomePageProps) {
  const featuredScripts = scripts.slice(0, 3);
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

          <div className="lg:col-span-6 space-y-4">
            <CodeBlock files={HERO_CODE_FILES} />

            {/* Resource Monitor panel */}
            <div className="rounded-xl border border-[#2a2a36] bg-[#111114]/90 backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-[#232329] px-5 py-3 text-xs">
                <span className="font-medium text-[#E4E4E7]">Resource Monitor</span>
                <span className="font-mono text-[#22C55E] tabular-nums">0.00ms avg</span>
              </div>
              <div className="divide-y divide-[#1e1e26]">
                {RESMON_ROWS.map((row) => (
                  <div
                    key={row.name}
                    className="grid grid-cols-3 items-center px-5 py-2.5 font-mono text-xs tabular-nums"
                  >
                    <span className="text-[#D4D4D8]">{row.name}</span>
                    <span className="text-center text-[#22C55E]">{row.ms}</span>
                    <span className="text-right text-[#8E8E98]">{row.version}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-[#232329] px-5 py-2.5 text-xs">
                <span className="text-[#8E8E98]">Gemeten bij 180 gelijktijdige spelers</span>
                <button
                  type="button"
                  onClick={() => onNavigate('status')}
                  className="font-medium text-[#A78BFA] transition-colors hover:text-[#C4B5FD] whitespace-nowrap"
                >
                  Systeemstatus &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured scripts */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#F4F4F5] sm:text-[28px]">
                Uitgelichte scripts
              </h2>
              <p className="mt-1.5 text-sm text-[#B4B4BE]">
                Direct inzetbare systemen voor jouw server
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('scripts')}
              className="self-start text-sm font-medium text-[#A78BFA] transition-colors hover:text-[#C4B5FD] sm:self-auto whitespace-nowrap"
            >
              Alle scripts bekijken &rarr;
            </button>
          </div>

          {featuredScripts.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[#2a2a36] bg-[#111114]/90 p-8 text-center backdrop-blur-md sm:p-10">
              <p className="text-base font-semibold text-[#F4F4F5]">
                Binnenkort nieuwe scripts
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-[1.6] text-[#B0B0BA]">
                Er staan momenteel nog geen scripts online. Bekijk ondertussen onze Remakes.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('remakes')}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#8B5CF6] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED]"
              >
                <span>Bekijk remakes</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {featuredScripts.map((script) => (
                <button
                  key={script.id}
                  type="button"
                  onClick={() => onNavigate('script-detail', script.slug)}
                  className="group flex h-full flex-col rounded-2xl border border-[#2a2a36] bg-[#111114]/90 p-6 text-left backdrop-blur-md transition-all duration-200 hover:border-[#8B5CF6]/55 hover:bg-[#16161d]/94"
                >
                  <div className="flex items-baseline justify-between gap-3 w-full">
                    <h3 className="text-lg font-semibold tracking-[-0.01em] text-[#F4F4F5] transition-colors group-hover:text-[#C4B5FD]">
                      {script.name}
                    </h3>
                    <span className="font-mono text-sm font-semibold text-[#F4F4F5] tabular-nums shrink-0">
                      € {script.priceEscrow.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                  <p className="mt-2.5 flex-1 text-sm leading-[1.6] text-[#B0B0BA]">
                    {script.shortDesc}
                  </p>

                  <div className="mt-6 flex w-full items-center gap-2 border-t border-[#23232c] pt-4 font-mono text-xs tabular-nums">
                    <span className="text-[#22C55E] font-medium">{script.resmonIdle}</span>
                    <span className="text-[#52525B]" aria-hidden="true">·</span>
                    <span className="text-[#A1A1AA]">{script.frameworks.slice(0, 2).join(' / ')}</span>
                    <span className="text-[#52525B]" aria-hidden="true">·</span>
                    <span className="text-[#8E8E98]">{script.version}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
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
