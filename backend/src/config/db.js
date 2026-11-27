const { Pool } = require("pg");
require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });

const pool = new Pool({
  host:     process.env.DB_HOST     || "localhost",
  port:     Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME     || "reserva_de_mesa",
  user:     process.env.DB_USER     || "postgres",
  password: process.env.DB_PASSWORD || "",
});

pool.on("connect", () => {
  console.log("✅ Conectado ao PostgreSQL");
});

pool.on("error", (err) => {
  console.error("❌ Erro na conexão com o PostgreSQL:", err.message);
});

module.exports = pool;
