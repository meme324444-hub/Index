const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 3000;

// Create database connection
const db = new sqlite3.Database('./users.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    
    // Create users table if it doesn't exist
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('Error creating users table:', err.message);
      } else {
        console.log('Users table ready');
      }
    });
  }
});

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: 'tutorial-website-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (req.session.userId) {
    next();
  } else {
    res.redirect('/login');
  }
};

// Routes

// Home page
app.get('/', (req, res) => {
  if (req.session.userId) {
    res.render('index', { user: req.session.username });
  } else {
    res.render('index-public');
  }
});

// Login page
app.get('/login', (req, res) => {
  if (req.session.userId) {
    res.redirect('/');
  } else {
    res.render('login');
  }
});

// Register page
app.get('/register', (req, res) => {
  if (req.session.userId) {
    res.redirect('/');
  } else {
    res.render('register');
  }
});

// Handle login
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.render('login', { error: 'Please fill in all fields' });
  }
  
  // Find user in database
  db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
    if (err) {
      return res.render('login', { error: 'Database error' });
    }
    
    if (!user) {
      return res.render('login', { error: 'Invalid username or password' });
    }
    
    // Check password
    try {
      const isMatch = await bcrypt.compare(password, user.password);
      if (isMatch) {
        // Set session
        req.session.userId = user.id;
        req.session.username = user.username;
        res.redirect('/');
      } else {
        res.render('login', { error: 'Invalid username or password' });
      }
    } catch (err) {
      res.render('login', { error: 'Error checking password' });
    }
  });
});

// Handle registration
app.post('/register', async (req, res) => {
  const { username, email, password, confirmPassword } = req.body;
  
  // Validation
  if (!username || !email || !password || !confirmPassword) {
    return res.render('register', { error: 'Please fill in all fields' });
  }
  
  if (password !== confirmPassword) {
    return res.render('register', { error: 'Passwords do not match' });
  }
  
  if (password.length < 6) {
    return res.render('register', { error: 'Password must be at least 6 characters' });
  }
  
  try {
    // Check if username or email already exists
    db.get('SELECT * FROM users WHERE username = ? OR email = ?', [username, email], async (err, existingUser) => {
      if (err) {
        return res.render('register', { error: 'Database error' });
      }
      
      if (existingUser) {
        return res.render('register', { error: 'Username or email already exists' });
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Insert new user
      db.run('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', 
        [username, email, hashedPassword], 
        function(err) {
          if (err) {
            return res.render('register', { error: 'Error creating account' });
          }
          
          // Set session
          req.session.userId = this.lastID;
          req.session.username = username;
          res.redirect('/');
        }
      );
    });
  } catch (err) {
    res.render('register', { error: 'Error creating account' });
  }
});

// Logout
app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Error destroying session:', err);
    }
    res.redirect('/');
  });
});

// Serve tutorial pages only to authenticated users
app.get('/windows.html', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'public/windows.html'));
});

app.get('/linux.html', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'public/linux.html'));
});

app.get('/tutorials/:tutorial', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'public/tutorials', req.params.tutorial));
});

// API endpoint to check if user is logged in
app.get('/api/user', (req, res) => {
  if (req.session.userId) {
    res.json({ loggedIn: true, username: req.session.username });
  } else {
    res.json({ loggedIn: false });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});