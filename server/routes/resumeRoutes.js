import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

const jsonFields = ['skills', 'education', 'experience', 'projects'];

function serializeResume(row) {
  if (!row) return row;
  const result = { ...row };
  for (const field of jsonFields) {
    if (typeof result[field] === 'string') {
      try { result[field] = JSON.parse(result[field]); } catch { result[field] = []; }
    }
  }
  return result;
}

function normalizePayload(body) {
  const payload = {
    full_name: String(body.full_name || '').trim(),
    job_title: String(body.job_title || '').trim(),
    email: String(body.email || '').trim(),
    phone: String(body.phone || '').trim(),
    location: String(body.location || '').trim(),
    website: String(body.website || '').trim(),
    summary: String(body.summary || '').trim(),
    skills: JSON.stringify(Array.isArray(body.skills) ? body.skills : []),
    education: JSON.stringify(Array.isArray(body.education) ? body.education : []),
    experience: JSON.stringify(Array.isArray(body.experience) ? body.experience : []),
    projects: JSON.stringify(Array.isArray(body.projects) ? body.projects : []),
    template: ['classic', 'modern'].includes(body.template) ? body.template : 'classic'
  };
  return payload;
}

const columns = [
  'full_name', 'job_title', 'email', 'phone', 'location', 'website',
  'summary', 'skills', 'education', 'experience', 'projects', 'template'
];

router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, full_name, job_title, email, template, created_at, updated_at FROM resumes ORDER BY updated_at DESC'
    );
    res.json(rows);
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM resumes WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Resume not found.' });
    res.json(serializeResume(rows[0]));
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const payload = normalizePayload(req.body);
    if (!payload.full_name) return res.status(400).json({ message: 'Full name is required.' });
    const values = columns.map((column) => payload[column]);
    const placeholders = columns.map(() => '?').join(', ');
    const [result] = await pool.execute(
      `INSERT INTO resumes (${columns.join(', ')}) VALUES (${placeholders})`, values
    );
    const [rows] = await pool.execute('SELECT * FROM resumes WHERE id = ?', [result.insertId]);
    res.status(201).json(serializeResume(rows[0]));
  } catch (error) { next(error); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const payload = normalizePayload(req.body);
    if (!payload.full_name) return res.status(400).json({ message: 'Full name is required.' });
    const assignments = columns.map((column) => `${column} = ?`).join(', ');
    const values = [...columns.map((column) => payload[column]), req.params.id];
    const [result] = await pool.execute(`UPDATE resumes SET ${assignments} WHERE id = ?`, values);
    if (!result.affectedRows) return res.status(404).json({ message: 'Resume not found.' });
    const [rows] = await pool.execute('SELECT * FROM resumes WHERE id = ?', [req.params.id]);
    res.json(serializeResume(rows[0]));
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM resumes WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Resume not found.' });
    res.json({ message: 'Resume deleted successfully.' });
  } catch (error) { next(error); }
});

export default router;
