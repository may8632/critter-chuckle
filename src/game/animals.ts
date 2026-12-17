export type AnimalId =
  | 'flamingo'
  | 'capybara'
  | 'owl'
  | 'penguin'
  | 'elephant'
  | 'chameleon'
  | 'alpaca'
  | 'otter'
  | 'sloth'
  | 'platypus'
  | 'peacock'
  | 'hedgehog'
  | 'red_panda'
  | 'koala'
  | 'meerkat';

export interface AnimalProfile {
  id: AnimalId;
  name: string;
  chineseName: string;
  imagePath: string;
  soundLabel: string;
  hint: string;
  funnySpeechCorrect: string;
  funnySpeechWrong: string;
  funFact: string;
  distractors: [string, string, string];
}

export const TITLE_BACKDROP_PATH = 'assets/images/title_bg_1795421232615.jpg';

export const ANIMALS: readonly AnimalProfile[] = [
  {
    id: 'flamingo',
    name: 'Flamingo',
    chineseName: '火烈鸟',
    imagePath: 'assets/images/animal_flamingo_1795421232303.jpg',
    soundLabel: 'Fancy Honk',
    hint: 'I turn pink from eating shrimp, and I treat standing on one leg like a daily yoga class.',
    funnySpeechCorrect: 'Spot on! Now please applaud—I am balancing on one foot here!',
    funnySpeechWrong: 'Not quite! Hint: I did not borrow these pink feathers from a feather duster.',
    funFact:
      'Flamingos are actually born grey! They turn bright pink because their shrimp-and-algae diet acts like natural food coloring.',
    distractors: ['Pelican', 'Crane', 'Ostrich'],
  },
  {
    id: 'capybara',
    name: 'Capybara',
    chineseName: '水豚',
    imagePath: 'assets/images/animal_capybara_1795421232075.jpg',
    soundLabel: 'Chill Purr-Bloop',
    hint: 'I am the world’s largest rodent, and I look remarkably dignified wearing a piece of fruit as a hat.',
    funnySpeechCorrect: 'Bravo! Care to join me in the warm pond? Bring snacks!',
    funnySpeechWrong: 'Close, friend! Though I take my tangerine-balancing reputation very seriously.',
    funFact:
      'Capybaras are so famously calm that birds, monkeys, and turtles regularly nap right on top of their backs like a furry sofa.',
    distractors: ['Beaver', 'Wombat', 'Guinea Pig'],
  },
  {
    id: 'owl',
    name: 'Barn Owl',
    chineseName: '仓鸮',
    imagePath: 'assets/images/animal_owl_1795421232324.jpg',
    soundLabel: 'Nighttime Hoo',
    hint: 'I can swivel my head nearly all the way around when someone whispers "free midnight snacks."',
    funnySpeechCorrect: 'Whoo-hoo! Look at those sharp eyes of yours!',
    funnySpeechWrong: 'Hoo? Try again! I promise I am not just a very fluffy pine cone.',
    funFact:
      'An owl’s eyes are shaped like little telescopes rather than spheres—that is why they turn their whole head instead of rolling their eyes.',
    distractors: ['Hawk', 'Puffin', 'Woodpecker'],
  },
  {
    id: 'penguin',
    name: 'Emperor Penguin',
    chineseName: '帝企鹅',
    imagePath: 'assets/images/animal_penguin_1795421232105.jpg',
    soundLabel: 'Tuxedo Waddle',
    hint: 'I wear a natural tuxedo every single day and still insist on sliding across ice on my belly.',
    funnySpeechCorrect: 'Splendid! Wait while I straighten my feathery bowtie!',
    funnySpeechWrong: 'Brrr, close! Look at these flippers—strictly built for swimming, not flying!',
    funFact:
      'Emperor penguins can hold their breath underwater for over 20 minutes and dive deeper than any other bird on Earth.',
    distractors: ['Seagull', 'Albatross', 'Duck'],
  },
  {
    id: 'elephant',
    name: 'African Elephant',
    chineseName: '非洲象',
    imagePath: 'assets/images/animal_elephant_1795421232472.jpg',
    soundLabel: 'Trumpet Mist',
    hint: 'My built-in garden hose also doubles as a snorkel and a brass trumpet.',
    funnySpeechCorrect: 'Ear-resistible guess! I will never forget your kindness!',
    funnySpeechWrong: 'Oh, my ears are burning! Take another peek at this magnificent nose!',
    funFact:
      'An elephant’s trunk has over 40,000 muscles—more than the entire human body—yet it is gentle enough to pick up a single tortilla chip.',
    distractors: ['Hippopotamus', 'Rhinoceros', 'Walrus'],
  },
  {
    id: 'chameleon',
    name: 'Chameleon',
    chineseName: '变色龙',
    imagePath: 'assets/images/animal_chameleon_1795421232440.jpg',
    soundLabel: 'Springy Tongue Pop',
    hint: 'I change outfits faster than a movie star and can look left and right at the exact same moment.',
    funnySpeechCorrect: 'Aha! You spotted me even though I wore my finest green!',
    funnySpeechWrong: 'Oops! One of my eyes was checking out lunch while you tapped that!',
    funFact:
      'A chameleon’s tongue is longer than its entire body and shoots out faster than a sports car accelerates—catching snacks in 0.07 seconds!',
    distractors: ['Iguana', 'Gecko', 'Salamander'],
  },
  {
    id: 'alpaca',
    name: 'Alpaca',
    chineseName: '羊驼',
    imagePath: 'assets/images/animal_alpaca_1795421232101.jpg',
    soundLabel: 'Fluffy Hum',
    hint: 'I have a cloud-shaped haircut, zero top front teeth, and I hum softly when I am happy.',
    funnySpeechCorrect: 'Fleece to meet you! Thank you for noticing my fabulous bangs!',
    funnySpeechWrong: 'Nope! I did not spend two hours fluffing this hairdo to be mistaken for a sheep!',
    funFact:
      'Alpacas gently hum to communicate with each other—and their fleece is warmer, lighter, and softer than sheep’s wool.',
    distractors: ['Sheep', 'Goat', 'Kangaroo'],
  },
  {
    id: 'otter',
    name: 'Sea Otter',
    chineseName: '海獭',
    imagePath: 'assets/images/animal_otter_1795421232032.jpg',
    soundLabel: 'Pebble Splash',
    hint: 'I carry a favorite lucky stone in a little skin pocket under my arm and hold hands while napping.',
    funnySpeechCorrect: 'Otterly marvelous! Here is a high-five with my wet paws!',
    funnySpeechWrong: 'Splash! Try again—this lucky river pebble says your next tap is the winner!',
    funFact:
      'Sea otters hold hands while floating asleep in the ocean so they do not drift away from their friends in the tide.',
    distractors: ['Seal', 'Platypus', 'Badger'],
  },
  {
    id: 'sloth',
    name: 'Sloth',
    chineseName: '树懒',
    imagePath: 'assets/images/animal_sloth_1795421985317.jpg',
    soundLabel: 'Sleepy Yawn',
    hint: 'I move so unhurriedly that tiny green moss treats my fur like a cozy neighborhood park.',
    funnySpeechCorrect: 'Hooray... give me five... in about ten minutes!',
    funnySpeechWrong: 'Take your time! Even I am in no rush—try another tap!',
    funFact:
      'Sloths spend nearly their whole lives hanging upside down—and their special curved claws lock onto branches so effortlessly they can nap without falling.',
    distractors: ['Koala', 'Monkey', 'Panda'],
  },
  {
    id: 'platypus',
    name: 'Platypus',
    chineseName: '鸭嘴兽',
    imagePath: 'assets/images/animal_platypus_1795421985376.jpg',
    soundLabel: 'Creek Quack-Chirp',
    hint: 'I have a duck’s bill, a beaver’s tail, webbed feet, and I somehow lay eggs even though I am a mammal.',
    funnySpeechCorrect: 'Splendid! Nature’s finest spare-parts masterpiece strikes again!',
    funnySpeechWrong: 'Not quite! Yes, I really did borrow this beak from a duck.',
    funFact:
      'When scientists in Europe first saw a platypus sketch, they were convinced someone had playfully stitched a duck beak onto a beaver!',
    distractors: ['Beaver', 'Duck', 'Muskrat'],
  },
  {
    id: 'peacock',
    name: 'Peacock',
    chineseName: '孔雀',
    imagePath: 'assets/images/animal_peacock_1795421985358.jpg',
    soundLabel: 'Royal Fanfare',
    hint: 'I carry a hundred colorful "eyes" on my tail feathers just to make sure nobody overlooks me at a garden party.',
    funnySpeechCorrect: 'Marvelous! Do admire the shimmer—I ironed every feather myself!',
    funnySpeechWrong: 'Excuse me! Look at this extravagant tail—no ordinary turkey owns this!',
    funFact:
      'A peacock’s shimmering tail feathers aren’t painted with blue or green pigment—microscopic crystal ridges bend sunlight like tiny prisms.',
    distractors: ['Pheasant', 'Turkey', 'Parrot'],
  },
  {
    id: 'hedgehog',
    name: 'Hedgehog',
    chineseName: '刺猬',
    imagePath: 'assets/images/animal_hedgehog_1795421985451.jpg',
    soundLabel: 'Sniffle Squeak',
    hint: 'I wear thousands of neat little toothpicks on my back and curl into a prickly ball when startled.',
    funnySpeechCorrect: 'Sniff-sniff, hooray! Promise I am extra gentle with my quills!',
    funnySpeechWrong: 'Ooh, careful! Not that one—look at this tiny round nose peeking out!',
    funFact:
      'Despite their prickly reputation, a baby hedgehog’s quills start out completely soft and rubbery—and an adult has around 5,000 to 7,000 spines.',
    distractors: ['Porcupine', 'Squirrel', 'Badger'],
  },
  {
    id: 'red_panda',
    name: 'Red Panda',
    chineseName: '小熊猫',
    imagePath: 'assets/images/animal_red_panda_1795422934564.jpg',
    soundLabel: 'Fluffy Squeak',
    hint: 'I wear a cozy rust-red coat, use my giant striped tail as a blanket, and snack on bamboo all afternoon.',
    funnySpeechCorrect: 'Bamboo-tiful guess! Care to borrow a spare leaf umbrella?',
    funnySpeechWrong: 'Not quite! Hint: I am much fluffier than a raccoon and twice as fond of naps!',
    funFact:
      'Red pandas were actually named "panda" nearly 50 years before giant pandas! Their thick bushy tails wrap around their noses like built-in winter scarves.',
    distractors: ['Raccoon', 'Fox', 'Ferret'],
  },
  {
    id: 'koala',
    name: 'Koala',
    chineseName: '考拉',
    imagePath: 'assets/images/animal_koala_1795422936335.jpg',
    soundLabel: 'Eucalyptus Grumble',
    hint: 'I hug sunny eucalyptus branches like oversized pillows and happily snooze up to 20 hours a day.',
    funnySpeechCorrect: 'G’day, friend! You woke me just in time for a celebratory snack!',
    funnySpeechWrong: 'Zzz... try again! Look at these extra-fluffy round ears and button nose!',
    funFact:
      'Koalas have fingerprints so uncannily similar to human fingerprints that even under a microscope they look nearly identical!',
    distractors: ['Wombat', 'Bear', 'Opossum'],
  },
  {
    id: 'meerkat',
    name: 'Meerkat',
    chineseName: '狐獴',
    imagePath: 'assets/images/animal_meerkat_1795422935492.jpg',
    soundLabel: 'Lookout Chirp',
    hint: 'I stand tall on tiptoe like a tiny neighborhood watch captain keeping an eye out for lunchtime.',
    funnySpeechCorrect: 'All clear! First-class spotting from the lookout rock!',
    funnySpeechWrong: 'False alarm! Take another look at my upright posture—strictly on sentry duty!',
    funFact:
      'Meerkats have built-in dark patches around their eyes that work just like natural sunglasses, cutting down desert glare so they can spot hawks overhead.',
    distractors: ['Mongoose', 'Prairie Dog', 'Groundhog'],
  },
];

export const ANIMAL_CHINESE_NAMES: Record<string, string> = {
  // Featured 12 animals
  Flamingo: '火烈鸟',
  Capybara: '水豚',
  'Barn Owl': '仓鸮',
  'Emperor Penguin': '帝企鹅',
  'African Elephant': '非洲象',
  Chameleon: '变色龙',
  Alpaca: '羊驼',
  'Sea Otter': '海獭',
  Sloth: '树懒',
  Platypus: '鸭嘴兽',
  Peacock: '孔雀',
  Hedgehog: '刺猬',
  'Red Panda': '小熊猫',
  Koala: '考拉',
  Meerkat: '狐獴',
  // Distractor options
  Pelican: '鹈鹕',
  Crane: '鹤',
  Ostrich: '鸵鸟',
  Beaver: '海狸',
  Wombat: '袋熊',
  'Guinea Pig': '豚鼠',
  Hawk: '鹰',
  Puffin: '海鹦',
  Woodpecker: '啄木鸟',
  Seagull: '海鸥',
  Albatross: '信天翁',
  Duck: '鸭子',
  Hippopotamus: '河马',
  Rhinoceros: '犀牛',
  Walrus: '海象',
  Iguana: '鬣蜥',
  Gecko: '壁虎',
  Salamander: '蝾螈',
  Sheep: '绵羊',
  Goat: '山羊',
  Kangaroo: '袋鼠',
  Seal: '海豹',
  Badger: '獾',
  Monkey: '猴子',
  Panda: '大熊猫',
  Muskrat: '麝鼠',
  Pheasant: '野鸡',
  Turkey: '火鸡',
  Parrot: '鹦鹉',
  Porcupine: '豪猪',
  Squirrel: '松鼠',
  Raccoon: '浣熊',
  Fox: '狐狸',
  Ferret: '雪貂',
  Bear: '熊',
  Opossum: '负鼠',
  Mongoose: '猫鼬',
  'Prairie Dog': '草原犬鼠',
  Groundhog: '土拨鼠',
};

export function getAnimalChineseName(name: string): string {
  return ANIMAL_CHINESE_NAMES[name] ?? '';
}

export const ANIMAL_BY_ID: Record<AnimalId, AnimalProfile> = ANIMALS.reduce(
  (acc, animal) => {
    acc[animal.id] = animal;
    return acc;
  },
  {} as Record<AnimalId, AnimalProfile>
);
