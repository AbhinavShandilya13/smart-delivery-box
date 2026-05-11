const express = require("express");
const cors = require("cors");
require("dotenv").config();

const deliveryRoutes = require("./routes/deliveryRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", deliveryRoutes);

app.get("/", (req, res) => {
    res.send("Smart Delivery Box Backend Running 🚀");
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});