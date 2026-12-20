import { ScriptProduct } from '../types/moondev';

export function ScriptPreviewMockup({ script }: { script: ScriptProduct }) {
  switch (script.previewVariant) {
    case 'garage':
      return (
        <div className="rounded-xl border border-[#232329] bg-[#111114] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[#232329] pb-4">
            <div>
              <p className="text-sm font-semibold text-[#F4F4F5]">Pillbox Centrale Garage</p>
              <p className="mt-0.5 font-mono text-xs text-[#71717A] tabular-nums">
                4 voertuigen geregistreerd · Vak A-14
              </p>
            </div>
            <span className="font-mono text-xs text-[#22C55E] tabular-nums">0.00ms idle</span>
          </div>
          <div className="divide-y divide-[#232329]">
            {[
              { model: 'Elegy RH8', plate: 'MD-412-K', state: 'Geparkeerd', fuel: '86%', engine: '98%' },
              { model: 'Buffalo STX', plate: 'RP-890-Z', state: 'Geparkeerd', fuel: '64%', engine: '91%' },
              { model: 'Sultan Classic', plate: 'LS-104-V', state: 'Impound (€ 1.250)', fuel: '42%', engine: '74%' },
            ].map((veh) => (
              <div key={veh.plate} className="flex flex-wrap items-center justify-between gap-4 py-3.5 text-sm">
                <div>
                  <p className="font-medium text-[#F4F4F5]">{veh.model}</p>
                  <p className="font-mono text-xs text-[#71717A]">{veh.plate}</p>
                </div>
                <div className="flex items-center gap-5 font-mono text-xs tabular-nums">
                  <span className="text-[#A1A1AA]">Brandstof {veh.fuel}</span>
                  <span className="text-[#A1A1AA]">Motor {veh.engine}</span>
                  <span className={veh.state.startsWith('Impound') ? 'text-[#F59E0B]' : 'text-[#22C55E]'}>
                    {veh.state}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'multichar':
      return (
        <div className="rounded-xl border border-[#232329] bg-[#111114] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[#232329] pb-4">
            <p className="text-sm font-semibold text-[#F4F4F5]">Karakterselectie</p>
            <p className="font-mono text-xs text-[#71717A] tabular-nums">2 / 4 slots bezet</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { slot: 'Slot 01', name: 'Daan Vermeer', role: 'Politie · Hoofdagent', loc: 'Legion Square', bank: '€ 48.250' },
              { slot: 'Slot 02', name: 'Niels Bakker', role: 'ANWB · Monteur', loc: 'Mirror Park', bank: '€ 12.900' },
            ].map((char, idx) => (
              <div
                key={char.slot}
                className={`rounded-lg border p-4 ${
                  idx === 0
                    ? 'border-[#8B5CF6]/60 bg-[#17171d]'
                    : 'border-[#232329] bg-[#0e0e11]'
                }`}
              >
                <p className="font-mono text-[11px] text-[#71717A]">{char.slot}</p>
                <p className="mt-1.5 text-sm font-semibold text-[#F4F4F5]">{char.name}</p>
                <p className="mt-0.5 text-xs text-[#A1A1AA]">{char.role}</p>
                <div className="mt-4 flex items-center justify-between border-t border-[#232329] pt-2.5 font-mono text-xs text-[#71717A] tabular-nums">
                  <span>{char.loc}</span>
                  <span className="text-[#E4E4E7]">{char.bank}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'hud':
      return (
        <div className="rounded-xl border border-[#232329] bg-[#111114] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#232329] pb-4 text-xs font-mono text-[#A1A1AA] tabular-nums">
            <span>NOORD · Alta St / Vinewood Blvd</span>
            <span>Radio 142.8 MHz · Normaal</span>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              { label: 'Snelheid', value: '124 km/u' },
              { label: 'Brandstof', value: '78%' },
              { label: 'Gordel', value: 'Vast' },
              { label: 'Gezondheid', value: '100%' },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-xs text-[#71717A]">{item.label}</p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#F4F4F5] tabular-nums">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              { label: 'Gezondheid', pct: '100%', color: 'bg-[#22C55E]' },
              { label: 'Honger', pct: '84%', color: 'bg-[#8B5CF6]' },
              { label: 'Dorst', pct: '71%', color: 'bg-[#6366F1]' },
            ].map((bar) => (
              <div key={bar.label}>
                <div className="flex justify-between text-[11px] text-[#71717A] mb-1.5">
                  <span>{bar.label}</span>
                  <span className="font-mono tabular-nums">{bar.pct}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#232329] overflow-hidden">
                  <div className={`h-full ${bar.color}`} style={{ width: bar.pct }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    default:
      return (
        <div className="rounded-xl border border-[#232329] bg-[#111114] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[#232329] pb-4">
            <div>
              <p className="text-sm font-semibold text-[#F4F4F5]">{script.name}</p>
              <p className="mt-0.5 font-mono text-xs text-[#71717A]">
                {script.resourceName} · {script.version}
              </p>
            </div>
            <span className="font-mono text-xs text-[#22C55E] tabular-nums">
              {script.resmonIdle} idle
            </span>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-4">
            {script.highlights.map((h) => (
              <div key={h.label}>
                <p className="text-xs text-[#71717A]">{h.label}</p>
                <p className="mt-1 font-mono text-sm font-medium text-[#F4F4F5] tabular-nums">
                  {h.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
  }
}
