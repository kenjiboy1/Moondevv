import { ScriptProduct } from '../types/moondev';

export const SCRIPTS: ScriptProduct[] = [];

export const FEATURED_SCRIPTS: ScriptProduct[] = SCRIPTS.filter((s) => s.featured);
