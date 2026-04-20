// ================================================================
// ZEYNTEC — OLYMPOS RETAIL SOLUTION
// Three.js 3D Scenes + Page Interactivity
// ================================================================

import * as THREE from 'three';

// ============== GLOBAL STATE ==============
let currentLang = 'en';
let mouseX = 0;
let mouseY = 0;

// ============== LANGUAGE TOGGLE ==============
function initLanguageToggle() {
    const langToggle = document.getElementById('langToggle');
    if (!langToggle) return;

    langToggle.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'tr' : 'en';
        document.documentElement.setAttribute('data-lang', currentLang);
        
        // Update all translatable elements
        document.querySelectorAll('[data-en][data-tr]').forEach(el => {
            const text = el.getAttribute(`data-${currentLang}`);
            if (text !== null) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = text;
                } else if (el.classList.contains('lang-flag') || el.classList.contains('lang-label')) {
                    el.textContent = text;
                } else {
                    // For elements with children (like checklist items), only update text content
                    if (el.querySelector('svg') || el.querySelector('i')) {
                        const span = el.querySelector('span');
                        if (span) {
                            span.textContent = text;
                        } else {
                            // Element has an icon as direct child
                            const icon = el.querySelector('svg, i');
                            if (icon) {
                                el.textContent = '';
                                el.appendChild(icon);
                                el.appendChild(document.createTextNode(' ' + text));
                            } else {
                                el.textContent = text;
                            }
                        }
                    } else {
                        el.textContent = text;
                    }
                }
            }
        });
    });
}

// ============== NAVBAR ==============
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    
    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Hamburger toggle
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
            document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
        });
    }

    // Close menu on link click
    if (navLinks) {
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }
}

// ============== SCROLL REVEAL ==============
function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ============== ANIMATED COUNTERS ==============
function initCounters() {
    const counters = document.querySelectorAll('.stat-number');
    let hasAnimated = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasAnimated) {
                hasAnimated = true;
                counters.forEach(counter => {
                    const target = parseInt(counter.getAttribute('data-target'), 10);
                    const duration = 2000;
                    const start = performance.now();

                    function tick(now) {
                        const elapsed = now - start;
                        const progress = Math.min(elapsed / duration, 1);
                        // Ease out cubic
                        const ease = 1 - Math.pow(1 - progress, 3);
                        counter.textContent = Math.round(target * ease);
                        if (progress < 1) {
                            requestAnimationFrame(tick);
                        }
                    }
                    requestAnimationFrame(tick);
                });
            }
        });
    }, { threshold: 0.3 });

    const statsSection = document.getElementById('stats');
    if (statsSection) observer.observe(statsSection);
}

// ============== TESTIMONIAL CAROUSEL ==============
function initCarousel() {
    const track = document.getElementById('testimonialTrack');
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    const dotsContainer = document.getElementById('carouselDots');
    
    if (!track) return;

    const cards = track.querySelectorAll('.testimonial-card');
    let current = 0;
    const total = cards.length;

    // Create dots
    for (let i = 0; i < total; i++) {
        const dot = document.createElement('div');
        dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
    }

    function goTo(index) {
        current = index;
        track.style.transform = `translateX(-${current * 100}%)`;
        dotsContainer.querySelectorAll('.carousel-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === current);
        });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goTo((current - 1 + total) % total));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo((current + 1) % total));

    // Auto-rotate
    setInterval(() => goTo((current + 1) % total), 6000);
}

// ============== CONTACT FORM ==============
function initContactForm() {
    const form = document.getElementById('contactForm');
    const modal = document.getElementById('successModal');
    const closeBtn = document.getElementById('closeModal');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            modal.classList.add('active');
            form.reset();
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    }
}

// ============== MOUSE TRACKING ==============
function initMouseTracking() {
    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    });
}

// ============== THREE.JS — HERO PARTICLE GLOBE ==============
function initHeroScene() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // === Particle Globe ===
    const particleCount = 2000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    const color1 = new THREE.Color(0x6366f1); // primary
    const color2 = new THREE.Color(0x06b6d4); // accent
    const color3 = new THREE.Color(0x818cf8); // primary light

    for (let i = 0; i < particleCount; i++) {
        // Fibonacci sphere distribution
        const phi = Math.acos(1 - 2 * (i + 0.5) / particleCount);
        const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
        
        const radius = 2.0 + (Math.random() - 0.5) * 0.3;
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = radius * Math.cos(phi);

        // Random color blend
        const t = Math.random();
        const color = t < 0.33 ? color1 : t < 0.66 ? color2 : color3;
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;

        sizes[i] = Math.random() * 3 + 1;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const particleMaterial = new THREE.PointsMaterial({
        size: 0.025,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        depthWrite: false
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // === Connection Lines ===
    const linePositions = [];
    const lineColors = [];
    const posArray = particleGeometry.attributes.position.array;
    
    for (let i = 0; i < particleCount; i++) {
        for (let j = i + 1; j < Math.min(i + 15, particleCount); j++) {
            const dx = posArray[i*3] - posArray[j*3];
            const dy = posArray[i*3+1] - posArray[j*3+1];
            const dz = posArray[i*3+2] - posArray[j*3+2];
            const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

            if (dist < 0.5) {
                linePositions.push(posArray[i*3], posArray[i*3+1], posArray[i*3+2]);
                linePositions.push(posArray[j*3], posArray[j*3+1], posArray[j*3+2]);
                
                const c = new THREE.Color(0x6366f1);
                lineColors.push(c.r, c.g, c.b);
                lineColors.push(c.r, c.g, c.b);
            }
        }
    }

    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    lineGeometry.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));

    const lineMaterial = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    // === Floating Rings ===
    const ring1 = new THREE.Mesh(
        new THREE.TorusGeometry(2.6, 0.008, 16, 100),
        new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.2 })
    );
    ring1.rotation.x = Math.PI * 0.35;
    scene.add(ring1);

    const ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(2.8, 0.006, 16, 100),
        new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.13 })
    );
    ring2.rotation.x = Math.PI * 0.55;
    ring2.rotation.z = Math.PI * 0.2;
    scene.add(ring2);

    // === Inner Glow Sphere ===
    const glowSphere = new THREE.Mesh(
        new THREE.SphereGeometry(1.2, 32, 32),
        new THREE.MeshBasicMaterial({
            color: 0x4f46e5,
            transparent: true,
            opacity: 0.04,
            side: THREE.BackSide
        })
    );
    scene.add(glowSphere);

    // Animation loop
    function animate() {
        requestAnimationFrame(animate);

        const time = performance.now() * 0.001;

        particles.rotation.y = time * 0.08;
        particles.rotation.x = mouseY * 0.15;
        
        lines.rotation.y = time * 0.08;
        lines.rotation.x = mouseY * 0.15;

        ring1.rotation.z = time * 0.15;
        ring2.rotation.z = -time * 0.12;

        glowSphere.rotation.y = time * 0.05;

        // Mouse parallax
        particles.position.x = mouseX * 0.2;
        particles.position.y = mouseY * 0.15;
        lines.position.x = mouseX * 0.2;
        lines.position.y = mouseY * 0.15;

        renderer.render(scene, camera);
    }
    animate();

    // Resize handler
    function onResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener('resize', onResize);
}

// ============== THREE.JS — PRODUCT 3D SCENE ==============
function initProductScene() {
    const canvas = document.getElementById('productCanvas');
    if (!canvas) return;

    const container = canvas.parentElement;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.z = 6;
    camera.position.y = 0.5;

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // === Central Dashboard/Monitor ===
    const monitorGroup = new THREE.Group();

    // Screen
    const screenGeom = new THREE.BoxGeometry(3.2, 2, 0.08);
    const screenMat = new THREE.MeshPhongMaterial({
        color: 0x0c1029,
        emissive: 0x111638,
        specular: 0x6366f1,
        shininess: 80,
        transparent: true,
        opacity: 0.95
    });
    const screen = new THREE.Mesh(screenGeom, screenMat);
    monitorGroup.add(screen);

    // Screen bezel glow
    const bezelGeom = new THREE.EdgesGeometry(screenGeom);
    const bezelMat = new THREE.LineBasicMaterial({
        color: 0x6366f1,
        transparent: true,
        opacity: 0.6
    });
    const bezel = new THREE.LineSegments(bezelGeom, bezelMat);
    monitorGroup.add(bezel);

    // Screen content - simulated dashboard bars
    const barColors = [0x6366f1, 0x06b6d4, 0x818cf8, 0x10b981, 0x6366f1];
    for (let i = 0; i < 5; i++) {
        const barHeight = 0.3 + Math.random() * 0.8;
        const bar = new THREE.Mesh(
            new THREE.BoxGeometry(0.35, barHeight, 0.02),
            new THREE.MeshBasicMaterial({
                color: barColors[i],
                transparent: true,
                opacity: 0.6
            })
        );
        bar.position.set(-1.0 + i * 0.5, -0.5 + barHeight / 2, 0.06);
        monitorGroup.add(bar);
    }

    // Simulated dashboard line chart
    const lineChartPoints = [];
    for (let i = 0; i <= 20; i++) {
        lineChartPoints.push(new THREE.Vector3(
            -1.2 + i * 0.12,
            0.4 + Math.sin(i * 0.5) * 0.2 + Math.random() * 0.05,
            0.06
        ));
    }
    const lineChartGeom = new THREE.BufferGeometry().setFromPoints(lineChartPoints);
    const lineChart = new THREE.Line(lineChartGeom, new THREE.LineBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.7
    }));
    monitorGroup.add(lineChart);

    // Stand
    const stand = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.7, 0.15),
        new THREE.MeshPhongMaterial({ color: 0x1e1e3f, specular: 0x333366 })
    );
    stand.position.y = -1.35;
    monitorGroup.add(stand);

    // Base
    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.6, 0.7, 0.08, 32),
        new THREE.MeshPhongMaterial({ color: 0x1e1e3f, specular: 0x333366 })
    );
    base.position.y = -1.7;
    monitorGroup.add(base);

    scene.add(monitorGroup);

    // === Floating Orbitals ===
    const orbitalGroup = new THREE.Group();
    
    // Floating cube
    const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.4, 0.4),
        new THREE.MeshPhongMaterial({
            color: 0x6366f1,
            emissive: 0x2a2a5e,
            transparent: true,
            opacity: 0.7,
            wireframe: false
        })
    );
    const cubeEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(cube.geometry),
        new THREE.LineBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.8 })
    );
    cube.add(cubeEdges);
    orbitalGroup.add(cube);

    // Floating sphere
    const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 16, 16),
        new THREE.MeshPhongMaterial({
            color: 0x06b6d4,
            emissive: 0x033d4a,
            transparent: true,
            opacity: 0.7
        })
    );
    orbitalGroup.add(orb);

    // Floating torus
    const torus = new THREE.Mesh(
        new THREE.TorusGeometry(0.25, 0.06, 8, 24),
        new THREE.MeshPhongMaterial({
            color: 0x818cf8,
            emissive: 0x2a2a5e,
            transparent: true,
            opacity: 0.6
        })
    );
    orbitalGroup.add(torus);

    // Data dots orbiting
    const dotGroup = new THREE.Group();
    for (let i = 0; i < 30; i++) {
        const dot = new THREE.Mesh(
            new THREE.SphereGeometry(0.03, 8, 8),
            new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0x6366f1 : 0x06b6d4,
                transparent: true,
                opacity: 0.5
            })
        );
        const angle = (i / 30) * Math.PI * 2;
        const radius = 2.2 + Math.random() * 0.3;
        dot.position.set(
            Math.cos(angle) * radius,
            (Math.random() - 0.5) * 1.5,
            Math.sin(angle) * radius
        );
        dotGroup.add(dot);
    }
    scene.add(dotGroup);
    scene.add(orbitalGroup);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x404080, 0.5);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x6366f1, 1.5, 15);
    pointLight1.position.set(3, 3, 3);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x06b6d4, 1, 15);
    pointLight2.position.set(-3, -2, 2);
    scene.add(pointLight2);

    // Animation
    function animate() {
        requestAnimationFrame(animate);
        const time = performance.now() * 0.001;

        // Monitor gentle float
        monitorGroup.position.y = Math.sin(time * 0.7) * 0.1;
        monitorGroup.rotation.y = Math.sin(time * 0.3) * 0.08 + mouseX * 0.15;
        monitorGroup.rotation.x = Math.sin(time * 0.4) * 0.03 + mouseY * 0.08;

        // Orbitals
        cube.position.set(
            Math.cos(time * 0.6) * 2.5,
            Math.sin(time * 0.8) * 0.8 + 0.5,
            Math.sin(time * 0.6) * 1.2
        );
        cube.rotation.x = time * 0.5;
        cube.rotation.y = time * 0.7;

        orb.position.set(
            Math.cos(time * 0.4 + 2) * 2.2,
            Math.sin(time * 1.0 + 1) * 0.6 - 0.3,
            Math.sin(time * 0.4 + 2) * 1.5
        );

        torus.position.set(
            Math.cos(time * 0.5 + 4) * 2.3,
            Math.sin(time * 0.6 + 3) * 0.7,
            Math.sin(time * 0.5 + 4) * 1.3
        );
        torus.rotation.x = time * 0.8;
        torus.rotation.z = time * 0.4;

        // Dot orbit
        dotGroup.rotation.y = time * 0.1;
        dotGroup.children.forEach((dot, i) => {
            dot.position.y += Math.sin(time * 2 + i) * 0.002;
        });

        // Animate dashboard bars
        monitorGroup.children.forEach((child, i) => {
            if (i >= 2 && i <= 6) {
                const barScale = 0.8 + Math.sin(time * 1.5 + i * 0.8) * 0.3;
                child.scale.y = barScale;
            }
        });

        renderer.render(scene, camera);
    }
    animate();

    // Resize
    function onResize() {
        const w = container.clientWidth;
        const h = container.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);
}

// ============== THREE.JS — CTA FLOATING PARTICLES ==============
function initCtaScene() {
    const canvas = document.getElementById('ctaCanvas');
    if (!canvas) return;

    const container = canvas.parentElement;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Floating particles
    const count = 200;
    const positions = new Float32Array(count * 3);
    const velocities = [];

    for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 15;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
        velocities.push({
            x: (Math.random() - 0.5) * 0.005,
            y: (Math.random() - 0.5) * 0.005,
            z: (Math.random() - 0.5) * 0.005
        });
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
        size: 0.04,
        color: 0xffffff,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    function animate() {
        requestAnimationFrame(animate);

        const pos = geometry.attributes.position.array;
        for (let i = 0; i < count; i++) {
            pos[i * 3] += velocities[i].x;
            pos[i * 3 + 1] += velocities[i].y;
            pos[i * 3 + 2] += velocities[i].z;

            // Wrap around
            if (Math.abs(pos[i * 3]) > 7.5) velocities[i].x *= -1;
            if (Math.abs(pos[i * 3 + 1]) > 4) velocities[i].y *= -1;
            if (Math.abs(pos[i * 3 + 2]) > 5) velocities[i].z *= -1;
        }
        geometry.attributes.position.needsUpdate = true;

        renderer.render(scene, camera);
    }
    animate();

    function onResize() {
        const w = container.clientWidth;
        const h = container.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);
}

// ============== ACTIVE NAV LINK HIGHLIGHT ==============
function initActiveNavHighlight() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.style.color = link.getAttribute('href') === `#${id}` 
                        ? 'var(--color-white)' 
                        : '';
                });
            }
        });
    }, { threshold: 0.3, rootMargin: '-80px 0px -50% 0px' });

    sections.forEach(section => observer.observe(section));
}

// ============== INIT ==============
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    if (window.lucide) {
        lucide.createIcons();
    }

    // Initialize all modules
    initLanguageToggle();
    initNavbar();
    initScrollReveal();
    initCounters();
    initCarousel();
    initContactForm();
    initMouseTracking();
    initActiveNavHighlight();

    // Three.js scenes
    initHeroScene();
    initProductScene();
    initCtaScene();
});
