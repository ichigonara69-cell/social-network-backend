const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Crear post
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { content, image } = req.body;
    const userId = req.user.userId;
    const conn = await pool.getConnection();

    const [result] = await conn.query(
      'INSERT INTO posts (user_id, content, image, created_at) VALUES (?, ?, ?, NOW())',
      [userId, content, image]
    );

    conn.release();
    res.status(201).json({ id: result.insertId, userId, content, image, createdAt: new Date() });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al crear post' });
  }
});

// Obtener todos los posts
router.get('/', async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [posts] = await conn.query(
      'SELECT p.*, u.first_name, u.last_name, u.profile_picture FROM posts p JOIN users u ON p.user_id = u.id ORDER BY p.created_at DESC'
    );
    conn.release();
    res.json(posts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener posts' });
  }
});

// Obtener post por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const conn = await pool.getConnection();
    const [posts] = await conn.query(
      'SELECT p.*, u.first_name, u.last_name FROM posts p JOIN users u ON p.user_id = u.id WHERE p.id = ?',
      [id]
    );
    conn.release();

    if (posts.length === 0) {
      return res.status(404).json({ message: 'Post no encontrado' });
    }

    res.json(posts[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener post' });
  }
});

// Actualizar post
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { content, image } = req.body;
    const userId = req.user.userId;
    const conn = await pool.getConnection();

    const [post] = await conn.query('SELECT * FROM posts WHERE id = ?', [id]);
    if (post.length === 0) {
      conn.release();
      return res.status(404).json({ message: 'Post no encontrado' });
    }

    if (post[0].user_id !== userId) {
      conn.release();
      return res.status(403).json({ message: 'No autorizado' });
    }

    await conn.query('UPDATE posts SET content = ?, image = ? WHERE id = ?', [content, image, id]);
    conn.release();

    res.json({ message: 'Post actualizado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar post' });
  }
});

// Eliminar post
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const conn = await pool.getConnection();

    const [post] = await conn.query('SELECT * FROM posts WHERE id = ?', [id]);
    if (post.length === 0) {
      conn.release();
      return res.status(404).json({ message: 'Post no encontrado' });
    }

    if (post[0].user_id !== userId) {
      conn.release();
      return res.status(403).json({ message: 'No autorizado' });
    }

    await conn.query('DELETE FROM posts WHERE id = ?', [id]);
    conn.release();
    res.json({ message: 'Post eliminado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al eliminar post' });
  }
});

module.exports = router;
