import { Snowflake } from 'lucide-react';
import { PageRoute } from '../types/moondev';

export type BackgroundMode = 'subtiel' | 'helder' | 'uit';

interface FooterProps {
  bgMode: BackgroundMode;
  snowEnabled: boolean;
  onChangeBgMode: (mode: BackgroundMode) => void;
  onToggleSnow: () => void;
  onNavigate: (route: PageRoute) => void;
}

const BG_MODES: { id: BackgroundMode; label: string }[] = [
  { id: 'helder', label: 'Helder' },
  { id: 'subtiel', label: 'Subtiel' },
  { id: 'uit', label: 'Uit' },
];

export function Footer({
  bgMode,
  snowEnabled,
  onChangeBgMode,
  onToggleSnow,
  onNavigate,
}: FooterProps) {
  return (
    <footer className="border-t border-[#232329]/85 bg-[#09090B]/78 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 py-7 text-sm text-[#71717A] lg:flex-row lg:items-center lg:justify-between">
        <p className="text-[13px] leading-relaxed">
          &copy; 2026 MoonDev Development · Fijne feestdagen. Niet gelieerd aan Rockstar Games of Cfx.re.
        </p>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px]">
          <div className="flex items-center gap-2">
            <span className="text-[#71717A]">Achtergrond:</span>
            <div className="inline-flex rounded-md border border-[#232329] bg-[#111114]/90 p-0.5">
              {BG_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChangeBgMode(m.id)}
                  className={`rounded px-2 py-0.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    bgMode === m.id
                      ? 'bg-[#252530] text-[#F4F4F5]'
                      : 'text-[#71717A] hover:text-[#D4D4D8]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSnow}
            className={`inline-flex items-center gap-1.5 rounded-md border border-[#232329] px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              snowEnabled
                ? 'bg-[#252530] text-[#F4F4F5]'
                : 'bg-[#111114]/90 text-[#71717A] hover:text-[#D4D4D8]'
            }`}
          >
            <Snowflake className={`h-3.5 w-3.5 ${snowEnabled ? 'text-[#BAE6FD]' : 'text-[#71717A]'}`} />
            <span>Sneeuw: {snowEnabled ? 'Aan' : 'Uit'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('status')}
            className="transition-colors hover:text-[#E4E4E7] whitespace-nowrap"
          >
            Systeemstatus
          </button>
          <button
            type="button"
            onClick={() => onNavigate('docs')}
            className="transition-colors hover:text-[#E4E4E7] whitespace-nowrap"
          >
            Documentatie
          </button>
          <button
            type="button"
            onClick={() => onNavigate('terms')}
            className="transition-colors hover:text-[#E4E4E7] whitespace-nowrap"
          >
            Algemene voorwaarden
          </button>
          <a
            href="https://discord.gg"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-[#E4E4E7] whitespace-nowrap"
          >
            Discord (gg/moondev)
          </a>
        </div>
      </div>
    </footer>
  );
}
