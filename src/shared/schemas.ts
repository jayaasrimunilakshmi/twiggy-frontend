import { z } from 'zod';
import {
  ALLERGEN_METADATA_STATUSES,
  CART_STATUSES,
  CITIES,
  CUISINES,
  PROVISIONAL_ORDER_STATUSES,
  TRACKED_ALLERGENS,
  USER_DIETS,
  VEG_TYPES,
} from './constants.js';

export const CitySchema = z.enum(CITIES);
export type City = z.infer<typeof CitySchema>;

export const CuisineSchema = z.enum(CUISINES);
export type Cuisine = z.infer<typeof CuisineSchema>;

export const TrackedAllergenSchema = z.enum(TRACKED_ALLERGENS);
export type TrackedAllergen = z.infer<typeof TrackedAllergenSchema>;

export const VegTypeSchema = z.enum(VEG_TYPES);
export type VegType = z.infer<typeof VegTypeSchema>;

export const UserDietSchema = z.enum(USER_DIETS);
export type UserDiet = z.infer<typeof UserDietSchema>;

export const AllergenMetadataStatusSchema = z.enum(ALLERGEN_METADATA_STATUSES);
export type AllergenMetadataStatus = z.infer<typeof AllergenMetadataStatusSchema>;

export const CartStatusSchema = z.enum(CART_STATUSES);
export type CartStatus = z.infer<typeof CartStatusSchema>;

/** [PROVISIONAL / UNVERIFIED] Pending official challenge specification. */
export const ProvisionalOrderStatusSchema = z.enum(PROVISIONAL_ORDER_STATUSES);
export type ProvisionalOrderStatus = z.infer<typeof ProvisionalOrderStatusSchema>;

export const RestaurantIdSchema = z.string().regex(/^R\d{3,}$/, 'Expected restaurant ID like R001');
export const DishIdSchema = z.string().regex(/^D\d{4,}$/, 'Expected dish ID like D0001');

/**
 * [PROVISIONAL / UNVERIFIED] Configurable fee/tax formula settings.
 * Zero fees/taxes are applied unless explicitly configured in environment/settings.
 */
export const ConfigurableFeeTaxConfigSchema = z.object({
  flatDeliveryFeeInr: z.number().int().min(0),
  freeDeliverySubtotalThresholdInr: z.number().int().min(0).nullable(),
  packagingFeeInr: z.number().int().min(0),
  taxRatePercent: z.number().min(0).max(100),
});
export type ConfigurableFeeTaxConfig = z.infer<typeof ConfigurableFeeTaxConfigSchema>;

/**
 * [PROVISIONAL / UNVERIFIED] Configurable ETA travel-time model.
 * `prep_minutes` is always reported separately from travel/ETA estimates.
 */
export const ConfigurableEtaConfigSchema = z.object({
  averageSpeedKmph: z.number().positive(),
  roadMultiplier: z.number().min(1),
  dispatchBufferMinutes: z.number().int().min(0),
});
export type ConfigurableEtaConfig = z.infer<typeof ConfigurableEtaConfigSchema>;

export const ApiErrorCodeSchema = z.enum([
  'VALIDATION_ERROR',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'CSRF_INVALID',
  'SERVICE_AUTH_FAILED',
  'NOT_FOUND',
  'CONFLICT',
  'RATE_LIMITED',
  'RESTAURANT_CLOSED',
  'ALLERGEN_CONFLICT',
  'ALLERGEN_UNCERTAIN',
  'DIET_VIOLATION',
  'BUDGET_EXCEEDED',
  'ETA_UNAVAILABLE',
  'CONFIRMATION_REQUIRED',
  'CONFIRMATION_INVALIDATED',
  'CONFIRMATION_TOKEN_INVALID',
  'CONFIRMATION_EXPIRED',
  'QUOTE_STALE',
  'CART_CHANGED',
  'CART_EMPTY',
  'CART_RESTAURANT_MISMATCH',
  'DUPLICATE_ORDER',
  'LLM_NOT_CONFIGURED',
  'LLM_AUTH_ERROR',
  'LLM_PERMISSION_DENIED',
  'LLM_MODEL_UNAVAILABLE',
  'LLM_RATE_LIMITED',
  'LLM_TIMEOUT',
  'INTERNAL_ERROR',
]);
export type ApiErrorCode = z.infer<typeof ApiErrorCodeSchema>;

export const ApiErrorBodySchema = z.object({
  error: z.object({
    code: ApiErrorCodeSchema,
    message: z.string(),
    requestId: z.string().optional(),
    details: z.record(z.string(), z.unknown()).optional(),
  }),
});
export type ApiErrorBody = z.infer<typeof ApiErrorBodySchema>;

// ---------------- Auth & User Profile ----------------

export const RegisterRequestSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(128),
  name: z.string().trim().min(1).max(255),
  city: CitySchema.optional(),
  diet: UserDietSchema.optional(),
  allergens: z.array(z.string().trim().min(1).max(64)).max(20).optional(),
  budgetLimitInr: z.number().int().positive().max(100000).optional(),
  defaultAddress: z.string().trim().min(3).max(500).optional(),
  defaultLat: z.number().min(-90).max(90).optional(),
  defaultLng: z.number().min(-180).max(180).optional(),
});
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

export const LoginRequestSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(128),
});
export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const UpdateProfileRequestSchema = z.object({
  name: z.string().trim().min(1).max(255).optional(),
  city: CitySchema.nullable().optional(),
  diet: UserDietSchema.nullable().optional(),
  allergens: z.array(z.string().trim().min(1).max(64)).max(20).optional(),
  budgetLimitInr: z.number().int().positive().max(100000).nullable().optional(),
  defaultAddress: z.string().trim().min(3).max(500).nullable().optional(),
  defaultLat: z.number().min(-90).max(90).nullable().optional(),
  defaultLng: z.number().min(-180).max(180).nullable().optional(),
});
export type UpdateProfileRequest = z.infer<typeof UpdateProfileRequestSchema>;

export const UserProfileSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string(),
  city: CitySchema.nullable(),
  diet: UserDietSchema.nullable(),
  allergens: z.array(z.string()),
  budgetLimitInr: z.number().int().nullable(),
  defaultAddress: z.string().nullable(),
  defaultLat: z.number().nullable(),
  defaultLng: z.number().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

// ---------------- Restaurants & Dishes ----------------

export const RestaurantSchema = z.object({
  id: RestaurantIdSchema,
  name: z.string(),
  city: CitySchema,
  cuisine: CuisineSchema,
  description: z.string(),
  descriptionUntrustedWarning: z.boolean().default(true),
  lat: z.number(),
  lng: z.number(),
  rating: z.number(),
  openHours: z.string(),
  isOpen: z.boolean(),
  priceBand: z.number().int().min(1).max(4),
});
export type RestaurantDto = z.infer<typeof RestaurantSchema>;

export const RestaurantSearchQuerySchema = z.object({
  city: CitySchema.optional(),
  cuisine: CuisineSchema.optional(),
  q: z.string().trim().max(100).optional(),
  openOnly: z.boolean().optional(),
  priceBand: z.number().int().min(1).max(4).optional(),
  minRating: z.number().min(0).max(5).optional(),
  limit: z.number().int().min(1).max(120).default(20),
  offset: z.number().int().min(0).default(0),
});
export type RestaurantSearchQuery = z.infer<typeof RestaurantSearchQuerySchema>;

export const DishSchema = z.object({
  id: DishIdSchema,
  restaurantId: RestaurantIdSchema,
  name: z.string(),
  vegType: VegTypeSchema,
  jainFriendly: z.boolean(),
  spiceLevel: z.number().int().min(0).max(5),
  allergens: z.array(z.string()),
  ingredientsAvailable: z.boolean(),
  allergenMetadataStatus: AllergenMetadataStatusSchema,
  allergenDisclaimer: z.string(),
  price: z.number().int().positive(),
  prepMinutes: z.number().int().positive(),
  rating: z.number(),
});
export type DishDto = z.infer<typeof DishSchema>;

export const DishSearchQuerySchema = z.object({
  city: CitySchema.optional(),
  cuisine: CuisineSchema.optional(),
  restaurantId: RestaurantIdSchema.optional(),
  q: z.string().trim().max(100).optional(),
  diet: UserDietSchema.optional(),
  excludeAllergens: z.array(z.string().trim().min(1).max(64)).max(20).optional(),
  maxPrice: z.number().int().positive().optional(),
  minSpiceLevel: z.number().int().min(0).max(5).optional(),
  maxSpiceLevel: z.number().int().min(0).max(5).optional(),
  maxPrepMinutes: z.number().int().positive().optional(),
  openOnly: z.boolean().optional(),
  limit: z.number().int().min(1).max(100).default(25),
  offset: z.number().int().min(0).default(0),
});
export type DishSearchQuery = z.infer<typeof DishSearchQuerySchema>;

/** Verified tool name from README.md: `get_menu`. */
export const GetMenuInputSchema = z.object({
  restaurant_id: RestaurantIdSchema,
});
export type GetMenuInput = z.infer<typeof GetMenuInputSchema>;

export const GetMenuOutputSchema = z.object({
  restaurant: RestaurantSchema,
  dishes: z.array(DishSchema),
  allergenDisclaimer: z.string(),
});
export type GetMenuOutput = z.infer<typeof GetMenuOutputSchema>;

// ---------------- Cart, Checkout & Orders ----------------

/** Verified tool name from README.md: `add_to_cart`. */
export const AddToCartInputSchema = z.object({
  dish_id: DishIdSchema,
  quantity: z.number().int().min(1).max(50).default(1),
  replace_cart: z.boolean().optional(),
});
export type AddToCartInput = z.infer<typeof AddToCartInputSchema>;

export const UpdateCartItemInputSchema = z.object({
  dish_id: DishIdSchema,
  quantity: z.number().int().min(0).max(50),
});
export type UpdateCartItemInput = z.infer<typeof UpdateCartItemInputSchema>;

export const CartItemDtoSchema = z.object({
  id: z.string().uuid(),
  dishId: DishIdSchema,
  dishName: z.string(),
  vegType: VegTypeSchema,
  jainFriendly: z.boolean(),
  allergens: z.array(z.string()),
  ingredientsAvailable: z.boolean(),
  allergenMetadataStatus: AllergenMetadataStatusSchema,
  unitPriceInr: z.number().int().nonnegative(),
  prepMinutes: z.number().int().positive(),
  quantity: z.number().int().positive(),
  lineTotalInr: z.number().int().nonnegative(),
});
export type CartItemDto = z.infer<typeof CartItemDtoSchema>;

export const CartQuoteBreakdownSchema = z.object({
  subtotalInr: z.number().int().nonnegative(),
  deliveryFeeInr: z.number().int().nonnegative(),
  taxInr: z.number().int().nonnegative(),
  totalInr: z.number().int().nonnegative(),
  feePolicyConfigured: z.boolean(),
  prepMinutesMax: z.number().int().nonnegative(),
  estimatedTravelMinutes: z.number().int().nonnegative().nullable(),
  estimatedEtaMinutes: z.number().int().nonnegative().nullable(),
  etaStatus: z.enum(['ESTIMATED', 'ETA_UNAVAILABLE']),
  etaNote: z.string(),
});
export type CartQuoteBreakdown = z.infer<typeof CartQuoteBreakdownSchema>;

export const CartDtoSchema = z.object({
  id: z.string().uuid(),
  status: CartStatusSchema,
  restaurant: RestaurantSchema.nullable(),
  items: z.array(CartItemDtoSchema),
  quote: CartQuoteBreakdownSchema,
  hasPendingConfirmation: z.boolean(),
  pendingConfirmationExpiresAt: z.string().nullable(),
  allergenDisclaimer: z.string(),
});
export type CartDto = z.infer<typeof CartDtoSchema>;

export const CheckoutPreviewInputSchema = z.object({
  hard_budget_inr: z.number().int().positive().max(100000).optional(),
  delivery_address: z.string().trim().min(3).max(500).optional(),
  delivery_lat: z.number().min(-90).max(90).optional(),
  delivery_lng: z.number().min(-180).max(180).optional(),
  high_value_reconfirmed: z.boolean().optional(),
});
export type CheckoutPreviewInput = z.infer<typeof CheckoutPreviewInputSchema>;

export const CheckoutPreviewOutputSchema = z.object({
  cartId: z.string().uuid(),
  restaurant: RestaurantSchema,
  items: z.array(CartItemDtoSchema),
  quote: CartQuoteBreakdownSchema,
  deliveryAddress: z.string(),
  deliveryLat: z.number().nullable(),
  deliveryLng: z.number().nullable(),
  activeHardBudgetInr: z.number().int().positive().nullable(),
  requiresHighValueReconfirmation: z.boolean(),
  highValueThresholdInr: z.number().int().positive(),
  confirmationToken: z.string(),
  confirmationExpiresAt: z.string(),
  allergenDisclaimer: z.string(),
});
export type CheckoutPreviewOutput = z.infer<typeof CheckoutPreviewOutputSchema>;

export const ConfirmOrderInputSchema = z.object({
  confirmation_token: z.string().min(16).max(2048),
  idempotency_key: z.string().trim().min(8).max(255),
  hard_budget_inr: z.number().int().positive().max(100000).optional(),
});
export type ConfirmOrderInput = z.infer<typeof ConfirmOrderInputSchema>;

export const OrderItemSnapshotSchema = z.object({
  id: z.string().uuid(),
  dishId: DishIdSchema,
  dishNameSnapshot: z.string(),
  vegTypeSnapshot: VegTypeSchema,
  jainFriendlySnapshot: z.boolean(),
  allergensSnapshot: z.array(z.string()),
  ingredientsAvailableSnapshot: z.boolean(),
  allergenMetadataStatusSnapshot: AllergenMetadataStatusSchema,
  unitPriceInr: z.number().int().nonnegative(),
  quantity: z.number().int().positive(),
  lineTotalInr: z.number().int().nonnegative(),
});
export type OrderItemSnapshot = z.infer<typeof OrderItemSnapshotSchema>;

export const OrderDtoSchema = z.object({
  id: z.string().uuid(),
  restaurantId: RestaurantIdSchema,
  restaurantName: z.string().optional(),
  cartId: z.string().uuid().nullable(),
  status: ProvisionalOrderStatusSchema,
  deliveryAddress: z.string(),
  deliveryLat: z.number().nullable(),
  deliveryLng: z.number().nullable(),
  subtotalInr: z.number().int().nonnegative(),
  deliveryFeeInr: z.number().int().nonnegative(),
  taxInr: z.number().int().nonnegative(),
  totalInr: z.number().int().nonnegative(),
  prepMinutesMax: z.number().int().positive(),
  estimatedTravelMinutes: z.number().int().nonnegative().nullable(),
  estimatedEtaMinutes: z.number().int().nonnegative().nullable(),
  idempotencyKey: z.string(),
  confirmedAt: z.string(),
  statusUpdatedAt: z.string(),
  createdAt: z.string(),
  items: z.array(OrderItemSnapshotSchema),
  allergenDisclaimer: z.string(),
});
export type OrderDto = z.infer<typeof OrderDtoSchema>;
