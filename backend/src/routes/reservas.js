const express = require("express");
const router  = express.Router();
const ctrl    = require("../controllers/reservasController");

router.get("/",                    ctrl.listarReservas);
router.get("/cpf/:cpf",           ctrl.buscarReservasPorCpf);
router.get("/:id",                 ctrl.buscarReserva);
router.post("/",                   ctrl.criarReserva);
router.patch("/:id/cancelar",      ctrl.cancelarReserva);
router.delete("/:id",              ctrl.deletarReserva);

module.exports = router;
