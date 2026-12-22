import type { CatalogueGroup } from './types.ts';

export const household: CatalogueGroup[] = [
  ['📦',
    'box|boxes|carton|cartons|packing tape|moving box|moving boxes|storage box|storage boxes|organiser|organisers|' +
    'organizer|organizers|storage basket'],
  ['🍱',
    'lunchbox|lunchboxes|lunch box|lunch boxes|food container|food containers|Tupperware|cooler bag|cooler bags|' +
    'cooler box|cooler boxes|coolbox|chilly bin|esky|bento box'],
  ['🧊', 'ice pack|ice packs|ice cube tray|ice cube trays'],
  ['🚰',
    'water bottle|water bottles|drink bottle|drink bottles|flask|flasks|thermos|vacuum flask|vacuum flasks|travel mug|' +
    'travel mugs|reusable bottle|reusable bottles|water filter|filter cartridges|Brita'],
  ['🍽️',
    'plate|plates|saucer|saucers|crockery|dinner set|dinner sets|side plate|side plates|dinner plates|paper plates|' +
    'disposable plates|party plates'],
  ['🍽️', 'dishes', 'other', 'exact'],
  ['☕',
    'mug|mugs|coffee mug|coffee mugs|tea cup|tea cups|teacup|teacups|paper cup|paper cups|disposable cups|plastic cup|' +
    'plastic cups|party cups'],
  ['☕', 'cup|cups', 'other', 'exact'],
  ['🍴',
    'cutlery|fork|forks|knife|knives|teaspoon|teaspoons|spoon|spoons|table spoon|tablespoon|tablespoons|steak knives|' +
    'steak knife|butter knife|butter knives|kitchen knife|paring knife|bread knife|cheese knife|salad servers'],
  ['🥢', 'chopstick|chopsticks'],
  ['🥛', 'drinking glass|drinking glasses|tumbler|tumblers'],
  ['🥃', 'shot glass|shot glasses'],
  ['🍺', 'beer glass|beer glasses'],
  ['🍷', 'wine glass|wine glasses|wine goblet|wine goblets'],
  ['🥂', 'champagne glass|champagne glasses'],
  ['🫙',
    'jar|jars|glass jar|glass jars|jam jar|jam jars|mason jar|mason jars|biscuit tin|biscuit tins|bread bin|bread bins|' +
    'bread box|bread boxes'],
  ['🥣', 'bowl|bowls|mixing bowl|mixing bowls|glass bowl|glass bowls|salad bowl|salad bowls|cereal bowl|cereal bowls'],
  ['🍳',
    'pot|pots|saucepan|saucepans|frying pan|frying pans|skillet|skillets|roasting pan|roasting pans|casserole dish|' +
    'casserole dishes|baking tray|baking trays|muffin tray|muffin trays|wok|woks|baking dish|pressure cooker|' +
    'potjie pot|potjie pots|Dutch oven|stockpot|cake tin|cake tins|baking tins|foil trays|aluminium trays|' +
    'aluminum trays|silicone baking mat|egg poacher'],
  ['🥄',
    'spatula|spatulas|whisk|whisks|ladle|ladles|grater|graters|peeler|peelers|colander|colanders|sieve|sieves|' +
    'chopping board|chopping boards|cutting board|cutting boards|measuring cup|measuring cups|rolling pin|rolling pins|' +
    'cookie cutter|cookie cutters|can opener|tin opener|bottle opener|corkscrew|salt shaker|pepper mill|tea strainer|tea infuser|trivet|pot stand|egg cup|' +
    'egg timer'],
  ['⚖️', 'kitchen scale|kitchen scales'],
  ['☕', 'coffee filter|coffee filters|coffee filter paper|coffee grinder'],
  ['🍽️', 'dish rack|dish drying rack|drying mat|cake stand'],
  ['🧁', 'cupcake liners|muffin cases|baking cups'],
  ['🧤', 'oven mitt|oven mitts|oven gloves|pot holder|pot holders'],
  ['✂️', 'kitchen scissors|kitchen shears'],
  ['🔌',
    'kettle|kettles|toaster|toasters|blender|blenders|food processor|food processors|microwave|microwaves|air fryer|' +
    'air fryers|airfryer|airfryers|washing machine|washing machines|dishwasher|dishwashers|tumble dryer|coffee machine|' +
    'rice cooker|slow cooker|crockpot|steam iron|fridge|refrigerator|freezer|vacuum cleaner|vacuum filter'],
  ['🔌', 'iron', 'other', 'exact'],
  ['🛁',
    'towel|towels|bath towel|bath towels|hand towel|hand towels|facecloth|facecloths|face cloth|face cloths|washcloth|' +
    'washcloths|tea towel|tea towels|dish towel|dish towels|bath mat|bath mats'],
  ['🚿', 'shower curtain|shower curtains|shower head'],
  ['🚽', 'toilet seat|toilet seats'],
  ['🧼', 'soap dispenser|soap dispensers|soap dish|soap dishes'],
  ['🛁', 'flannel', 'other', 'exact'],
  ['🛏️',
    'sheet set|bed sheet|bed sheets|fitted sheet|fitted sheets|flat sheets|pillowcase|pillowcases|pillow case|' +
    'pillow cases|pillow|pillows|duvet|duvets|duvet cover|duvet covers|blanket|blankets|throw blanket|throw blankets|' +
    'comforter|comforters|mattress protector|bed|mattress|mattress topper'],
  ['🪟', 'curtains|curtain rods|blinds'],
  ['🏠', 'rug|carpet|doormat'],
  ['🛏️', 'sheets|throws', 'other', 'exact'],
  ['🧺', 'hanger|hangers|clothes hanger|clothes hangers|coat hanger|coat hangers|ironing board|ironing board cover'],
  ['🗑️', 'dustbin|dustbins|rubbish bin|rubbish bins|trash can|trash cans|garbage can|garbage cans|pedal bin|pedal bins|bathroom bin'],
  ['🕯️', 'candle|candles|tea lights|tealights|tea light|birthday candle|birthday candles'],
  ['🎈', 'balloon|balloons|bunting|party decorations|party supplies|birthday decorations|confetti|party hats'],
  ['🧸', 'toy|toys|teddy bear|teddy bears|soft toy|soft toys|plush toy|plush toys|stuffed toy|stuffed toys|stuffed animals'],
  ['🪆', 'doll|dolls'],
  ['🦸', 'action figure|action figures'],
  ['🚗', 'toy car|toy cars'],
  ['🟢', 'toy slime|slime kit|slime kits'],
  ['🟢', 'slime', 'other', 'exact'],
  ['🧩', 'puzzle|puzzles|jigsaw puzzle|jigsaw puzzles'],
  ['🎲', 'board game|board games|boardgame|boardgames|dice set|dice sets|gaming dice'],
  ['🎲', 'dice', 'other', 'exact'],
  ['🃏', 'playing card|playing cards|deck of cards|pack of cards'],
  ['🧱', 'LEGO|DUPLO|building blocks'],
  ['🎁',
    'birthday card|birthday cards|greeting card|greeting cards|gift wrap|wrapping paper|gift bag|gift bags|gift box|' +
    'gift boxes'],
  ['🧳', 'suitcase|luggage|travel bag|passport holder|travel pillow'],
  ['☂️', 'umbrella|parasol'],
  ['⌚', 'watch', 'other', 'exact'],
  ['💍', 'jewellery|jewelry|earrings|necklace|bracelet'],
  ['💍', 'ring', 'other', 'exact'],
  ['📰', 'newspaper|newspapers|newsprint'],
  ['💐', 'flowers|bouquet|bouquets|roses|tulips|cut flowers|carnations|chrysanthemums|daisies'],
];
