import type { CatalogueGroup } from './types.ts';

export const cleaning: CatalogueGroup[] = [
  ['🧼',
    'dishwasher tablet|dishwasher tablets|dishwashing tablet|dishwashing tablets|dishwasher pod|dishwasher pods|' +
    'dishwashing pod|dishwashing pods|dishwasher capsule|dishwasher capsules|dishwashing capsule|dishwashing capsules|' +
    'dishwasher powder|dishwashing powder|dishwasher gel|dishwasher salt|dishwasher rinse aid|rinse aid|' +
    'dishwasher cleaner|Finish tablet|Finish tablets|Finish Quantum|Finish rinse aid|Fairy Platinum|' +
    'Cascade dishwasher pods|Finish All in One', 'cleaning'],
  ['🧼', 'Finish', 'cleaning', 'exact'],
  ['🧼',
    'dish soap|dishwashing soap|dishwashing liquid|dish washing liquid|washing up liquid|washingup liquid|' +
    'dishwashing gel|dish soap bar|Sunlight liquid|Sunlight dishwashing|Fairy liquid|Dawn dish soap', 'cleaning'],
  ['🧼', 'Sunlight', 'cleaning', 'exact'],
  ['🧼',
    'laundry soap|laundry bar|laundry bars|washing soap|Sunlight soap|Sunlight bar|Sunlight laundry bar|Woolite|Biotex', 'cleaning'],
  ['🧼',
    'washing powder|washing liquid|laundry liquid|laundry powder|laundry pod|laundry pods|laundry detergent|' +
    'laundry gel|liquid detergent|detergent capsule|detergent capsules|detergent pod|detergent pods|washing capsule|' +
    'washing capsules|washing machine cleaner|stain remover|colour catcher|colour catchers|color catcher|' +
    'color catchers|laundry starch|whitening powder|Omo|Skip Auto|Skip washing powder|Ariel laundry detergent|' +
    'Surf washing powder|MAQ washing powder|Tide detergent|Persil detergent|Vanish stain remover', 'cleaning'],
  ['🧼', 'Skip|Ariel|Surf|MAQ|Tide|Persil|Vanish', 'cleaning', 'exact'],
  ['🧴', 'detergent|fabric softener|fabric conditioner|Sta-Soft|Stasoft|Comfort fabric softener|Softlan|Downy', 'cleaning'],
  ['🧴', 'Comfort', 'cleaning', 'exact'],
  ['🧴',
    'bleach|disinfectant|disinfectant spray|Pine Gel|Dettol disinfectant|Savlon disinfectant|Lysol disinfectant|' +
    'Clorox bleach|Jik|Domestos|Milton|Steri Nappi', 'cleaning'],
  ['🧴', 'Lysol|Savlon|Dettol|Detol', 'cleaning', 'exact'],
  ['🧽',
    'sponge|sponges|cleaner|scourer|scourers|pot scourer|pot scourers|steel wool|dish brush|dish brushes|' +
    'cleaning wipes|disinfectant wipes|cream cleaner|all purpose cleaner|multipurpose cleaner|multi purpose cleaner|' +
    'surface cleaner|degreaser|Handy Andy|Handyandy|Cif cream|Jif cream|Chemico|Mr Muscle cleaner|' +
    'Mr Muscle oven cleaner|Mr Clean cleaner|Method cleaner', 'cleaning'],
  ['🧽', 'Cif|Jif|Mr Muscle|Mr Clean', 'cleaning', 'exact'],
  ['🧽',
    'oven cleaner|hob cleaner|stove cleaner|stainless steel cleaner|kitchen cleaner|bathroom cleaner|descaler|limescale remover|' +
    'mould remover|mold remover|drain cleaner|drain unblocker|glass cleaner|window cleaner|floor cleaner|tile cleaner|' +
    'carpet cleaner|carpet shampoo|Windolene|Windowlene|Windex', 'cleaning'],
  ['🚽', 'toilet cleaner|toilet gel|toilet block|toilet blocks|rim block|rim blocks|toilet duck|Harpic|toilet descaler', 'cleaning'],
  ['🧴',
    'furniture polish|floor polish|metal polish|silver polish|shoe polish|wood polish|shoe cream|Mr Min|' +
    'Cobra floor polish|Pledge furniture polish|Brasso|Silvo', 'cleaning'],
  ['🧴', 'Cobra|Pledge', 'cleaning', 'exact'],
  ['🧽',
    'dishcloth|dishcloths|dish cloth|dish cloths|cleaning cloth|cleaning cloths|microfibre cloth|microfibre cloths|' +
    'microfiber cloth|microfiber cloths|chamois|paper cleaning wipes|scouring pad|scouring pads|' +
    'floor cloth|polishing cloth|shoe brush', 'cleaning'],
  ['🧹',
    'broom|brooms|mop|mops|mop head|mop heads|mop refill|mop refills|scrub brush|scrubbing brush|feather duster|' +
    'dustpan|dust pan|duster|squeegee|squeegees|vacuum bags|vacuum bag', 'cleaning'],
  ['🚽', 'toilet brush|toilet brushes', 'cleaning'],
  ['🧤', 'rubber gloves|cleaning gloves|washing up gloves|dishwashing gloves', 'cleaning'],
  ['🧺',
    'clothes peg|clothes pegs|clothespin|clothespins|laundry basket|laundry baskets|washing line|clothesline|' +
    'washing basket|drying rack|laundry bag', 'cleaning'],
  ['🪣', 'bucket|buckets', 'cleaning'],
  ['🧻',
    'paper towel|paper towels|kitchen roll|kitchen rolls|kitchen towel roll|toilet paper|toilet roll|toilet rolls|' +
    'loo paper|loo roll|loo rolls|bathroom tissue|bathroom tissues|Baby Soft|Twinsaver|Carlton kitchen towel|' +
    'Dinu paper towels', 'cleaning'],
  ['🧻', 'Dinu', 'cleaning', 'exact'],
  ['🗑️',
    'bin bag|bin bags|bin liner|bin liners|refuse bag|refuse bags|garbage bag|garbage bags|rubbish bag|rubbish bags|' +
    'trash bag|trash bags|refuse sack|refuse sacks|dustbin bag|dustbin bags|garbage sack|garbage sacks|black bags', 'cleaning'],
  ['🧴',
    'air freshener|air fresheners|room spray|reed diffuser|room diffuser|incense|car air freshener|car air fresheners|' +
    'car freshener|car fresheners|fabric refresher', 'cleaning'],
  ['🧴', 'Glade', 'cleaning', 'exact'],
  ['🪰',
    'fly spray|insect spray|mosquito coil|mosquito coils|mosquito mat|mosquito mats|flypaper|fly paper|fly trap|' +
    'fly traps|ant trap|ant traps|cockroach trap|cockroach traps|roach traps|Doom insect spray|Raid fly spray|Baygon|' +
    'Mortein|fly swatter|ant poison|cockroach bait|rat traps|mouse traps', 'cleaning'],
  ['🧴', 'surgical spirits|methylated spirits|metho|washing soda|soda crystals|borax', 'cleaning'],
  ['🪰', 'Doom|Raid', 'cleaning', 'exact'],
  ['📦',
    'cling wrap|cling film|plastic wrap|aluminium foil|aluminum foil|tin foil|tinfoil|greaseproof paper|baking paper|' +
    'parchment paper|wax paper|waxed paper|ziplock bag|ziplock bags|zip lock bags|freezer bag|freezer bags|' +
    'sandwich bag|sandwich bags|resealable bag|resealable bags|Glad bags|Glad Wrap|Saran Wrap|Ziploc|Ziplock', 'cleaning'],
  ['🧻', 'serviette|serviettes|napkin|napkins|paper napkin|paper napkins|paper serviettes', 'cleaning'],
];
