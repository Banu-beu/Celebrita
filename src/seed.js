require("dotenv").config();
const { sequelize, connectDatabase } = require("./config/connection");
const { relations } = require("./config/relations");
const { seedForce } = require("./utils/seedData");

(async () => {
  try {
    await connectDatabase();
    relations();
    await sequelize.sync();
    await seedForce();
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
