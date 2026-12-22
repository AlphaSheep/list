import type { CatalogueGroup } from './types.ts';

export const meat: CatalogueGroup[] = [
  ['🍗',
    'chicken|poultry|drumstick|drumsticks|sosatie|sosaties|quail|guinea fowl|chicken wings|chicken thighs|' +
    'chicken livers|giblets|gizzard|gizzards|hoender|hoenderlewers|chicken feet|chicken necks|chicken walkie talkies|' +
    'walkie talkies chicken', 'butchery'],
  ['🦆', 'duck|duck breast', 'butchery'],
  ['🦃', 'turkey|turkey wings|ground turkey|kalkoen', 'butchery'],
  ['🥩',
    'meat|beef|steak|steaks|mince|minced meat|ground meat|lamb|pork|chop|chops|venison|mutton|ostrich|rump|sirloin|' +
    'ribeye|rib eye|T bone|tbone|topside|silverside|brisket|ribs|short ribs|oxtail|ox tail|shin|soup bones|' +
    'marrow bones|stewing meat|stewing beef|lamb shank|lamb shanks|leg of lamb|lamb neck|pork belly|pork hock|ham hock|' +
    'pork fillet|beef chuck|chuck steak|escalope|escalopes|schnitzel|schnitzels|espetada|espetadas|offal|tripe|liver|' +
    'beef kidneys|lamb kidneys|ox kidney|skilpadjies|kebab|kebabs|kofta|koftas|meatball|meatballs|frikkadel|frikkadels|' +
    'braai pack|meat pack|veal|ground beef|ground pork|maalvleis|steak mince|vleis|beesvleis|skaapvleis|' +
    "varkvleis|mogodu|ox tongue|cow heels|pig's trotters|pork trotters", 'butchery'],
  ['🥓',
    'bacon|ham|ham steak|prosciutto|pancetta|salami|polony|palony|luncheon meat|gammon|kassler|kasseler|Eisbein|spek|' +
    'pastrami|corned beef|corned meat|pork rashers', 'butchery'],
  ['🌭',
    'sausage|sausages|wors|boerewors|vienna sausage|vienna sausages|viennas|frankfurter|frankfurters|chorizo|chipolata|' +
    'chipolatas|cervelat|Russians|Russian sausage|Russian sausages|cheese Russian|cheese Russians|cheese griller|' +
    'cheese grillers|pork bangers|bangers|braai wors|braaiwors|cabanossi|kabanos|hot dog|hot dogs|hotdog|hotdogs|' +
    'hot dog sausage|hot dog sausages', 'butchery'],
  ['🍔', 'burger|burgers|patty|patties|burger patty|burger patties|boerewors patty|boerewors patties', 'butchery'],
  ['🥩',
    'biltong|droëwors|droë wors|dry wors|drywors|stokkies|chilli bites|chili bites|snapsticks|snap sticks|beef jerky|' +
    'jerky|biltong powder|biltong spread', 'pantry'],
  ['🍗', 'wings|thighs', 'butchery', 'exact'],
  ['🥓', 'hock', 'butchery', 'exact'],
  ['🌭', 'grillers|Vienna', 'butchery', 'exact'],
];
