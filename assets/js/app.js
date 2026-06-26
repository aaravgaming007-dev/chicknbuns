document.addEventListener('DOMContentLoaded', () => {
  // 1. Header Scroll Effect
  const header = document.querySelector('header');
  const scrollThreshold = 50;
  
  const handleScroll = () => {
    if (window.scrollY > scrollThreshold) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Initial check

  // 2. Mobile Menu Toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      
      // Animation state of toggle button (hamburger to cross)
      const spans = menuToggle.querySelectorAll('span');
      if (navMenu.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });

    // Close mobile menu on clicking links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        const spans = menuToggle.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      });
    });
  }

  // 3. Active Link Highlight based on current path
  const currentPath = window.location.pathname;
  const pageName = currentPath.split('/').pop() || 'index.html';
  
  document.querySelectorAll('.nav-link').forEach(link => {
    const linkHref = link.getAttribute('href');
    if (linkHref === pageName || (pageName === 'index.html' && linkHref === './') || (pageName === '' && linkHref === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // 4. "Antigravity" Tilt Hover Effects on cards
  const tiltCards = document.querySelectorAll('.tilt-card');
  
  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      // Disable 3D tilt interaction on touchscreens to prevent scroll stutter
      if (window.matchMedia('(hover: none)').matches) return;

      const cardRect = card.getBoundingClientRect();
      const cardWidth = cardRect.width;
      const cardHeight = cardRect.height;
      
      // Get mouse position relative to center of card (-0.5 to 0.5)
      const x = (e.clientX - cardRect.left) / cardWidth - 0.5;
      const y = (e.clientY - cardRect.top) / cardHeight - 0.5;
      
      // Calculate rotation angles (max 10 degrees)
      const tiltX = (y * -15).toFixed(2);
      const tiltY = (x * 15).toFixed(2);
      
      // Apply transform with tilt and slight scaling
      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-8px) scale3d(1.02, 1.02, 1.02)`;
      
      // Shift glow dynamically based on mouse
      const glowX = (x * 100) + 50;
      const glowY = (y * 100) + 50;
      card.style.setProperty('--glow-x', `${glowX}%`);
      card.style.setProperty('--glow-y', `${glowY}%`);
    });
    
    card.addEventListener('mouseleave', () => {
      // Reset rotation smoothly
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0) scale3d(1, 1, 1)';
    });
  });

  // 5. Scroll-driven Reveals (Intersection Observer)
  const revealElements = document.querySelectorAll('.scroll-reveal');
  
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
  
  revealElements.forEach(el => revealObserver.observe(el));

  // 6. Scroll Parallax & Exploder consolidation (Using requestAnimationFrame and passive events for 60fps mobile scrolling)
  const parallaxItems = document.querySelectorAll('.parallax-item');
  const exploder = document.querySelector('.exploded-burger-container');
  const isMobileDevice = window.innerWidth <= 768 || 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  
  let scrollTick = false;
  
  const updateScrollAnimations = () => {
    const scrollY = window.scrollY;
    
    // Background glowing orb parallax (Desktop only to prevent layout reflows on mobile)
    if (!isMobileDevice) {
      parallaxItems.forEach(item => {
        const speed = parseFloat(item.getAttribute('data-scroll-speed')) || 0.08;
        const yPos = (scrollY * speed).toFixed(2);
        item.style.transform = `translate3d(0, ${yPos}px, 0)`;
      });
    }
    
    // Scroll-to-Explode Burger Assembly
    if (exploder) {
      const rect = exploder.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      // Only calculate if visible on screen
      if (rect.top < windowHeight && rect.bottom > 0) {
        const progress = Math.max(0, Math.min(1, (windowHeight - rect.top) / (windowHeight + rect.height)));
        const factor = progress * (isMobileDevice ? 70 : 130); // smaller split on mobile for better visibility
        
        const topBun = exploder.querySelector('.layer-top-bun');
        const lettuce = exploder.querySelector('.layer-lettuce');
        const tomato = exploder.querySelector('.layer-tomato');
        const cheese = exploder.querySelector('.layer-cheese');
        const patty = exploder.querySelector('.layer-patty');
        const bottomBun = exploder.querySelector('.layer-bottom-bun');
        
        if (topBun) topBun.style.transform = `translate3d(0, ${-2.0 * factor}px, 0) rotate(${-3 * progress}deg)`;
        if (lettuce) lettuce.style.transform = `translate3d(0, ${-1.0 * factor}px, 0) rotate(${2 * progress}deg)`;
        if (tomato) tomato.style.transform = `translate3d(0, ${-0.3 * factor}px, 0) rotate(${-1 * progress}deg)`;
        if (cheese) cheese.style.transform = `translate3d(0, ${0.3 * factor}px, 0) rotate(${1 * progress}deg)`;
        if (patty) patty.style.transform = `translate3d(0, ${1.0 * factor}px, 0) rotate(${-2 * progress}deg)`;
        if (bottomBun) bottomBun.style.transform = `translate3d(0, ${1.8 * factor}px, 0) rotate(${1 * progress}deg)`;
      }
    }
  };
  
  // Listen with passive true for high-performance touch scrolling
  window.addEventListener('scroll', () => {
    if (!scrollTick) {
      window.requestAnimationFrame(() => {
        updateScrollAnimations();
        scrollTick = false;
      });
      scrollTick = true;
    }
  }, { passive: true });
  
  // Trigger initial render check
  updateScrollAnimations();

  // 6c. Hover Parallax Ingredients (Desktop only, completely skipped on touch devices to save CPU and RAM)
  if (!isMobileDevice) {
    const parallaxContainers = document.querySelectorAll('.parallax-container');
    parallaxContainers.forEach(container => {
      const layers = container.querySelectorAll('.parallax-layer');
      container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
        const y = (e.clientY - rect.top) / rect.height - 0.5; // -0.5 to 0.5
        
        layers.forEach(layer => {
          const factor = parseFloat(layer.getAttribute('data-parallax-factor')) || 25;
          layer.style.transform = `translate3d(${x * factor}px, ${y * factor}px, 0) rotate(${x * factor * 0.2}deg)`;
        });
      });
      container.addEventListener('mouseleave', () => {
        layers.forEach(layer => {
          layer.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
        });
      });
    });
  }

  // 7. Interactive Mouse Glow spotlight follower
  const glow = document.createElement('div');
  glow.id = 'mouse-glow';
  document.body.appendChild(glow);

  document.addEventListener('mousemove', (e) => {
    glow.style.setProperty('--mouse-x', `${e.clientX}px`);
    glow.style.setProperty('--mouse-y', `${e.clientY}px`);
  });

  // 8. Dynamic Premium Live Background Canvas (Interactive Fluid Flow Field & Swirl Vortex Engine)
  const initLiveBg = () => {
    const canvas = document.getElementById('live-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let width = 0;
    let height = 0;
    let dpr = window.devicePixelRatio || 1;
    
    // Mobile check to dynamically scale down operations
    const isMobile = window.innerWidth <= 768 || 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = window.devicePixelRatio || 1;
      
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Layer 1: Slow-Morphing Fluid Convection Blobs (Grill heat zones)
    const blobs = [];
    const initBlobs = () => {
      blobs.length = 0;
      const radiusScale = isMobile ? 0.6 : 1.0;
      blobs.push({
        x: width * 0.25, y: height * 0.35, radius: Math.min(width, height) * 0.45 * radiusScale,
        angle: 0, speed: 0.0006, color: 'rgba(255, 60, 0, 0.06)'
      });
      blobs.push({
        x: width * 0.75, y: height * 0.25, radius: Math.min(width, height) * 0.5 * radiusScale,
        angle: Math.PI / 3, speed: 0.0004, color: 'rgba(255, 140, 0, 0.05)'
      });
      blobs.push({
        x: width * 0.35, y: height * 0.75, radius: Math.min(width, height) * 0.4 * radiusScale,
        angle: Math.PI, speed: 0.0008, color: 'rgba(230, 0, 30, 0.04)'
      });
    };
    initBlobs();
    window.addEventListener('resize', initBlobs);

    // Layer 2: Volumetric Grill Smoke Plumes (Desktop only, completely bypassed on mobile)
    class GrillSmokePlume {
      constructor(index) {
        this.reset(index);
        this.y = Math.random() * height; // initial spread
      }
      reset(index) {
        this.x = width * (0.15 + 0.7 * (index / 3.0)) + (Math.random() * 100 - 50);
        this.y = height + 150;
        this.vx = Math.random() * 0.3 - 0.15;
        this.vy = -(Math.random() * 0.6 + 0.35); // slow rising speed
        this.baseWidth = Math.random() * 50 + 70;
        this.life = 0;
        this.maxLife = Math.random() * 500 + 400;
        this.alpha = Math.random() * 0.022 + 0.015; // faint transparent look
        this.waveSpeed = Math.random() * 0.004 + 0.002;
        this.waveAmplitude = Math.random() * 12 + 8;
      }
      update(time) {
        this.x += this.vx;
        this.y += this.vy;
        this.life++;
        if (this.life >= this.maxLife || this.y < -this.baseWidth * 3) {
          this.reset(Math.random() * 3);
        }
      }
      draw(time) {
        const lifeRatio = this.life / this.maxLife;
        const currentAlpha = this.alpha * Math.sin(lifeRatio * Math.PI); // fade in/out curve
        
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        
        const grad = ctx.createLinearGradient(0, this.y + this.baseWidth * 1.5, 0, this.y - this.baseWidth * 2);
        grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        grad.addColorStop(0.2, `rgba(255, 90, 0, ${currentAlpha * 0.55})`); // heat base
        grad.addColorStop(0.5, `rgba(255, 170, 70, ${currentAlpha * 0.3})`);  // smoky golden highlight
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = grad;
        ctx.beginPath();
        
        const segments = 12;
        const segHeight = (this.baseWidth * 3.5) / segments;
        
        // Left outline curving up
        ctx.moveTo(this.x - this.baseWidth * 0.5, this.y + this.baseWidth * 1.5);
        for (let i = 0; i <= segments; i++) {
          const sy = this.y + this.baseWidth * 1.5 - i * segHeight;
          const wave = Math.sin(sy * 0.006 + time * this.waveSpeed) * this.waveAmplitude * (1.0 + i * 0.06);
          const widthExpand = this.baseWidth * (1.0 + i * 0.1); // widens as it ascends
          ctx.lineTo(this.x - widthExpand * 0.5 + wave, sy);
        }
        
        // Right outline curving down
        for (let i = segments; i >= 0; i--) {
          const sy = this.y + this.baseWidth * 1.5 - i * segHeight;
          const wave = Math.sin(sy * 0.006 + time * this.waveSpeed) * this.waveAmplitude * (1.0 + i * 0.06);
          const widthExpand = this.baseWidth * (1.0 + i * 0.1);
          ctx.lineTo(this.x + widthExpand * 0.5 + wave, sy);
        }
        ctx.closePath();
        
        // Blur filter for smokiness
        if (ctx.filter) {
          ctx.filter = 'blur(24px)';
        }
        ctx.fill();
        ctx.restore();
      }
    }

    const smokePlumes = [];
    if (!isMobile) {
      for (let i = 0; i < 4; i++) {
        smokePlumes.push(new GrillSmokePlume(i));
      }
    }

    // Layer 3: Particle Constellation (Embers and Spices)
    const particles = [];
    const maxParticles = isMobile ? 30 : 100; 

    class FlowParticle {
      constructor() {
        this.reset();
        this.y = Math.random() * height; // initial spread
        
        if (!isMobile) {
          for (let i = 0; i < 12; i++) {
            this.trail.push({ x: this.x, y: this.y });
          }
        }
      }
      reset() {
        this.x = Math.random() * width;
        this.y = height + Math.random() * 50;
        this.radius = Math.random() * (isMobile ? 1.8 : 2.2) + 1.0;
        this.vx = Math.random() * 0.4 - 0.2;
        this.vy = -(Math.random() * 0.7 + 0.4); // float up speed
        this.life = 0;
        this.maxLife = Math.random() * 400 + 300;
        this.alpha = Math.random() * 0.45 + 0.35;
        this.trail = [];
        
        if (!isMobile) {
          const typeRand = Math.random();
          if (typeRand < 0.82) {
            this.type = 'circle'; // glowing spark embers
          } else if (typeRand < 0.88) {
            this.type = 'sesame'; // sesame seeds
          } else if (typeRand < 0.94) {
            this.type = 'chili'; // red chili flakes
          } else {
            this.type = 'oregano'; // oregano leaf flakes
          }
          this.size = Math.random() * 8 + 8; // 8px to 16px size for spices
          this.rotation = Math.random() * Math.PI * 2;
          this.vRotation = Math.random() * 0.02 - 0.01;
        } else {
          this.type = 'circle';
        }
        
        // Ember base color choices
        const r = Math.random();
        if (r < 0.5) {
          this.colorRgb = '255, 170, 0'; // Gold
        } else if (r < 0.85) {
          this.colorRgb = '255, 90, 0'; // Amber
        } else {
          this.colorRgb = '230, 20, 10'; // Hot Crimson
        }
      }
      update(time) {
        if (!isMobile) {
          this.trail.push({ x: this.x, y: this.y });
          if (this.trail.length > 12) {
            this.trail.shift();
          }
        }

        // Fluid flow field
        const scale = 0.004;
        const angle = Math.sin(this.x * scale + time * 0.001) * Math.cos(this.y * scale - time * 0.001) * Math.PI * 2;
        this.vx += Math.cos(angle) * 0.08;
        this.vy += Math.sin(angle) * 0.08 - 0.02;

        // Mouse attraction/vortex (Desktop only)
        if (!isMobile && lastMouseX !== -999 && lastMouseY !== -999) {
          const dx = lastMouseX - this.x;
          const dy = lastMouseY - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 220) {
            const force = (220 - dist) / 220;
            this.vx += (dx / dist) * force * 0.12;
            this.vy += (dy / dist) * force * 0.12;
            this.vx += (-dy / dist) * force * 0.25; // vortex swirl
            this.vy += (dx / dist) * force * 0.25;
          }
        }

        this.vx *= 0.96;
        this.vy *= 0.96;
        this.x += this.vx;
        this.y += this.vy;
        
        if (this.type !== 'circle') {
          this.rotation += this.vRotation;
        }
        
        this.life++;

        if (this.life >= this.maxLife || this.y < -50 || this.x < -50 || this.x > width + 50) {
          this.reset();
        }
      }
      draw() {
        const lifeRatio = this.life / this.maxLife;
        
        // Draw trailing path (Desktop only)
        if (!isMobile && this.trail.length > 1) {
          for (let i = 1; i < this.trail.length; i++) {
            const p1 = this.trail[i - 1];
            const p2 = this.trail[i];
            const ratio = i / this.trail.length;
            
            // Embers cooling colors for trails
            let trailColor = '255, 140, 0';
            if (lifeRatio < 0.25) {
              trailColor = '255, 220, 150'; // hot white-gold
            } else if (lifeRatio > 0.75) {
              trailColor = '180, 20, 10'; // cold crimson
            }
            
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${trailColor}, ${this.alpha * ratio * 1.2 * (1.0 - lifeRatio)})`;
            ctx.lineWidth = this.radius * ratio;
            ctx.stroke();
          }
        }

        // Draw core shape
        if (isMobile) {
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 120, 0, ${this.alpha * (1.0 - lifeRatio)})`;
          ctx.fill();
        } else {
          if (this.type !== 'circle') {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            
            const size = this.size;
            if (this.type === 'sesame') {
              ctx.fillStyle = `rgba(245, 230, 200, ${this.alpha * 0.55 * (1.0 - lifeRatio)})`;
              ctx.strokeStyle = `rgba(218, 165, 32, ${this.alpha * 0.65 * (1.0 - lifeRatio)})`;
              ctx.lineWidth = 1.0;
              ctx.beginPath();
              ctx.ellipse(0, 0, size * 0.22, size * 0.45, 0, 0, Math.PI * 2);
              ctx.fill(); ctx.stroke();
            } else if (this.type === 'chili') {
              ctx.fillStyle = `rgba(220, 40, 15, ${this.alpha * 0.65 * (1.0 - lifeRatio)})`;
              ctx.strokeStyle = `rgba(150, 15, 5, ${this.alpha * 0.75 * (1.0 - lifeRatio)})`;
              ctx.lineWidth = 1.0;
              ctx.beginPath();
              ctx.moveTo(-size * 0.25, -size * 0.1);
              ctx.lineTo(0, -size * 0.35);
              ctx.lineTo(size * 0.25, -size * 0.1);
              ctx.lineTo(size * 0.15, size * 0.35);
              ctx.lineTo(-size * 0.15, size * 0.3);
              ctx.closePath();
              ctx.fill(); ctx.stroke();
            } else if (this.type === 'oregano') {
              ctx.fillStyle = `rgba(40, 145, 40, ${this.alpha * 0.5 * (1.0 - lifeRatio)})`;
              ctx.strokeStyle = `rgba(30, 100, 30, ${this.alpha * 0.7 * (1.0 - lifeRatio)})`;
              ctx.lineWidth = 1.0;
              ctx.beginPath();
              ctx.moveTo(0, -size * 0.35);
              ctx.quadraticCurveTo(-size * 0.25, 0, 0, size * 0.35);
              ctx.quadraticCurveTo(size * 0.25, 0, 0, -size * 0.35);
              ctx.closePath();
              ctx.fill(); ctx.stroke();
            }
            ctx.restore();
          } else {
            // Embers cooling colors for head circles
            let emberColor = '';
            if (lifeRatio < 0.2) {
              emberColor = `rgba(255, 245, 200, ${this.alpha * 1.5 * (1.0 - lifeRatio)})`; // hot white-gold
            } else if (lifeRatio < 0.7) {
              emberColor = `rgba(255, 140, 0, ${this.alpha * (1.0 - lifeRatio)})`; // gold-orange
            } else {
              emberColor = `rgba(180, 20, 10, ${this.alpha * (1.0 - lifeRatio) * 3.0})`; // cold dark crimson
            }
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius * 0.8, 0, Math.PI * 2);
            ctx.fillStyle = emberColor;
            ctx.fill();
          }
        }
      }
    }

    // Populate Particles
    for (let i = 0; i < maxParticles; i++) {
      particles.push(new FlowParticle());
    }

    // Recycler helper
    const spawnMouseParticle = (x, y) => {
      let oldestParticle = particles[0];
      let maxLifeRatio = 0;
      particles.forEach(p => {
        const ratio = p.life / p.maxLife;
        if (ratio > maxLifeRatio) {
          maxLifeRatio = ratio;
          oldestParticle = p;
        }
      });
      
      oldestParticle.x = x;
      oldestParticle.y = y;
      oldestParticle.trail = [];
      if (!isMobile) {
        for (let i = 0; i < 12; i++) {
          oldestParticle.trail.push({ x: x, y: y });
        }
      }
      oldestParticle.life = 0;
      oldestParticle.maxLife = Math.random() * 160 + 100;
      oldestParticle.radius = Math.random() * 2.2 + 1.2;
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 2.4 + 1.0;
      oldestParticle.vx = Math.cos(angle) * speed;
      oldestParticle.vy = Math.sin(angle) * speed - 1.2;
      oldestParticle.alpha = Math.random() * 0.7 + 0.3;
    };

    window.spawnCartSplash = (x, y) => {
      // Scale down splash on mobile to prevent stutters
      const splashCount = isMobile ? 6 : 16;
      for (let k = 0; k < splashCount; k++) {
        spawnMouseParticle(x, y);
      }
    };

    // Interactive Shockwaves list
    const shockwaves = [];
    
    // Tap / Click Shockwave trigger (Mobile taps trigger this too!)
    document.addEventListener('click', (e) => {
      if (e.target.closest('a, button, input, textarea, .qty-btn, .add-to-cart-btn, .menu-print-card, .gallery-card, .social-icon, #cart-trigger')) return;
      
      shockwaves.push({
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        maxRadius: isMobile ? 180 : 320, // smaller on mobile
        speed: isMobile ? 3.5 : 4.8,
        force: isMobile ? 15 : 28,
        life: 1.0,
        decay: isMobile ? 0.025 : 0.015
      });
    });

    // Capture mouse coordinate references
    let lastMouseX = -999;
    let lastMouseY = -999;
    
    let targetGlowX = width / 2;
    let targetGlowY = height / 2;
    let currentGlowX = width / 2;
    let currentGlowY = height / 2;

    if (!isMobile) {
      document.addEventListener('mousemove', (e) => {
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        targetGlowX = e.clientX;
        targetGlowY = e.clientY;
        
        spawnMouseParticle(e.clientX, e.clientY);
        if (Math.random() < 0.5) {
          spawnMouseParticle(e.clientX, e.clientY);
        }
      });
      
      document.addEventListener('mouseleave', () => {
        lastMouseX = -999;
        lastMouseY = -999;
      });
    }

    // Trigger small particle bursts when hovering over interactive cards (Desktop only)
    const bindCardParticles = () => {
      if (isMobile) return;
      const cards = document.querySelectorAll('.glass-panel, .menu-print-card, .gallery-card, .logo, .cta-nav, .btn, .social-icon');
      cards.forEach(card => {
        if (card.dataset.particlesBound) return;
        card.dataset.particlesBound = "true";
        
        card.addEventListener('mouseenter', (e) => {
          const rect = card.getBoundingClientRect();
          for (let k = 0; k < 6; k++) {
            const borderX = rect.left + Math.random() * rect.width;
            const borderY = rect.top + Math.random() * rect.height;
            spawnMouseParticle(borderX, borderY);
          }
        });
      });
    };
    
    bindCardParticles();
    
    document.addEventListener('mouseover', (e) => {
      if (isMobile) return;
      const card = e.target.closest('.glass-panel, .menu-print-card, .gallery-card');
      if (card && !card.dataset.particlesBound) {
        bindCardParticles();
      }
    });

    // Animation Loop
    let time = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // screen blend mode
      ctx.globalCompositeOperation = 'screen';

      // 1. Draw Morphing Fluid Convection Blobs (Grill heat zones)
      blobs.forEach(b => {
        b.angle += b.speed;
        const shiftX = b.x + Math.sin(b.angle) * 70;
        const shiftY = b.y + Math.cos(b.angle) * 50;
        
        const grad = ctx.createRadialGradient(shiftX, shiftY, 0, shiftX, shiftY, b.radius);
        grad.addColorStop(0, b.color);
        grad.addColorStop(1, 'rgba(5, 6, 9, 0)');
        
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(shiftX, shiftY, b.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Draw Volumetric Grill Smoke Plumes (Desktop only)
      if (!isMobile) {
        smokePlumes.forEach(p => {
          p.update(time);
          p.draw(time);
        });
      }

      // 3. Draw Spotlight Ambient Mouse Glow (Desktop only)
      if (!isMobile && lastMouseX !== -999) {
        currentGlowX += (targetGlowX - currentGlowX) * 0.08;
        currentGlowY += (targetGlowY - currentGlowY) * 0.08;
        
        const mouseGrad = ctx.createRadialGradient(currentGlowX, currentGlowY, 0, currentGlowX, currentGlowY, 280);
        mouseGrad.addColorStop(0, 'rgba(255, 106, 0, 0.085)');
        mouseGrad.addColorStop(0.5, 'rgba(255, 170, 0, 0.035)');
        mouseGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = mouseGrad;
        ctx.beginPath();
        ctx.arc(currentGlowX, currentGlowY, 280, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Draw & Update Shockwaves
      shockwaves.forEach((sw, swIndex) => {
        sw.radius += sw.speed;
        sw.life -= sw.decay;
        
        if (sw.life <= 0) {
          shockwaves.splice(swIndex, 1);
          return;
        }
        
        particles.forEach(p => {
          const dx = p.x - sw.x;
          const dy = p.y - sw.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const distDiff = Math.abs(dist - sw.radius);
          
          if (distDiff < 45 && dist > 0) {
            const push = (1 - distDiff / 45) * sw.force * sw.life;
            p.vx += (dx / dist) * push * 0.55;
            p.vy += (dy / dist) * push * 0.55;
          }
        });
        
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 170, 0, ${sw.life * 0.38})`;
        ctx.lineWidth = 2.5 * sw.life;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius * 0.85, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 90, 0, ${sw.life * 0.18})`;
        ctx.lineWidth = 1 * sw.life;
        ctx.stroke();
      });

      // 5. Update & Draw Particles
      particles.forEach(p => {
        p.update(time);
        p.draw();
      });

      // 6. Draw vector connection lines (Desktop only to prevent mobile CPU lag)
      if (!isMobile) {
        ctx.lineWidth = 0.5;
        for (let i = 0; i < maxParticles; i++) {
          for (let j = i + 1; j < maxParticles; j++) {
            const p1 = particles[i];
            const p2 = particles[j];
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 75) {
              const alpha1 = 1 - p1.life / p1.maxLife;
              const alpha2 = 1 - p2.life / p2.maxLife;
              const lineAlpha = (1 - dist / 75) * 0.18 * Math.min(p1.alpha, p2.alpha) * Math.min(alpha1, alpha2);
              ctx.strokeStyle = `rgba(255, 170, 0, ${lineAlpha})`;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }
      }

      time++;
      requestAnimationFrame(draw);
    };

    draw();
  };
  
  // Initialize premium background canvas
  initLiveBg();

  // 9. Custom Elastic Cursor Follower (Mouse desktop only)
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (!isTouch) {
    document.body.classList.add('custom-cursor-active');

    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';

    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      // Update solid dot position instantly
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    });

    // Animate outer ring with a smooth trailing physics-like delay
    const animateRing = () => {
      const ease = 0.15; // trailing speed coefficient
      ringX += (mouseX - ringX) * ease;
      ringY += (mouseY - ringY) * ease;

      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;

      requestAnimationFrame(animateRing);
    };
    animateRing();

    // Hover States on interactive links & buttons
    const interactiveSelectors = 'a, button, input, textarea, .qty-btn, .add-to-cart-btn, .menu-print-card, .gallery-card, .social-icon, [onclick]';
    
    // Delegate hover listeners to catch all static and dynamic elements
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelectors)) {
        dot.classList.add('hovered');
        ring.classList.add('hovered');
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelectors)) {
        dot.classList.remove('hovered');
        ring.classList.remove('hovered');
      }
    });
  }
});


