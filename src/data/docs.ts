import { DocSection } from '../types/moondev';

export const DOC_SECTIONS: DocSection[] = [
  {
    id: 'aan-de-slag',
    group: 'Basis',
    title: 'Aan de slag',
    summary: 'Installeer MoonDev-resources in enkele minuten op een bestaande ESX-, QBCore- of Qbox-server.',
    updatedAt: '14 dec 2026',
    blocks: [
      {
        type: 'paragraph',
        text: 'Alle MoonDev-scripts maken gebruik van moondev-core als gedeelde abstractielaag. Hierdoor hoef je geen losse bridge-bestanden aan te passen en blijft elke resource eenvoudig te updaten via het Cfx.re Keymaster-portaal.',
      },
      { type: 'heading', text: 'Minimale serververeisten' },
      {
        type: 'list',
        items: [
          'FiveM FXServer artifact build 7290 of nieuwer',
          'OneSync Infinity ingeschakeld in server.cfg',
          'oxmysql v2.8+ geconfigureerd en actief vóór MoonDev-resources',
          'MariaDB 10.6+ of MySQL 8.0+ voor JSON- en index-ondersteuning',
        ],
      },
      { type: 'heading', text: 'Startvolgorde in server.cfg' },
      {
        type: 'code',
        filename: 'server.cfg',
        language: 'cfg',
        code: `ensure oxmysql
ensure ox_lib

# MoonDev Core eerst starten
ensure moondev-core

# Daarna de overige modules
ensure moondev-hud
ensure moondev-multichar
ensure moondev-garage
ensure moondev-mdt`,
      },
      {
        type: 'note',
        title: 'Escrow-bestanden',
        text: 'Upload MoonDev-resources altijd via binaire SFTP-modus (zoals WinSCP of FileZilla). Tekstmodus kan geëncrypteerde .lua-bestanden beschadigen.',
      },
    ],
  },
  {
    id: 'core-config',
    group: 'Basis',
    title: 'moondev-core Configuratie',
    summary: 'Configureer framework-detectie, notificaties, taalbestanden en server-side logging.',
    updatedAt: '14 dec 2026',
    blocks: [
      {
        type: 'paragraph',
        text: 'moondev-core herkent standaard automatisch welk framework, targetsysteem en inventory actief is. Wil je een specifieke koppeling afdwingen, dan stel je dit expliciet in via shared/config.lua.',
      },
      {
        type: 'framework-code',
        filename: 'shared/config.lua',
        snippets: {
          QBCore: `Config.Framework = 'qb'
Config.CoreExport = function()
    return exports['qb-core']:GetCoreObject()
end
Config.Inventory = 'qb-inventory'
Config.Target = 'qb-target'
Config.Locale = 'nl'`,
          ESX: `Config.Framework = 'esx'
Config.CoreExport = function()
    return exports['es_extended']:getSharedObject()
end
Config.Inventory = 'ox_inventory'
Config.Target = 'ox_target'
Config.Locale = 'nl'`,
          Qbox: `Config.Framework = 'qbox'
Config.CoreExport = function()
    return exports['qbx_core']
end
Config.Inventory = 'ox_inventory'
Config.Target = 'ox_target'
Config.Locale = 'nl'`,
        },
      },
      { type: 'heading', text: 'Ondersteunde exports' },
      {
        type: 'table',
        headers: ['Export', 'Omgeving', 'Omschrijving'],
        rows: [
          ['GetPlayer(source)', 'Server', 'Retourneert het genormaliseerde spelerobject (citizenid, name, job).'],
          ['GetPlayerMoney(source, type)', 'Server', 'Geeft saldo terug voor cash of bank.'],
          ['Notify(source, msg, kind)', 'Server / Client', 'Stuurt een notificatie naar de geconfigureerde UI.'],
          ['HasPermission(source, ace)', 'Server', 'Controleert ACE- of framework-rechten met caching.'],
        ],
      },
    ],
  },
  {
    id: 'exports-callbacks',
    group: 'Basis',
    title: 'Exports & Callbacks',
    summary: 'Gebruik type-veilige callbacks om eigen scripts aan te sluiten op MoonDev.',
    updatedAt: '09 dec 2026',
    blocks: [
      {
        type: 'paragraph',
        text: 'Gebruik voor communicatie tussen client en server bij voorkeur de ingebouwde callback-wrapper. Zo voorkom je dubbele TriggerNetEvent-pairs en behoud je foutafhandeling.',
      },
      {
        type: 'code',
        filename: 'server/example.lua',
        language: 'lua',
        code: `local Core = exports['moondev-core']

Core:RegisterCallback('shop:canAfford', function(src, cb, price)
    local balance = Core:GetPlayerMoney(src, 'bank')
    cb(balance >= price, balance)
end)`,
      },
      {
        type: 'code',
        filename: 'client/example.lua',
        language: 'lua',
        code: `exports['moondev-core']:TriggerCallback('shop:canAfford', function(ok, currentBalance)
    if not ok then
        print(('Onvoldoende saldo: %d'):format(currentBalance))
        return
    end
    TriggerServerEvent('shop:completePurchase')
end, 1250)`,
      },
    ],
  },
  {
    id: 'garage-ref',
    group: 'Modules',
    title: 'moondev-garage Referentie',
    summary: 'Overzicht van garage-types, schade-opslag, impound-hooks en kentekenvalidatie.',
    updatedAt: '12 dec 2026',
    blocks: [
      {
        type: 'paragraph',
        text: 'Elke garage in config/garages.lua heeft een uniek ID, voertuigtype (car, air, sea) en optioneel een job- of gang-restrictie. Impound-locaties worden op dezelfde manier gedeclareerd met isImpound = true.',
      },
      {
        type: 'code',
        filename: 'config/garages.lua',
        language: 'lua',
        code: `Config.Garages['pillbox'] = {
    label = 'Pillbox Centrale Garage',
    type = 'car',
    access = vec3(215.95, -809.84, 30.73),
    spawn = {
        vec4(222.14, -804.12, 30.68, 249.0),
        vec4(227.60, -790.22, 30.68, 249.0),
    },
    blip = { sprite = 357, color = 26, scale = 0.7 },
}`,
      },
      {
        type: 'table',
        headers: ['Event / Export', 'Parameters', 'Resultaat'],
        rows: [
          ['SendToImpound', 'plate, reason, fee', 'Zet voertuig direct in state 2 met boetebedrag.'],
          ['IsVehicleOwned', 'plate', 'Retourneert true/false voor een geregistreerd kenteken.'],
          ['OpenGarage', 'garageId', 'Opent de opgegeven garage voor de lokale speler.'],
        ],
      },
    ],
  },
  {
    id: 'hud-integratie',
    group: 'Modules',
    title: 'moondev-hud Integratie',
    summary: 'Stuur eigen statussen, gordelsignalen en voice-events door naar Tactical HUD.',
    updatedAt: '03 dec 2026',
    blocks: [
      {
        type: 'paragraph',
        text: 'moondev-hud draait standalone en pollt geen zware threads. Statusveranderingen stuur je via exports door wanneer de waarde daadwerkelijk verandert.',
      },
      {
        type: 'code',
        filename: 'client/integration.lua',
        language: 'lua',
        code: `-- Koppel een eigen stress- of dorstsysteem
AddEventHandler('status:update', function(hunger, thirst, stress)
    exports['moondev-hud']:UpdateNeeds({
        hunger = hunger,
        thirst = thirst,
        stress = stress,
    })
end)`,
      },
    ],
  },
  {
    id: 'database-sql',
    group: 'Beheer',
    title: 'Database & SQL-migraties',
    summary: 'Aanbevolen indexen en migratiechecks voor servers met meer dan 150 gelijktijdige spelers.',
    updatedAt: '28 nov 2026',
    blocks: [
      {
        type: 'paragraph',
        text: 'Maak altijd een volledige database-backup voordat je een SQL-migratie draait. Alle MoonDev-scripts gebruiken idempotente statements (IF NOT EXISTS) zodat opnieuw uitvoeren veilig is.',
      },
      {
        type: 'code',
        filename: 'migrations/indexes.sql',
        language: 'sql',
        code: `CREATE INDEX IF NOT EXISTS idx_moondev_accounts_iban
  ON moondev_accounts (iban);

CREATE INDEX IF NOT EXISTS idx_moondev_tx_created
  ON moondev_transactions (created_at DESC);

ANALYZE TABLE player_vehicles, moondev_accounts;`,
      },
    ],
  },
  {
    id: 'troubleshooting',
    group: 'Beheer',
    title: 'Troubleshooting & FAQ',
    summary: 'Snelle oplossingen voor veelvoorkomende opstart- of licentiemeldingen.',
    updatedAt: '10 dec 2026',
    blocks: [
      {
        type: 'table',
        headers: ['Melding', 'Oorzaak', 'Oplossing'],
        rows: [
          [
            'You lack the required entitlement',
            'Verkeerde Keymaster-sleutel actief in server.cfg.',
            'Controleer of de sv_licenseKey hoort bij hetzelfde Cfx.re-account als de aankoop.',
          ],
          [
            'Syntax error near <\\1>',
            'Resource geüpload via ASCII/tekstmodus in FTP-client.',
            'Zet overdrachtsmodus op Binair en upload het archief opnieuw.',
          ],
          [
            'No export GetPlayer in moondev-core',
            'Verkeerde startvolgorde in server.cfg.',
            'Plaats ensure moondev-core boven alle overige MoonDev-scripts.',
          ],
        ],
      },
    ],
  },
];
