// Erro de regra de negócio ou de validação, com o código HTTP correspondente.
class AppError extends Error {
  constructor(mensagem, status = 400) {
    super(mensagem);
    this.status = status;
  }
}

module.exports = AppError;
