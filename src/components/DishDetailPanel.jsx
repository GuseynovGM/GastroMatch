import { useEffect, useState } from 'react';
import { formatDistance } from '../hooks/useDistance';
import { getDishDetails, getRelatedDishes } from '../data/dishDetails';

const Macro = ({ label, value, unit }) => (
  <div className="dish-macro">
    <span className="dish-macro__value">{value}</span>
    <span className="dish-macro__label">{label}, {unit}</span>
  </div>
);

const DietStatus = ({ item }) => (
  <span className={`diet-status ${item.value ? 'diet-status--yes' : 'diet-status--no'}`}>
    <span>{item.label}</span>
    <strong>{item.value ? 'да' : 'нет'}</strong>
  </span>
);

export default function DishDetailPanel({ dish, restaurant, restaurants, onClose, onSelectDish, onAddToOrder }) {
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setAdded(false);
  }, [dish, restaurant]);

  if (!dish || !restaurant) return null;

  const details = getDishDetails(dish, restaurant);
  const related = getRelatedDishes(dish, restaurant, restaurants);

  return (
    <div className="dish-panel" onClick={onClose}>
      <div className="dish-panel__content" onClick={(event) => event.stopPropagation()}>
        <div className="dish-panel__topbar">
          <div>
            <p className="dish-panel__restaurant">{restaurant.name}</p>
            <h1 className="dish-panel__title">{dish.name}</h1>
          </div>
          <button className="dish-panel__close" onClick={onClose} aria-label="Закрыть карточку блюда">✕</button>
        </div>

        <div className="dish-panel__hero">
          <div>
            <p className="dish-panel__category">{details.properties.type} · {dish.category}</p>
            <p className="dish-panel__description">{details.description}</p>
          </div>
          <div className="dish-panel__price">{dish.price} ₽</div>
        </div>

        <button
          className={`dish-panel__order-btn ${added ? 'dish-panel__order-btn--added' : ''}`}
          onClick={() => {
            onAddToOrder(dish, restaurant, details);
            setAdded(true);
            window.setTimeout(() => setAdded(false), 1400);
          }}
        >
          {added ? 'Добавлено в заказ' : 'Добавить в заказ'}
        </button>

        <div className="dish-panel__diet" aria-label="Диетические обозначения блюда">
          {details.diet.map((item) => (
            <DietStatus key={item.key} item={item} />
          ))}
        </div>

        <div className="dish-panel__tags" aria-label="Ключевые параметры блюда">
          {details.tags.map((tag) => (
            <span key={tag.key} className={`dish-tag dish-tag--${tag.tone}`}>
              {tag.label}
            </span>
          ))}
        </div>

        <section className="dish-panel__section">
          <h2 className="dish-panel__section-title">Состав</h2>
          <div className="ingredient-grid">
            {details.ingredients.map((ingredient) => (
              <span key={ingredient} className="ingredient-chip">{ingredient}</span>
            ))}
          </div>
        </section>

        <section className="dish-panel__section">
          <h2 className="dish-panel__section-title">КБЖУ на порцию</h2>
          <p className="dish-panel__note">
            Расчет для порции {details.properties.portion}; на 100 г: {details.nutrition.per100.kcal} ккал,
            Б {details.nutrition.per100.protein} г, Ж {details.nutrition.per100.fat} г, У {details.nutrition.per100.carbs} г.
          </p>
          <div className="dish-macros">
            <Macro label="ккал" value={details.nutrition.kcal} unit="порция" />
            <Macro label="белки" value={details.nutrition.protein} unit="г" />
            <Macro label="жиры" value={details.nutrition.fat} unit="г" />
            <Macro label="углеводы" value={details.nutrition.carbs} unit="г" />
          </div>
        </section>

        <section className="dish-panel__section">
          <h2 className="dish-panel__section-title">Свойства</h2>
          <div className="dish-facts">
            <div><span>Тип блюда</span><strong>{details.properties.type}</strong></div>
            <div><span>Порция</span><strong>{details.properties.portion}</strong></div>
            <div><span>Подача</span><strong>{details.properties.serving}</strong></div>
            <div><span>Сытность</span><strong>{details.properties.density}</strong></div>
            <div><span>Аллергены</span><strong>{details.properties.allergens}</strong></div>
          </div>
        </section>

        {related.length > 0 && (
          <section className="dish-panel__section">
            <h2 className="dish-panel__section-title">Похожие блюда поблизости</h2>
            <div className="related-dishes">
              {related.map((item) => (
                <button
                  key={`${item.restaurant.id}-${item.dish.name}`}
                  className="related-dish"
                  onClick={() => onSelectDish(item.dish, item.restaurant)}
                >
                  <span className="related-dish__name">{item.dish.name}</span>
                  <span className="related-dish__meta">
                    {item.restaurant.name}
                    {item.restaurant.distance != null ? ` · ${formatDistance(item.restaurant.distance)}` : ''}
                  </span>
                  <span className="related-dish__footer">
                    <span>{item.dish.price} ₽</span>
                    <span>{item.dish.category}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
