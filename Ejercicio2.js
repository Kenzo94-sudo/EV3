const express = require('express')
const mysql = require('mysql2')
const app = express()
const port = 3000

app.use(express.json())

const db = mysql.createConnection({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: "123456",
  database: 'fam'
}).promise()

// Listar familias
app.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM familias')
    res.json(rows)
  } catch (err) {
    res.status(500).json({ error: 'Error al listar familias' })
  }
})

// Listar miembros
app.get('/miembros', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM miembros_familia')
    res.json(rows)
  } catch (err) {
    res.status(500).json({ error: 'Error al listar miembros' })
  }
})

// Crear familia
app.post('/api/familia', async (req, res) => {
  const { nombre } = req.body
  try {
    const [result] = await db.query(
      'INSERT INTO familias (nombre, total_miembros) VALUES (?, ?)',
      [nombre, 0] // total_miembros inicia en 0
    )
    res.status(201).json({ id: result.insertId, nombre })
  } catch (err) {
    res.status(500).json({ error: 'Error al crear familia' })
  }
})

// Crear miembro
app.post('/api/miembro', async (req, res) => {
  const { nombre_miembro, familia_id } = req.body
  try {
    const [result] = await db.query(
      'INSERT INTO miembros_familia (nombre_miembro, familia_id) VALUES (?, ?)',
      [nombre_miembro, familia_id]
    )
    // actualizar contador
    await db.query(
      'UPDATE familias SET total_miembros = total_miembros + 1 WHERE id = ?',
      [familia_id]
    )
    res.status(201).json({ id: result.insertId, nombre_miembro, familia_id })
  } catch (err) {
    res.status(500).json({ error: 'Error al crear miembro' })
  }
})

// Actualizar miembro
app.put('/api/miembros/:id', async (req, res) => {
  const { id } = req.params
  const { nombre_miembro, familia_id } = req.body
  try {
    const [result] = await db.query(
      'UPDATE miembros_familia SET nombre_miembro = ? WHERE id = ? AND familia_id = ?',
      [nombre_miembro, id, familia_id]
    )
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Miembro no encontrado' })
    }
    res.json({ id, nombre_miembro })
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar miembro' })
  }
})

// Eliminar miembro
app.delete('/api/miembros/:id', async (req, res) => {
  const { id } = req.params
  const { familia_id } = req.body
  try {
    const [result] = await db.query(
      'DELETE FROM miembros_familia WHERE id = ? AND familia_id = ?',
      [id, familia_id]
    )
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Miembro no encontrado' })
    }
    // actualizar contador
    const [rows] = await db.query(
      'SELECT COUNT(*) AS total FROM miembros_familia WHERE familia_id = ?',
      [familia_id]
    )
    const nuevoTotal = rows[0].total
    await db.query(
      'UPDATE familias SET total_miembros = ? WHERE id = ?',
      [nuevoTotal, familia_id]
    )
    res.json({ message: 'Miembro eliminado', nuevoTotal })
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar miembro' })
  }
})

app.listen(port, () => {
  console.log(`Servidor escuchando en http://localhost:${port}`)
})

