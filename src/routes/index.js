const router = require("express").Router();

router.use("/pacientes", require("./pacienteRoutes"));
router.use("/nutricionistas", require("./nutricionistaRoutes"));
router.use("/consultas", require("./consultaRoutes"));
router.use("/dietas", require("./dietaRoutes"));

module.exports = router;
