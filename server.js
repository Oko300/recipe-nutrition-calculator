const dns = require("dns");
dns.setDefaultResultOrder("ipv4first");

require("dotenv").config();
const express = require("express");
const app = express();

const recipeRoutes = require("./routes/recipeRoutes");

app.use(express.json());
app.use(express.static("public"));

app.use("/api/recipe", recipeRoutes);

app.get("/", (req, res) => {
  res.sendFile(process.cwd() + "/public/index.html");
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});