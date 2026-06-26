const fs = require('fs');
const path = require('path');
const ejs = require('ejs');

// 1. Helper to recursively copy directories
function copyFolderSync(from, to) {
  if (!fs.existsSync(from)) return;
  if (!fs.existsSync(to)) {
    fs.mkdirSync(to, { recursive: true });
  }
  fs.readdirSync(from).forEach(element => {
    const fromPath = path.join(from, element);
    const toPath = path.join(to, element);
    if (fs.lstatSync(fromPath).isDirectory()) {
      copyFolderSync(fromPath, toPath);
    } else {
      fs.copyFileSync(fromPath, toPath);
    }
  });
}

// 2. Main build function
async function build() {
  console.log("=== STARTING STATIC SITE GENERATION ===");
  
  // A. Copy static assets to root
  const sourceAssets = path.join(__dirname, 'public', 'assets');
  const targetAssets = path.join(__dirname, 'assets');
  console.log(`Copying assets from ${sourceAssets} to ${targetAssets}...`);
  copyFolderSync(sourceAssets, targetAssets);
  
  // Load dynamic menu items from local JSON database
  const menuItemsPath = path.join(__dirname, 'data', 'menu.json');
  let menuItems = [];
  try {
    if (fs.existsSync(menuItemsPath)) {
      menuItems = JSON.parse(fs.readFileSync(menuItemsPath, 'utf8'));
      console.log(`Loaded ${menuItems.length} menu items from database.`);
    } else {
      console.warn("WARNING: menu.json not found, using empty list.");
    }
  } catch (err) {
    console.error("ERROR: Failed to read menu.json:", err);
  }

  // B. Define templates and metadata
  const pages = [
    {
      view: 'index',
      output: 'index.html',
      title: "CHICK'N'BUN'S Patna | Best Riverfront Restaurant near Kangan Ghat",
      description: "CHICK'N'BUN'S serves the best chicken burgers, gourmet pizzas, wraps, momos, and milkshakes in Patna City. Visit our premium riverfront lounge near Kangan Ghat, Banks of Ganga."
    },
    {
      view: 'menu',
      output: 'menu.html',
      title: "Digital Menu | CHICK'N'BUN'S Patna | Best Cafe near Kangan Ghat",
      description: "Explore the CHICK'N'BUN'S interactive menu. From signature crispy chicken cheese burgers and cheese burst pizzas to rolls, momos, Maggi, and custom milkshakes."
    },
    {
      view: 'gallery',
      output: 'gallery.html',
      title: "Photo Gallery | CHICK'N'BUN'S Patna | Best Riverfront Cafe Vibe",
      description: "Step into our visual showcase. Atmospheric mural walls, neon lights, Tommy Shelby Peaky Blinders frames, and premium food presentation."
    },
    {
      view: 'contact',
      output: 'contact.html',
      title: "Location & Contact | CHICK'N'BUN'S Patna City | Best Riverfront Cafe",
      description: "Find CHICK'N'BUN'S lounge near Kangan Ghat, Patna City. Check our location map, operating hours, phone contact details, and directions."
    },
    {
      view: 'support',
      output: 'support.html',
      title: "Owner Support & Custom Orders | CHICK'N'BUN'S Patna",
      description: "Contact the owner of CHICK'N'BUN'S Patna directly for takeaway delays, catering bookings, payments, or direct feedback."
    },
    {
      view: 'admin',
      output: 'admin.html',
      title: "Admin Panel | CHICK'N'BUN'S",
      description: "Manage CHICK'N'BUN'S menu items. Add and remove items securely."
    },
    {
      view: 'developers',
      output: 'developers.html',
      title: "Developers Credits | CHICK'N'BUN'S Patna City",
      description: "Website designed and developed by Zephyr Devs. Premium high-performance restaurant development."
    }
  ];

  // C. Compile each page
  for (const page of pages) {
    const viewPath = path.join(__dirname, 'views', `${page.view}.ejs`);
    console.log(`Compiling ${page.view}.ejs -> ${page.output}...`);
    
    try {
      let html = await ejs.renderFile(viewPath, {
        title: page.title,
        description: page.description,
        menuItems: menuItems
      });
      
      // D. Clean URL / Absolute Path replacements to portable Relative Paths
      // Replace absolute links
      html = html.replace(/href="\/"/g, 'href="index.html"');
      html = html.replace(/href="\/menu"/g, 'href="menu.html"');
      html = html.replace(/href="\/gallery"/g, 'href="gallery.html"');
      html = html.replace(/href="\/contact"/g, 'href="contact.html"');
      html = html.replace(/href="\/support"/g, 'href="support.html"');
      html = html.replace(/href="\/admin"/g, 'href="admin.html"');
      html = html.replace(/href="\/developers"/g, 'href="developers.html"');
      
      // Replace absolute html links
      html = html.replace(/href="\/index\.html"/g, 'href="index.html"');
      html = html.replace(/href="\/menu\.html"/g, 'href="menu.html"');
      html = html.replace(/href="\/gallery\.html"/g, 'href="gallery.html"');
      html = html.replace(/href="\/contact\.html"/g, 'href="contact.html"');
      html = html.replace(/href="\/support\.html"/g, 'href="support.html"');
      html = html.replace(/href="\/admin\.html"/g, 'href="admin.html"');
      html = html.replace(/href="\/developers\.html"/g, 'href="developers.html"');

      // Replace absolute asset paths
      html = html.replace(/href="\/assets\//g, 'href="assets/');
      html = html.replace(/src="\/assets\//g, 'src="assets/');
      html = html.replace(/data-image="\/assets\//g, 'data-image="assets/');
      
      // Save compiled file
      const outputPath = path.join(__dirname, page.output);
      fs.writeFileSync(outputPath, html, 'utf8');
      console.log(`[SUCCESS] Generated ${page.output}`);
    } catch (err) {
      console.error(`[ERROR] Failed to compile ${page.view}:`, err);
    }
  }
  
  console.log("=== STATIC SITE GENERATION FINISHED ===");
}

module.exports = { build };

// Run build directly if executed from command line
if (require.main === module) {
  build();
}
