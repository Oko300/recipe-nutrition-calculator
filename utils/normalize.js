function normalizeQuantity(quantity, unit) {
  const unitMap = {
    g: 1,
    gram: 1,
    grams: 1,
    kg: 1000,
    ml: 1,
    l: 1000,
    cup: 240,
    tbsp: 15,
    tsp: 5
  };

  const factor = unitMap[unit.toLowerCase()] || 1;

  return quantity * factor / 100; // USDA values are per 100g
}

module.exports = { normalizeQuantity };