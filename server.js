const express = require('express');
const compression = require('compression');
const path = require('path');
const fs = require('fs');
const config = require('./config');

const app = express();
const PORT = process.env.PORT || 8000;

// Enable body-parser middlewares for JSON and URL-encoded forms
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable gzip compression to make response delivery fast
app.use(compression());

// Serve static assets from root assets directory and public directory
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use(express.static(path.join(__dirname, 'public')));

// SSR Routes (Serving pre-compiled static HTML pages)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// 301 Permanent Redirects for legacy SEO index file
app.get('/index.html', (req, res) => {
  res.redirect(301, '/');
});

// Menu Route
app.get('/menu', (req, res) => {
  res.sendFile(path.join(__dirname, 'menu.html'));
});
app.get('/menu.html', (req, res) => {
  res.redirect(301, '/menu');
});

// Admin Control Panel Route
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});
app.get('/admin.html', (req, res) => {
  res.redirect(301, '/admin');
});

// Gallery Route
app.get('/gallery', (req, res) => {
  res.sendFile(path.join(__dirname, 'gallery.html'));
});
app.get('/gallery.html', (req, res) => {
  res.redirect(301, '/gallery');
});

// Contact Route
app.get('/contact', (req, res) => {
  res.sendFile(path.join(__dirname, 'contact.html'));
});
app.get('/contact.html', (req, res) => {
  res.redirect(301, '/contact');
});

// Support Route
app.get('/support', (req, res) => {
  res.sendFile(path.join(__dirname, 'support.html'));
});
app.get('/support.html', (req, res) => {
  res.redirect(301, '/support');
});

// Developers Route
app.get('/developers', (req, res) => {
  res.sendFile(path.join(__dirname, 'developers.html'));
});
app.get('/developers.html', (req, res) => {
  res.redirect(301, '/developers');
});

// --- FIREBASE SYNC HELPERS ---

// Synchronize local database with Firebase Realtime Database
async function syncFirebase() {
  const dbUrl = `${config.firebaseConfig.databaseURL}/menu.json`;
  const menuPath = path.join(__dirname, 'data', 'menu.json');
  console.log(`[FIREBASE] Synchronizing with Realtime Database: ${dbUrl}`);
  
  try {
    const res = await fetch(dbUrl);
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    const firebaseMenu = await res.json();
    
    if (firebaseMenu && Array.isArray(firebaseMenu) && firebaseMenu.length > 0) {
      console.log(`[FIREBASE] Found ${firebaseMenu.length} items in Firebase database. Updating local cache.`);
      fs.writeFileSync(menuPath, JSON.stringify(firebaseMenu, null, 2), 'utf8');
      
      // Rebuild static pages
      const { exec } = require('child_process');
      exec('node build-static.js', (err, stdout, stderr) => {
        if (err) {
          console.error("[REBUILD ERROR] Startup static compilation failed:", err);
        } else {
          console.log("[REBUILD SUCCESS] Startup static pages updated successfully.");
        }
      });
    } else {
      console.log("[FIREBASE] Database is empty. Initializing Firebase with local menu.json.");
      if (fs.existsSync(menuPath)) {
        const localMenu = JSON.parse(fs.readFileSync(menuPath, 'utf8'));
        const putRes = await fetch(dbUrl, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(localMenu)
        });
        if (putRes.ok) {
          console.log("[FIREBASE] Successfully initialized Firebase with local menu items.");
        } else {
          console.error("[FIREBASE ERROR] Failed to initialize database:", putRes.statusText);
        }
      }
    }
  } catch (err) {
    console.error("[FIREBASE WARNING] Connection/Sync failed. Running in offline/cache mode:", err.message);
  }
}

// Push updated menu to Firebase Realtime Database
function pushToFirebase(menu) {
  const dbUrl = `${config.firebaseConfig.databaseURL}/menu.json`;
  fetch(dbUrl, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(menu)
  }).then(res => {
    if (res.ok) {
      console.log("[FIREBASE] Sync success: Database updated.");
    } else {
      console.error("[FIREBASE ERROR] Sync failed:", res.statusText);
    }
  }).catch(err => {
    console.error("[FIREBASE WARNING] Connection failed during sync:", err.message);
  });
}

// --- ADMIN API ENDPOINTS ---

// API: Add Item to Menu
app.post('/api/admin/menu/add', (req, res) => {
  const { password, item } = req.body;
  
  // Validate Password against secure config
  if (password !== config.adminPassword) {
    return res.status(401).json({ error: "Unauthorized: Invalid admin password" });
  }
  
  if (!item || !item.name || !item.price || !item.category || !item.badge || !item.description) {
    return res.status(400).json({ error: "Bad Request: Missing item fields" });
  }
  
  const menuPath = path.join(__dirname, 'data', 'menu.json');
  try {
    const menu = JSON.parse(fs.readFileSync(menuPath, 'utf8'));
    
    // Check if item already exists
    if (menu.find(i => i.name.toLowerCase() === item.name.toLowerCase())) {
      return res.status(400).json({ error: "Bad Request: Item name already exists in database" });
    }
    
    menu.push(item);
    fs.writeFileSync(menuPath, JSON.stringify(menu, null, 2), 'utf8');
    
    // Push updated menu to Firebase
    pushToFirebase(menu);
    
    // Trigger static site re-generation asynchronously
    const { exec } = require('child_process');
    exec('node build-static.js', (err, stdout, stderr) => {
      if (err) {
        console.error("[REBUILD ERROR] Static compilation failed:", err);
      } else {
        console.log("[REBUILD SUCCESS] Static pages updated successfully.");
      }
    });
    
    return res.json({ success: true });
  } catch (err) {
    console.error("Add item operation failed:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// API: Remove Item from Menu
app.post('/api/admin/menu/delete', (req, res) => {
  const { password, name } = req.body;
  
  // Validate Password against secure config
  if (password !== config.adminPassword) {
    return res.status(401).json({ error: "Unauthorized: Invalid admin password" });
  }
  
  if (!name) {
    return res.status(400).json({ error: "Bad Request: Missing item name parameter" });
  }
  
  const menuPath = path.join(__dirname, 'data', 'menu.json');
  try {
    let menu = JSON.parse(fs.readFileSync(menuPath, 'utf8'));
    const itemIndex = menu.findIndex(i => i.name.toLowerCase() === name.toLowerCase());
    
    if (itemIndex === -1) {
      return res.status(404).json({ error: "Not Found: Item does not exist" });
    }
    
    menu.splice(itemIndex, 1);
    fs.writeFileSync(menuPath, JSON.stringify(menu, null, 2), 'utf8');
    
    // Push updated menu to Firebase
    pushToFirebase(menu);
    
    // Trigger static site re-generation asynchronously
    const { exec } = require('child_process');
    exec('node build-static.js', (err, stdout, stderr) => {
      if (err) {
        console.error("[REBUILD ERROR] Static compilation failed:", err);
      } else {
        console.log("[REBUILD SUCCESS] Static pages updated successfully.");
      }
    });
    
    return res.json({ success: true });
  } catch (err) {
    console.error("Delete item operation failed:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// API: Update/Replace Item in Menu
app.post('/api/admin/menu/update', (req, res) => {
  const { password, oldName, item } = req.body;
  
  // Validate Password against secure config
  if (password !== config.adminPassword) {
    return res.status(401).json({ error: "Unauthorized: Invalid admin password" });
  }
  
  if (!oldName || !item || !item.name || !item.price || !item.category || !item.badge || !item.description) {
    return res.status(400).json({ error: "Bad Request: Missing item update fields" });
  }
  
  const menuPath = path.join(__dirname, 'data', 'menu.json');
  try {
    let menu = JSON.parse(fs.readFileSync(menuPath, 'utf8'));
    
    // Find the item to be replaced
    const itemIndex = menu.findIndex(i => i.name.toLowerCase() === oldName.toLowerCase());
    if (itemIndex === -1) {
      return res.status(404).json({ error: "Not Found: Item to update does not exist" });
    }
    
    // Check for name collision if name is changing
    if (oldName.toLowerCase() !== item.name.toLowerCase()) {
      if (menu.find(i => i.name.toLowerCase() === item.name.toLowerCase())) {
        return res.status(400).json({ error: "Bad Request: New item name already exists in database" });
      }
    }
    
    // Replace details
    menu[itemIndex] = item;
    fs.writeFileSync(menuPath, JSON.stringify(menu, null, 2), 'utf8');
    
    // Push updated menu to Firebase
    pushToFirebase(menu);
    
    // Trigger static site re-generation asynchronously
    const { exec } = require('child_process');
    exec('node build-static.js', (err, stdout, stderr) => {
      if (err) {
        console.error("[REBUILD ERROR] Static compilation failed:", err);
      } else {
        console.log("[REBUILD SUCCESS] Static pages updated successfully.");
      }
    });
    
    return res.json({ success: true });
  } catch (err) {
    console.error("Update item operation failed:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Start Server
app.listen(PORT, async () => {
  console.log(`[CHICK'N'BUN'S Server running on http://localhost:${PORT}]`);
  await syncFirebase();
});
