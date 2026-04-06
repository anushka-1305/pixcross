document.addEventListener('DOMContentLoaded', () => {
    console.log('Agency website loaded.');
    
    // --- Theme Toggle Logic ---
    const themeToggleBtn = document.querySelectorAll('.theme-toggle');
    
    // Check local storage for theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.documentElement.classList.add('light-theme');
        updateThemeIcons('light');
    }

    themeToggleBtn.forEach(btn => {
        btn.addEventListener('click', () => {
            const isLight = document.documentElement.classList.toggle('light-theme');
            const targetTheme = isLight ? 'light' : 'dark';
            localStorage.setItem('theme', targetTheme);
            updateThemeIcons(targetTheme);
        });
    });

    function updateThemeIcons(theme) {
        themeToggleBtn.forEach(btn => {
            btn.innerHTML = theme === 'light' ? '🌙' : '☀️';
        });
    }
    
    // --- Custom Cursor Logic & Hero Parallax ---
    const cursor = document.querySelector('.cursor');
    const heroBg = document.querySelector('.animated-bg');
    
    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;

    // Track mouse movement for custom cursor and hero gradient target variables
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // --- Hero Parallax ---
        if (heroBg) {
            const parallaxX = (e.clientX / window.innerWidth - 0.5) * 40;
            const parallaxY = (e.clientY / window.innerHeight - 0.5) * 40;
            heroBg.style.transform = `translate(${parallaxX}px, ${parallaxY}px) scale(1.1)`;
        }
    });

    // Animate cursor using lerp for smoothness
    function animateCursor() {
        if (cursor) {
            currentX += (mouseX - currentX) * 0.2;
            currentY += (mouseY - currentY) * 0.2;

            cursor.style.left = currentX + "px";
            cursor.style.top = currentY + "px";
        }
        requestAnimationFrame(animateCursor);
    }

    animateCursor();

    // --- Magnetic Hover Effect ---
    document.querySelectorAll("a, button").forEach((el) => {
        el.addEventListener("mouseenter", () => {
            if(cursor) cursor.classList.add("active");
        });
        el.addEventListener("mouseleave", () => {
            if(cursor) cursor.classList.remove("active");
        });
    });

    // --- 3D Curve Carousel (Replaced with Pure CSS Ring) ---

    // --- Intro X Reveal Logic ---
    const xShape = document.querySelector(".x-shape");
    const xMask = document.getElementById("xMask");
    const heroSection = document.getElementById("home");
    const headerElement = document.querySelector(".navbar");

    window.addEventListener("scroll", () => {
        const scroll = window.scrollY;

        // SCALE X & FADE OUT MASK
        if (xShape && xMask) {
            // Scale dynamically and exponentially to zoom completely through
            let scaleVal = 1;
            if(scroll > 0) {
                scaleVal = 1 + Math.pow(scroll / 50, 3);
            }
            xShape.style.transform = `scale(${scaleVal})`;
            
            // Fade out the fixed mask completely once completely zoomed in
            if (scroll > 300) {
                xMask.style.opacity = '0';
            } else {
                xMask.style.opacity = '1';
            }
        }

        // REVEAL HERO & HEADER ONLY AFTER FULLY INSIDE THE X
        if (heroSection && headerElement) {
            // Set threshold right around when screen is fully zoomed/windowed
            if (scroll > 250) { 
                heroSection.classList.add("visible");
                headerElement.classList.add("visible");
            } else {
                heroSection.classList.remove("visible");
                headerElement.classList.remove("visible");
            }
        }
    });

    // Trigger immediately to set initial states
    window.dispatchEvent(new Event("scroll"));

    // --- What We Made Scatter Logic ---
    const scatterCards = document.querySelectorAll(".card");
    const container = document.getElementById("cardsContainer");
    const scatterBtn = document.getElementById("scatterBtn");

    if (scatterCards.length > 0 && container) {
        // Random Position logic
        // Physics configuration
        const friction = 0.92; // Damping factor per frame
        const bounce = -0.7;   // Energy retained upon hitting a wall
        let anyCardMoving = false;

        // Give each card a physics state object stored right on the DOM node for easy access
        scatterCards.forEach((card, index) => {
            card.physics = {
                x: 0,
                y: 0,
                vx: 0, // velocity X
                vy: 0, // velocity Y
                rotate: 0,
                isDragging: false,
                scale: 1,
                lastX: 0, // For calculating throw velocity
                lastY: 0
            };
        });

        function randomizeCards() {
            const containerRect = container.getBoundingClientRect();
            
            // Generate and shuffle z-indices for random overlap
            const zIndices = Array.from({length: scatterCards.length}, (_, i) => i + 1);
            for (let i = zIndices.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [zIndices[i], zIndices[j]] = [zIndices[j], zIndices[i]];
            }
            
            scatterCards.forEach((card, index) => {
                const p = card.physics;
                const clusterWidth = containerRect.width * 0.4;  
                const clusterHeight = containerRect.height * 0.5; 
                
                const centerX = (containerRect.width / 2) - 120; 
                const centerY = (containerRect.height / 2) - 160; 
                
                p.x = centerX + (Math.random() - 0.5) * clusterWidth;
                p.y = centerY + (Math.random() - 0.5) * clusterHeight;
                p.rotate = Math.random() * 40 - 20;
                p.vx = (Math.random() - 0.5) * 20; // Give a tiny initial explosion velocity
                p.vy = (Math.random() - 0.5) * 20;
                
                card.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rotate}deg) scale(${p.scale})`;
                
                const baseZ = zIndices[index];
                card.dataset.baseZ = baseZ;
                card.style.zIndex = baseZ;
            });
            
            highestZ = scatterCards.length;
            
            // Wake up animation loop
            if (!anyCardMoving) {
                anyCardMoving = true;
                requestAnimationFrame(updatePhysics);
            }
        }
        
        let highestZ = 10;
        
        // --- The Physics Loop ---
        function updatePhysics() {
            let stillMoving = false;
            const containerRect = container.getBoundingClientRect();
            // Container boundaries taking card size (240x240) into account loosely
            const maxX = containerRect.width - 240;
            const maxY = containerRect.height - 240;

            scatterCards.forEach(card => {
                const p = card.physics;

                // Only apply physics if we aren't actively holding it
                if (!p.isDragging) {
                    // Apply velocity
                    p.x += p.vx;
                    p.y += p.vy;

                    // Apply friction
                    p.vx *= friction;
                    p.vy *= friction;

                    // Detect Wall Bounces
                    if (p.x <= 0) {
                        p.x = 0;
                        p.vx *= bounce;
                    } else if (p.x >= maxX) {
                        p.x = maxX;
                        p.vx *= bounce;
                    }

                    if (p.y <= 0) {
                        p.y = 0;
                        p.vy *= bounce;
                    } else if (p.y >= maxY) {
                        p.y = maxY;
                        p.vy *= bounce;
                    }

                    // Only keep rendering if velocity is noticeable to save CPU
                    if (Math.abs(p.vx) > 0.1 || Math.abs(p.vy) > 0.1) {
                        stillMoving = true;
                        card.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rotate}deg) scale(${p.scale})`;
                    }
                } else {
                    // If we ARE dragging, always mark as moving to keep the loop hot
                    stillMoving = true;
                    // Apply immediate drag coordinates
                    card.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rotate}deg) scale(${p.scale})`;
                }
            });

            if (stillMoving) {
                requestAnimationFrame(updatePhysics);
            } else {
                anyCardMoving = false;
            }
        }

        // --- Dragging Interactions ---
        scatterCards.forEach((card) => {
            const p = card.physics;
            let startClientX, startClientY;
            let startP_X = 0, startP_Y = 0;
            
            // Hover states map strictly to the physics object now
            card.addEventListener('mouseenter', () => {
                if (!p.isDragging) {
                    card.style.zIndex = highestZ + 100;
                    p.scale = 1.05;
                    p.rotate += (Math.random() > 0.5 ? 4 : -4);
                    // Wake engine
                    if(!anyCardMoving) { anyCardMoving = true; requestAnimationFrame(updatePhysics); }
                }
            });
            
            card.addEventListener('mouseleave', () => {
                if (!p.isDragging) {
                    card.style.zIndex = card.dataset.baseZ || 1;
                    p.scale = 1;
                    // Re-wake just to ensure scale processes
                    if(!anyCardMoving) { anyCardMoving = true; requestAnimationFrame(updatePhysics); }
                }
            });
            
            card.addEventListener("pointerdown", (e) => {
                p.isDragging = true;
                highestZ++;
                card.dataset.baseZ = highestZ;
                card.style.zIndex = highestZ + 100;
                card.setPointerCapture(e.pointerId);
                
                startClientX = e.clientX;
                startClientY = e.clientY;
                startP_X = p.x;
                startP_Y = p.y;
                
                // Stop momentum instantly
                p.vx = 0;
                p.vy = 0;
                
                if(!anyCardMoving) { anyCardMoving = true; requestAnimationFrame(updatePhysics); }
            });
            
            card.addEventListener("pointermove", (e) => {
                if (!p.isDragging) return;
                
                const deltaX = e.clientX - startClientX;
                const deltaY = e.clientY - startClientY;
                
                // Record previous frame x/y to calculate velocity delta when released
                p.lastX = p.x;
                p.lastY = p.y;
                
                p.x = startP_X + deltaX;
                p.y = startP_Y + deltaY;
                p.scale = 1.05; // Lock scale while dragging
            });
            
            card.addEventListener("pointerup", (e) => {
                p.isDragging = false;
                card.releasePointerCapture(e.pointerId);
                p.scale = 1;
                
                // Calculate release toss velocity (distance moved last frame essentially)
                // We multiply it to feel substantial, but cap it so it doesn't break space-time
                p.vx = (p.x - p.lastX) * 0.8; 
                p.vy = (p.y - p.lastY) * 0.8;
                
                // Cap max throw speed
                const maxSpeed = 35;
                if(p.vx > maxSpeed) p.vx = maxSpeed;
                if(p.vx < -maxSpeed) p.vx = -maxSpeed;
                if(p.vy > maxSpeed) p.vy = maxSpeed;
                if(p.vy < -maxSpeed) p.vy = -maxSpeed;
            });
        });

        // Scatter Button
        if (scatterBtn) {
            scatterBtn.addEventListener("click", () => {
                randomizeCards();
            });
        }
        
        // Let's delay initial randomize slightly to ensure layout is done
        setTimeout(() => {
            randomizeCards();
        }, 100);
    }

    // --- Lenis Smooth Scroll Initialization ---
    const lenis = new Lenis({
        smooth: true,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // --- Smooth Scrolling Links (Updated for Lenis) ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if(targetElement) {
                lenis.scrollTo(targetElement); // Use Lenis API instead of native scrollIntoView
            }
        });
    });

    // --- GSAP Animation Initialization ---
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Optional: Ensure GSAP + Lenis work perfectly together
        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time)=>{
          lenis.raf(time * 1000)
        });

        gsap.ticker.lagSmoothing(0);
        
        console.log("GSAP and ScrollTrigger ready.");

        // --- Hero Entrance Animations ---
        // 1. Animate Headline
        gsap.fromTo(".hero h1", 
            { opacity: 0, y: 40 }, 
            { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }
        );

        // 2. Animate Subtitle with delay
        gsap.fromTo(".hero-subtitle", 
            { opacity: 0, y: 40 }, 
            { opacity: 1, y: 0, duration: 0.8, delay: 0.3, ease: "power2.out" }
        );

        // 3. Optional: Let's also animate the buttons so they fade in smoothly
        gsap.fromTo(".hero-actions", 
            { opacity: 0, y: 40 }, 
            { opacity: 1, y: 0, duration: 0.8, delay: 0.5, ease: "power2.out" }
        );
    }

    // --- Testimonials Scroll Logic ---
    const rowTop = document.querySelector(".row-top");
    const rowBottom = document.querySelector(".row-bottom");

    if (rowTop && rowBottom) {
        window.addEventListener("scroll", () => {
            const scrollY = window.scrollY;

            // adjust speed (slower for reading)
            const speed = scrollY * 0.15;

            // Shift deeply left so there are tons of cards naturally on screen and offscreen
            // Using a huge pixel negative offset based on the massive width of duplicated cards
            // top → right
            rowTop.style.transform = `translateX(calc(-2500px + ${speed}px))`;

            // bottom → left 
            rowBottom.style.transform = `translateX(calc(-1500px - ${speed}px))`;
        });
    }
});
