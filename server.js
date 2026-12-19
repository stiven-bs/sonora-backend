require("dotenv").config();
const dns = require("node:dns");
dns.setServers(["1.1.1.1", "1.0.0.1"]);

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing in .env");
  await connectDB();
  app.listen(PORT, () => console.log(`SONORA API running on port ${PORT}`));
}

start().catch((error) => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
