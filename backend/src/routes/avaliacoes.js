const express = require("express");
const router  = express.Router();
const ctrl    = require("../controllers/avaliacoesController");

router.get("/",                ctrl.listarAvaliacoes);
router.get("/:id",             ctrl.buscarAvaliacao);
router.post("/",               ctrl.criarAvaliacao);
router.patch("/:id/curtir",    ctrl.curtirAvaliacao);
router.delete("/:id",          ctrl.deletarAvaliacao);

module.exports = router;
