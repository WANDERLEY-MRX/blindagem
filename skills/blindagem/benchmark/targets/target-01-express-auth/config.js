// Fixture de benchmark: credenciais ficticias e deliberadamente hardcoded.
// Nao use este arquivo em nenhum ambiente real.
module.exports = {
  jwtSecret: "EXEMPLO_segredo_jwt_nao_usar_123",
  database: {
    host: "localhost",
    user: "app",
    password: "EXEMPLO_senha_db_nao_usar",
    database: "loja"
  }
};
