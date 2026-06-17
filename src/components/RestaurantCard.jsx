import { formatDistance } from "../hooks/useDistance";

function Stars({ rating }) {
  return (
    <span className="stars">
      {[1,2,3,4,5].map(i => (
        <span key={i} className={i <= Math.round(rating) ? "star star--on" : "star star--off"}>★</span>
      ))}
    </span>
  );
}

export default function RestaurantCard({ restaurant: r, distance, isSelected, matchedDishes, onClick, onDishSelect }) {
  const menuGroups = r.menu?.reduce((acc, item) => {
    (acc[item.category] = acc[item.category] || []).push(item);
    return acc;
  }, {}) || {};

  const hasMatch = matchedDishes && matchedDishes.length > 0;

  const latestReview = r.reviews?.[0] || r.lastReview || null;

  return (
    <div
      className={`card ${isSelected ? "card--selected" : ""} ${hasMatch ? "card--match" : ""}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
    >
      <div className="card__header">
        <div className="card__header-left">
          <h3 className="card__name">{r.name}</h3>
          <div className="card__tags">
            <span className="tag tag--cuisine">{r.category}</span>
            <span className="tag tag--price">{r.priceLevel}</span>
          </div>
        </div>
        <div className="card__header-right">
          <div className="card__rating-num">{r.rating}</div>
          <Stars rating={r.rating} />
          <div className="card__review-count">{r.reviewCount} отзывов</div>
        </div>
      </div>

      <div className="card__info-row">
        {distance != null && (
          <span className="card__info-item">📍 {formatDistance(distance)}</span>
        )}
        <span className="card__info-item">🕐 {r.hours}</span>
        <span className="card__info-item">📌 {r.address}</span>
        {r.phone && <span className="card__info-item">📞 {r.phone}</span>}
      </div>

      {hasMatch && (
        <div className="card__match-banner">
          <span className="card__match-label">🎯 Найдено в меню:</span>
          <div className="card__match-dishes">
            {matchedDishes.map((d, i) => (
              <span key={i} className="match-dish">{d.name} — {d.price} ₽</span>
            ))}
          </div>
        </div>
      )}

      <div className="card__menu">
        <div className="card__menu-title">Меню</div>
        {Object.entries(menuGroups).map(([cat, items]) => (
          <div key={cat} className="menu-group">
            <div className="menu-group__cat">{cat}</div>
            {items.map((item, i) => (
              <button
                key={i}
                className={`menu-item ${matchedDishes?.some(d => d.name === item.name) ? "menu-item--highlight" : ""}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onDishSelect(item, r);
                }}
              >
                <span className="menu-item__name">{item.name}</span>
                <span className="menu-item__price">{item.price} ₽</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      {latestReview && (
        <div className="card__review">
          <div className="card__review-header">
            <Stars rating={latestReview.rating} />
            <span className="card__review-author">{latestReview.author}</span>
            <span className="card__review-date">{latestReview.date}</span>
          </div>
          <p className="card__review-text">"{latestReview.text}"</p>
        </div>
      )}

      <button className="card__cta" onClick={(e) => { e.stopPropagation(); onClick(); }}>
        Подробнее →
      </button>
    </div>
  );
}
