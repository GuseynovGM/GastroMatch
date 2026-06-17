import { useState, useEffect } from 'react';
import { RESTAURANTS as MOSCOW_RESTAURANTS } from '../data/restaurants';

const MOSCOW = { lat: 55.7558, lng: 37.6173 };
const MOSCOW_RADIUS_KM = 80;

const toRad = (v) => (v * Math.PI) / 180;
const haversineKm = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const clampRating = (v) => Math.min(5, Math.max(1, Number(v.toFixed(1))));

const getStableRating = (seed = '', reviewCount = 0) => {
  const hash = Array.from(seed).reduce((a, c) => a + c.charCodeAt(0), 0);
  const base = 3.4 + (hash % 15) * 0.1;
  const bonus = Math.min(0.3, Math.log10(Math.max(reviewCount, 1)) * 0.05);
  return clampRating(base + bonus);
};

const parseCuisine = (tags = {}, name = '') => {
  const n = name.toLowerCase();
  const raw = (tags.cuisine || '').toLowerCase();

  const MAP = {
    italian: 'Italian', pizza: 'Italian', pasta: 'Italian',
    japanese: 'Korean', sushi: 'Korean', ramen: 'Korean', korean: 'Korean',
    american: 'American', burger: 'American', steak: 'American',
    russian: 'Russian', georgian: 'Russian',
    indian: 'Indian',
    seafood: 'Seafood', fish: 'Seafood',
    vegetarian: 'Vegetarian', vegan: 'Vegetarian',
    european: 'European', french: 'European', greek: 'European',
    chinese: 'Various', thai: 'Various', asian: 'Various', mexican: 'Various',
    international: 'International',
  };

  for (const [key, val] of Object.entries(MAP)) {
    if (raw.includes(key)) return val;
  }

  if (n.includes('суши') || n.includes('sushi') || n.includes('рамен')) return 'Korean';
  if (n.includes('пицц') || n.includes('паста') || n.includes('итал')) return 'Italian';
  if (n.includes('бургер') || n.includes('стейк')) return 'American';
  if (n.includes('хинкали') || n.includes('шашлык') || n.includes('хачапур')) return 'Russian';
  if (n.includes('индийск')) return 'Indian';
  if (n.includes('рыб') || n.includes('морепродукт')) return 'Seafood';
  if (n.includes('веган') || n.includes('вегетар')) return 'Vegetarian';

  return 'Various';
};

const categoryFromAmenity = (amenity) => {
  const MAP = {
    restaurant: 'Ресторан',
    cafe: 'Кафе',
    bar: 'Бар',
    pub: 'Паб',
    fast_food: 'Фастфуд',
    food_court: 'Фудкорт',
    biergarten: 'Пивной сад',
  };
  return MAP[amenity] || 'Заведение';
};

const buildMenuFromTags = (name = '', category = '') => {
  const n = name.toLowerCase();
  const c = category.toLowerCase();

  if (n.includes('пицц') || n.includes('pizza')) return [
    { category: 'Пицца', name: 'Маргарита', price: 450 },
    { category: 'Пицца', name: 'Пепперони', price: 490 },
    { category: 'Напитки', name: 'Лимонад', price: 150 },
  ];
  if (n.includes('суши') || n.includes('sushi')) return [
    { category: 'Ролы', name: 'Филадельфия', price: 380 },
    { category: 'Ролы', name: 'Калифорния', price: 340 },
    { category: 'Напитки', name: 'Чай', price: 120 },
  ];
  if (n.includes('бургер') || n.includes('burger')) return [
    { category: 'Бургеры', name: 'Классический', price: 350 },
    { category: 'Гарниры', name: 'Картофель фри', price: 150 },
    { category: 'Напитки', name: 'Кола', price: 100 },
  ];
  if (c === 'кафе') return [
    { category: 'Кофе', name: 'Капучино', price: 180 },
    { category: 'Выпечка', name: 'Круассан', price: 150 },
    { category: 'Десерты', name: 'Чизкейк', price: 280 },
  ];
  if (c === 'бар' || c === 'паб') return [
    { category: 'Пиво', name: 'Разливное светлое', price: 280 },
    { category: 'Закуски', name: 'Снеки', price: 180 },
  ];
  return [
    { category: 'Основное', name: 'Блюдо дня', price: 450 },
    { category: 'Супы', name: 'Суп дня', price: 280 },
    { category: 'Напитки', name: 'Напиток', price: 120 },
  ];
};

const normalizeOSMElement = (el, index) => {
  const tags = el.tags || {};

  // way/relation → center coords, node → direct lat/lon
  const lat = Number(el.type === 'node' ? el.lat : el.center?.lat);
  const lng = Number(el.type === 'node' ? el.lon : el.center?.lon);

  if (!lat || !lng || isNaN(lat) || isNaN(lng)) return null;

  const name = tags.name || tags['name:ru'] || tags['name:en'] || null;
  if (!name) return null;

  const amenity = tags.amenity || 'restaurant';
  const category = categoryFromAmenity(amenity);

  const street = tags['addr:street'] || tags['addr:place'] || '';
  const house = tags['addr:housenumber'] || '';
  const city = tags['addr:city'] || tags['addr:town'] || '';
  const address = [street, house].filter(Boolean).join(', ') ||
    [city].filter(Boolean).join('') || 'Адрес не указан';

  const reviewCount = Number(tags['review:count'] ?? Math.floor(Math.random() * 80 + 10));

  return {
    id: `osm-${el.type}-${el.id}`,
    name,
    category,
    city: city || null,
    cuisine: parseCuisine(tags, name),
    priceLevel: tags['fee'] === 'yes' ? '₽₽₽' : tags['price_range'] || '₽₽',
    rating: getStableRating(`${el.id}-${name}`, reviewCount),
    reviewCount,
    address,
    phone: tags.phone || tags['contact:phone'] || null,
    website: tags.website || tags['contact:website'] || null,
    hours: tags.opening_hours || null,
    lat,
    lng,
    menu: buildMenuFromTags(name, category),
    reviews: [],
  };
};

const fetchFromOverpass = async (lat, lng, radiusM = 10000) => {
  const amenities = 'restaurant|cafe|bar|pub|fast_food|food_court|biergarten';
  const query = `
[out:json][timeout:30];
(
  node(around:${radiusM},${lat},${lng})[amenity~"^(${amenities})$"];
  way(around:${radiusM},${lat},${lng})[amenity~"^(${amenities})$"];
  relation(around:${radiusM},${lat},${lng})[amenity~"^(${amenities})$"];
);
out center tags;
  `.trim();

  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(query)}`,
  });

  if (!res.ok) throw new Error(`Overpass ${res.status}`);

  const json = await res.json();
  const items = (json.elements || [])
    .map((el, i) => normalizeOSMElement(el, i))
    .filter(Boolean);

  return items;
};

const isNearMoscow = (lat, lng) =>
  haversineKm(lat, lng, MOSCOW.lat, MOSCOW.lng) <= MOSCOW_RADIUS_KM;

export const useRestaurants = (coords) => {
  const [restaurants, setRestaurants] = useState(MOSCOW_RESTAURANTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!coords?.lat || !coords?.lng) {
      setRestaurants(MOSCOW_RESTAURANTS);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const load = async () => {
      try {
        const osmItems = await fetchFromOverpass(coords.lat, coords.lng);

        if (cancelled) return;

        const nearMoscow = isNearMoscow(coords.lat, coords.lng);

        if (nearMoscow) {
          // Merge: static Moscow data first, then unique OSM entries
          const existingIds = new Set(MOSCOW_RESTAURANTS.map((r) => r.id));
          const extra = osmItems.filter((r) => !existingIds.has(r.id));
          setRestaurants([...MOSCOW_RESTAURANTS, ...extra]);
        } else {
          // Another city — show only OSM results, fallback to empty list with message
          setRestaurants(osmItems.length > 0 ? osmItems : []);
        }
        setError(null);
      } catch (err) {
        if (cancelled) return;
        console.warn('Overpass error:', err.message);
        setError('Не удалось загрузить заведения. Показываем базовые данные.');
        setRestaurants(
          isNearMoscow(coords.lat, coords.lng) ? MOSCOW_RESTAURANTS : []
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [coords?.lat, coords?.lng]);

  return { restaurants, loading, error };
};
