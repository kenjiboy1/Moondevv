import { ScriptProduct } from '../types/moondev';

export const REMAKES: ScriptProduct[] = [
  {
    id: 'today-remake',
    slug: 'today-remake',
    resourceName: 'todayremake',
    name: 'Today Remake',
    category: 'Remakes',
    shortDesc:
      'Strakke FiveM remake in Today stijl, lichtgewicht gebouwd en direct klaar voor jouw server.',
    fullDesc:
      'Volledig nagebouwde FiveM remake in Today stijl. Eenvoudig aan te passen met eigen logo, kleuren en koppelingen. Draait lichtgewicht en werkt op elke moderne server.',
    version: 'v1.0.0',
    resmonIdle: '0.00ms',
    resmonActive: '0.00ms',
    frameworks: ['Standalone', 'QBCore', 'ESX', 'Qbox'],
    dependencies: ['Geen verplichte dependencies'],
    priceEscrow: 7,
    priceOpenSource: 10.5,
    featured: false,
    updatedAt: '19 dec 2026',
    imageUrl: '/assets/aistudio/image_44dd6f56.png',
    features: [
      'Strak en overzichtelijk ontwerp',
      'Eenvoudig aan te passen logo en kleuren',
      'Werkt direct op Standalone, ESX, QBCore en Qbox',
      'Geoptimaliseerd voor snelle en stabiele werking',
    ],
    highlights: [
      { label: 'Idle resmon', value: '0.00ms' },
      { label: 'Type', value: 'Remake' },
      { label: 'Framework', value: 'Standalone' },
      { label: 'Levering', value: 'Direct' },
    ],
    codeFiles: [
      {
        filename: 'config.lua',
        language: 'lua',
        code: `Config = {}
Config.Name = 'TODAY'
Config.Accent = '#2563EB'`,
      },
    ],
    changelog: [
      {
        version: 'v1.0.0',
        date: '19 dec 2026',
        changes: ['Eerste release van Today Remake'],
      },
    ],
    previewVariant: 'hud',
  },
  {
    id: 'foxility-testserver',
    slug: 'foxility-testserver',
    resourceName: 'foxilitytestserver',
    name: 'Foxility Testserver',
    category: 'Remakes',
    shortDesc:
      'De officiële Foxility Testserver in de originele OG versie. Volledig authentiek opgezet en direct klaar voor jouw server.',
    fullDesc:
      'De officiële Foxility Testserver in de originele OG versie. Met de vertrouwde opzet en authentieke uitstraling van het origineel, overzichtelijk voorbereid en direct klaar om te starten.',
    version: 'v1.0.0',
    resmonIdle: '0.00ms',
    resmonActive: '0.00ms',
    frameworks: ['Standalone', 'QBCore', 'ESX', 'Qbox'],
    dependencies: ['Geen verplichte dependencies'],
    priceEscrow: 150,
    priceOpenSource: 150,
    singlePrice: true,
    salePrice: 95,
    featured: false,
    updatedAt: '20 dec 2026',
    imageUrl: '/assets/aistudio/image_d8dec6e7.png',
    features: [
      'Officiële Foxility Testserver in originele OG versie',
      'Vertrouwde indeling en originele uitstraling',
      'Direct klaar voor gebruik op jouw server',
    ],
    highlights: [
      { label: 'Idle resmon', value: '0.00ms' },
      { label: 'Type', value: 'OG Versie' },
      { label: 'Framework', value: 'Standalone' },
      { label: 'Levering', value: 'Direct' },
    ],
    codeFiles: [
      {
        filename: 'config.lua',
        language: 'lua',
        code: `Config = {}
Config.Name = 'Foxility Testserver'
Config.Version = 'OG'`,
      },
    ],
    changelog: [
      {
        version: 'v1.0.0',
        date: '20 dec 2026',
        changes: ['Toevoeging van de officiële Foxility Testserver (OG versie)'],
      },
    ],
    previewVariant: 'hud',
  },
];
