// ============================================================
// Reference Database Types
// ============================================================

export interface Remedy {
  id: number;
  abbr: string;
  name: string;
  common_name: string | null;
  kingdom: string | null;
  miasm: string | null;
}

export interface Author {
  id: number;
  name: string;
  death_year: number | null;
  is_public_domain: number;
}

export interface MMBook {
  id: number;
  title: string;
  author_id: number;
  abbreviation: string | null;
  category: string | null;
  volume: number | null;
  is_public_domain: number;
}

export interface MMEntry {
  id: number;
  book_id: number;
  remedy_id: number;
  content: string;
  sort_order: number;
}

export interface MMSection {
  id: number;
  entry_id: number;
  section_name: string;
  content: string;
  sort_order: number;
}

export interface Repertory {
  id: number;
  title: string;
  author_id: number;
  abbreviation: string | null;
  is_public_domain: number;
}

export interface RepChapter {
  id: number;
  repertory_id: number;
  name: string;
  sort_order: number;
}

export interface RepRubric {
  id: number;
  repertory_id: number;
  chapter_id: number;
  parent_id: number | null;
  name: string;
  full_path: string;
  depth: number;
  remedy_count: number;
  sort_order: number;
}

export interface RepRubricRemedy {
  id: number;
  rubric_id: number;
  remedy_id: number;
  grade: number; // 1=plain, 2=italic, 3=bold, 4=bold-italic
  is_verified: number;
  author_note: string | null;
}

export interface Keynote {
  id: number;
  remedy_id: number;
  source_book_id: number | null;
  keynote_text: string;
  category: string | null;
  sort_order: number;
}

export interface RemedyRelationship {
  id: number;
  remedy_id: number;
  related_id: number;
  relationship: string;
  source: string | null;
  notes: string | null;
}

export interface ReckewegRemedy {
  id: number;
  code: string;
  name: string;
  indication: string;
  description: string | null;
  composition: string;
  dosage: string | null;
  contraindications: string | null;
  side_effects: string | null;
  notes: string | null;
}

export interface ReckewegIngredient {
  id: number;
  reckeweg_id: number;
  remedy_id: number | null;
  ingredient_name: string;
  potency: string | null;
  sort_order: number;
}

export interface ClinicalTip {
  id: number;
  remedy_id: number;
  condition: string | null;
  tip_text: string;
  source: string | null;
  sort_order: number;
}

export interface TissueSalt {
  id: number;
  number: number;
  abbr: string;
  name: string;
  common_name: string | null;
  remedy_id: number | null;
  description: string | null;
  indications: string | null;
  modalities: string | null;
  tissue_affinity: string | null;
}

export interface BachFlower {
  id: number;
  number: number | null;
  name: string;
  latin_name: string | null;
  group_name: string | null;
  description: string;
  positive_state: string | null;
  indications: string | null;
}

// ============================================================
// User Database Types
// ============================================================

export interface Patient {
  id: number;
  name: string;
  age: number | null;
  gender: string | null;
  contact: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Case {
  id: number;
  patient_id: number;
  title: string | null;
  chief_complaint: string;
  history: string | null;
  observations: string | null;
  analysis: string | null;
  status: string;
  // Physical Generals
  thermal: string | null;
  thirst: string | null;
  appetite: string | null;
  sleep_pattern: string | null;
  perspiration: string | null;
  desires: string | null;
  aversions: string | null;
  // Mental/Emotional
  mental_state: string | null;
  fears: string | null;
  mood: string | null;
  // Timestamps
  created_at: string;
  updated_at: string;
}

export interface CaseSymptom {
  id: number;
  case_id: number;
  rubric_id: number | null;
  symptom_text: string;
  intensity: number;
  is_characteristic: number;
  category: string | null;
  sort_order: number;
  created_at: string;
}

export interface Prescription {
  id: number;
  case_id: number;
  remedy_abbr: string;
  potency: string | null;
  dosage: string | null;
  frequency: string | null;
  instructions: string | null;
  prescribed_at: string;
}

export interface FollowUp {
  id: number;
  case_id: number;
  date: string;
  response: string | null;
  notes: string | null;
  next_action: string | null;
}

export interface RepertorizationSession {
  id: number;
  case_id: number | null;
  title: string | null;
  method: string;
  repertory_ids: string | null; // JSON array
  created_at: string;
  updated_at: string;
}

export interface RepSessionRubric {
  id: number;
  session_id: number;
  rubric_id: number;
  rubric_path: string;
  intensity: number;
  is_eliminatory: number;
  sort_order: number;
}

export interface Bookmark {
  id: number;
  target_type: string;
  target_id: number;
  label: string | null;
  created_at: string;
}

export interface Note {
  id: number;
  target_type: string;
  target_id: number;
  title: string | null;
  note_text: string;
  category: string | null;
  pinned: number;
  created_at: string;
  updated_at: string;
}

export interface UserPreference {
  key: string;
  value: string;
}

// ============================================================
// Utility Types
// ============================================================

export type RemedyGrade = 1 | 2 | 3 | 4;

export type RelationshipType =
  | 'complementary'
  | 'inimical'
  | 'antidote'
  | 'follows_well'
  | 'followed_well_by'
  | 'compare'
  | 'similar'
  | 'acute_of'
  | 'chronic_of'
  | 'collateral';

export type CaseStatus = 'active' | 'follow_up' | 'closed';

export type RepertorizationMethod =
  | 'sum_of_degrees'
  | 'sum_of_symptoms'
  | 'eliminatory';
