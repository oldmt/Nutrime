const router = require("express").Router();
const controller = require("../controllers/consultaController");

router.get("/", controller.listar);
router.post("/", controller.marcar);
router.patch("/:id/confirmar", controller.confirmar);   // nutricionista
router.patch("/:id/adiar", controller.adiar);           // nutricionista
router.patch("/:id/reagendar", controller.reagendar);   // administrador
router.patch("/:id/cancelar", controller.cancelar);     // administrador

module.exports = router;
