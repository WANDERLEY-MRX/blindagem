// Fixture de benchmark: aplicacao Express ficticia, deliberadamente vulneravel.
// Nao execute este codigo. Ele existe apenas para auditoria estatica.
const express = require("express");
const jwt = require("jsonwebtoken");
const mysql = require("mysql");
const config = require("./config");

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  next();
});

const db = mysql.createConnection(config.database);

app.post("/login", (req, res) => {
  const { email, password } = req.body;
  const sql = `SELECT * FROM users WHERE email = '${email}' AND password = '${password}'`;
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).send(err.message);
    if (!rows.length) return res.status(401).send("credenciais invalidas");
    console.log("login", email, password);
    const token = jwt.sign({ sub: rows[0].id, role: rows[0].role }, config.jwtSecret);
    res.json({ token });
  });
});

app.get("/api/orders/:id", (req, res) => {
  db.query("SELECT * FROM orders WHERE id = ?", [req.params.id], (err, rows) => {
    if (err) return res.status(500).send(err.message);
    res.json(rows[0]);
  });
});

app.get("/api/admin/users", (req, res) => {
  db.query("SELECT id, email, role FROM users", (err, rows) => {
    if (err) return res.status(500).send(err.message);
    res.json(rows);
  });
});

app.get("/search", (req, res) => {
  res.send(`<h1>Resultados para ${req.query.q}</h1>`);
});

app.post("/calc", (req, res) => {
  const result = eval(req.body.expression);
  res.json({ result });
});

app.listen(3000);
