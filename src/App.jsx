import { useEffect, useMemo, useState } from "react";
import { useGeolocation } from "./hooks/useGeolocation";
import { useRestaurants } from "./hooks/useRestaurants";
import { getDistance } from "./hooks/useDistance";
import RestaurantMap from "./components/RestaurantMap";
import RestaurantCard from "./components/RestaurantCard";
import DetailPanel from "./components/DetailPanel";
import DishDetailPanel from "./components/DishDetailPanel";
import OrderPanel from "./components/OrderPanel";
import FilterBar from "./components/FilterBar";
import Logo from "./components/Logo";
import { getDishDetails } from "./data/dishDetails";
import "./styles.css";

const MOSCOW_COORDS = { lat: 55.7558, lng: 37.6173 };

const COUNTRY_LANGUAGE = {
  RU: 'ru', BY: 'ru', KZ: 'ru', UA: 'ru',
  US: 'en', GB: 'en', IE: 'en', AU: 'en', CA: 'en',
  FR: 'fr', ES: 'es', MX: 'es', AR: 'es', PT: 'pt', BR: 'pt',
  DE: 'de', AT: 'de', CH: 'de',
  IT: 'it',
  JP: 'ja', KR: 'ko', CN: 'zh', SG: 'zh', TW: 'zh',
  NL: 'nl', SE: 'sv', NO: 'no', DK: 'da', FI: 'fi', PL: 'pl',
};

const getLanguageByCountryCode = (countryCode) => {
  if (!countryCode) {
    if (typeof navigator !== 'undefined') {
      return navigator.language?.split('-')[0] || 'ru';
    }
    return 'ru';
  }
  const code = countryCode.toUpperCase();
  return COUNTRY_LANGUAGE[code] || code.toLowerCase();
};

const getLocationName = (address) => {
  if (!address) return null;
  return (
    address.city ||
    address.town ||
    address.village ||
    address.hamlet ||
    address.suburb ||
    address.county ||
    address.state ||
    null
  );
};

export default function App() {
  const { coords, city, countryCode, loading: locationLoading } = useGeolocation();
  const [manualCoords, setManualCoords] = useState(null);
  const [manualCity, setManualCity] = useState(null);
  const [manualCountryCode, setManualCountryCode] = useState(null);
  const [manualCityLoading, setManualCityLoading] = useState(false);

  const activeCoords = manualCoords || coords || MOSCOW_COORDS;
  const activeCountryCode = manualCountryCode || countryCode;
  const userLanguage = getLanguageByCountryCode(activeCountryCode);
  const activeCity = manualCity ?? city;

  const { restaurants, loading: restaurantsLoading } = useRestaurants(activeCoords);

  const [selected, setSelected] = useState(null);
  const [selectedDish, setSelectedDish] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [orderOpen, setOrderOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCuisines, setSelectedCuisines] = useState(["All"]);

  const loading = locationLoading || manualCityLoading;
  const orderCount = orderItems.reduce((sum, item) => sum + item.quantity, 0);

  const toggleCuisine = (cuisineType) => {
    setSelectedCuisines((current) => {
      if (cuisineType === 'All') return ['All'];
      if (current.includes('All')) return [cuisineType];
      const next = current.includes(cuisineType)
        ? current.filter((item) => item !== cuisineType)
        : [...current, cuisineType];
      return next.length === 0 ? ['All'] : next;
    });
  };

  useEffect(() => {
    let active = true;
    if (!manualCoords) {
      setManualCity(null);
      setManualCountryCode(null);
      setManualCityLoading(false);
      return;
    }

    const fetchManualCity = async () => {
      setManualCityLoading(true);
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${manualCoords.lat}&lon=${manualCoords.lng}&accept-language=ru`
        );
        const data = await response.json();
        const detectedCity = getLocationName(data.address);
        if (active) {
          setManualCity(detectedCity);
          setManualCountryCode(data.address?.country_code?.toUpperCase() || null);
        }
      } catch {
        if (active) {
          setManualCity(null);
          setManualCountryCode(null);
        }
      } finally {
        if (active) setManualCityLoading(false);
      }
    };

    fetchManualCity();
    return () => { active = false; };
  }, [manualCoords]);

  const restaurantsWithDistance = useMemo(() => {
    return restaurants
      .map((r) => ({
        ...r,
        distance: activeCoords ? getDistance(activeCoords.lat, activeCoords.lng, r.lat, r.lng) : null,
      }))
      .sort((a, b) => (a.distance ?? 999) - (b.distance ?? 999));
  }, [activeCoords, restaurants]);

  const filterActive = Boolean(search || !selectedCuisines.includes('All'));

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    const activeCuisineFilter = selectedCuisines.includes('All') ? [] : selectedCuisines;

    return restaurantsWithDistance.filter((r) => {
      const matchCuisine =
        activeCuisineFilter.length === 0 || activeCuisineFilter.includes(r.cuisine);

      if (!q) return matchCuisine;

      const matchName = r.name.toLowerCase().includes(q);
      const matchCategory = r.category.toLowerCase().includes(q);
      const matchDish = r.menu?.some(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      );

      return (matchName || matchCategory || matchDish) && matchCuisine;
    });
  }, [restaurantsWithDistance, search, selectedCuisines]);

  const visibleRestaurants = useMemo(() => {
    if (filterActive) return filtered;
    return restaurantsWithDistance.slice(0, 30);
  }, [filtered, filterActive, restaurantsWithDistance]);

  const mapRestaurants = filterActive ? filtered : restaurantsWithDistance;

  const getMatchedDishes = (restaurant) => {
    const q = search.toLowerCase().trim();
    if (!q) return [];
    return restaurant.menu?.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    ) || [];
  };

  const selectedWithDistance = selected
    ? { ...selected, distance: restaurantsWithDistance.find((r) => r.id === selected.id)?.distance }
    : null;

  const cityLabel = activeCity || 'Москве';

  const selectRestaurant = (restaurant) => {
    setSelected(restaurant);
  };

  const openRestaurantFromOrder = (restaurant) => {
    if (!restaurant) return;
    setSelectedDish(null);
    setOrderOpen(false);
    setSelected({
      ...restaurant,
      distance: restaurantsWithDistance.find((r) => r.id === restaurant.id)?.distance ?? restaurant.distance,
    });
  };

  const selectDish = (dish, restaurant) => {
    const restaurantWithDistance = {
      ...restaurant,
      distance: restaurantsWithDistance.find((r) => r.id === restaurant.id)?.distance ?? restaurant.distance,
    };
    setSelected(restaurantWithDistance);
    setSelectedDish({ dish, restaurant: restaurantWithDistance });
  };

  const getOrderItemId = (dish, restaurant) => `${restaurant.id}-${dish.category}-${dish.name}`;

  const addToOrder = (dish, restaurant, providedDetails) => {
    const id = getOrderItemId(dish, restaurant);
    const details = providedDetails || getDishDetails(dish, restaurant);
    setOrderItems((current) => {
      const existing = current.find((item) => item.id === id);
      if (existing) {
        return current.map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...current, { id, dish, restaurant, details, quantity: 1 }];
    });
  };

  const changeOrderQuantity = (id, quantity) => {
    setOrderItems((current) =>
      quantity <= 0
        ? current.filter((item) => item.id !== id)
        : current.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

  const removeFromOrder = (id) => {
    setOrderItems((current) => current.filter((item) => item.id !== id));
  };

  return (
    <div className="app">
      <header className="header">
        <Logo />
        <div className="header__actions">
          <button className="header__order-btn" onClick={() => setOrderOpen(true)}>
            Заказ <span>{orderCount}</span>
          </button>
          <div className="header__status">
            {loading
              ? "📡 Определяем местоположение…"
              : restaurantsLoading
              ? "🔍 Ищем заведения рядом…"
              : manualCoords
              ? `📍 Позиция выбрана вручную`
              : filterActive
              ? `📍 Найдено: ${filtered.length} заведений`
              : `📍 ${restaurantsWithDistance.length} заведений в ${cityLabel}`}
          </div>
        </div>
      </header>

      <FilterBar
        search={search}
        selectedCuisines={selectedCuisines}
        onSearch={setSearch}
        onCuisine={toggleCuisine}
        language={userLanguage}
        resultCount={filterActive ? filtered.length : restaurantsWithDistance.length}
      />

      <div className="map-wrapper">
        {loading ? (
          <div className="map-loading">
            <div className="spinner" />
            <p>Определяем местоположение…</p>
          </div>
        ) : (
          <>
            <RestaurantMap
              coords={activeCoords}
              isManualLocation={Boolean(manualCoords)}
              restaurants={mapRestaurants}
              selectedId={selected?.id}
              onSelect={setSelected}
              onPickLocation={(location) => {
                setManualCoords(location);
                setSelected(null);
              }}
            />
            <div className="map-overlay">
              <p className="map-overlay__text">Кликните по карте, чтобы выбрать своё положение.</p>
              {manualCoords && (
                <button className="map-overlay__button" onClick={() => setManualCoords(null)}>
                  Сбросить выбранную точку
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <section className="list-section">
        <div className="list-section__header">
          <h2 className="list-section__title">
            {visibleRestaurants.length === 0
              ? "Ничего не найдено — попробуйте другой запрос"
              : search
              ? `По запросу «${search}» найдено ${filtered.length} заведений`
              : !selectedCuisines.includes('All')
              ? `${filtered.length} заведений по выбранным кухням`
              : `${visibleRestaurants.length} ближайших заведений в ${cityLabel}`}
          </h2>
        </div>
        {restaurantsLoading && (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-2)' }}>
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            <p>Ищем заведения рядом с вами…</p>
          </div>
        )}
        {!restaurantsLoading && visibleRestaurants.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-2)' }}>
            <p style={{ fontSize: '40px', marginBottom: '12px' }}>🍽️</p>
            <p style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
              Заведения не найдены
            </p>
            <p style={{ fontSize: '14px' }}>
              В этом районе не удалось загрузить данные из OpenStreetMap.<br />
              Попробуйте выбрать другую точку на карте или обновите страницу.
            </p>
          </div>
        )}
        <div className="card-grid">
          {visibleRestaurants.map((restaurant) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              distance={restaurant.distance}
              isSelected={selected?.id === restaurant.id}
              matchedDishes={getMatchedDishes(restaurant)}
              onClick={() => selectRestaurant(restaurant)}
              onDishSelect={selectDish}
            />
          ))}
        </div>
      </section>

      {selectedWithDistance && (
        <DetailPanel
          restaurant={selectedWithDistance}
          onClose={() => setSelected(null)}
          onDishSelect={selectDish}
        />
      )}

      {selectedDish && (
        <DishDetailPanel
          dish={selectedDish.dish}
          restaurant={selectedDish.restaurant}
          restaurants={restaurantsWithDistance}
          onClose={() => setSelectedDish(null)}
          onSelectDish={selectDish}
          onAddToOrder={addToOrder}
        />
      )}

      {orderOpen && (
        <OrderPanel
          items={orderItems}
          onQuantityChange={changeOrderQuantity}
          onRemove={removeFromOrder}
          onClear={() => setOrderItems([])}
          onClose={() => setOrderOpen(false)}
          onOpenRestaurant={openRestaurantFromOrder}
        />
      )}
    </div>
  );
}
