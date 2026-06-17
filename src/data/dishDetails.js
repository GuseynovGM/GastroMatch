const PARAMETER_META = {
  cuisine: { label: 'Кухня', tone: 'cuisine' },
  vegan: { label: 'Веганское', tone: 'vegan' },
  vegetarian: { label: 'Вегетарианское', tone: 'vegetarian' },
  keto: { label: 'Кето', tone: 'keto' },
  meat: { label: 'Мясное', tone: 'protein' },
  fish: { label: 'Рыбное', tone: 'seafood' },
  protein: { label: 'Высокобелковое', tone: 'protein' },
  fatty: { label: 'Жирное', tone: 'fatty' },
  sweet: { label: 'Сладкое', tone: 'sweet' },
  salty: { label: 'Соленое', tone: 'salty' },
  spicy: { label: 'Острое', tone: 'spicy' },
  light: { label: 'Легкое', tone: 'light' },
  dairy: { label: 'Молочное', tone: 'dairy' },
  gluten: { label: 'Глютен', tone: 'gluten' },
};

const CUISINE_LABELS = {
  Russian: 'Русская',
  European: 'Европейская',
  American: 'Американская',
  Various: 'Авторская',
  Seafood: 'Рыбная',
  Vegetarian: 'Вегетарианская',
  Korean: 'Азиатская',
  Indian: 'Индийская',
  Italian: 'Итальянская',
  International: 'Международная',
};

const uniq = (items) => [...new Set(items.filter(Boolean))];
const hasAny = (value, words) => words.some((word) => value.includes(word));

const RECIPE_HINTS = [
  { keys: ['филадельфия'], type: 'ролл', ingredients: ['рис', 'нори', 'лосось', 'сливочный сыр', 'огурец'], portion: 260, kcal100: 190, p100: 8, f100: 7, c100: 24, desc: 'Классический ролл с лососем и сливочным сыром, мягкий по вкусу и сытный за счет риса.' },
  { keys: ['калифорния'], type: 'ролл', ingredients: ['рис', 'нори', 'крабовая начинка', 'авокадо', 'икра масаго'], portion: 240, kcal100: 180, p100: 7, f100: 6, c100: 25, desc: 'Нежный ролл с морской начинкой, авокадо и легкой сладостью риса.' },
  { keys: ['борщ'], type: 'суп', ingredients: ['свекла', 'капуста', 'картофель', 'говяжий бульон', 'сметана'], portion: 350, kcal100: 70, p100: 4, f100: 3, c100: 8, desc: 'Горячий свекольный суп на насыщенном бульоне с овощами и сметанной подачей.' },
  { keys: ['том ям'], type: 'суп', ingredients: ['бульон том ям', 'креветки', 'грибы', 'лемонграсс', 'чили', 'лайм'], portion: 360, kcal100: 95, p100: 7, f100: 4, c100: 8, desc: 'Острый тайский суп с цитрусовой кислотностью, морепродуктами и пряными травами.' },
  { keys: ['карбонара'], type: 'паста', ingredients: ['паста', 'бекон', 'яичный желток', 'пармезан', 'черный перец'], portion: 320, kcal100: 285, p100: 12, f100: 14, c100: 29, desc: 'Сливочно-сырная паста с беконом, плотная и выразительная по вкусу.' },
  { keys: ['болоньезе'], type: 'паста', ingredients: ['паста', 'говяжий фарш', 'томатный соус', 'пармезан', 'травы'], portion: 340, kcal100: 230, p100: 12, f100: 9, c100: 26, desc: 'Паста с мясным томатным соусом и сыром, сбалансированная по белкам и углеводам.' },
  { keys: ['маргарита'], type: 'пицца', ingredients: ['тесто', 'томатный соус', 'моцарелла', 'базилик', 'оливковое масло'], portion: 420, kcal100: 235, p100: 10, f100: 8, c100: 31, desc: 'Тонкая пицца с томатным соусом, моцареллой и базиликом.' },
  { keys: ['пепперони'], type: 'пицца', ingredients: ['тесто', 'томатный соус', 'моцарелла', 'пепперони', 'специи'], portion: 440, kcal100: 285, p100: 13, f100: 14, c100: 28, desc: 'Пикантная мясная пицца с колбасой пепперони и сыром.' },
  { keys: ['бургер'], type: 'бургер', ingredients: ['булочка', 'котлета', 'сыр', 'соус', 'салат', 'томат'], portion: 300, kcal100: 270, p100: 14, f100: 15, c100: 22, desc: 'Сытный бургер с белковой основой, соусом и овощной прослойкой.' },
  { keys: ['боул'], type: 'боул', ingredients: ['крупа', 'овощи', 'зелень', 'соус', 'белковый компонент'], portion: 360, kcal100: 135, p100: 6, f100: 5, c100: 18, desc: 'Собранное блюдо в формате боула: основа, овощи, соус и белковый компонент.' },
  { keys: ['салат', 'греческий'], type: 'салат', ingredients: ['овощи', 'зелень', 'сыр', 'оливковое масло', 'травы'], portion: 250, kcal100: 125, p100: 4, f100: 9, c100: 7, desc: 'Овощной салат с яркой заправкой и умеренной калорийностью.' },
  { keys: ['стейк', 'рибай'], type: 'мясное основное', ingredients: ['говядина', 'соль', 'перец', 'масло', 'гарнир'], portion: 330, kcal100: 255, p100: 24, f100: 17, c100: 2, desc: 'Плотное мясное блюдо с высоким содержанием белка и минимальным количеством углеводов.' },
  { keys: ['лосось', 'сибас', 'дорада', 'судак', 'палтус'], type: 'рыбное основное', ingredients: ['рыба', 'лимон', 'зелень', 'оливковое масло', 'овощи'], portion: 300, kcal100: 175, p100: 22, f100: 9, c100: 3, desc: 'Рыбное блюдо с высоким содержанием белка и более легким профилем, чем мясные позиции.' },
  { keys: ['кревет', 'устриц', 'гребеш', 'осьминог', 'лобстер'], type: 'морепродукты', ingredients: ['морепродукты', 'лимон', 'зелень', 'соус', 'специи'], portion: 260, kcal100: 145, p100: 21, f100: 5, c100: 4, desc: 'Блюдо из морепродуктов с выраженным белковым профилем и деликатной подачей.' },
  { keys: ['карри', 'масала', 'дал', 'паләк', 'палак'], type: 'карри', ingredients: ['пряный соус', 'специи', 'рис или хлеб', 'овощи', 'белковый компонент'], portion: 330, kcal100: 185, p100: 10, f100: 9, c100: 17, desc: 'Пряное блюдо с насыщенным соусом, специями и согревающим вкусом.' },
  { keys: ['смузи', 'детокс', 'бустер'], type: 'смузи', ingredients: ['фрукты', 'ягоды', 'растительная основа', 'лед'], portion: 320, kcal100: 65, p100: 2, f100: 1, c100: 14, desc: 'Фруктово-ягодный напиток с легким профилем и быстрыми углеводами.' },
  { keys: ['капучино', 'латте', 'раф', 'флэт'], type: 'кофейный напиток', ingredients: ['эспрессо', 'молоко', 'молочная пена'], portion: 250, kcal100: 55, p100: 3, f100: 3, c100: 5, desc: 'Кофейный напиток на молочной основе.' },
  { keys: ['тирамису', 'чизкейк', 'медовик', 'пахлава', 'наполеон', 'крем-брюле', 'синнабон', 'канноли'], type: 'десерт', ingredients: ['сладкая основа', 'крем', 'сахар', 'масло или сыр', 'ароматические добавки'], portion: 150, kcal100: 330, p100: 6, f100: 18, c100: 36, desc: 'Сладкое блюдо с высокой энергетической плотностью, лучше подходит как десертная позиция.' },
];

const findHint = (dish) => {
  const value = `${dish.name} ${dish.category}`.toLowerCase();
  return RECIPE_HINTS.find((hint) => hint.keys.some((key) => value.includes(key)));
};

const classifyDish = (dish, restaurant, hint) => {
  const value = `${dish.name} ${dish.category}`.toLowerCase();
  const isDrink = hasAny(value, ['напит', 'кофе', 'чай', 'пиво', 'вино', 'смузи', 'ласси', 'морс', 'раф', 'латте', 'колд', 'водка', 'соджу', 'чача']);
  const isDessert = hint?.type === 'десерт' || hasAny(value, ['десерт', 'слад', 'торт', 'чизкейк', 'медовик', 'тирамису', 'пахлава', 'морожен', 'синнабон', 'канноли']);
  const isSeafood = hasAny(value, ['лосос', 'рыб', 'лобстер', 'устриц', 'тунец', 'дорада', 'сибас', 'осьминог', 'кревет', 'гребеш', 'палтус', 'судак', 'уха', 'морепродукт']);
  const isMeat = hasAny(value, ['говя', 'куриц', 'свин', 'ягн', 'теля', 'мяс', 'бекон', 'ветчин', 'котлет', 'стейк', 'ребр', 'олени', 'утк', 'пепперони']);
  const plantKeywords = ['веган', 'тофу', 'нут', 'киноа', 'авокадо', 'фалафель', 'овощ', 'гриб', 'панир', 'дал', 'пхали', 'греческий', 'будда', 'суперфуд'];
  const veganKeywords = ['веган', 'тофу', 'нут', 'фалафель', 'детокс', 'овощ', 'дал', 'пхали', 'авокадо'];
  const isVegetarian = !isMeat && !isSeafood && (restaurant.cuisine === 'Vegetarian' || hasAny(value, plantKeywords));
  const isVegan = isVegetarian && !hasAny(value, ['сыр', 'панир', 'моцарелл', 'молок', 'слив', 'яйц', 'сметан']) && hasAny(value, veganKeywords);
  const isSpicy = hasAny(value, ['остр', 'чили', 'карри', 'масала', 'кимчи', 'том ям', 'рамён', 'тикка', 'пад тай']);
  const hasGluten = hasAny(value, ['пицц', 'паста', 'хлеб', 'круассан', 'наан', 'бургер', 'блин', 'лапша', 'сэндвич', 'тост']);
  const hasDairy = hasAny(value, ['сыр', 'панир', 'моцарелл', 'молок', 'слив', 'сметан', 'чиз', 'латте', 'капучино', 'раф']);
  const isFatty = hasAny(value, ['сыр', 'слив', 'масл', 'фри', 'бургер', 'лобстер', 'бекон', 'грудин', 'фуа', 'кольца', 'чиз', 'пепперони']);
  const isHighProtein = isMeat || isSeafood || hasAny(value, ['тофу', 'панир', 'яйц', 'протеин', 'нут', 'дал']);
  const isKeto = isHighProtein && !hasGluten && !hasAny(value, ['рис', 'карто', 'буррито', 'тако', 'десерт', 'сахар', 'медовик']);

  return { isDrink, isDessert, isSeafood, isMeat, isVegetarian, isVegan, isSpicy, hasGluten, hasDairy, isFatty, isHighProtein, isKeto };
};

const fallbackHint = (dish, flags) => {
  if (flags.isDrink) return { type: 'напиток', ingredients: ['основа напитка', 'вода или молоко', 'натуральные добавки'], portion: 300, kcal100: 60, p100: 2, f100: 1, c100: 10, desc: 'Напиток из меню ресторана, подходит для сопровождения основного блюда.' };
  if (flags.isDessert) return { type: 'десерт', ingredients: ['сладкая основа', 'крем или тесто', 'сахар'], portion: 150, kcal100: 320, p100: 6, f100: 16, c100: 38, desc: 'Сладкая позиция с выраженным десертным профилем.' };
  if (flags.isSeafood) return RECIPE_HINTS.find((hint) => hint.type === 'рыбное основное');
  if (flags.isMeat) return { type: 'мясное основное', ingredients: ['мясной компонент', 'гарнир', 'соус', 'специи'], portion: 320, kcal100: 230, p100: 20, f100: 12, c100: 12, desc: 'Сытное основное блюдо с мясной белковой основой.' };
  if (flags.isVegetarian) return { type: 'растительное блюдо', ingredients: ['овощи', 'зелень', 'растительный белок', 'соус'], portion: 280, kcal100: 130, p100: 6, f100: 6, c100: 14, desc: 'Блюдо на растительной основе с умеренной калорийностью.' };
  return { type: dish.category.toLowerCase(), ingredients: ['основной продукт', 'гарнир', 'соус', 'специи'], portion: 280, kcal100: 170, p100: 9, f100: 7, c100: 18, desc: 'Позиция из меню ресторана с расчетным пищевым профилем.' };
};

const makeNutrition = (hint) => {
  const factor = hint.portion / 100;
  return {
    kcal: Math.round(hint.kcal100 * factor),
    protein: Math.round(hint.p100 * factor),
    fat: Math.round(hint.f100 * factor),
    carbs: Math.round(hint.c100 * factor),
    per100: { kcal: hint.kcal100, protein: hint.p100, fat: hint.f100, carbs: hint.c100 },
  };
};

const makeProperties = (dish, hint, flags) => {
  const allergens = [];
  if (flags.hasDairy) allergens.push('молочные продукты');
  if (flags.isSeafood) allergens.push('рыба/морепродукты');
  if (flags.hasGluten) allergens.push('глютен');
  if (allergens.length === 0) allergens.push('явные аллергены не выделены');

  return {
    type: hint.type,
    portion: flags.isDrink ? `${hint.portion} мл` : `${hint.portion} г`,
    serving: flags.isDrink ? 'напиток' : hasAny(dish.category.toLowerCase(), ['салат', 'закус']) ? 'холодная или комнатная подача' : 'горячая подача',
    density: flags.isDessert || flags.isFatty ? 'плотное' : flags.isVegetarian ? 'легкое или среднее' : 'сытное',
    allergens: allergens.join(', '),
  };
};

export const getDishDetails = (dish, restaurant) => {
  const directHint = findHint(dish);
  const flags = classifyDish(dish, restaurant, directHint);
  const hint = directHint || fallbackHint(dish, flags);
  const nutrition = makeNutrition(hint);
  const properties = makeProperties(dish, hint, flags);

  const tags = [
    { key: 'cuisine', label: CUISINE_LABELS[restaurant.cuisine] || restaurant.cuisine, tone: PARAMETER_META.cuisine.tone },
    flags.isVegan && { key: 'vegan', ...PARAMETER_META.vegan },
    !flags.isVegan && flags.isVegetarian && { key: 'vegetarian', ...PARAMETER_META.vegetarian },
    flags.isKeto && { key: 'keto', ...PARAMETER_META.keto },
    flags.isMeat && { key: 'meat', ...PARAMETER_META.meat },
    flags.isSeafood && { key: 'fish', ...PARAMETER_META.fish },
    flags.isHighProtein && { key: 'protein', ...PARAMETER_META.protein },
    flags.isFatty && { key: 'fatty', ...PARAMETER_META.fatty },
    flags.isDessert && { key: 'sweet', ...PARAMETER_META.sweet },
    !flags.isDessert && !flags.isDrink && { key: 'salty', ...PARAMETER_META.salty },
    flags.isSpicy && { key: 'spicy', ...PARAMETER_META.spicy },
    flags.isVegetarian && !flags.isFatty && { key: 'light', ...PARAMETER_META.light },
    flags.hasDairy && { key: 'dairy', ...PARAMETER_META.dairy },
    flags.hasGluten && { key: 'gluten', ...PARAMETER_META.gluten },
  ].filter(Boolean);

  return {
    ingredients: uniq(hint.ingredients),
    nutrition,
    properties,
    flags,
    diet: [
      { key: 'vegan', label: 'Веганское', value: flags.isVegan },
      { key: 'vegetarian', label: 'Вегетарианское', value: flags.isVegetarian },
      { key: 'keto', label: 'Кето', value: flags.isKeto },
    ],
    tags: uniq(tags.map((tag) => tag.key)).map((key) => tags.find((tag) => tag.key === key)),
    description: hint.desc,
  };
};

export const getRelatedDishes = (dish, restaurant, restaurants, limit = 6) => {
  const current = getDishDetails(dish, restaurant);
  const currentTagKeys = new Set(current.tags.map((tag) => tag.key));
  const currentIngredients = new Set(current.ingredients);

  return restaurants
    .flatMap((candidateRestaurant) =>
      (candidateRestaurant.menu || []).map((candidateDish) => ({
        dish: candidateDish,
        restaurant: candidateRestaurant,
      }))
    )
    .filter((item) => item.dish !== dish)
    .map((item) => {
      const details = getDishDetails(item.dish, item.restaurant);
      const tagMatches = details.tags.filter((tag) => currentTagKeys.has(tag.key)).length;
      const ingredientMatches = details.ingredients.filter((ingredient) => currentIngredients.has(ingredient)).length;
      const sameType = details.properties.type === current.properties.type ? 4 : 0;
      const sameCuisine = item.restaurant.cuisine === restaurant.cuisine ? 2 : 0;
      const nearby = Math.max(0, 2 - (item.restaurant.distance || 0) / 2);
      const sameRestaurant = item.restaurant.id === restaurant.id ? 0.8 : 0;

      return {
        ...item,
        details,
        score: tagMatches * 2 + ingredientMatches + sameType + sameCuisine + nearby + sameRestaurant,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};
