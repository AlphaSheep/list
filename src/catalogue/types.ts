import type { Department } from './departments.ts';

export type CatalogueGroup = readonly [
  emoji: string,
  aliases: string,
  department?: Department,
  match?: 'exact',
];
