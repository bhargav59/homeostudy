/**
 * Combines all Boericke's Materia Medica parts into a single array.
 */
export type { BoerickeRemedy } from './boericke-part1';
import { boerickeRemediesPart1 } from './boericke-part1';
import { boerickeRemediesPart2 } from './boericke-part2';
import { boerickeRemediesPart3 } from './boericke-part3';
import { boerickeRemediesPart4 } from './boericke-part4';

export const boerickeRemedies = [
  ...boerickeRemediesPart1,
  ...boerickeRemediesPart2,
  ...boerickeRemediesPart3,
  ...boerickeRemediesPart4,
];
