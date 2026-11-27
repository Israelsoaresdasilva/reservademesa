const express = require("express");
const router  = express.Router();
const ctrl    = require("../controllers/mesasController");

router.get("/",                      ctrl.listarMesas);
router.get("/disponibilidade",       ctrl.verificarDisponibilidade);
router.get("/:id",                   ctrl.buscarMesa);
router.put("/:id",                   ctrl.atualizarMesa);

module.exports = router;
