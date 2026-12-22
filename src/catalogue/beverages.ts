import type { CatalogueGroup } from './types.ts';

export const beverages: CatalogueGroup[] = [
  ['🧃',
    'juice|juices|orange juice|apple juice|grape juice|cranberry juice|tomato juice|smoothie|smoothies|cordial|' +
    'squash concentrate|juice concentrate|fruit squash|sparkling juice|rose’s cordial|Oros|Ribena|Mazoe|Liqui-Fruit|' +
    'Liquifruit|Ceres juice|Fruitree|Appletiser|Grapetiser', 'pantry'],
  ['🧃', 'Ceres', 'pantry', 'exact'],
  ['🍋', 'lemon juice|lime juice', 'pantry'],
  ['🫖',
    'tea|rooibos|teabag|teabags|tea bag|tea bags|matcha|honeybush|green tea|black tea|herbal tea|iced tea|ice tea|' +
    'chamomile tea|peppermint tea|Earl Grey|Five Roses|Freshpak|Tetley|Glen Tea|loose leaf tea|chai latte', 'pantry'],
  ['🫖', 'Joko', 'pantry', 'exact'],
  ['☕',
    'coffee|espresso|cappuccino|decaf|coffee beans|ground coffee|filter coffee|instant coffee|coffee pod|coffee pods|' +
    'coffee capsule|coffee capsules|coffee sachet|coffee sachets|Ricoffy|Nescafé|Nespresso|Douwe Egberts|Jacobs coffee|' +
    'Frisco coffee|chicory coffee|Jacobs Krönung', 'pantry'],
  ['☕', 'Jacobs|Frisco', 'pantry', 'exact'],
  ['☕', 'hot chocolate|drinking chocolate|malt drink|malted milk|Milo drink|Nesquik|Horlicks|Ovaltine', 'pantry'],
  ['☕', 'Milo', 'pantry', 'exact'],
  ['💧',
    'water|sparkling water|still water|mineral water|flavoured water|flavored water|bottled water|seltzer|' +
    'coconut water|Valpré|aQuellé', 'pantry'],
  ['🥤',
    'cola|soda|fizzy drink|fizzy drinks|soft drink|soft drinks|cooldrink|cooldrinks|cool drink|cool drinks|cold drink|' +
    'cold drinks|7up|7 up|Sprite|Fanta|Coke|Coca-Cola|Pepsi|cream soda|creme soda|creamsoda|orange soda|lime soda|' +
    'ginger beer|ginger ale|tonic water|soda water|club soda|root beer|lemonade|energy drink|energy drinks|' +
    'sports drink|sports drinks|isotonic drink|electrolyte drink|Energade|Powerade|Game sports drink|' +
    'Game isotonic drink|Stoney ginger beer|Schweppes|Iron Brew|Sparletta|Twizza|Jive soft drink|kombucha|mageu|mahewu|' +
    'maheu|magou|kefir water|Red Bull|Dragon Energy|Switch Energy|Fitch & Leedes', 'pantry'],
  ['🥤', 'pop|Jive|Stoney|Monster', 'pantry', 'exact'],
  ['🍷',
    'wine|wines|sherry|port wine|pinotage|sauvignon blanc|cabernet sauvignon|merlot|chardonnay|rosé wine|chenin blanc|' +
    'pinot noir|shiraz|red wine|white wine', 'pantry'],
  ['🍺',
    'beer|beers|lager|stout|hard cider|apple cider|pear cider|dry cider|ale|pilsner|pilsener|IPA|pale ale|craft beer|' +
    'alcohol free beer', 'pantry'],
  ['🍺', 'cider', 'pantry', 'exact'],
  ['🥂', 'champagne|prosecco|sparkling wine|Cap Classique|MCC wine|cava', 'pantry'],
  ['🥃', 'whisky|whiskey|brandy|gin|rum|vodka|tequila|liqueur|liqueurs|bourbon|cognac|cream liqueur|triple sec|Amarula', 'pantry'],
];
