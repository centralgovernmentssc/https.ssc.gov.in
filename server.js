const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;
const STORE = process.env.STORAGE_DIR || path.join(__dirname, 'storage');
const UPLOADS = path.join(STORE, 'uploads');
const DATA = path.join(STORE, 'data.json');
fs.mkdirSync(UPLOADS, { recursive: true });
if (!fs.existsSync(DATA)) fs.writeFileSync(DATA, JSON.stringify({ pdfs: [], notices: [], calendar: [] }, null, 2));
const read = () => JSON.parse(fs.readFileSync(DATA, 'utf8'));
const write = d => fs.writeFileSync(DATA, JSON.stringify(d, null, 2));

const ADMIN_USER = process.env.ADMIN_USER || 'portaladmin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'CHANGE_THIS_PASSWORD';
const sessions = new Set();
const upload = multer({ dest: UPLOADS, limits: { fileSize: 20 * 1024 * 1024 }, fileFilter: (req, file, cb) => cb(null, file.mimetype === 'application/pdf') });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.use('/uploads', express.static(UPLOADS));
app.get('/health', (req, res) => res.json({ ok: true }));

app.post('/api/login', (req, res) => {
  if (req.body.username === ADMIN_USER && req.body.password === ADMIN_PASS) {
    const token = crypto.randomBytes(32).toString('hex');
    sessions.add(token);
    return res.json({ ok: true, token });
  }
  res.status(401).json({ ok: false, error: 'Invalid credentials' });
});
const auth = (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!sessions.has(token)) return res.status(401).json({ error: 'Unauthorized' });
  next();
};
app.get('/api/public', (req, res) => res.json(read()));
app.get('/api/admin', auth, (req, res) => res.json(read()));

app.post('/api/pdf', auth, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'PDF required' });
  const id = Date.now().toString();
  const filename = id + '.pdf';
  fs.renameSync(req.file.path, path.join(UPLOADS, filename));
  const d = read();
  d.pdfs.push({ id, title: req.body.title || req.file.originalname, url: '/uploads/' + filename });
  write(d);
  res.json({ ok: true });
});
app.post('/api/notice', auth, (req, res) => {
  const d = read();
  d.notices.push({ id: Date.now().toString(), title: req.body.title || '', date: req.body.date || '', pdf: req.body.pdf || '' });
  write(d); res.json({ ok: true });
});
app.post('/api/calendar', auth, (req, res) => {
  const d = read();
  d.calendar.push({ id: Date.now().toString(), title: req.body.title || '', date: req.body.date || '' });
  write(d); res.json({ ok: true });
});

app.listen(PORT, '0.0.0.0', () => console.log(`Portal running on port ${PORT}`));
