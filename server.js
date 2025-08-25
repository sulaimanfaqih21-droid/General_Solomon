const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const { google } = require('googleapis');
require('dotenv').config();

const app = express();
const upload = multer({ dest: 'uploads/' });

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(session({
  secret: 'attendance-secret',
  resave: false,
  saveUninitialized: false
}));

const sheets = google.sheets('v4');
const auth = new google.auth.GoogleAuth({
  scopes: ['https://www.googleapis.com/auth/spreadsheets']
});
const SPREADSHEET_ID = process.env.SHEET_ID;

async function getUser(username, password) {
  const client = await auth.getClient();
  const res = await sheets.spreadsheets.values.get({
    auth: client,
    spreadsheetId: SPREADSHEET_ID,
    range: 'Users!A2:D'
  });
  const rows = res.data.values || [];
  return rows.find(row => row[1] === username && row[2] === password);
}

function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

app.get('/', (req, res) => res.redirect('/login'));

app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const userRow = await getUser(username, password);
    if (userRow) {
      req.session.user = { id: userRow[0], username: userRow[1], role: userRow[3] };
      res.redirect('/home');
    } else {
      res.render('login', { error: 'Username atau password salah' });
    }
  } catch (err) {
    console.error(err);
    res.render('login', { error: 'Terjadi kesalahan' });
  }
});

app.get('/home', requireLogin, (req, res) => {
  res.render('home', { user: req.session.user });
});

app.get('/absen', requireLogin, (req, res) => {
  res.render('absen');
});

app.post('/absen', requireLogin, upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'doctor_note', maxCount: 1 },
  { name: 'self_photo', maxCount: 1 }
]), async (req, res) => {
  const { status, reason, lat, lng } = req.body;
  const user = req.session.user;
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  const time = now.toTimeString().split(' ')[0];
  const location = `${lat},${lng}`;

  const row = [
    user.id,
    user.username,
    date,
    time,
    status,
    reason || '',
    location,
    req.files.photo ? req.files.photo[0].filename : '',
    req.files.doctor_note ? req.files.doctor_note[0].filename : '',
    req.files.self_photo ? req.files.self_photo[0].filename : ''
  ];

  try {
    const client = await auth.getClient();
    await sheets.spreadsheets.values.append({
      auth: client,
      spreadsheetId: SPREADSHEET_ID,
      range: 'Absensi!A2',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [row]
      }
    });
    res.redirect('/home');
  } catch (err) {
    console.error(err);
    res.send('Gagal menyimpan data');
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

