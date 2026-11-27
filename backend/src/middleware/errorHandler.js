// Middleware global de tratamento de erros
function errorHandler(err, req, res, _next) {
  console.error("Erro não tratado:", err);
  res.status(500).json({ erro: "Erro interno do servidor" });
}

module.exports = errorHandler;
