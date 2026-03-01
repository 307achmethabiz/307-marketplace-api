const express = require("express");
const cors = require("cors");
require("dotenv").config();

const bmwRoutes = require("./routes/bmw");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("307 Marketplace API running");
});

// BMW API
app.use("/api/bmw", bmwRoutes);

const port = process.env.PORT || 5050;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});