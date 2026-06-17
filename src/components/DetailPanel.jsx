import { formatDistance } from '../hooks/useDistance';

function Stars({ rating }) {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= Math.round(rating) ? 'star star--on' : 'star star--off'}>
          ★
        </span>
      ))}
    </span>
  );
}

export default function DetailPanel({ restaurant, onClose, onDishSelect }) {
  if (!restaurant) return null;

  const menuGroups = restaurant.menu?.reduce((acc, item) => {
    (acc[item.category] = acc[item.category] || []).push(item);
    return acc;
  }, {}) || {};

  const allReviews = restaurant.reviews?.length
    ? restaurant.reviews
    : restaurant.lastReview
    ? [restaurant.lastReview]
    : [];

  return (
    <div className="detail-panel" onClick={onClose}>
      <div className="detail-panel__content" onClick={(e) => e.stopPropagation()}>
        <div className="detail-panel__close">
          <h1 className="detail-panel__title">{restaurant.name}</h1>
          <button className="detail-panel__close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="detail-panel__body">
          {/* Header info */}
          <div className="detail-panel__info-block">
            <div>
              <p className="detail-panel__category">{restaurant.category}</p>
              <div className="detail-panel__rating-row">
                <div className="detail-panel__rating-num">{restaurant.rating}</div>
                <div>
                  <Stars rating={restaurant.rating} />
                  <p className="detail-panel__review-count">{restaurant.reviewCount} отзывов</p>
                </div>
              </div>
            </div>
            <div className="detail-panel__meta">
              <p>📌 {restaurant.address}</p>
              <p>🕐 {restaurant.hours}</p>
              {restaurant.distance != null && <p>📏 {formatDistance(restaurant.distance)}</p>}
              {restaurant.phone && <p>📞 {restaurant.phone}</p>}
              <p>💰 {restaurant.priceLevel}</p>
            </div>
          </div>

          {/* Full menu */}
          <div className="detail-panel__section">
            <h2 className="detail-panel__section-title">Меню</h2>
            {Object.entries(menuGroups).map(([category, items]) => (
              <div key={category} className="detail-panel__menu-group">
                <h3 className="detail-panel__menu-cat">{category}</h3>
                {items.map((item, i) => (
                  <button
                    key={i}
                    className="detail-panel__menu-item"
                    onClick={() => onDishSelect(item, restaurant)}
                  >
                    <span>{item.name}</span>
                    <span className="detail-panel__menu-price">{item.price} ₽</span>
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Reviews */}
          {allReviews.length > 0 && (
            <div className="detail-panel__section">
              <h2 className="detail-panel__section-title">Отзывы ({allReviews.length})</h2>
              {allReviews.map((review, i) => (
                <div key={i} className="detail-panel__review">
                  <div className="detail-panel__review-header">
                    <Stars rating={review.rating} />
                    <span className="detail-panel__review-author">{review.author}</span>
                    <span className="detail-panel__review-date">{review.date}</span>
                  </div>
                  <p className="detail-panel__review-text">"{review.text}"</p>
                </div>
              ))}
            </div>
          )}

          <button className="detail-panel__cta">
            Заказать доставку
          </button>
        </div>
      </div>
    </div>
  );
}
