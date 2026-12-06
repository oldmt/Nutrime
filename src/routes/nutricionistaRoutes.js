const router = require("express").Router();
const controller = require("../controllers/nutricionistaController");

router.get("/", controller.listar);

module.exports = router;
