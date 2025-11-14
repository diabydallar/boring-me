const express = require("express");
const fs = require("fs");
const path = require("path");
const cookieParser = require("cookie-parser");
const app = express();

app.use(express.json({ limit: "20mb" }));
app.use(cookieParser());
app.use(express.static("public"));

const DATA_FILE = "./data.json";

// Ensure data.json exists
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ users: [], records: [] }, null, 2));
}

// Load database
function loadDB() {
  return JSON.parse(fs.readFileSync(DATA_FILE));
}
function saveDB(db) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

// SIGN-IN / REGISTER
app.post("/api/signin", (req, res) => {
  const { email, name } = req.body;
  if (!email) return res.json({ success: false });

  let db = loadDB();
  let user = db.users.find(u => u.email === email);

  if (!user) {
    user = { email, name, createdAt: Date.now() };
    db.users.push(user);
    saveDB(db);
  }

  res.cookie("user_email", user.email, { httpOnly: false });
  return res.json({ success: true, user });
});

// WHOAMI
app.get("/api/whoami", (req, res) => {
  const email = req.cookies.user_email;
  if (!email) return res.json({ user: null });

  let db = loadDB();
  const user = db.users.find(u => u.email === email);
  if (!user) return res.json({ user: null });

  res.json({ user });
});

// SAVE RECORD
app.post("/api/save-record", (req, res) => {
  const { userEmail, title, segment, imageBase64 } = req.body;

  if (!userEmail) return res.json({ success: false });

  let db = loadDB();
  db.records.push({
    userEmail,
    title,
    segment,
    imageBase64,
    createdAt: Date.now()
  });

  saveDB(db);
  return res.json({ success: true });
});

// GET RECORDS
app.get("/api/records", (req, res) => {
  const { email } = req.query;

  let db = loadDB();
  const list = db.records.filter(r => r.userEmail === email);

  res.json({ records: list });
});

// Start server
app.listen(3000, () => console.log("BORING ME server running on port 3000"));
