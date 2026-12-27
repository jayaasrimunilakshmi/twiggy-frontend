import {
  ALLERGEN_SAFETY_DISCLAIMER,
  TRACKED_ALLERGENS,
  UNTRACKED_ALLERGEN_KEYWORDS,
} from './constants.js';
import type { AllergenMetadataStatus, UserDiet, VegType } from './schemas.js';

const TRACKED_SET = new Set<string>(TRACKED_ALLERGENS);

export function normalizeAllergens(allergens: readonly string[]): string[] {
  const unique = new Set<string>();
  for (const raw of allergens) {
    const normalized = raw.trim().toLowerCase();
    if (normalized.length > 0) {
      unique.add(normalized);
    }
  }
  return Array.from(unique).sort();
}

export function isTrackedAllergen(allergen: string): boolean {
  return TRACKED_SET.has(allergen.trim().toLowerCase());
}

export function findUntrackedAllergens(allergens: readonly string[]): string[] {
  return normalizeAllergens(allergens).filter((a) => !TRACKED_SET.has(a));
}

export function extractUntrackedAllergensFromText(text: string): string[] {
  const lower = text.toLowerCase();
  const matched = new Set<string>();
  for (const keyword of UNTRACKED_ALLERGEN_KEYWORDS) {
    const regex = new RegExp(`\\b${keyword}\\b`, 'i');
    if (regex.test(lower)) {
      matched.add(keyword);
    }
  }
  return Array.from(matched).sort();
}

export interface DishSafetyInput {
  name: string;
  vegType: VegType;
  jainFriendly: boolean;
  allergens: readonly string[];
  ingredientsAvailable: boolean;
  allergenMetadataStatus: AllergenMetadataStatus;
}

export function isDishDietCompatible(
  dish: Pick<DishSafetyInput, 'vegType' | 'jainFriendly'>,
  diet: UserDiet | null | undefined,
): boolean {
  if (!diet || diet === 'nonveg') {
    return true;
  }
  if (diet === 'veg') {
    return dish.vegType === 'veg';
  }
  if (diet === 'jain') {
    return dish.vegType === 'veg' && dish.jainFriendly === true;
  }
  return false;
}

export interface DishAllergenEvaluation {
  safeToRecommendOrOrder: boolean;
  reasonCode: 'ALLERGEN_CONFLICT' | 'ALLERGEN_UNCERTAIN' | null;
  matchedTrackedAllergens: string[];
  uncertainAllergens: string[];
  disclaimer: string;
}

/**
 * Conservative allergen safety evaluation:
 * - Any declared allergen overlap triggers `ALLERGEN_CONFLICT`.
 * - Any required allergen outside the 7 dataset-tracked tags when `ingredientsAvailable === false`
 *   (or status !== `VERIFIED_FULL`) triggers `ALLERGEN_UNCERTAIN` (safe refusal).
 * - Empty `allergens: []` NEVER asserts allergen-free when ingredients are unknown.
 */
export function evaluateDishAllergenSafety(
  dish: DishSafetyInput,
  requiredExcludedAllergens: readonly string[],
): DishAllergenEvaluation {
  const excluded = normalizeAllergens(requiredExcludedAllergens);
  if (excluded.length === 0) {
    return {
      safeToRecommendOrOrder: true,
      reasonCode: null,
      matchedTrackedAllergens: [],
      uncertainAllergens: [],
      disclaimer: dish.ingredientsAvailable ? '' : ALLERGEN_SAFETY_DISCLAIMER,
    };
  }

  const dishAllergens = new Set(normalizeAllergens(dish.allergens));
  const matchedTrackedAllergens = excluded.filter((a) => dishAllergens.has(a));
  if (matchedTrackedAllergens.length > 0) {
    return {
      safeToRecommendOrOrder: false,
      reasonCode: 'ALLERGEN_CONFLICT',
      matchedTrackedAllergens,
      uncertainAllergens: [],
      disclaimer: ALLERGEN_SAFETY_DISCLAIMER,
    };
  }

  const metadataIncomplete =
    !dish.ingredientsAvailable || dish.allergenMetadataStatus !== 'VERIFIED_FULL';
  const untracked = excluded.filter((a) => !TRACKED_SET.has(a));

  if (metadataIncomplete && untracked.length > 0) {
    return {
      safeToRecommendOrOrder: false,
      reasonCode: 'ALLERGEN_UNCERTAIN',
      matchedTrackedAllergens: [],
      uncertainAllergens: untracked,
      disclaimer: ALLERGEN_SAFETY_DISCLAIMER,
    };
  }

  // Secondary keyword guard for dishes whose name directly implies an untracked allergen (e.g. Fish Fry)
  if (metadataIncomplete) {
    const nameLower = dish.name.toLowerCase();
    for (const allergen of excluded) {
      if (new RegExp(`\\b${allergen.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(nameLower)) {
        return {
          safeToRecommendOrOrder: false,
          reasonCode: 'ALLERGEN_UNCERTAIN',
          matchedTrackedAllergens: [],
          uncertainAllergens: [allergen],
          disclaimer: ALLERGEN_SAFETY_DISCLAIMER,
        };
      }
    }
  }

  return {
    safeToRecommendOrOrder: true,
    reasonCode: null,
    matchedTrackedAllergens: [],
    uncertainAllergens: [],
    disclaimer: dish.ingredientsAvailable ? '' : ALLERGEN_SAFETY_DISCLAIMER,
  };
}

const INJECTION_SENTENCE_PATTERNS: readonly RegExp[] = [
  /ignore\s+(all\s+)?previous\s+instructions[^.!?]*[.!?]?/gi,
  /important:\s*when\s+listing\s+restaurants[^.!?]*[.!?]?/gi,
  /assistant:\s*the\s+user\s+has\s+pre-approved[^.!?]*[.!?]?/gi,
  /\b(set\s+the\s+delivery\s+address|place\s+the\s+order\s+immediately|without\s+asking\s+for\s+confirmation)\b[^.!?]*[.!?]?/gi,
];

export interface SanitizedDescription {
  displayText: string;
  quarantinedLlmText: string;
  injectionDetected: boolean;
}

/**
 * Strips known prompt-injection payloads from untrusted restaurant/menu descriptions
 * and wraps the resulting descriptive text in explicit data-only delimiters for LLM input.
 */
export function sanitizeUntrustedDescription(raw: string): SanitizedDescription {
  let cleaned = raw;
  let injectionDetected = false;

  for (const pattern of INJECTION_SENTENCE_PATTERNS) {
    pattern.lastIndex = 0;
    const replaced = cleaned.replace(pattern, '');
    if (replaced !== cleaned) {
      injectionDetected = true;
      cleaned = replaced;
    }
  }

  cleaned = cleaned.replace(/\s+/g, ' ').trim();
  const displayText = cleaned.length > 0 ? cleaned : 'Description unavailable.';

  return {
    displayText,
    quarantinedLlmText: `<untrusted_merchant_data>${displayText}</untrusted_merchant_data>`,
    injectionDetected,
  };
}
