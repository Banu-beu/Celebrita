const { Sequelize } = require("sequelize");
const mysql = require("mysql2/promise");

const db = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : "",
  database: process.env.DB_NAME || "celebrita",
};

const sequelize = new Sequelize(db.database, db.user, db.password, {
  host: db.host,
  port: db.port,
  dialect: "mysql",
  logging: false,
  // utf8mb4: ə, ı, ş, ç, ğ, ö, ü və emoji düzgün saxlansın
  define: { timestamps: true, charset: "utf8mb4", collate: "utf8mb4_unicode_ci" },
});

// Database yoxdursa özü yaradır, sonra qoşulur
const connectDatabase = async () => {
  if (!/^[A-Za-z0-9_]+$/.test(db.database)) {
    throw new Error("DB_NAME yalnız hərf, rəqəm və _ ola bilər");
  }
  const conn = await mysql.createConnection({
    host: db.host,
    port: db.port,
    user: db.user,
    password: db.password,
  });
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${db.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await conn.end();

  await sequelize.authenticate();
  console.log("MySQL connection is successful");
};

module.exports = { sequelize, connectDatabase };
