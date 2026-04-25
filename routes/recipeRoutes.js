const express = require("express");
const router = express.Router();

const { calculateNutrition } = require("../services/usdaService");

router.post("/calculate", async (req, res) => {
  try {
    const recipe = req.body;

    const result = await calculateNutrition(recipe);

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;