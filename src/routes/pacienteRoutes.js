const router = require("express").Router();
const controller = require("../controllers/pacienteController");

router.get("/", controller.listar);
router.post("/", controller.cadastrar);

module.exports = router;
