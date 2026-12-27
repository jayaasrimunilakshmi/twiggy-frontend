import type { Cuisine } from '@twiggy/shared';

export const HERO_FEAST_IMAGE = '/images/hero-feast.jpg';
export const AUTH_SPREAD_IMAGE = '/images/auth-spread.jpg';

const CUISINE_IMAGE_MAP: Record<Cuisine, string> = {
  Biryani: '/images/cuisine-biryani.jpg',
  Chinese: '/images/cuisine-chinese.jpg',
  Desserts: '/images/cuisine-desserts.jpg',
  Healthy: '/images/cuisine-healthy.jpg',
  'North Indian': '/images/cuisine-north-indian.jpg',
  Seafood: '/images/cuisine-seafood.jpg',
  'South Indian': '/images/cuisine-south-indian.jpg',
  'Street Food': '/images/cuisine-street-food.jpg',
};

// All 46 unique base dish names from the Twiggy Genie dataset (Combo/Large/Regular/Special variants map to their dish)
const BASE_DISH_IMAGE_MAP: Record<string, string> = {
  'aloo paratha': '/images/dishes/aloo-paratha.jpg',
  'bhel puri': '/images/dishes/bhel-puri.jpg',
  'butter chicken': '/images/dishes/butter-chicken.jpg',
  'chettinad chicken': '/images/dishes/chettinad-chicken.jpg',
  'chicken kathi roll': '/images/dishes/chicken-kathi-roll.jpg',
  'chilli paneer': '/images/dishes/chilli-paneer.jpg',
  'chocolate brownie': '/images/dishes/chocolate-brownie.jpg',
  'chole bhature': '/images/dishes/chole-bhature.jpg',
  'crab masala': '/images/dishes/crab-masala.jpg',
  'dabeli': '/images/dishes/dabeli.jpg',
  'dal makhani': '/images/dishes/dal-makhani.jpg',
  'egg biryani': '/images/dishes/egg-biryani.jpg',
  'egg fried rice': '/images/dishes/egg-fried-rice.jpg',
  'fish fry': '/images/dishes/fish-fry.jpg',
  'fruit custard': '/images/dishes/fruit-custard.jpg',
  'grilled chicken bowl': '/images/dishes/grilled-chicken-bowl.jpg',
  'gulab jamun': '/images/dishes/gulab-jamun.jpg',
  'hyderabadi chicken biryani': '/images/dishes/hyderabadi-chicken-biryani.jpg',
  'idli sambar': '/images/dishes/idli-sambar.jpg',
  'jeera rice': '/images/dishes/jeera-rice.jpg',
  'kadai paneer': '/images/dishes/kadai-paneer.jpg',
  'kung pao chicken': '/images/dishes/kung-pao-chicken.jpg',
  'lemon rice': '/images/dishes/lemon-rice.jpg',
  'masala dosa': '/images/dishes/masala-dosa.jpg',
  'medu vada': '/images/dishes/medu-vada.jpg',
  'millet khichdi': '/images/dishes/millet-khichdi.jpg',
  'mutton biryani': '/images/dishes/mutton-biryani.jpg',
  'mysore masala dosa': '/images/dishes/mysore-masala-dosa.jpg',
  'paneer biryani': '/images/dishes/paneer-biryani.jpg',
  'paneer butter masala': '/images/dishes/paneer-butter-masala.jpg',
  'paneer tikka salad': '/images/dishes/paneer-tikka-salad.jpg',
  'pani puri': '/images/dishes/pani-puri.jpg',
  'pav bhaji': '/images/dishes/pav-bhaji.jpg',
  'peanut chikki': '/images/dishes/peanut-chikki.jpg',
  'prawn curry': '/images/dishes/prawn-curry.jpg',
  'quinoa salad': '/images/dishes/quinoa-salad.jpg',
  'rasmalai': '/images/dishes/rasmalai.jpg',
  'rava upma': '/images/dishes/rava-upma.jpg',
  'rogan josh': '/images/dishes/rogan-josh.jpg',
  'schezwan fried rice': '/images/dishes/schezwan-fried-rice.jpg',
  'sprouts chaat': '/images/dishes/sprouts-chaat.jpg',
  'vada pav': '/images/dishes/vada-pav.jpg',
  'veg dum biryani': '/images/dishes/veg-dum-biryani.jpg',
  'veg hakka noodles': '/images/dishes/veg-hakka-noodles.jpg',
  'veg manchurian': '/images/dishes/veg-manchurian.jpg',
  'veg thali (coastal)': '/images/dishes/veg-thali-coastal.jpg',
};

// Cuisine-matched signature photography pools so neighboring restaurants showcase distinct dishes matching their kitchen
const RESTAURANT_GALLERY_BY_CUISINE: Record<Cuisine, readonly string[]> = {
  'South Indian': [
    '/images/cuisine-south-indian.jpg',
    '/images/dishes/mysore-masala-dosa.jpg',
    '/images/dishes/masala-dosa.jpg',
    '/images/dishes/idli-sambar.jpg',
    '/images/dishes/medu-vada.jpg',
    '/images/dishes/rava-upma.jpg',
    '/images/dishes/lemon-rice.jpg',
    '/images/dishes/chettinad-chicken.jpg',
    '/images/dishes/veg-thali-coastal.jpg',
  ],
  'North Indian': [
    '/images/cuisine-north-indian.jpg',
    '/images/dishes/butter-chicken.jpg',
    '/images/dishes/dal-makhani.jpg',
    '/images/dishes/kadai-paneer.jpg',
    '/images/dishes/paneer-butter-masala.jpg',
    '/images/dishes/aloo-paratha.jpg',
    '/images/dishes/chole-bhature.jpg',
    '/images/dishes/rogan-josh.jpg',
    '/images/dishes/jeera-rice.jpg',
  ],
  Biryani: [
    '/images/cuisine-biryani.jpg',
    '/images/dishes/hyderabadi-chicken-biryani.jpg',
    '/images/dishes/mutton-biryani.jpg',
    '/images/dishes/paneer-biryani.jpg',
    '/images/dishes/egg-biryani.jpg',
    '/images/dishes/veg-dum-biryani.jpg',
    '/images/dishes/jeera-rice.jpg',
  ],
  Chinese: [
    '/images/cuisine-chinese.jpg',
    '/images/dishes/veg-hakka-noodles.jpg',
    '/images/dishes/chilli-paneer.jpg',
    '/images/dishes/veg-manchurian.jpg',
    '/images/dishes/kung-pao-chicken.jpg',
    '/images/dishes/schezwan-fried-rice.jpg',
    '/images/dishes/egg-fried-rice.jpg',
  ],
  'Street Food': [
    '/images/cuisine-street-food.jpg',
    '/images/dishes/pani-puri.jpg',
    '/images/dishes/pav-bhaji.jpg',
    '/images/dishes/vada-pav.jpg',
    '/images/dishes/bhel-puri.jpg',
    '/images/dishes/dabeli.jpg',
    '/images/dishes/chicken-kathi-roll.jpg',
    '/images/dishes/chole-bhature.jpg',
  ],
  Healthy: [
    '/images/cuisine-healthy.jpg',
    '/images/dishes/quinoa-salad.jpg',
    '/images/dishes/sprouts-chaat.jpg',
    '/images/dishes/paneer-tikka-salad.jpg',
    '/images/dishes/grilled-chicken-bowl.jpg',
    '/images/dishes/millet-khichdi.jpg',
  ],
  Desserts: [
    '/images/cuisine-desserts.jpg',
    '/images/dishes/gulab-jamun.jpg',
    '/images/dishes/rasmalai.jpg',
    '/images/dishes/chocolate-brownie.jpg',
    '/images/dishes/fruit-custard.jpg',
    '/images/dishes/peanut-chikki.jpg',
  ],
  Seafood: [
    '/images/cuisine-seafood.jpg',
    '/images/dishes/prawn-curry.jpg',
    '/images/dishes/crab-masala.jpg',
    '/images/dishes/fish-fry.jpg',
    '/images/dishes/veg-thali-coastal.jpg',
  ],
};

function restaurantIndexFromId(id?: string | null): number {
  if (!id) return 0;
  const digits = id.replace(/\D+/g, '');
  if (digits) return Number.parseInt(digits, 10) || 0;
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getCuisineImage(cuisine?: string | null): string {
  if (!cuisine) return HERO_FEAST_IMAGE;
  if (cuisine in CUISINE_IMAGE_MAP) {
    return CUISINE_IMAGE_MAP[cuisine as Cuisine];
  }
  const lower = cuisine.toLowerCase();
  if (lower.includes('biryani')) return '/images/cuisine-biryani.jpg';
  if (lower.includes('chinese') || lower.includes('asian')) return '/images/cuisine-chinese.jpg';
  if (lower.includes('dessert') || lower.includes('sweet')) return '/images/cuisine-desserts.jpg';
  if (lower.includes('healthy') || lower.includes('salad')) return '/images/cuisine-healthy.jpg';
  if (lower.includes('sea') || lower.includes('fish') || lower.includes('coastal')) {
    return '/images/cuisine-seafood.jpg';
  }
  if (lower.includes('south')) return '/images/cuisine-south-indian.jpg';
  if (lower.includes('street') || lower.includes('chaat')) return '/images/cuisine-street-food.jpg';
  if (lower.includes('north')) return '/images/cuisine-north-indian.jpg';
  return HERO_FEAST_IMAGE;
}

export function getRestaurantImage(restaurantId?: string | null, cuisine?: string | null): string {
  if (cuisine && cuisine in RESTAURANT_GALLERY_BY_CUISINE) {
    const pool = RESTAURANT_GALLERY_BY_CUISINE[cuisine as Cuisine];
    const idx = restaurantIndexFromId(restaurantId) % pool.length;
    return pool[idx] ?? getCuisineImage(cuisine);
  }
  return getCuisineImage(cuisine);
}

export function getDishImage(dishName: string, cuisine?: string | null): string {
  const base = dishName
    .replace(/\s*\((Combo|Large|Regular|Special)\)$/i, '')
    .trim()
    .toLowerCase();

  if (base in BASE_DISH_IMAGE_MAP) {
    return BASE_DISH_IMAGE_MAP[base]!;
  }

  // Partial-match fallback for custom or modified dish titles
  for (const [key, img] of Object.entries(BASE_DISH_IMAGE_MAP)) {
    if (base.includes(key)) return img;
  }

  return getCuisineImage(cuisine);
}
