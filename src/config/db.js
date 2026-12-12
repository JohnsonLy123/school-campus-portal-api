require("dotenv").config({ override: true });
const { Sequelize } = require("sequelize");

const sequelize =
  process.env.DB_DIALECT === "sqlite"
    ? new Sequelize({
        dialect: "sqlite",
        storage: process.env.DB_STORAGE || "./campus_portal.sqlite",
        logging: false,
      })
    : new Sequelize(
        process.env.DB_NAME,
        process.env.DB_USER,
        process.env.DB_PASSWORD,
        {
          host: process.env.DB_HOST || "localhost",
          port: process.env.DB_PORT || 5432,
          dialect: "postgres",
          logging: false,
        }
      );

module.exports = sequelize;
