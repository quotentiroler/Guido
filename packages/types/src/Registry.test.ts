import { describe, expect, it } from 'vitest';
import { parseRegistryDefinition } from './schemas.js';

describe('parseRegistryDefinition', () => {
  it.each([
    ['an endpoint without a method', { name: 'x', baseUrl: 'https://x', api: { search: { path: '/s', response: {} } } }],
    ['an unknown auth type', { name: 'x', baseUrl: 'https://x', api: {}, auth: { type: 'oauth' } }],
    ['a missing api', { name: 'x', baseUrl: 'https://x' }],
    ['an empty name', { name: '', baseUrl: 'https://x', api: {} }],
  ])('rejects %s, naming the path of each problem', (_label, value) => {
    expect(() => parseRegistryDefinition(value, 'custom.json')).toThrow(/^custom\.json is not a valid registry definition:\n {2}\S/);
  });
});
