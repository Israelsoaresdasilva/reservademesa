const pool = require("../config/db");

// GET /api/reservas — lista todas as reservas (com cliente e mesas)
async function listarReservas(req, res) {
  try {
    const { data } = req.query;
    let query = `
      SELECT r.id, r.data_reserva, r.horario, r.status, r.observacoes, r.criado_em,
             c.id AS cliente_id, c.nome, c.cpf,
             ARRAY_AGG(m.numero ORDER BY m.numero) AS mesas
        FROM reservas r
        JOIN clientes c ON c.id = r.cliente_id
        LEFT JOIN reserva_mesas rm ON rm.reserva_id = r.id
        LEFT JOIN mesas m ON m.id = rm.mesa_id
    `;
    const params = [];

    if (data) {
      params.push(data);
      query += ` WHERE r.data_reserva = $1`;
    }

    query += ` GROUP BY r.id, c.id ORDER BY r.data_reserva DESC, r.criado_em DESC`;

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

// GET /api/reservas/:id — busca reserva pelo id
async function buscarReserva(req, res) {
  try {
    const { rows } = await pool.query(
      `SELECT r.id, r.data_reserva, r.horario, r.status, r.observacoes, r.criado_em,
              c.nome, c.cpf, c.email, c.telefone,
              ARRAY_AGG(m.numero ORDER BY m.numero) AS mesas
         FROM reservas r
         JOIN clientes c ON c.id = r.cliente_id
         LEFT JOIN reserva_mesas rm ON rm.reserva_id = r.id
         LEFT JOIN mesas m ON m.id = rm.mesa_id
        WHERE r.id = $1
        GROUP BY r.id, c.id`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ erro: "Reserva não encontrada" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

// GET /api/reservas/cpf/:cpf — busca reservas de um cliente pelo CPF
async function buscarReservasPorCpf(req, res) {
  try {
    const { rows } = await pool.query(
      `SELECT r.id, r.data_reserva, r.horario, r.status, r.observacoes,
              c.nome, c.cpf,
              ARRAY_AGG(m.numero ORDER BY m.numero) AS mesas
         FROM reservas r
         JOIN clientes c ON c.id = r.cliente_id
         LEFT JOIN reserva_mesas rm ON rm.reserva_id = r.id
         LEFT JOIN mesas m ON m.id = rm.mesa_id
        WHERE c.cpf = $1
        GROUP BY r.id, c.id
        ORDER BY r.data_reserva DESC`,
      [req.params.cpf]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

// POST /api/reservas — cria nova reserva
// Body: { nome, cpf, email?, telefone?, data, horario?, mesas: [numero...], observacoes? }
async function criarReserva(req, res) {
  const { nome, cpf, email, telefone, data, horario, mesas, observacoes } = req.body;

  if (!cpf || !data || !mesas || !mesas.length) {
    return res.status(400).json({ erro: "Campos obrigatórios: cpf, data, mesas" });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Upsert do cliente
    const clienteRes = await client.query(
      `INSERT INTO clientes (nome, cpf, email, telefone)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (cpf) DO UPDATE
          SET nome     = COALESCE(EXCLUDED.nome, clientes.nome),
              email    = COALESCE(EXCLUDED.email, clientes.email),
              telefone = COALESCE(EXCLUDED.telefone, clientes.telefone)
       RETURNING id`,
      [nome || "Cliente", cpf, email || null, telefone || null]
    );
    const clienteId = clienteRes.rows[0].id;

    // Verifica se as mesas já estão reservadas na data
    const conflito = await client.query(
      `SELECT m.numero
         FROM reserva_mesas rm
         JOIN reservas r ON r.id = rm.reserva_id
         JOIN mesas m    ON m.id = rm.mesa_id
        WHERE r.data_reserva = $1
          AND r.status = 'confirmada'
          AND m.numero = ANY($2::int[])`,
      [data, mesas]
    );
    if (conflito.rows.length > 0) {
      const ocupadas = conflito.rows.map((r) => r.numero).join(", ");
      await client.query("ROLLBACK");
      return res.status(409).json({
        erro: `Mesa(s) já reservada(s) nesta data: ${ocupadas}`,
      });
    }

    // Cria a reserva
    const reservaRes = await client.query(
      `INSERT INTO reservas (cliente_id, data_reserva, horario, observacoes)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [clienteId, data, horario || null, observacoes || null]
    );
    const reservaId = reservaRes.rows[0].id;

    // Busca ids das mesas pelos números
    const mesasRes = await client.query(
      "SELECT id, numero FROM mesas WHERE numero = ANY($1::int[])",
      [mesas]
    );
    if (mesasRes.rows.length !== mesas.length) {
      await client.query("ROLLBACK");
      return res.status(400).json({ erro: "Um ou mais números de mesa são inválidos" });
    }

    // Insere as relações reserva_mesas
    for (const mesa of mesasRes.rows) {
      await client.query(
        "INSERT INTO reserva_mesas (reserva_id, mesa_id) VALUES ($1, $2)",
        [reservaId, mesa.id]
      );
    }

    await client.query("COMMIT");
    res.status(201).json({
      id: reservaId,
      mensagem: "Reserva criada com sucesso!",
      data,
      mesas,
      nome: nome || "Cliente",
    });
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(500).json({ erro: err.message });
  } finally {
    client.release();
  }
}

// PATCH /api/reservas/:id/cancelar — cancela uma reserva
async function cancelarReserva(req, res) {
  try {
    const { rows } = await pool.query(
      `UPDATE reservas SET status = 'cancelada'
        WHERE id = $1 AND status = 'confirmada'
        RETURNING id`,
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ erro: "Reserva não encontrada ou já cancelada" });
    }
    res.json({ mensagem: "Reserva cancelada com sucesso" });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

// DELETE /api/reservas/:id — remove uma reserva (admin)
async function deletarReserva(req, res) {
  try {
    const { rowCount } = await pool.query(
      "DELETE FROM reservas WHERE id = $1",
      [req.params.id]
    );
    if (!rowCount) return res.status(404).json({ erro: "Reserva não encontrada" });
    res.json({ mensagem: "Reserva removida com sucesso" });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

module.exports = {
  listarReservas,
  buscarReserva,
  buscarReservasPorCpf,
  criarReserva,
  cancelarReserva,
  deletarReserva,
};
