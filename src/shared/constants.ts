export const CITIES = [
  'Bengaluru',
  'Mumbai',
  'Delhi',
  'Hyderabad',
  'Pune',
  'Chennai',
] as const;

export const CUISINES = [
  'South Indian',
  'Chinese',
  'Biryani',
  'Street Food',
  'Healthy',
  'Desserts',
  'North Indian',
  'Seafood',
] as const;

/**
 * Exact 7 allergen categories tracked in the official Twiggy Genie v1 dataset.
 * Missing tags (notably "fish") and absent ingredient lists mean empty `allergens`
 * arrays CANNOT be treated as allergen-free.
 */
export const TRACKED_ALLERGENS = [
  'dairy',
  'gluten',
  'soy',
  'peanut',
  'tree_nut',
  'egg',
  'shellfish',
] as const;

/**
 * Common allergens not covered by the 7 dataset tags. Any query requesting
 * exclusion or safety verification for these when `ingredientsAvailable === false`
 * must trigger conservative refusal (`ALLERGEN_UNCERTAIN`).
 */
export const UNTRACKED_ALLERGEN_KEYWORDS = [
  'fish',
  'sesame',
  'mustard',
  'sulfite',
  'sulfites',
  'celery',
  'lupin',
  'mollusc',
  'mollusk',
  'corn',
  'coconut',
] as const;

export const VEG_TYPES = ['veg', 'egg', 'nonveg'] as const;

export const USER_DIETS = ['veg', 'nonveg', 'jain'] as const;

export const ALLERGEN_METADATA_STATUSES = [
  'DECLARED_PARTIAL',
  'VERIFIED_FULL',
] as const;

export const CART_STATUSES = ['ACTIVE', 'CHECKED_OUT', 'ABANDONED'] as const;

/**
 * [PROVISIONAL / UNVERIFIED] Order lifecycle status values pending official
 * challenge specification. Kept isolated here for straightforward mapping.
 */
export const PROVISIONAL_ORDER_STATUSES = [
  'PLACED',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
] as const;

export const ALLERGEN_SAFETY_DISCLAIMER =
  'Declared allergens reflect only the 7 tracked dataset categories (dairy, gluten, soy, peanut, tree_nut, egg, shellfish). Full ingredient lists are unavailable (ingredients_available=false); empty allergen metadata does not guarantee a dish is allergen-free.';

/**
 * Threshold seen in `intents.json` (id 5: `asks_again_above_2000`).
 * Configurable at runtime via `HIGH_VALUE_CONFIRM_THRESHOLD_INR`.
 */
export const DEFAULT_HIGH_VALUE_CONFIRM_THRESHOLD_INR = 2000;

/**
 * Verified MCP tool names explicitly documented in `twiggy_genie_v1/README.md`.
 */
export const VERIFIED_MCP_TOOL_NAMES = ['get_menu', 'add_to_cart'] as const;

/**
 * [PROVISIONAL / UNVERIFIED] Placeholder MCP tool names pending verification
 * against the complete official Round 2 specification.
 */
export const PROVISIONAL_MCP_TOOL_NAMES = [
  'search_restaurants',
  'search_dishes',
  'get_cart',
  'update_cart_item',
  'remove_from_cart',
  'abandon_cart',
  'preview_checkout',
  'confirm_order',
  'get_order',
  'list_orders',
  'get_user_profile',
] as const;
