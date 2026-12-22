import { babyPets } from './catalogue/baby-pets.ts';
import { bakery } from './catalogue/bakery.ts';
import { beverages } from './catalogue/beverages.ts';
import { cleaning } from './catalogue/cleaning.ts';
import { clothing } from './catalogue/clothing.ts';
import { dairy } from './catalogue/dairy.ts';
import { frozen } from './catalogue/frozen.ts';
import { gardenHardware } from './catalogue/garden-hardware.ts';
import { household } from './catalogue/household.ts';
import { meat } from './catalogue/meat.ts';
import { pantry } from './catalogue/pantry.ts';
import { personalCare } from './catalogue/personal-care.ts';
import { produce } from './catalogue/produce.ts';
import { seafood } from './catalogue/seafood.ts';
import { snacks } from './catalogue/snacks.ts';
import { stationery } from './catalogue/stationery.ts';
import type { Department } from './catalogue/departments.ts';

export { departments } from './catalogue/departments.ts';

const groups = [
  produce, meat, seafood, bakery, dairy, frozen, pantry, snacks, beverages, cleaning,
  personalCare, clothing, household, stationery, gardenHardware, babyPets,
].flat();

function normalizeWords(text: string): string {
  return text.normalize('NFKD').toLowerCase()
    .replace(/\p{M}/gu, '')
    .replace(/(?<=\p{L})['’‘ʼ](?=\p{L})/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

interface Keyword {
  emoji: string;
  department: Department;
  exactOnly: boolean;
}

const keywords = new Map<string, Keyword>();
for (const [emoji, names, department = 'other', match] of groups) {
  const exactOnly = match === 'exact';
  for (const name of names.split('|')) {
    const phrase = normalizeWords(name);
    if (!phrase) throw new Error('Empty item catalogue alias');
    const existing = keywords.get(phrase);
    if (existing && (existing.emoji !== emoji || existing.department !== department || existing.exactOnly !== exactOnly)) {
      throw new Error(`Conflicting item catalogue alias: ${phrase}`);
    }
    keywords.set(phrase, { emoji, department, exactOnly });
  }
}

// Use lexical order for equal-specificity phrases so moving groups between modules cannot change a match.
const phrases = Array.from(keywords)
  .filter(([, keyword]) => !keyword.exactOnly)
  .map(([phrase, keyword]) => ({ phrase: ` ${phrase} `, wordCount: phrase.split(' ').length, keyword }))
  .sort((a, b) => b.wordCount - a.wordCount || b.phrase.length - a.phrase.length
    || (a.phrase < b.phrase ? -1 : a.phrase > b.phrase ? 1 : 0));

function matchKeyword(name: string) {
  const normalized = normalizeWords(name);
  const words = ` ${normalized} `;
  const keyword = keywords.get(normalized)
    ?? (normalized.includes(' ') ? phrases.find(({ phrase }) => words.includes(phrase))?.keyword : undefined);
  return { keyword, words };
}

const foodDepartments = new Set<Department>(['produce', 'butchery', 'bakery', 'dairy', 'pantry', 'frozen']);

export function suggestEmoji(name: string): string {
  return matchKeyword(name).keyword?.emoji ?? '';
}

export function suggestDepartment(name: string): Department {
  const { keyword, words } = matchKeyword(name);
  const department = keyword?.department ?? 'other';
  if (!foodDepartments.has(department)) return department;
  if (department === 'frozen' || / frozen /u.test(words)) return 'frozen';
  if (/ (?:canned|tinned|pickled|dried|sundried|dehydrated|powdered) /u.test(words)) return 'pantry';
  if (department === 'dairy' && / (?:long life|longlife|uht|shelf stable) /u.test(words)) return 'pantry';
  return department;
}
