/**
 * Repertorization scoring engine.
 *
 * Three methods:
 * 1. Sum of Degrees: sum all remedy grades across selected rubrics
 * 2. Sum of Symptoms: count how many rubrics each remedy appears in
 * 3. Eliminatory (Kent's Method): only consider remedies that appear in all
 *    eliminatory rubrics, then rank by sum of degrees
 */

export interface SessionRubricInput {
  rubricId: number;
  intensity: number;       // 1-3, multiplier for scoring
  isEliminatory: boolean;
}

export interface RubricRemedyGrade {
  rubricId: number;
  remedyId: number;
  remedyAbbr: string;
  grade: number;           // 1-3
}

export interface RepertorizationResult {
  remedyId: number;
  remedyAbbr: string;
  totalScore: number;
  symptomCount: number;    // how many rubrics the remedy appears in
  grades: { rubricId: number; grade: number }[];
}

/**
 * Sum of Degrees: each remedy's score = sum of (grade * intensity) across rubrics.
 */
export function sumOfDegrees(
  rubrics: SessionRubricInput[],
  rubricRemedies: RubricRemedyGrade[]
): RepertorizationResult[] {
  const remedyMap = new Map<number, RepertorizationResult>();

  for (const rg of rubricRemedies) {
    const rubric = rubrics.find((r) => r.rubricId === rg.rubricId);
    if (!rubric) continue;

    let result = remedyMap.get(rg.remedyId);
    if (!result) {
      result = {
        remedyId: rg.remedyId,
        remedyAbbr: rg.remedyAbbr,
        totalScore: 0,
        symptomCount: 0,
        grades: [],
      };
      remedyMap.set(rg.remedyId, result);
    }

    result.totalScore += rg.grade * rubric.intensity;
    result.symptomCount += 1;
    result.grades.push({ rubricId: rg.rubricId, grade: rg.grade });
  }

  return Array.from(remedyMap.values()).sort(
    (a, b) => b.totalScore - a.totalScore || b.symptomCount - a.symptomCount
  );
}

/**
 * Sum of Symptoms: each remedy's score = number of rubrics it appears in
 * (weighted by intensity).
 */
export function sumOfSymptoms(
  rubrics: SessionRubricInput[],
  rubricRemedies: RubricRemedyGrade[]
): RepertorizationResult[] {
  const remedyMap = new Map<number, RepertorizationResult>();

  for (const rg of rubricRemedies) {
    const rubric = rubrics.find((r) => r.rubricId === rg.rubricId);
    if (!rubric) continue;

    let result = remedyMap.get(rg.remedyId);
    if (!result) {
      result = {
        remedyId: rg.remedyId,
        remedyAbbr: rg.remedyAbbr,
        totalScore: 0,
        symptomCount: 0,
        grades: [],
      };
      remedyMap.set(rg.remedyId, result);
    }

    result.totalScore += rubric.intensity;
    result.symptomCount += 1;
    result.grades.push({ rubricId: rg.rubricId, grade: rg.grade });
  }

  return Array.from(remedyMap.values()).sort(
    (a, b) => b.totalScore - a.totalScore || b.symptomCount - a.symptomCount
  );
}

/**
 * Eliminatory (Kent's Method): only keep remedies that appear in ALL
 * eliminatory rubrics, then rank by sum of degrees for the full set.
 */
export function eliminatory(
  rubrics: SessionRubricInput[],
  rubricRemedies: RubricRemedyGrade[]
): RepertorizationResult[] {
  const eliminatoryRubricIds = rubrics
    .filter((r) => r.isEliminatory)
    .map((r) => r.rubricId);

  // First, figure out which remedies survive elimination
  let survivingRemedyIds: Set<number> | null = null;

  if (eliminatoryRubricIds.length > 0) {
    for (const rubricId of eliminatoryRubricIds) {
      const remediesInRubric = new Set(
        rubricRemedies
          .filter((rg) => rg.rubricId === rubricId)
          .map((rg) => rg.remedyId)
      );

      if (survivingRemedyIds === null) {
        survivingRemedyIds = remediesInRubric;
      } else {
        survivingRemedyIds = new Set(
          Array.from(survivingRemedyIds as Set<number>).filter((id) => remediesInRubric.has(id))
        );
      }
    }
  }

  // If no eliminatory rubrics, all remedies survive
  if (survivingRemedyIds === null) {
    return sumOfDegrees(rubrics, rubricRemedies);
  }

  // Filter to surviving remedies and score by sum of degrees
  const filtered = rubricRemedies.filter((rg) =>
    survivingRemedyIds!.has(rg.remedyId)
  );

  return sumOfDegrees(rubrics, filtered);
}

/**
 * Run repertorization with the specified method.
 */
export function runRepertorization(
  method: 'sum_of_degrees' | 'sum_of_symptoms' | 'eliminatory',
  rubrics: SessionRubricInput[],
  rubricRemedies: RubricRemedyGrade[]
): RepertorizationResult[] {
  switch (method) {
    case 'sum_of_degrees':
      return sumOfDegrees(rubrics, rubricRemedies);
    case 'sum_of_symptoms':
      return sumOfSymptoms(rubrics, rubricRemedies);
    case 'eliminatory':
      return eliminatory(rubrics, rubricRemedies);
    default:
      return sumOfDegrees(rubrics, rubricRemedies);
  }
}
