/*
 * The Artisan Market of Naples — web server
 * Serves the landing page and a tiny admin backend for the
 * "current event" photo shown on the home page.
 *
 * Admin page:  http://localhost:3000/admin
 * Password:    set ADMIN_PASSWORD env var (defaults to "artisan2026")
 */
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'artisan2026';

const UPLOAD_DIR = path.join(__dirname, 'uploads');
const EVENT_META = path.join(UPLOAD_DIR, 'event.json');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---- uploads: always saved as current-event.<ext> (previous file replaced) ----
const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
// uploads land under a temp name first — only promoted to current-event.<ext>
// after the password check passes, so a failed upload can't clobber the live photo
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, 'pending-' + process.pid + '-' + Math.random().toString(36).slice(2) + (ALLOWED[file.mimetype] || '.jpg')),
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => cb(null, !!ALLOWED[file.mimetype]),
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: 0 }));

// /admin is the login page; the actual admin tools live on the dashboard behind it
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));
app.get('/admin-dashboard', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin-dashboard.html')));

// admin auth check — used by the login page and to gate the dashboard on load.
// (The upload/delete routes below still re-check the password themselves — that's
//  the real security boundary; this just drives the login UX.)
app.post('/api/admin-login', (req, res) => {
  if ((req.body.password || '') === ADMIN_PASSWORD) return res.json({ ok: true });
  res.status(401).json({ ok: false, error: 'Incorrect password.' });
});

// the gallery moved into the Experience page — keep old links working
app.get('/gallery.html', (req, res) => res.redirect(301, '/experience.html'));

// ---- current event API ----
app.get('/api/current-event', (req, res) => {
  if (!fs.existsSync(EVENT_META)) return res.json({ exists: false });
  try {
    const meta = JSON.parse(fs.readFileSync(EVENT_META, 'utf8'));
    if (!meta.image || !fs.existsSync(path.join(UPLOAD_DIR, meta.image))) return res.json({ exists: false });
    res.json({ exists: true, ...meta, imageUrl: '/uploads/' + meta.image + '?v=' + meta.updatedAt });
  } catch {
    res.json({ exists: false });
  }
});

app.post('/api/current-event', upload.single('photo'), (req, res) => {
  if ((req.body.password || '') !== ADMIN_PASSWORD) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(401).json({ ok: false, error: 'Incorrect password.' });
  }
  if (!req.file) return res.status(400).json({ ok: false, error: 'Please choose an image file (jpg, png, webp or gif).' });

  // password ok — promote the temp upload to current-event.<ext>
  const ext = path.extname(req.file.filename);
  const finalName = 'current-event' + ext;
  for (const e of Object.values(ALLOWED)) {
    const p = path.join(UPLOAD_DIR, 'current-event' + e);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  fs.renameSync(req.file.path, path.join(UPLOAD_DIR, finalName));
  const meta = {
    image: finalName,
    title: (req.body.title || '').slice(0, 120),
    caption: (req.body.caption || '').slice(0, 300),
    updatedAt: Date.now(),
  };
  fs.writeFileSync(EVENT_META, JSON.stringify(meta, null, 2));
  res.json({ ok: true });
});

app.delete('/api/current-event', (req, res) => {
  if ((req.body.password || '') !== ADMIN_PASSWORD) return res.status(401).json({ ok: false, error: 'Incorrect password.' });
  for (const ext of Object.values(ALLOWED)) {
    const p = path.join(UPLOAD_DIR, 'current-event' + ext);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  if (fs.existsSync(EVENT_META)) fs.unlinkSync(EVENT_META);
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`The Artisan Market site running at http://localhost:${PORT}`));
