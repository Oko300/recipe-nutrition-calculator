const axios = require("axios");
const { normalizeQuantity } = require("../utils/normalize");

const API_KEY = process.env.USDA_API_KEY;

async function getFoodData(query) {
  const response = await axios.get(
    "https://api.nal.usda.gov/fdc/v1/foods/search",
    {
      params: {
        query: query,
        api_key: API_KEY,
        pageSize: 1
      },
      timeout: 15000,
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Accept": "application/json"
      }
    }
  );

  if (!response.data.foods || response.data.foods.length === 0) {
    throw new Error(`Ingredient not found: ${query}`);
  }

  return response.data.foods[0];
}

async function calculateNutrition(recipe) {
  let total = { calories: 0, protein: 0, fat: 0, carbs: 0 };
  const detailedIngredients = [];

  for (let item of recipe.ingredients) {
    const food = await getFoodData(item.name);
    const factor = normalizeQuantity(item.quantity, item.unit);
    const nutrients = extractNutrients(food, factor);

    total.calories += nutrients.calories;
    total.protein  += nutrients.protein;
    total.fat      += nutrients.fat;
    total.carbs    += nutrients.carbs;

    detailedIngredients.push({ name: item.name, ...nutrients });
  }

  const servings = recipe.servings || 1;

  return {
    servings,
    total: {
      calories: Math.round(total.calories * 10) / 10,
      protein:  Math.round(total.protein  * 10) / 10,
      fat:      Math.round(total.fat      * 10) / 10,
      carbs:    Math.round(total.carbs    * 10) / 10
    },
    perServing: {
      calories: Math.round((total.calories / servings) * 10) / 10,
      protein:  Math.round((total.protein  / servings) * 10) / 10,
      fat:      Math.round((total.fat      / servings) * 10) / 10,
      carbs:    Math.round((total.carbs    / servings) * 10) / 10
    },
    ingredients: detailedIngredients
  };
}

function extractNutrients(food, factor) {
  const nutrients = food.foodNutrients;

  const get = (name) =>
    nutrients.find(n =>
      n.nutrientName.toLowerCase().includes(name)
    )?.value || 0;

  return {
    calories: Math.round(get("energy")       * factor * 10) / 10,
    protein:  Math.round(get("protein")      * factor * 10) / 10,
    fat:      Math.round(get("total lipid")  * factor * 10) / 10,
    carbs:    Math.round(get("carbohydrate") * factor * 10) / 10
  };
}

module.exports = { calculateNutrition };