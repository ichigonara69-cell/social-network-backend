const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Obtener perfil de usuario
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const conn = await pool.getConnection();
    const [users] = await conn.query(
      'SELECT id, email, first_name, last_name, profile_picture, bio, created_at FROM users WHERE id = ?',
      [id]
    );

    if (users.length === 0) {
      conn.release();
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    conn.release();
    res.json(users[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener usuario' });
  }
});

// Actualizar perfil
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, bio, profilePicture } = req.body;
    const userId = req.user.userId;

    if (parseInt(id) !== userId) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    const conn = await pool.getConnection();
    await conn.query(
      'UPDATE users SET first_name = ?, last_name = ?, bio = ?, profile_picture = ? WHERE id = ?',
      [firstName, lastName, bio, profilePicture, id]
    );

    const [user] = await conn.query(
      'SELECT id, email, first_name, last_name, bio, profile_picture FROM users WHERE id = ?',
      [id]
    );
    conn.release();

    res.json(user[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar perfil' });
  }
});

// Buscar usuarios
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const conn = await pool.getConnection();
    const [users] = await conn.query(
      'SELECT id, email, first_name, last_name, profile_picture FROM users WHERE first_name LIKE ? OR last_name LIKE ? OR email LIKE ? LIMIT 20',
      [`%${query}%`, `%${query}%`, `%${query}%`]
    );
    conn.release();
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al buscar usuarios' });
  }
});

module.exports = router;
