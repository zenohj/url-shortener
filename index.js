const express = require('express');
const cors = require('cors');
const dns = require('dns');
const bodyParser = require('body-parser');
const app = express();

// Middleware
app.use(cors({ optionsSuccessStatus: 200 }));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static('public'));

// In-memory database
let urlDatabase = [];

// Landing page
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html');
});

// POST /api/shorturl
app.post('/api/shorturl', (req, res) => {
  const inputUrl = req.body.url;

  try {
    const urlObj = new URL(inputUrl);
    dns.lookup(urlObj.hostname, (err) => {
      if (err) {
        return res.json({ error: 'invalid url' });
      }

      const id = urlDatabase.length + 1;
      urlDatabase.push({ original_url: inputUrl, short_url: id });
      res.json({ original_url: inputUrl, short_url: id });
    });
  } catch {
    res.json({ error: 'invalid url' });
  }
});

// GET /api/shorturl/:id
app.get('/api/shorturl/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const entry = urlDatabase.find(item => item.short_url === id);

  if (entry) {
    res.redirect(entry.original_url);
  } else {
    res.status(404).send('No short URL found for given input');
  }
});

// Start server
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});