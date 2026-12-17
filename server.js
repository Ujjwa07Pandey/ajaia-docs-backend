import "dotenv/config";
import app from "./src/app.js";
import sequelize from "./src/models/index.js";

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log("PostgreSQL connected.");

    // Convenient for local development. Use migrations for production schema changes.
    await sequelize.sync();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Document API listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Could not start server:", error);
    process.exit(1);
  }
}

start();
