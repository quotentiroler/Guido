/** Registry runtime types; the definition types derive from the schemas in schemas.ts. */
import type { RegistryDefinition } from './schemas.js';

/**
 * Registry search result item
 */
export interface RegistryItem {
  name: string;
  version?: string;
  description?: string;
  author?: string;
  downloadUrl?: string;
  homepage?: string;
  repository?: string;
}

/**
 * Registry search response
 */
export interface RegistrySearchResult {
  items: RegistryItem[];
  total?: number;
  hasMore?: boolean;
}

/**
 * Built-in registry types
 */
export type BuiltInRegistryType = 'npm' | 'github' | 'simplifier' | 'builtIn';

/**
 * Registry configuration (used in app state)
 */
export interface RegistryConfig {
  type: BuiltInRegistryType | 'custom';
  enabled: boolean;
  customUrl?: string;
  customDefinition?: RegistryDefinition;
  authToken?: string;
}
