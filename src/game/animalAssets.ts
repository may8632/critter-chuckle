import type { AnimalId } from './animals';
import titleBgImg from '../assets/images/title_bg_1795421232615.jpg';
import flamingoImg from '../assets/images/animal_flamingo_1795421232303.jpg';
import capybaraImg from '../assets/images/animal_capybara_1795421232075.jpg';
import owlImg from '../assets/images/animal_owl_1795421232324.jpg';
import penguinImg from '../assets/images/animal_penguin_1795421232105.jpg';
import elephantImg from '../assets/images/animal_elephant_1795421232472.jpg';
import chameleonImg from '../assets/images/animal_chameleon_1795421232440.jpg';
import alpacaImg from '../assets/images/animal_alpaca_1795421232101.jpg';
import otterImg from '../assets/images/animal_otter_1795421232032.jpg';
import slothImg from '../assets/images/animal_sloth_1795421985317.jpg';
import platypusImg from '../assets/images/animal_platypus_1795421985376.jpg';
import peacockImg from '../assets/images/animal_peacock_1795421985358.jpg';
import hedgehogImg from '../assets/images/animal_hedgehog_1795421985451.jpg';
import redPandaImg from '../assets/images/animal_red_panda_1795422934564.jpg';
import koalaImg from '../assets/images/animal_koala_1795422936335.jpg';
import meerkatImg from '../assets/images/animal_meerkat_1795422935492.jpg';

export const TITLE_BACKDROP_SRC: string = titleBgImg;

export const ANIMAL_IMAGE_MAP: Record<AnimalId, string> = {
  flamingo: flamingoImg,
  capybara: capybaraImg,
  owl: owlImg,
  penguin: penguinImg,
  elephant: elephantImg,
  chameleon: chameleonImg,
  alpaca: alpacaImg,
  otter: otterImg,
  sloth: slothImg,
  platypus: platypusImg,
  peacock: peacockImg,
  hedgehog: hedgehogImg,
  red_panda: redPandaImg,
  koala: koalaImg,
  meerkat: meerkatImg,
};

export function getAnimalImageSrc(animalId: AnimalId): string {
  return ANIMAL_IMAGE_MAP[animalId];
}
