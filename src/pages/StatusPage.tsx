import { useState } from 'react';
import { SERVICE_COMPONENTS, STATUS_INCIDENTS } from '../data/status';
import { PageRoute, ScriptProduct } from '../types/moondev';

interface StatusPageProps {
  scripts: ScriptProduct[];
  onNavigate: (route: PageRoute, slug?: string) => void;
}

export function StatusPage({ scripts, onNavigate }: StatusPageProps) {
  const [hoveredInfo, setHoveredInfo] = useState<{
    componentId: string;
    date: string;
    uptime: number;
    status: string;
  } | null>(null);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12 lg:py-16">
      <div className="flex flex-col gap-4 border-b border-[#232329] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#8B5CF6]">Systeemstatus</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#F4F4F5] sm:text-4xl">
            Alle diensten operationeel.
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Beschikbaarheid van leverings-, documentatie- en ondersteuningssystemen over de afgelopen 60 dagen.
          </p>
        </div>
        <p className="font-mono text-xs text-[#22C55E] tabular-nums whitespace-nowrap">
          Gemiddelde uptime 99.96%
        </p>
      </div>

      {/* Service Components */}
      <div className="mt-10 space-y-5">
        {SERVICE_COMPONENTS.map((comp) => (
          <div
            key={comp.id}
            className="rounded-xl border border-[#232329] bg-[#111114] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-[#F4F4F5]">{comp.name}</h2>
                <p className="mt-0.5 text-xs text-[#71717A]">{comp.description}</p>
              </div>
              <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
                <span className="text-[#A1A1AA]">{comp.responseTime}</span>
                <span className="text-[#A1A1AA]">{comp.uptime}</span>
                <span className="text-[#22C55E]">{comp.status}</span>
              </div>
            </div>

            <div className="mt-5 flex h-7 items-center gap-[3px]" aria-label={`Uptime geschiedenis voor ${comp.name}`}>
              {comp.dailyHistory.map((day) => {
                const barColor =
                  day.status === 'ok'
                    ? 'bg-[#22C55E]/75 hover:bg-[#22C55E]'
                    : day.status === 'maintenance'
                    ? 'bg-[#8B5CF6]/80 hover:bg-[#8B5CF6]'
                    : 'bg-[#F59E0B]/85 hover:bg-[#F59E0B]';

                return (
                  <button
                    key={day.date}
                    type="button"
                    aria-label={`${day.date}: ${day.uptime}% uptime`}
                    onMouseEnter={() =>
                      setHoveredInfo({
                        componentId: comp.id,
                        date: day.date,
                        uptime: day.uptime,
                        status:
                          day.status === 'ok'
                            ? 'Operationeel'
                            : day.status === 'maintenance'
                            ? 'Onderhoud'
                            : 'Vertraging',
                      })
                    }
                    onMouseLeave={() => setHoveredInfo(null)}
                    className={`h-full flex-1 rounded-[2px] transition-colors ${barColor}`}
                  />
                );
              })}
            </div>

            <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-[#71717A] tabular-nums">
              <span>60 dagen geleden</span>
              <span className="text-[#E4E4E7]">
                {hoveredInfo && hoveredInfo.componentId === comp.id
                  ? `${hoveredInfo.date} · ${hoveredInfo.status} (${hoveredInfo.uptime}%)`
                  : ''}
              </span>
              <span>Vandaag</span>
            </div>
          </div>
        ))}
      </div>

      {/* Resource versions table */}
      <section className="mt-14">
        <h2 className="text-xl font-semibold text-[#F4F4F5]">Actuele resource-versies</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-[#232329] bg-[#111114]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#232329] bg-[#0e0e11] text-xs font-semibold text-[#A1A1AA]">
              <tr>
                <th className="px-5 py-3">Resource</th>
                <th className="px-5 py-3">Versie</th>
                <th className="px-5 py-3">Resmon (idle)</th>
                <th className="px-5 py-3">Frameworks</th>
                <th className="px-5 py-3 text-right">Laatste update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e1e24]">
              {scripts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-xs text-[#8E8E98]">
                    Nog geen scripts gepubliceerd.
                  </td>
                </tr>
              ) : (
                scripts.map((script) => (
                  <tr key={script.id} className="hover:bg-[#15151b]">
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => onNavigate('script-detail', script.slug)}
                        className="font-mono text-xs text-[#F4F4F5] transition-colors hover:text-[#C4B5FD]"
                      >
                        {script.resourceName}
                      </button>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-[#A1A1AA] tabular-nums">
                      {script.version}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-[#22C55E] tabular-nums">
                      {script.resmonIdle}
                    </td>
                    <td className="px-5 py-3 text-xs text-[#A1A1AA]">
                      {script.frameworks.join(' / ')}
                    </td>
                    <td className="px-5 py-3 text-right text-xs text-[#71717A] tabular-nums">
                      {script.updatedAt}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Incidents */}
      <section className="mt-14">
        <h2 className="text-xl font-semibold text-[#F4F4F5]">Recente meldingen &amp; onderhoud</h2>
        <div className="mt-4 divide-y divide-[#232329] rounded-xl border border-[#232329] bg-[#111114]">
          {STATUS_INCIDENTS.map((inc) => (
            <div key={inc.id} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="text-base font-semibold text-[#F4F4F5]">{inc.title}</h3>
                <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                  {inc.status} · {inc.duration}
                </span>
              </div>
              <p className="mt-1 font-mono text-xs text-[#71717A]">{inc.date}</p>
              <p className="mt-2.5 text-sm leading-[1.6] text-[#A1A1AA]">{inc.summary}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
