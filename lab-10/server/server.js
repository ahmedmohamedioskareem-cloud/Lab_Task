const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const mongoose = require("mongoose");
const app = require("./app");

const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
const port = Number(process.env.PORT || 5000);

async function startServer() {
  if (!mongoUri) {
    throw new Error("MONGO_URI is not set");
  }

  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB");
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error("MongoDB connection failed:", err.message);
  process.exit(1);
});
