import { babyPets } from './catalogue/baby-pets.ts';
import { bakery } from './catalogue/bakery.ts';
import { beverages } from './catalogue/beverages.ts';
import { chilled } from './catalogue/chilled.ts';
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
  produce, meat, seafood, bakery, dairy, chilled, frozen, pantry, snacks, beverages, cleaning,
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

const frozenQualifier = / frozen /u;
const pantryQualifier = / (?:canned|tinned|pickled|dried|sundried|dehydrated|powdered|long life|longlife|uht|shelf stable) /u;
const storageSuffix = new RegExp(`(?:${frozenQualifier.source}|${pantryQualifier.source})$`, 'u');
const productHead = / (?:jam|yoghurts?|yogurts?|milk|tea|shampoo|crisps|vinegar|stock|sauce|juices?|flour) $/u;
const meatAlternativeQualifier = / (?:meat free|plant based|vegan|vegetarian|quorn|frys|beyond meat|impossible foods) /u;
const meatAlternativeHead = / (mince|burgers?|patty|patties|sausages?|nuggets?|schnitzels?) $/u;

function matchCompound(words: string): Keyword | undefined {
  // Keep storage qualifiers for department selection, but look for the product before a trailing qualifier.
  const product = words.replace(storageSuffix, ' ');
  const meatAlternative = meatAlternativeQualifier.test(product);
  const alternativeHead = meatAlternative && meatAlternativeHead.exec(product);
  if (alternativeHead) return keywords.get(`meat free ${alternativeHead[1]}`);
  const petTreat = / (dog|cat|pet) .+ (treats?) $/u.exec(product);
  if (petTreat) return keywords.get(`${petTreat[1]} ${petTreat[2]}`);
  // Prefer a known product ending for these families, including specific phrases such as coconut milk.
  if (productHead.test(product)) return phrases.find(({ phrase }) => product.endsWith(phrase))?.keyword;
  const keyword = phrases.find(({ phrase }) => words.includes(phrase))?.keyword;
  if (meatAlternative && keyword?.department === 'butchery') return keywords.get('meat free');
  return keyword;
}

function matchKeyword(name: string) {
  const normalized = normalizeWords(name);
  const words = ` ${normalized} `;
  const keyword = keywords.get(normalized) ?? (normalized.includes(' ') ? matchCompound(words) : undefined);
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
  if (frozenQualifier.test(words)) return 'frozen';
  if (pantryQualifier.test(words)) return 'pantry';
  return department;
}
