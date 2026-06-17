import { CUISINES } from "../data/restaurants";

const CUISINE_EMOJI = {
  All: "🌍", Russian: "🥟", European: "🥐", American: "🍔",
  Various: "🍱", Seafood: "🦞", Vegetarian: "🥗",
  Korean: "🥢", Indian: "🫙", Italian: "🍕", International: "☕",
};

const FILTER_TRANSLATIONS = {
  ru: {
    placeholder: "Ресторан, кухня или блюдо (например: суши, борщ, пицца)…",
    All: "Все",
    Russian: "Русская",
    European: "Европейская",
    American: "Американская",
    Various: "Разное",
    Seafood: "Морепродукты",
    Vegetarian: "Вегетарианская",
    Korean: "Корейская",
    Indian: "Индийская",
    Italian: "Итальянская",
    International: "Международная",
    clear: "Очистить",
  },
  en: {
    placeholder: "Restaurant, cuisine or dish (for example: sushi, borscht, pizza)…",
    All: "All",
    Russian: "Russian",
    European: "European",
    American: "American",
    Various: "Various",
    Seafood: "Seafood",
    Vegetarian: "Vegetarian",
    Korean: "Korean",
    Indian: "Indian",
    Italian: "Italian",
    International: "International",
    clear: "Clear",
  },
  fr: {
    placeholder: "Restaurant, cuisine ou plat (par exemple : sushi, bortsch, pizza)…",
    All: "Tous",
    Russian: "Russe",
    European: "Européenne",
    American: "Américaine",
    Various: "Divers",
    Seafood: "Fruits de mer",
    Vegetarian: "Végétarienne",
    Korean: "Coréenne",
    Indian: "Indienne",
    Italian: "Italienne",
    International: "Internationale",
    clear: "Effacer",
  },
  es: {
    placeholder: "Restaurante, cocina o plato (por ejemplo: sushi, borscht, pizza)…",
    All: "Todos",
    Russian: "Rusa",
    European: "Europea",
    American: "Americana",
    Various: "Varios",
    Seafood: "Mariscos",
    Vegetarian: "Vegetariana",
    Korean: "Coreana",
    Indian: "India",
    Italian: "Italiana",
    International: "Internacional",
    clear: "Borrar",
  },
  ja: {
    placeholder: "レストラン、料理、または料理名（例：寿司、ボルシチ、ピザ）…",
    All: "すべて",
    Russian: "ロシア料理",
    European: "ヨーロッパ料理",
    American: "アメリカ料理",
    Various: "その他",
    Seafood: "シーフード",
    Vegetarian: "ベジタリアン",
    Korean: "韓国料理",
    Indian: "インド料理",
    Italian: "イタリア料理",
    International: "インターナショナル",
    clear: "クリア",
  },
  de: {
    placeholder: "Restaurant, Küche oder Gericht (z. B.: Sushi, Borschtsch, Pizza)…",
    All: "Alle",
    Russian: "Russisch",
    European: "Europäisch",
    American: "Amerikanisch",
    Various: "Verschieden",
    Seafood: "Meeresfrüchte",
    Vegetarian: "Vegetarisch",
    Korean: "Koreanisch",
    Indian: "Indisch",
    Italian: "Italienisch",
    International: "International",
    clear: "Löschen",
  },
  it: {
    placeholder: "Ristorante, cucina o piatto (per esempio: sushi, borscht, pizza)…",
    All: "Tutti",
    Russian: "Russa",
    European: "Europea",
    American: "Americana",
    Various: "Varie",
    Seafood: "Pesce",
    Vegetarian: "Vegetariana",
    Korean: "Coreana",
    Indian: "Indiana",
    Italian: "Italiana",
    International: "Internazionale",
    clear: "Cancella",
  },
  pt: {
    placeholder: "Restaurante, cozinha ou prato (por exemplo: sushi, borscht, pizza)…",
    All: "Todos",
    Russian: "Russa",
    European: "Europea",
    American: "Americana",
    Various: "Vários",
    Seafood: "Frutos do mar",
    Vegetarian: "Vegetariana",
    Korean: "Coreana",
    Indian: "Indiana",
    Italian: "Italiana",
    International: "Internacional",
    clear: "Limpar",
  },
  zh: {
    placeholder: "餐厅、菜系或菜品（例如：寿司、红菜汤、披萨）…",
    All: "全部",
    Russian: "俄式",
    European: "欧洲式",
    American: "美式",
    Various: "其他",
    Seafood: "海鲜",
    Vegetarian: "素食",
    Korean: "韩国料理",
    Indian: "印度料理",
    Italian: "意大利料理",
    International: "国际",
    clear: "清除",
  },
  ko: {
    placeholder: "레스토랑, 요리 또는 메뉴 (예: 스시, 보르시치, 피자)…",
    All: "모두",
    Russian: "러시아식",
    European: "유럽식",
    American: "미국식",
    Various: "기타",
    Seafood: "해산물",
    Vegetarian: "채식",
    Korean: "한국식",
    Indian: "인도식",
    Italian: "이탈리아식",
    International: "인터내셔널",
    clear: "지우기",
  },
};

export default function FilterBar({ search, selectedCuisines, onSearch, onCuisine, language, resultCount }) {
  const locale = FILTER_TRANSLATIONS[language] || FILTER_TRANSLATIONS['ru'];
  const hasActiveFilters = !selectedCuisines.includes('All') || search;

  const handleResetAll = () => {
    onSearch('');
    onCuisine('All');
  };

  return (
    <div className="filterbar">
      <div className="filterbar__search-wrap">
        <span className="filterbar__search-icon">🔍</span>
        <input
          className="filterbar__search"
          type="text"
          placeholder={locale.placeholder}
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
        {search && (
          <button className="filterbar__clear" onClick={() => onSearch("")} aria-label={locale.clear}>✕</button>
        )}
      </div>
      <div className="filterbar__controls">
        <div className="filterbar__row">
          <div className="filterbar__chips">
            {CUISINES.map((c) => {
              const isActive = selectedCuisines.includes(c);
              return (
                <button
                  key={c}
                  className={`chip ${isActive ? "chip--active" : ""}`}
                  onClick={() => onCuisine(c)}
                >
                  <span className="chip__emoji">{CUISINE_EMOJI[c] || "🍴"}</span>
                  {locale[c] || c}
                </button>
              );
            })}
          </div>
        </div>
        {hasActiveFilters && (
          <div className="filterbar__actions">
            <span className="filterbar__status">🔍 {!selectedCuisines.includes('All') ? `${selectedCuisines.length} фильтр${selectedCuisines.length > 1 ? 'ов' : 'а'}` : ''}{search && selectedCuisines.includes('All') ? '📝 Поиск' : search && !selectedCuisines.includes('All') ? ' + 📝 Поиск' : ''}</span>
            <button className="filterbar__reset" onClick={handleResetAll}>
              Сбросить всё
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
