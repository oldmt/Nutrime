const express = require("express");
const path = require("path");
const rotas = require("./routes");
const { naoEncontrado, tratarErros } = require("./middlewares/erros");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));
app.use("/api", rotas);
app.use("/api", naoEncontrado);
app.use(tratarErros);

module.exports = app;
