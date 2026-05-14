const dotenv = require("dotenv");

dotenv.config();

const app = require("./app");
const { initializeDatabase } = require("./config/db");

const PORT = process.env.PORT || 5050;

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database initialization failed:", error.message);
    process.exit(1);
  });
