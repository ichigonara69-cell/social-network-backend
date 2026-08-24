const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Registro
router.post(
  '/register',
  [
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    body('firstName').notEmpty(),
    body('lastName').notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { email, password, firstName, lastName } = req.body;
      const conn = await pool.getConnection();

      // Verificar si usuario existe
      const [userExists] = await conn.query('SELECT * FROM users WHERE email = ?', [email]);
      if (userExists.length > 0) {
        conn.release();
        return res.status(400).json({ message: 'El usuario ya existe' });
      }

      // Hash de contraseña
      const hashedPassword = await bcrypt.hash(password, 10);

      // Crear usuario
      const [result] = await conn.query(
        'INSERT INTO users (email, password, first_name, last_name, created_at) VALUES (?, ?, ?, ?, NOW())',
        [email, hashedPassword, firstName, lastName]
      );

      const userId = result.insertId;
      const token = jwt.sign({ userId, email }, process.env.JWT_SECRET, { expiresIn: '24h' });

      conn.release();

      res.status(201).json({
        message: 'Usuario registrado exitosamente',
        token,
        user: {
          id: userId,
          email,
          firstName,
          lastName
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Error al registrar usuario' });
    }
  }
);

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const conn = await pool.getConnection();

    const [users] = await conn.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      conn.release();
      return res.status(400).json({ message: 'Credenciales inválidas' });
    }

    const user = users[0];
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      conn.release();
      return res.status(400).json({ message: 'Credenciales inválidas' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '24h' });

    conn.release();

    res.json({
      message: 'Login exitoso',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al iniciar sesión' });
  }
});

module.exports = router;
