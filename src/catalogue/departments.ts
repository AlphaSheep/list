export const departments = {
  butchery: 'Meat and seafood',
  bakery: 'Bakery',
  dairy: 'Dairy and eggs',
  produce: 'Fresh produce',
  cleaning: 'Laundry and cleaning',
  frozen: 'Frozen food',
  pantry: 'Pantry',
  personal: 'Personal care',
  other: 'Other',
} as const;

export type Department = keyof typeof departments;
