import { readdirSync, readFileSync } from 'fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseRegistryDefinition } from '@quotentiroler/guido-types/schemas';
import { loadBuiltInRegistry, loadCustomRegistry } from '../utils/registryAdapter';

const REGISTRIES = 'public/registries';
const publicFile = (name: string) => readFileSync(`${REGISTRIES}/${name}`, 'utf-8');

function serve(routes: Record<string, string>) {
  vi.stubGlobal('fetch', (input: string) => {
    const match = Object.entries(routes).find(([suffix]) => input.endsWith(suffix));
    return Promise.resolve(match ? new Response(match[1], { status: 200 }) : new Response('not found', { status: 404 }));
  });
}

describe('shipped registry definitions', () => {
  it.each(readdirSync(REGISTRIES).filter((name) => name.endsWith('.registry.json')))('%s matches the schema', (name) => {
    expect(parseRegistryDefinition(JSON.parse(publicFile(name)), name).name.length).toBeGreaterThan(0);
  });
});

describe('registry definitions fetched at runtime', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('falls back to the template when a well-known document is not a registry definition', async () => {
    serve({
      '/.well-known/guido.json': JSON.stringify({ name: 'Broken', api: { search: { method: 'GET' } } }),
      '/registries/_template.registry.json': publicFile('_template.registry.json'),
    });
    const definition = await loadCustomRegistry('https://broken.example');
    expect(definition.name).toBe('Custom Registry');
    expect(definition.baseUrl).toBe('https://broken.example');
    expect(definition.api.search?.path).toBe('/api/templates/search');
  });

  it('uses a valid well-known document and fills its baseUrl placeholder', async () => {
    serve({ '/.well-known/guido.json': publicFile('_template.registry.json') });
    const definition = await loadCustomRegistry('https://valid.example');
    expect(definition.name).toBe('Custom Registry Template');
    expect(definition.baseUrl).toBe('https://valid.example');
  });

  it('rejects a built-in definition that does not match the schema', async () => {
    serve({ '/registries/npm.registry.json': JSON.stringify({ name: 'npm', baseUrl: 'https://x', api: { search: { path: '/s' } } }) });
    await expect(loadBuiltInRegistry('npm')).rejects.toThrow(/not a valid registry definition/);
  });
});
