/**
 * Script para inicializar o banco de dados.
 * Execute com: npm run db:init
 */
const fs   = require("fs");
const path = require("path");
const pool = require("./db");

async function init() {
  const schemaPath = path.join(__dirname, "../../../schema.sql");
  const sql = fs.readFileSync(schemaPath, "utf8");

  try {
    await pool.query(sql);
    console.log("✅ Banco de dados inicializado com sucesso!");
    console.log("   Tabelas criadas: clientes, mesas, reservas, reserva_mesas, avaliacoes, avaliacao_categorias");
  } catch (err) {
    console.error("❌ Erro ao inicializar o banco:", err.message);
  } finally {
    await pool.end();
  }
}

init();
