const pool = require("../config/db");

// GET /api/avaliacoes — lista todas as avaliações com categorias
async function listarAvaliacoes(req, res) {
  try {
    const { rows: avaliacoes } = await pool.query(
      `SELECT a.id, a.nome, a.iniciais, a.nota, a.estrelas, a.titulo,
              a.texto, a.satisfeito, a.destaque, a.curtidas,
              TO_CHAR(a.data_avalia, 'Month YYYY') AS data,
              a.criado_em
         FROM avaliacoes a
        ORDER BY a.destaque DESC, a.curtidas DESC, a.criado_em DESC`
    );

    // Busca categorias de todas as avaliações
    const { rows: categorias } = await pool.query(
      "SELECT avaliacao_id, categoria, nota FROM avaliacao_categorias"
    );

    // Agrupa categorias por avaliacao_id
    const catMap = {};
    for (const c of categorias) {
      if (!catMap[c.avaliacao_id]) catMap[c.avaliacao_id] = {};
      catMap[c.avaliacao_id][c.categoria] = c.nota;
    }

    const resultado = avaliacoes.map((a) => ({
      ...a,
      cats: catMap[a.id] || {},
    }));

    res.json(resultado);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

// GET /api/avaliacoes/:id — busca avaliação por id
async function buscarAvaliacao(req, res) {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM avaliacoes WHERE id = $1",
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ erro: "Avaliação não encontrada" });

    const { rows: cats } = await pool.query(
      "SELECT categoria, nota FROM avaliacao_categorias WHERE avaliacao_id = $1",
      [req.params.id]
    );

    const catObj = {};
    cats.forEach((c) => (catObj[c.categoria] = c.nota));

    res.json({ ...rows[0], cats: catObj });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

// POST /api/avaliacoes — cria nova avaliação
// Body: { nome, nota, estrelas, titulo, texto, satisfeito?, cats: { vaga, ar, comida, musica, bebida, atend } }
async function criarAvaliacao(req, res) {
  const { nome, nota, estrelas, titulo, texto, satisfeito, cats } = req.body;

  if (!nome || !nota || !estrelas || !titulo || !texto) {
    return res.status(400).json({
      erro: "Campos obrigatórios: nome, nota, estrelas, titulo, texto",
    });
  }

  // Gera iniciais automaticamente a partir do nome
  const iniciais = nome
    .split(" ")
    .filter((p) => p.length > 0)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const { rows } = await client.query(
      `INSERT INTO avaliacoes (nome, iniciais, nota, estrelas, titulo, texto, satisfeito)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [nome, iniciais, nota, estrelas, titulo, texto, satisfeito !== false]
    );
    const avaliacaoId = rows[0].id;

    // Insere categorias
    if (cats && typeof cats === "object") {
      for (const [categoria, notaCat] of Object.entries(cats)) {
        await client.query(
          "INSERT INTO avaliacao_categorias (avaliacao_id, categoria, nota) VALUES ($1, $2, $3)",
          [avaliacaoId, categoria, notaCat]
        );
      }
    }

    await client.query("COMMIT");
    res.status(201).json({ id: avaliacaoId, mensagem: "Avaliação enviada com sucesso!" });
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(500).json({ erro: err.message });
  } finally {
    client.release();
  }
}

// PATCH /api/avaliacoes/:id/curtir — adiciona uma curtida
async function curtirAvaliacao(req, res) {
  try {
    const { rows } = await pool.query(
      `UPDATE avaliacoes SET curtidas = curtidas + 1 WHERE id = $1 RETURNING curtidas`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ erro: "Avaliação não encontrada" });
    res.json({ curtidas: rows[0].curtidas });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

// DELETE /api/avaliacoes/:id — remove avaliação (admin)
async function deletarAvaliacao(req, res) {
  try {
    const { rowCount } = await pool.query(
      "DELETE FROM avaliacoes WHERE id = $1",
      [req.params.id]
    );
    if (!rowCount) return res.status(404).json({ erro: "Avaliação não encontrada" });
    res.json({ mensagem: "Avaliação removida com sucesso" });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

module.exports = {
  listarAvaliacoes,
  buscarAvaliacao,
  criarAvaliacao,
  curtirAvaliacao,
  deletarAvaliacao,
};
