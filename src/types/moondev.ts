export type PageRoute =
  | 'home'
  | 'scripts'
  | 'script-detail'
  | 'remakes'
  | 'docs'
  | 'status'
  | 'terms';

export type Framework = 'QBCore' | 'ESX' | 'Qbox' | 'Standalone';

export type ScriptCategory =
  | 'Voertuigen'
  | 'Karakter & UI'
  | 'Politie & Hulpdiensten'
  | 'Economie'
  | 'Core & Infra'
  | 'Remakes';

export type LicenseType = 'escrow' | 'opensource';

export interface DiscordUserProfile {
  id: string;
  username: string;
  globalName: string;
  avatarUrl: string;
  isOwner: boolean;
}

export interface CodeFile {
  filename: string;
  language: 'lua' | 'sql' | 'ts' | 'cfg';
  code: string;
}

export interface ChangelogEntry {
  version: string;
  date: string;
  changes: string[];
}

export interface ScriptProduct {
  id: string;
  slug: string;
  resourceName: string;
  name: string;
  category: ScriptCategory;
  shortDesc: string;
  fullDesc: string;
  version: string;
  resmonIdle: string;
  resmonActive: string;
  frameworks: Framework[];
  dependencies: string[];
  priceEscrow: number;
  priceOpenSource: number;
  singlePrice?: boolean;
  salePrice?: number;
  featured: boolean;
  updatedAt: string;
  imageUrl?: string;
  features: string[];
  highlights: { label: string; value: string }[];
  codeFiles: CodeFile[];
  changelog: ChangelogEntry[];
  previewVariant: 'garage' | 'multichar' | 'hud' | 'mdt' | 'banking' | 'fuel' | 'inventory' | 'evidence' | 'housing';
}

export interface CartItem {
  scriptId: string;
  license: LicenseType;
  framework: Framework;
}

export interface QuoteRequest {
  id: string;
  createdAt: string;
  name: string;
  discord: string;
  email: string;
  serverName: string;
  framework: Framework;
  scope: string;
  budget: string;
  timeline: string;
  description: string;
  estimatedRange: string;
}

export interface DocSection {
  id: string;
  group: string;
  title: string;
  summary: string;
  updatedAt: string;
  blocks: DocBlock[];
}

export type DocBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'note'; title: string; text: string }
  | { type: 'code'; filename: string; language: 'lua' | 'sql' | 'ts' | 'cfg'; code: string }
  | {
      type: 'framework-code';
      filename: string;
      snippets: Record<'QBCore' | 'ESX' | 'Qbox', string>;
    }
  | {
      type: 'table';
      headers: string[];
      rows: string[][];
    };

export interface ServiceComponent {
  id: string;
  name: string;
  description: string;
  status: 'Operationeel' | 'Onderhoud' | 'Storing';
  uptime: string;
  responseTime: string;
  dailyHistory: { date: string; status: 'ok' | 'degraded' | 'maintenance'; uptime: number }[];
}

export interface StatusIncident {
  id: string;
  date: string;
  title: string;
  status: 'Opgelost' | 'Gepland' | 'Afgerond';
  duration: string;
  summary: string;
}
