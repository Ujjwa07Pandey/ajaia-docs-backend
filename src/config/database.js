import "dotenv/config";
import { Sequelize } from "sequelize";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing. Copy .env.example to .env and configure it.");
}

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  logging: false,
  dialectOptions: {
    ssl: process.env.DB_SSL === "false"
      ? false
      : { require: true, rejectUnauthorized: false }
  },
  pool: { max: 5, min: 0, acquire: 30000, idle: 10000 }
});

export default sequelize;
