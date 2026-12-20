import { useState } from 'react';

const TERMS_SECTIONS = [
  {
    id: 'algemeen',
    title: '1. Algemeen & toepasselijkheid',
    paragraphs: [
      'Deze voorwaarden zijn van toepassing op alle digitale producten, Lua- en TypeScript-resources, updates en maatwerkopdrachten geleverd door MoonDev Development. Door een aankoop te doen of een offerte te bevestigen ga je akkoord met deze bepalingen.',
      'MoonDev Development is een onafhankelijke softwareontwikkelaar en niet gelieerd aan, gesponsord door of onderdeel van Rockstar Games, Take-Two Interactive of Cfx.re.',
    ],
  },
  {
    id: 'licenties',
    title: '2. Licenties & Asset Escrow',
    paragraphs: [
      'Escrow-licenties worden gekoppeld aan het Cfx.re-account dat gebruikt is bij aankoop. Configuratiebestanden, locales en NUI-templates zijn aanpasbaar; kernlogica wordt via Cfx.re Asset Escrow beschermd.',
      'Open-source licenties geven recht op volledige inzage en aanpassing voor eigen servers. Het doorverkopen, lekken, publiekelijk verspreiden of delen buiten de eigen serverorganisatie is in alle gevallen verboden.',
    ],
  },
  {
    id: 'restitutie',
    title: '3. Levering & restitutiebeleid',
    paragraphs: [
      'Standaardscripts worden direct na bevestiging geleverd via Tebex / Cfx.re Keymaster. Omdat het gaat om direct toegankelijke digitale software zonder fysieke retourzending, vervalt het herroepingsrecht na levering.',
      'Bij aantoonbare technische gebreken die niet binnen redelijke termijn door ons opgelost kunnen worden, biedt MoonDev een passende vervangende oplossing of gedeeltelijke/volledige terugbetaling.',
    ],
  },
  {
    id: 'maatwerk',
    title: '4. Maatwerk & oplevering',
    paragraphs: [
      'Maatwerkopdrachten worden vooraf vastgelegd in een briefing met scope, framework, richtprijs en doorlooptijd. Voor grotere projecten (boven € 400) geldt standaard 50% aanbetaling bij start en 50% bij oplevering op de testomgeving.',
      'Opgeleverd maatwerk blijft vrij van doorverkoop door derden tenzij schriftelijk anders afgesproken. Eventuele wijzigingen buiten de oorspronkelijke scope worden in overleg apart geraamd.',
    ],
  },
  {
    id: 'support',
    title: '5. Updates, support & aansprakelijkheid',
    paragraphs: [
      'Support verloopt uitsluitend via ons officiële Discord-ticketsysteem (gg/moondev). We ondersteunen actuele stabiele versies van ESX Legacy, QBCore en Qbox.',
      'MoonDev is niet aansprakelijk voor server-downtime, dataverlies of schade ontstaan door foutieve installatie, niet-geteste derden-resources of eigen codewijzigingen. Maak altijd een backup voor het draaien van SQL-migraties.',
    ],
  },
  {
    id: 'privacy',
    title: '6. Privacy & gegevensbeheer',
    paragraphs: [
      'Gegevens die je verstrekt voor een offerte-aanvraag of supportticket (naam, Discord-gebruikersnaam, e-mailadres en serverinformatie) worden uitsluitend gebruikt om je aanvraag af te handelen.',
      'Je kunt op elk moment via een ticket of e-mail verzoeken om verwijdering van je contactgegevens uit onze administratie.',
    ],
  },
];

export function TermsPage() {
  const [activeId, setActiveId] = useState(TERMS_SECTIONS[0].id);

  const scrollToSection = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12 lg:py-16">
      <div className="max-w-2xl border-b border-[#232329] pb-8">
        <p className="text-sm font-medium text-[#8B5CF6]">Juridisch</p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#F4F4F5] sm:text-4xl">
          Algemene voorwaarden
        </h1>
        <p className="mt-3 text-sm text-[#A1A1AA]">
          Laatst bijgewerkt: 19 december 2026 · Van toepassing op alle MoonDev scripts en maatwerkdiensten.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <nav className="sticky top-24 space-y-1" aria-label="Inhoudsopgave voorwaarden">
            <p className="mb-3 text-xs font-semibold text-[#71717A]">Inhoudsopgave</p>
            {TERMS_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className={`block w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${
                  activeId === sec.id
                    ? 'bg-[#191922] font-medium text-[#F4F4F5]'
                    : 'text-[#A1A1AA] hover:bg-[#131318] hover:text-[#F4F4F5]'
                }`}
              >
                {sec.title}
              </button>
            ))}
          </nav>
        </aside>

        <div className="lg:col-span-8 space-y-10">
          {TERMS_SECTIONS.map((sec) => (
            <section key={sec.id} id={sec.id} className="scroll-mt-24 border-b border-[#232329] pb-8 last:border-b-0">
              <h2 className="text-xl font-semibold text-[#F4F4F5]">{sec.title}</h2>
              <div className="mt-4 space-y-3.5 text-[15px] leading-[1.7] text-[#A1A1AA]">
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
