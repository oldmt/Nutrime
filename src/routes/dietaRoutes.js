const router = require("express").Router();
const controller = require("../controllers/dietaController");

router.get("/", controller.listar);
router.post("/", controller.prescrever);

module.exports = router;
