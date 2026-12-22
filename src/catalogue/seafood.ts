import type { CatalogueGroup } from './types.ts';

export const seafood: CatalogueGroup[] = [
  ['🐟',
    'fish|salmon|tuna|sardine|sardines|hake|trout|cod|pilchard|pilchards|anchovy|anchovies|mackerel|tilapia|snoek|' +
    'kingklip|king klip|yellowtail|kabeljou|kob|geelbek|Cape salmon|Cape bream|red roman|steenbras|dorado|mahi mahi|' +
    'haddock|pollock|halibut|flounder|barramundi|snapper|basa|pangasius|swordfish|marlin|red snapper|sea bass|' +
    'sea bream|herring|kipper|kippers|smoked fish|smoked snoek|crumbed fish|battered fish|tuna steak|fish fillet|' +
    'fish fillets|vis', 'butchery'],
  ['🍤', 'prawn|prawns|shrimp|shrimps|scampi|langoustine|langoustines|prawn tails', 'butchery'],
  ['🦪', 'mussel|mussels|oyster|oysters|clam|clams|cockle|cockles|scallop|scallops|abalone|perlemoen', 'butchery'],
  ['🦀', 'crab|crabs|crabstick|crabsticks|crab stick|crab sticks|surimi|imitation crab|crab meat', 'butchery'],
  ['🦞', 'lobster|lobsters|crayfish|crawfish|crayfish tails|lobster tails', 'butchery'],
  ['🦑', 'calamari|squid|cuttlefish', 'butchery'],
  ['🐙', 'octopus', 'butchery'],
  ['🐟', 'seafood mix|marinara mix|mixed seafood|seafood', 'butchery'],
  ['🐟', 'fish roe|salmon roe|caviar|bottarga', 'butchery'],
  ['🐟', 'tuna in brine|tuna in oil|pilchards in tomato sauce|sardines in tomato sauce', 'pantry'],
  ['🐟', 'sole', 'butchery', 'exact'],
  ['🐟', 'lemon sole|Dover sole|sole fillet|sole fillets', 'butchery'],
];
