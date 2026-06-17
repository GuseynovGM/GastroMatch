const NutritionTotal = ({ label, value, unit }) => (
  <div className="order-total">
    <strong>{value}</strong>
    <span>{label}, {unit}</span>
  </div>
);

export default function OrderPanel({ items, onQuantityChange, onRemove, onClear, onClose, onOpenRestaurant }) {
  const totals = items.reduce(
    (acc, item) => {
      acc.count += item.quantity;
      acc.price += item.dish.price * item.quantity;
      acc.kcal += item.details.nutrition.kcal * item.quantity;
      acc.protein += item.details.nutrition.protein * item.quantity;
      acc.fat += item.details.nutrition.fat * item.quantity;
      acc.carbs += item.details.nutrition.carbs * item.quantity;
      acc.restaurants.add(item.restaurant.name);
      return acc;
    },
    { count: 0, price: 0, kcal: 0, protein: 0, fat: 0, carbs: 0, restaurants: new Set() }
  );

  const restaurants = Array.from(totals.restaurants);

  return (
    <div className="order-panel" onClick={onClose}>
      <section className="order-section" id="order" onClick={(event) => event.stopPropagation()}>
        <div className="order-section__header">
          <div>
            <p className="order-section__eyebrow">Планируемая покупка</p>
            <h2 className="order-section__title">Заказ</h2>
          </div>
          <div className="order-section__actions">
            {items.length > 0 && (
              <button className="order-section__clear" onClick={onClear}>
                Очистить
              </button>
            )}
            <button className="order-section__close" onClick={onClose} aria-label="Закрыть заказ">
              ✕
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="order-empty">
            <strong>Добавьте блюдо из карточки</strong>
            <span>Здесь появятся количество, рестораны и общий КБЖУ будущего заказа.</span>
          </div>
        ) : (
          <>
            <div className="order-summary">
              <NutritionTotal label="позиций" value={totals.count} unit="шт" />
              <NutritionTotal label="ккал" value={totals.kcal} unit="заказ" />
              <NutritionTotal label="белки" value={totals.protein} unit="г" />
              <NutritionTotal label="жиры" value={totals.fat} unit="г" />
              <NutritionTotal label="углеводы" value={totals.carbs} unit="г" />
              <NutritionTotal label="сумма" value={totals.price} unit="₽" />
            </div>

            <div className="order-restaurants">
              <span>Рестораны:</span>
              <div className="order-restaurants__links">
                {restaurants.map((restaurantName) => {
                  const restaurant = items.find((item) => item.restaurant.name === restaurantName)?.restaurant;
                  return (
                    <button key={restaurantName} onClick={() => onOpenRestaurant(restaurant)}>
                      {restaurantName}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="order-items">
              {items.map((item) => (
                <article key={item.id} className="order-item">
                  <div className="order-item__main">
                    <h3>{item.dish.name}</h3>
                    <button className="order-item__restaurant" onClick={() => onOpenRestaurant(item.restaurant)}>
                      {item.restaurant.name}
                    </button>
                    <p>{item.details.properties.type} · {item.dish.price} ₽</p>
                  </div>
                  <div className="order-item__nutrition">
                    <span>{item.details.nutrition.kcal * item.quantity} ккал</span>
                    <span>Б {item.details.nutrition.protein * item.quantity}</span>
                    <span>Ж {item.details.nutrition.fat * item.quantity}</span>
                    <span>У {item.details.nutrition.carbs * item.quantity}</span>
                  </div>
                  <div className="order-item__controls" aria-label={`Количество ${item.dish.name}`}>
                    <button onClick={() => onQuantityChange(item.id, item.quantity - 1)} aria-label="Уменьшить количество">
                      −
                    </button>
                    <strong>{item.quantity}</strong>
                    <button onClick={() => onQuantityChange(item.id, item.quantity + 1)} aria-label="Увеличить количество">
                      +
                    </button>
                  </div>
                  <button className="order-item__remove" onClick={() => onRemove(item.id)}>
                    Убрать
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
