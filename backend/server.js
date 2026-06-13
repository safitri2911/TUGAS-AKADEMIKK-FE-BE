const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcrypt");
const cookieParser = require("cookie-parser");

const app = express();

app.use(express.json());

app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root1234567",
  database: "akademik",
});

db.connect((err) => {
  if (err) {
    console.log(err);
    return;
  }

  console.log("MySQL Connected");
});


// =====================
// REGISTER
// =====================

app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  try {
    const hashPassword = await bcrypt.hash(
      password,
      10
    );

    db.query(
      "INSERT INTO users(username,password) VALUES (?,?)",
      [username, hashPassword],
      (err, result) => {

        if (err) {
          return res.status(500).json(err);
        }

        res.json({
          message: "Register berhasil",
        });

      }
    );
  } catch (error) {
    res.status(500).json(error);
  }
});


// =====================
// LOGIN
// =====================

app.post("/login", (req, res) => {

  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username=?",
    [username],
    async (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      if (result.length === 0) {
        return res.status(401).json({
          message: "User tidak ditemukan",
        });
      }

      const match =
        await bcrypt.compare(
          password,
          result[0].password
        );

      if (!match) {
        return res.status(401).json({
          message: "Password salah",
        });
      }

      res.cookie("login", username);

      res.json({
        message: "Login berhasil",
      });

    }
  );

});


// =====================
// LOGOUT
// =====================

app.post("/logout", (req, res) => {

  res.clearCookie("login");

  res.json({
    message: "Logout berhasil",
  });

});


// =====================
// GET ALL FAKULTAS
// =====================

app.get("/fakultas", (req, res) => {

  db.query(
    "SELECT * FROM fakultas",
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(result);

    }
  );

});


// =====================
// GET FAKULTAS BY ID
// =====================

app.get("/fakultas/:id", (req, res) => {

  const id = req.params.id;

  db.query(
    "SELECT * FROM fakultas WHERE id=?",
    [id],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(result[0]);

    }
  );

});


// =====================
// CREATE FAKULTAS
// =====================

app.post("/fakultas", (req, res) => {

  const { nama_fakultas } = req.body;

  db.query(
    "INSERT INTO fakultas(nama_fakultas) VALUES(?)",
    [nama_fakultas],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: "Fakultas berhasil ditambah",
      });

    }
  );

});


// =====================
// UPDATE FAKULTAS
// =====================

app.put("/fakultas/:id", (req, res) => {

  const id = req.params.id;

  const { nama_fakultas } = req.body;

  db.query(
    "UPDATE fakultas SET nama_fakultas=? WHERE id=?",
    [
      nama_fakultas,
      id,
    ],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: "Update berhasil",
      });

    }
  );

});


// =====================
// DELETE FAKULTAS
// =====================

app.delete("/fakultas/:id", (req, res) => {

  const id = req.params.id;

  db.query(
    "DELETE FROM fakultas WHERE id=?",
    [id],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: "Delete berhasil",
      });

    }
  );

});


// =====================
// SERVER
// =====================

app.listen(3001, () => {
  console.log("Server Running");
});