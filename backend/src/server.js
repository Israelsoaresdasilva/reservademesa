require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const express      = require("express");
const cors         = require("cors");
const errorHandler = require("./middleware/errorHandler");

const mesasRouter     = require("./routes/mesas");
const reservasRouter  = require("./routes/reservas");
const avaliacoesRouter = require("./routes/avaliacoes");

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middlewares ──────────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json());

// ── Rotas ────────────────────────────────────────────────────
app.get("/", (_req, res) => {
  res.json({
    servico: "Reserva de Mesa - Ocean Blue API",
    versao:  "1.0.0",
    rotas: {
      mesas:      "/api/mesas",
      reservas:   "/api/reservas",
      avaliacoes: "/api/avaliacoes",
    },
  });
});

app.use("/api/mesas",      mesasRouter);
app.use("/api/reservas",   reservasRouter);
app.use("/api/avaliacoes", avaliacoesRouter);

// ── Rota não encontrada ──────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ erro: "Rota não encontrada" });
});

// ── Tratamento de erros ──────────────────────────────────────
app.use(errorHandler);

// ── Inicia o servidor ────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`   Ambiente: ${process.env.NODE_ENV || "development"}`);
});

module.exports = app;
