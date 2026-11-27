const pool = require("../config/db");

// GET /api/mesas — lista todas as mesas
async function listarMesas(req, res) {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM mesas WHERE ativa = TRUE ORDER BY numero"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

// GET /api/mesas/:id — busca uma mesa pelo id
async function buscarMesa(req, res) {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM mesas WHERE id = $1",
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ erro: "Mesa não encontrada" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

// GET /api/mesas/disponibilidade?data=YYYY-MM-DD
// Retorna quais mesas já estão reservadas em uma data
async function verificarDisponibilidade(req, res) {
  const { data } = req.query;
  if (!data) return res.status(400).json({ erro: "Parâmetro 'data' é obrigatório" });

  try {
    const { rows } = await pool.query(
      `SELECT DISTINCT rm.mesa_id
       FROM reserva_mesas rm
       JOIN reservas r ON r.id = rm.reserva_id
       WHERE r.data_reserva = $1
         AND r.status = 'confirmada'`,
      [data]
    );
    const reservadas = rows.map((r) => r.mesa_id);
    res.json({ data, mesas_reservadas: reservadas });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

// PUT /api/mesas/:id — atualiza posição de uma mesa (calibração)
async function atualizarMesa(req, res) {
  const { pos_x, pos_y, lugares, ativa } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE mesas
          SET pos_x   = COALESCE($1, pos_x),
              pos_y   = COALESCE($2, pos_y),
              lugares = COALESCE($3, lugares),
              ativa   = COALESCE($4, ativa)
        WHERE id = $5
        RETURNING *`,
      [pos_x, pos_y, lugares, ativa, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ erro: "Mesa não encontrada" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listarMesas, buscarMesa, verificarDisponibilidade, atualizarMesa };
