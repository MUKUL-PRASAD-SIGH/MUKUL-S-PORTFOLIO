// The 3D background lives in js/background.js and is loaded lazily (see startBackground).

// Projects Data Structure and Configuration
const projectsData = [
    {
        id: 'reggraph-ai',
        name: 'RegGraph-AI 🕸️',
        description: 'AI-powered regulatory knowledge graph system for intelligent compliance mapping, automated regulation analysis, and graph-based reasoning over legal and policy documents.',
        icon: 'fas fa-project-diagram',
        githubUrl: 'https://github.com/MUKUL-PRASAD-SIGH/RegGraph-AI',
        technologies: ["Next.js", "PostgreSQL", "FastAPI", "LangGraph", "Docker", "CI/CD"],
        color: '#fe428e',
        categories: ["ai"]
    },
    {
        id: 'contextos',
        name: 'ContextOS ⚡',
        description: 'Intelligent Android background agent that proactively automates user workflows using contextual situation modeling, adaptive decision-making, autonomous action execution, Google API integrations, memory systems, and on-device AI-powered orchestration.',
        icon: 'fas fa-mobile-alt',
        githubUrl: 'https://github.com/MUKUL-PRASAD-SIGH/ContextOS',
        technologies: ["Kotlin", "Jetpack Compose", "Android SDK", "RoomDB", "Groq", "On-device AI"],
        color: '#7c3aed',
        categories: ["ai"]
    },
    {
        id: 'neurosoc',
        name: 'NeuroSOC 🧠',
        description: 'AI-powered SOC analyst system that performs real-time threat detection using SNN, LNN, and XGBoost ensemble models with behavioral profiling, sandbox isolation, feedback-driven retraining, and full microservices architecture.',
        icon: 'fas fa-shield-alt',
        githubUrl: '#',
        technologies: ["SNN", "LNN", "XGBoost", "Microservices", "Docker", "CI/CD"],
        color: '#ff3b5c',
        categories: ["ai", "data"]
    },
    {
        id: 'githopper',
        name: 'GitHopper 🦘',
        description: 'Intelligent Git repository analysis platform that performs deep code scanning, technical debt detection, health scoring, and real-time monitoring using MCP and AI-powered synthesis for actionable developer insights.',
        icon: 'fab fa-git-alt',
        githubUrl: 'https://github.com/MUKUL-PRASAD-SIGH/GITHOPPER',
        technologies: ["MCP", "Amazon Bedrock", "React", "Flask", "Docker", "CI/CD"],
        color: '#00b894',
        categories: ["ai", "web"]
    },
    {
        id: 'llm-benchmark',
        name: 'LLM Benchmark Game 🎮',
        description: 'Interactive AI benchmark platform that compares multiple LLMs through real-time game-based challenges and reasoning tasks to evaluate model intelligence, speed, and accuracy.',
        icon: 'fas fa-gamepad',
        githubUrl: 'https://github.com/MUKUL-PRASAD-SIGH/LLM_BENCHMARK_GAME',
        technologies: ["LLM", "LLMOps", "Microservices", "Groq"],
        color: '#6e40c9',
        categories: ["ai", "web"]
    },
    {
        id: 'project-astraeus',
        name: 'PROJECT_ENTANGLEMENT 🚀',
        description: 'SIH 2025: Project Astraeus — AI-powered Mission Control with digital twin simulation and predictive system monitoring.',
        icon: 'fas fa-satellite',
        githubUrl: 'https://github.com/MUKUL-PRASAD-SIGH/PROJECT_ENTANGLEMENT',
        technologies: ["GNN", "Reinforcement Learning", "CesiumJS", "Digital Twin", "PyTorch"],
        color: '#ff6600',
        categories: ["ai", "data"]
    },
    {
        id: 'hackathon-dashboard',
        name: 'Hackathon-Dashboard 📊',
        description: 'Real-time hackathon management dashboard for event tracking, analytics, and participant intelligence.',
        icon: 'fas fa-chart-bar',
        githubUrl: 'https://github.com/MUKUL-PRASAD-SIGH/Hackathon-Dashboard',
        technologies: ["React", "Node.js", "MongoDB", "FullCalendar.js", "Express"],
        color: '#3178c6',
        categories: ["web"]
    },
    {
        id: 'novapulse',
        name: 'NovaPulse 🧠',
        description: 'Voice-powered multi-agent news intelligence system using Amazon Nova AI for sentiment analysis, trend detection, and automated executive summaries.',
        icon: 'fas fa-brain',
        githubUrl: 'https://github.com/MUKUL-PRASAD-SIGH/NovaPulse',
        technologies: ["Multi-agent Systems", "DAG", "Amazon Nova", "NER", "asyncio", "FastAPI"],
        color: '#0099ff',
        categories: ["ai"]
    },
    {
        id: 'clipbait',
        name: 'Clipbait ✂️',
        description: 'AI-powered smart clipboard system to capture, analyze, and understand copied content using ML & DL.',
        icon: 'fas fa-clipboard',
        githubUrl: 'https://github.com/MUKUL-PRASAD-SIGH/ClipBait',
        technologies: ["Node.js", "HuggingFace", "PostgreSQL", "FastAPI", "WebSockets", "Tauri Rust", "React Native"],
        color: '#ff3b5c',
        categories: ["ai", "web"]
    },
    {
        id: 'donorconnect',
        name: 'DonorConnectT ❤️',
        description: 'ML & DL based real-time blood donor-recipient intelligent matching and healthcare support system.',
        icon: 'fas fa-hand-holding-heart',
        githubUrl: 'https://github.com/MUKUL-PRASAD-SIGH/DonorConnectT',
        technologies: ["Next.js", "Geospatial Querying", "RBAC", "JWT", "REST APIs", "WebSocket"],
        color: '#f44336',
        categories: ["ai", "web"]
    },
    {
        id: 'kisaanmitra',
        name: 'KisaanMitra 🌾',
        description: 'Multi-Agent System for collective agricultural intelligence — climate insights, autonomous irrigation, market intelligence, and financial inclusion for farmers.',
        icon: 'fas fa-tractor',
        githubUrl: 'https://github.com/MUKUL-PRASAD-SIGH/KisaanMitra',
        technologies: ["Redis", "MCP", "PostgreSQL", "TimescaleDB", "PostGIS", "TensorFlow", "Python"],
        color: '#ffc107',
        categories: ["ai", "data"]
    },
    {
        id: 'vaaya',
        name: 'VAAYA-PROJECT ✈️',
        description: 'Smart travel platform blending Google Maps + Reels discovery + gamified exploration quests for travelers and local earners.',
        icon: 'fas fa-plane',
        githubUrl: 'https://github.com/MUKUL-PRASAD-SIGH/VAAYA-PROJECT',
        technologies: ["MongoDB Atlas", "OpenCV", "MobileNet", "RESTful API", "TensorFlow Lite"],
        color: '#00ccff',
        categories: ["ai", "web"]
    },
    {
        id: 'vootex',
        name: 'VoOTEX 🎙️',
        description: 'Voice-to-text transcription pipeline with speaker diarization, noise handling, and post-processing intelligence.',
        icon: 'fas fa-microphone',
        githubUrl: '#',
        technologies: ["Speech-to-Text", "NLP", "Diarization"],
        color: '#6e40c9',
        categories: ["ai"]
    },
    {
        id: 'x-forecast',
        name: 'X-FORECAST 📈',
        description: 'Advanced time-series forecasting models and dashboards for demand prediction, analytics, and trend intelligence.',
        icon: 'fas fa-chart-line',
        githubUrl: '#',
        technologies: ["Time-Series", "Prophet", "ARIMA", "Data Analytics"],
        color: '#00b894',
        categories: ["data", "ai"]
    },
    {
        id: 'finance-bud',
        name: 'finance-bud 💰',
        description: 'Intelligent personal finance manager with budgeting automation, expense analytics, and financial insights.',
        icon: 'fas fa-wallet',
        githubUrl: '#',
        technologies: ["Data Analytics", "Automation", "Web Dev"],
        color: '#ffc107',
        categories: ["ai", "web"]
    },
    {
        id: 'glamglow',
        name: 'GlamGlow ✨',
        description: 'ML-powered beauty product recommendation engine for personalized skincare and product discovery.',
        icon: 'fas fa-sparkles',
        githubUrl: '#',
        technologies: ["Recommendation Systems", "ML", "Data Mining"],
        color: '#fe428e',
        categories: ["ai", "data"]
    },
    {
        id: 'healthcare-dashboard',
        name: 'HealthCare-System-Dashboard 🏥',
        description: 'Real-time healthcare analytics dashboard powered by ML-driven insights and monitoring pipelines.',
        icon: 'fas fa-heartbeat',
        githubUrl: '#',
        technologies: ["Analytics", "Dashboard", "ML"],
        color: '#3178c6',
        categories: ["data", "web"]
    },
    {
        id: 'neuracity',
        name: 'NEURACITY 🏙️',
        description: 'Neural/ML toolkit for city modelling and visualization — traffic optimization, zoning intelligence, and urban simulation.',
        icon: 'fas fa-city',
        githubUrl: '#',
        technologies: ["Urban Simulation", "ML", "Visualization"],
        color: '#0099ff',
        categories: ["ai", "data"]
    }
];

// Projects Configuration Object
const projectsConfig = {
    // Animation settings
    animationDelay: 200, // ms between card animations
    hoverTransition: '0.4s cubic-bezier(0.25, 0.8, 0.25, 1)',
    glowIntensity: 0.6,
    borderAnimationSpeed: '3s',
    
    // Visual effects
    glassmorphism: {
        background: 'rgba(0, 0, 0, 0.9)',
        backdropFilter: 'blur(15px)',
        borderRadius: '20px'
    },
    
    // Grid layout settings
    grid: {
        desktop: 'repeat(3, 1fr)',
        tablet: 'repeat(2, 1fr)',
        mobile: '1fr',
        gap: '2.5rem'
    },
    
    // Hover effects
    hover: {
        translateY: '-10px',
        scale: '1.02',
        glowSpread: '20px',
        shadowBlur: '30px'
    },
    
    // Color schemes for different project types
    colorSchemes: {
        ml: ['#ff00ff', '#00ff88', '#0099ff'],
        ai: ['#6600ff', '#ff6600', '#00ccff'],
        web: ['#ff0066', '#00ccff', '#ff6600']
    },
    
    // Icon mappings for project categories
    iconMappings: {
        beauty: 'fas fa-sparkles',
        healthcare: 'fas fa-heartbeat',
        urban: 'fas fa-city',
        video: 'fas fa-video',
        social: 'fas fa-hand-holding-heart',
        space: 'fas fa-satellite',
        events: 'fas fa-code'
    }
};

// Function to create project card HTML and insert into DOM
function generateProjectCards(filterCategory = 'all') {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    // Clear existing
    grid.innerHTML = '';

    const filteredProjects = filterCategory === 'all' 
        ? projectsData 
        : projectsData.filter(p => p.categories && p.categories.includes(filterCategory));

    // Also update filter buttons UI if present
    document.querySelectorAll('.filter-btn').forEach(btn => {
        if (btn.dataset.filter === filterCategory) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });


    filteredProjects.forEach((p, idx) => {
        const card = document.createElement('a');
        card.className = 'project-card';
        card.setAttribute('role', 'listitem');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', `${p.name} - ${p.description}. Click to open GitHub repository in new tab.`);
        card.dataset.github = p.githubUrl;
        card.href = p.githubUrl;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';

        // Set custom CSS properties for individual card theming
        const color = p.color || '#00ccff';
        card.style.setProperty('--card-color', color);
        card.style.borderColor = color;
        card.style.animationDelay = `${idx * 200}ms`; // Staggered entrance

        card.innerHTML = `
            <div class="project-header">
                <div class="project-title">
                    <div class="project-icon"><i class="${p.icon}" aria-hidden="true"></i></div>
                    <h4 class="project-name">${p.name}</h4>
                </div>
            </div>
            <div class="project-content">
                <p class="project-description">${p.description}</p>
                <div class="project-tags" role="group" aria-label="Technologies used">
                    ${p.technologies.map(t => `<span class="project-tag" role="button" tabindex="-1" aria-label="Technology: ${t}">${t}</span>`).join('')}
                </div>
            </div>
        `;

        // Enhanced click and keyboard handler for accessibility
        card.addEventListener('click', (e) => {
            // Let anchor behave normally, but add analytics if needed
            console.log(`Opening project: ${p.name}`);
        });

        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                window.open(p.githubUrl, '_blank', 'noopener,noreferrer');
                console.log(`Keyboard navigation: Opening ${p.name}`);
            }
            // Add arrow key navigation between cards
            else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                e.preventDefault();
                const nextCard = card.nextElementSibling;
                if (nextCard && nextCard.focus) nextCard.focus();
            }
            else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                e.preventDefault();
                const prevCard = card.previousElementSibling;
                if (prevCard && prevCard.focus) prevCard.focus();
            }
        });

        // Enhanced focus/blur handlers
        card.addEventListener('focus', () => {
            card.classList.add('focus');
            // Announce to screen readers
            card.setAttribute('aria-describedby', `project-${idx}-description`);
        });
        
        card.addEventListener('blur', () => {
            card.classList.remove('focus');
            card.removeAttribute('aria-describedby');
        });

        // Add screen reader description element
        const description = document.createElement('div');
        description.id = `project-${idx}-description`;
        description.className = 'sr-only';
        description.textContent = `Project ${idx + 1} of ${projectsData.length}. Technologies: ${p.technologies.join(', ')}. Press Enter or Space to open repository.`;
        card.appendChild(description);

        grid.appendChild(card);
    });

    // Initialize scroll-triggered entrance animations
    initProjectEntranceAnimations();
}

// Screen reader only utility class
const srOnlyStyle = document.createElement('style');
srOnlyStyle.textContent = `
    .sr-only {
        position: absolute !important;
        width: 1px !important;
        height: 1px !important;
        padding: 0 !important;
        margin: -1px !important;
        overflow: hidden !important;
        clip: rect(0, 0, 0, 0) !important;
        white-space: nowrap !important;
        border: 0 !important;
    }
`;
document.head.appendChild(srOnlyStyle);

// Scroll-triggered staggered entrance animations with performance optimization
function initProjectEntranceAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const projectObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const card = entry.target;
                const delay = parseInt(card.style.animationDelay) || 0;
                
                // Use requestAnimationFrame for smoother animations
                requestAnimationFrame(() => {
                    setTimeout(() => {
                        card.classList.add('animate');
                        
                        // Add entrance sound effect placeholder (could be enhanced with Web Audio API)
                        console.log(`🎭 Project card animated: ${card.querySelector('.project-name')?.textContent}`);
                        
                        // Trigger additional entrance effects with GPU acceleration
                        const icon = card.querySelector('.project-icon');
                        if (icon) {
                            icon.style.willChange = 'transform, opacity';
                            icon.style.animation = 'iconEntrance 0.6s ease-out forwards';
                            
                            // Clean up will-change after animation
                            setTimeout(() => {
                                icon.style.willChange = 'auto';
                            }, 600);
                        }
                    }, delay);
                });
                
                // Unobserve after animation to improve performance
                projectObserver.unobserve(card);
            }
        });
    }, observerOptions);
    
    // Observe all project cards
    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach(card => {
        // Enable GPU acceleration for entrance animations
        card.style.willChange = 'transform, opacity';
        projectObserver.observe(card);
    });
    
    // Clean up will-change after all animations complete
    setTimeout(() => {
        projectCards.forEach(card => {
            card.style.willChange = 'auto';
        });
    }, projectCards.length * 200 + 1000);
    
    // Fallback: Show all cards after 3 seconds if intersection observer fails
    setTimeout(() => {
        projectCards.forEach(card => {
            if (!card.classList.contains('animate')) {
                card.classList.add('animate');
                console.log('🔄 Fallback: Showing project card');
            }
        });
    }, 3000);
    
    // Store observer reference for cleanup if needed
    if (!window.portfolioObservers) window.portfolioObservers = [];
    window.portfolioObservers.push(projectObserver);
}

// Add icon entrance animation
const iconAnimationStyle = document.createElement('style');
iconAnimationStyle.textContent = `
    @keyframes iconEntrance {
        0% { 
            transform: scale(0) rotate(-180deg); 
            opacity: 0; 
        }
        50% { 
            transform: scale(1.2) rotate(-90deg); 
            opacity: 0.8; 
        }
        100% { 
            transform: scale(1) rotate(0deg); 
            opacity: 1; 
        }
    }
    
    /* Enhanced focus management */
    .project-card:focus-within {
        outline: 3px solid var(--card-color, #00ccff);
        outline-offset: 4px;
    }
    
    /* High contrast mode support */
    @media (prefers-contrast: high) {
        .project-card {
            border-width: 4px;
            background: rgba(0, 0, 0, 0.98);
        }
        .project-card .project-name {
            font-weight: 900;
        }
        .project-card .project-tag {
            border-width: 3px;
            font-weight: 600;
        }
    }
`;
document.head.appendChild(iconAnimationStyle);

// Inject enhanced cyberpunk project CSS with animations and fallbacks
const projectStyle = document.createElement('style');
projectStyle.textContent = `
    /* Enhanced cyberpunk project styling */
    .projects-grid { 
        gap: 2.5rem; 
        display: flex;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        padding: 2rem 1rem;
        scroll-behavior: smooth;
    }
    
    .project-card { 
        display: block; 
        text-decoration: none; 
        color: inherit; 
        position: relative;
        overflow: hidden;
        flex: 0 0 min(90vw, 380px); /* Fixed width for horizontal scroll */
        scroll-snap-align: center;
        border-radius: 20px;
        border: 3px solid;
        padding: 0;
        opacity: 0;
        transform: translateY(50px);
        transition: all ${projectsConfig.hoverTransition}, opacity 0.8s ease, transform 0.8s ease;
        
        /* Enhanced glassmorphism background */
        background: linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(30, 0, 30, 0.7));
        backdrop-filter: blur(15px);
        -webkit-backdrop-filter: blur(15px);
        
        /* Animated border gradient */
        background-clip: padding-box;
        border-image: linear-gradient(45deg, var(--card-color, #00ccff), transparent, var(--card-color, #00ccff)) 1;
        animation: borderPulse 3s ease-in-out infinite;
    }
    
    /* Fallback for browsers without backdrop-filter */
    @supports not (backdrop-filter: blur(15px)) {
        .project-card {
            background: linear-gradient(135deg, rgba(0, 0, 0, 0.95), rgba(30, 0, 30, 0.9));
        }
    }
    
    /* Animated border gradient keyframes */
    @keyframes borderPulse {
        0%, 100% { 
            border-image: linear-gradient(45deg, var(--card-color, #00ccff), transparent, var(--card-color, #00ccff)) 1;
            filter: drop-shadow(0 0 10px var(--card-color, #00ccff)); 
        }
        50% { 
            border-image: linear-gradient(45deg, var(--card-color, #00ccff), var(--card-color, #00ccff), var(--card-color, #00ccff)) 1;
            filter: drop-shadow(0 0 20px var(--card-color, #00ccff)); 
        }
    }
    
    /* Shimmer effect overlay */
    .project-card::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
        transition: left 0.6s ease;
        z-index: 1;
    }
    
    .project-card:hover::before, .project-card.focus::before {
        left: 100%;
    }
    
    /* Card entrance animation */
    .project-card.animate {
        opacity: 1;
        transform: translateY(0);
    }
    
    .project-card .project-header { 
        padding: 2rem; 
        position: relative;
        z-index: 2;
        border-bottom: 2px solid rgba(255, 255, 255, 0.1);
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.05), transparent);
    }
    
    .project-card .project-title { 
        display: flex; 
        gap: 1.5rem; 
        align-items: center; 
        margin-bottom: 0.8rem;
    }
    
    .project-card .project-icon { 
        width: 60px; 
        height: 60px; 
        display: flex; 
        align-items: center; 
        justify-content: center; 
        border-radius: 15px; 
        font-size: 1.5rem;
        position: relative;
        
        /* Neon glow effect */
        background: linear-gradient(45deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
        border: 2px solid var(--card-color, #00ccff);
        color: var(--card-color, #00ccff);
        box-shadow: 0 0 20px rgba(0, 204, 255, 0.4);
        
        transition: all 0.3s ease;
    }
    
    .project-card .project-name { 
        font-size: 1.5rem; 
        font-weight: 700;
        color: var(--card-color, #00ccff);
        text-shadow: 0 0 10px var(--card-color, #00ccff);
        flex: 1;
    }
    
    .project-card .project-date {
        color: #aaaaaa;
        font-size: 0.95rem;
        font-weight: 500;
        padding: 0.4rem 0.8rem;
        border-radius: 15px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .project-card .project-content { 
        padding: 2rem; 
        position: relative;
        z-index: 2;
    }
    
    .project-card .project-description { 
        color: #dddddd; 
        margin-bottom: 1.5rem; 
        line-height: 1.7;
        font-size: 1rem;
    }
    
    .project-card .project-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.8rem;
    }
    
    .project-card .project-tag { 
        padding: 0.5rem 1rem;
        border-radius: 25px;
        font-size: 0.85rem;
        font-weight: 500;
        border: 2px solid var(--card-color, #00ccff);
        background: rgba(0, 204, 255, 0.1);
        color: var(--card-color, #00ccff);
        transition: all 0.3s ease;
        cursor: pointer;
        position: relative;
        overflow: hidden;
    }
    
    .project-card .project-tag:hover {
        transform: scale(1.05);
        background: rgba(0, 204, 255, 0.2);
        box-shadow: 0 5px 15px rgba(0, 204, 255, 0.4);
    }
    
    /* Enhanced hover and focus effects */
    .project-card:hover, .project-card.focus { 
        transform: translateY(-15px) scale(1.03);
        box-shadow: 0 25px 70px rgba(0, 0, 0, 0.8);
        border-image: linear-gradient(45deg, var(--card-color, #00ccff), var(--card-color, #00ccff), var(--card-color, #00ccff)) 1;
    }
    
    .project-card:hover .project-icon, .project-card.focus .project-icon {
        transform: scale(1.1) rotate(5deg);
        box-shadow: 0 0 30px var(--card-color, #00ccff);
    }
    
    .project-card:hover .project-name, .project-card.focus .project-name {
        text-shadow: 0 0 20px var(--card-color, #00ccff);
    }
    
    /* Enhanced accessibility focus outline */
    .project-card:focus-visible { 
        outline: 3px solid var(--card-color, #00ccff);
        outline-offset: 4px;
        box-shadow: 0 0 0 6px rgba(0, 204, 255, 0.25);
    }
    


    /* Prefers-reduced-motion support */
    @media (prefers-reduced-motion: reduce) { 
        .project-card, .project-card::before, .project-card .project-icon, .project-card .project-tag { 
            transition: none !important; 
            animation: none !important;
        }
        .project-card:hover, .project-card.focus {
            transform: none !important;
        }
    }
    
    /* Responsive adjustments */
    @media (max-width: 768px) {
        .projects-grid { 
            gap: 1.5rem;
            padding: 1rem 1rem;
        }
        .project-card .project-header,
        .project-card .project-content {
            padding: 1.5rem;
        }
        .project-card .project-icon {
            width: 48px;
            height: 48px;
            font-size: 1.2rem;
        }
        .project-card .project-name {
            font-size: 1.3rem;
        }
    }
`;
document.head.appendChild(projectStyle);

// Load the Three.js background once the page has painted, so it never delays the content.
function startBackground() {
    const container = document.getElementById('hacker-lab-3d');
    if (!container) return;
    const load = () => import('./js/background.js')
        .then(({ initBackground }) => initBackground(container, { outro: '#assistant' }))
        .catch((error) => console.error('❌ 3D background failed to load:', error));
    if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 1200 });
    else setTimeout(load, 300);
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing Mukul\'s Portfolio...');

    // Initialize all components
    try {
        startBackground();

        // Generate project cards into the DOM before other UI inits
        try {
            generateProjectCards();
            console.log('✅ Project cards generated with cyberpunk styling and animations');
        } catch (e) {
            console.error('❌ Failed to generate project cards:', e);
        }
        
        // Verify integration with existing portfolio systems
        const projectsSection = document.getElementById('projects');
        if (projectsSection) {
            // Ensure projects section is properly integrated with navigation
            const navLinks = document.querySelectorAll('.nav-links a[href="#projects"]');
            navLinks.forEach(link => {
                if (!link.hasAttribute('data-projects-ready')) {
                    link.setAttribute('data-projects-ready', 'true');
                    console.log('✅ Projects navigation integration verified');
                }
            });
            
            // Add projects section to existing scroll observers if any
            const existingObservers = window.portfolioObservers || [];
            existingObservers.forEach(observer => {
                if (observer && typeof observer.observe === 'function') {
                    observer.observe(projectsSection);
                }
            });
        }
        
        // Contact Form Handler for Netlify Forms
        const contactForm = document.getElementById('contactForm');
        const submitBtn = document.getElementById('submitBtn');
        const btnText = document.querySelector('.btn-text');
        const btnLoader = document.querySelector('.btn-loader');
        const formMessage = document.getElementById('form-message');
        
        if (contactForm) {
            contactForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                // Show loading state
                submitBtn.disabled = true;
                btnText.textContent = 'Sending...';
                btnLoader.classList.remove('hidden');
                formMessage.className = 'form-message';
                formMessage.textContent = '';
                
                try {
                    // Get reCAPTCHA response
                    const recaptchaResponse = grecaptcha.getResponse();
                    if (!recaptchaResponse) {
                        throw new Error('Please complete the reCAPTCHA verification');
                    }
                    
                    // Create hidden input for reCAPTCHA if it doesn't exist
                    let recaptchaInput = contactForm.querySelector('input[name="g-recaptcha-response"]');
                    if (!recaptchaInput) {
                        recaptchaInput = document.createElement('input');
                        recaptchaInput.type = 'hidden';
                        recaptchaInput.name = 'g-recaptcha-response';
                        contactForm.appendChild(recaptchaInput);
                    }
                    recaptchaInput.value = recaptchaResponse;
                    
                    // Prepare form data
                    const formData = new FormData(contactForm);
                    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
                    
                    let response;
                    
                    if (isLocalhost) {
                        // For local testing - log form data and simulate success
                        console.log('Form data (local test):', Object.fromEntries(formData));
                        response = { 
                            ok: true,
                            text: () => Promise.resolve('Local test successful')
                        };
                        
                        // Simulate network delay
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    } else {
                        // For production - submit to Netlify
                        response = await fetch('/', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                            body: new URLSearchParams(formData).toString()
                        });
                    }
                    
                    if (response.ok) {
                        // Success
                        formMessage.textContent = 'Message sent successfully! I\'ll get back to you soon.';
                        formMessage.className = 'form-message success';
                        contactForm.reset();
                        grecaptcha.reset();
                        
                        // Redirect to thank you page if needed
                        // window.location.href = '/thank-you.html';
                    } else {
                        const errorData = await response.text();
                        console.error('Form submission error:', errorData);
                        throw new Error('There was an error sending your message. Please try again.');
                    }
                } catch (error) {
                    console.error('Error:', error);
                    formMessage.textContent = error.message || 'There was an error sending your message. Please try again later.';
                    formMessage.className = 'form-message error';
                } finally {
                    // Reset button state
                    submitBtn.disabled = false;
                    btnText.textContent = 'Send Message';
                    btnLoader.classList.add('hidden');
                    
                    // Scroll to message
                    formMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            });
        }
        
        initSmoothScrolling();
        initAnimations();
        initTypingEffect();
        initCounterAnimations();
        initNeuralNetwork();
        initExpertiseAnimations();
    } catch (error) {
        console.error('❌ Error during initialization:', error);
    }
    
    console.log('✅ Portfolio initialized successfully!');
    
    // Initialize assistant section animations
    initAssistantAnimations();
    
    // Force trigger counter animations after a delay
    setTimeout(() => {
        const statNumbers = document.querySelectorAll('.stat-number');
        console.log('Found stat numbers:', statNumbers.length);
        statNumbers.forEach((counter, index) => {
            console.log(`Counter ${index}:`, counter.getAttribute('data-target'));
            if (!counter.classList.contains('animated')) {
                counter.classList.add('animated');
                animateCounter(counter);
            }
        });
    }, 2000);
});

// Smooth scrolling for navigation
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Initialize animations on scroll
function initAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
            }
        });
    }, observerOptions);
    
    // Observe all sections
    document.querySelectorAll('.section').forEach(section => {
        observer.observe(section);
    });
    
    // Observe skill categories and project cards
    document.querySelectorAll('.skill-category, .project-card').forEach(element => {
        observer.observe(element);
    });
}

// Typing effect for terminal
function initTypingEffect() {
    const cursor = document.querySelector('.typing-cursor');
    if (cursor) {
        setInterval(() => {
            cursor.style.opacity = cursor.style.opacity === '0' ? '1' : '0';
        }, 500);
    }
}

// Form handling
document.addEventListener('submit', function(e) {
    if (e.target.matches('form[name="contact"]')) {
        const submitBtn = e.target.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;
        
        // Reset after delay (Netlify will handle the actual submission)
        setTimeout(() => {
            submitBtn.textContent = 'Message Sent!';
            setTimeout(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }, 2000);
        }, 1000);
    }
});

// Dynamic counter animations
function initCounterAnimations() {
    console.log('🔢 Initializing counter animations...');

    // Function to animate the dedication progress bar
    function animateDedicationProgress(progressBar, percentageElement, target) {
        let current = 0;
        const duration = 2000; // 2 seconds
        const increment = target / (duration / 16); // 60fps

        const timer = setInterval(() => {
            current += increment;
            
            if (current >= target) {
                current = target;
                clearInterval(timer);
                
                // Add completion effect
                progressBar.style.boxShadow = '0 0 20px rgba(0, 255, 255, 0.8)';
                setTimeout(() => {
                    progressBar.style.boxShadow = '0 0 15px rgba(0, 255, 255, 0.7)';
                }, 300);
            }
            
            // Update progress bar and percentage
            const progress = Math.min(Math.floor(current), 100);
            progressBar.style.width = `${progress}%`;
            percentageElement.textContent = `${progress}%`;
        }, 16);
    }
    
    // First try immediate animation
    setTimeout(() => {
        // Animate regular counters
        const statNumbers = document.querySelectorAll('.stat-number:not(.dedication-percentage)');
        console.log('Found stat numbers:', statNumbers.length);
        
        statNumbers.forEach((counter) => {
            const target = parseInt(counter.getAttribute('data-target'));
            console.log(`Animating counter to ${target}`);
            
            if (!isNaN(target)) {
                animateCounter(counter);
            }
        });
        
        // Animate dedication progress bar
        const dedicationBar = document.querySelector('.dedication-bar');
        const dedicationPercentage = document.querySelector('.dedication-percentage');
        
        if (dedicationBar && dedicationPercentage) {
            const target = parseInt(dedicationBar.getAttribute('data-target'));
            console.log('Animating dedication progress bar to', target + '%');
            animateDedicationProgress(dedicationBar, dedicationPercentage, target);
        } else {
            console.warn('Dedication elements not found');
        }
    }, 500);
    
    // Then set up intersection observer for when section comes into view
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.2
    };
    
    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                console.log('Stats section is visible, triggering animations');
                
                // Animate counters
                const statNumbers = entry.target.querySelectorAll('.stat-number:not(.dedication-percentage)');
                statNumbers.forEach(counter => {
                    if (!counter.classList.contains('animated')) {
                        counter.classList.add('animated');
                        animateCounter(counter);
                    }
                });
                
                // Animate dedication progress bar
                const dedicationBar = entry.target.querySelector('.dedication-bar');
                const dedicationPercentage = entry.target.querySelector('.dedication-percentage');
                
                if (dedicationBar && dedicationPercentage && !dedicationBar.classList.contains('animated')) {
                    dedicationBar.classList.add('animated');
                    const target = parseInt(dedicationBar.getAttribute('data-target'));
                    animateDedicationProgress(dedicationBar, dedicationPercentage, target);
                }
                
                // Unobserve after animation
                counterObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    const statsGrid = document.querySelector('.stats-grid');
    if (statsGrid) {
        console.log('Stats grid found, setting up observer');
        counterObserver.observe(statsGrid);
    } else {
        console.error('Stats grid not found!');
    }
}

function animateCounter(counter) {
    const target = parseInt(counter.getAttribute('data-target'));
    console.log(`🎯 Animating counter to ${target}`);
    
    if (!target || target === 0) {
        console.error('Invalid target:', target);
        return;
    }
    
    const duration = 2000; // 2 seconds
    const increment = target / (duration / 16); // 60fps
    let current = 0;
    
    // Immediately show that animation started
    counter.textContent = '1';
    
    const timer = setInterval(() => {
        current += increment;
        
        if (current >= target) {
            current = target;
            clearInterval(timer);
            
            // Add special formatting for percentage
            const statLabel = counter.parentElement.querySelector('.stat-label');
            if (statLabel && statLabel.textContent.includes('%')) {
                counter.textContent = current + '%';
            } else {
                counter.textContent = current + '+';
            }
            
            console.log(`✅ Counter animation completed: ${counter.textContent}`);
            
            // Add completion glow effect
            counter.style.animation = 'counterGlow 0.5s ease-in-out';
        } else {
            counter.textContent = Math.floor(current);
        }
    }, 16);
}

// Neural Network Background Animation
function initNeuralNetwork() {
    const neuralBg = document.querySelector('.neural-network-bg');
    if (!neuralBg) return;
    
    // Create neural nodes
    for (let i = 0; i < 20; i++) {
        const node = document.createElement('div');
        node.className = 'neural-node';
        node.style.left = Math.random() * 100 + '%';
        node.style.top = Math.random() * 100 + '%';
        node.style.animationDelay = Math.random() * 2 + 's';
        neuralBg.appendChild(node);
    }
    
    // Create neural connections
    const nodes = neuralBg.querySelectorAll('.neural-node');
    nodes.forEach((node1, index1) => {
        nodes.forEach((node2, index2) => {
            if (index1 !== index2 && Math.random() > 0.7) {
                const connection = document.createElement('div');
                connection.className = 'neural-connection';
                
                const rect1 = node1.getBoundingClientRect();
                const rect2 = node2.getBoundingClientRect();
                const bgRect = neuralBg.getBoundingClientRect();
                
                const x1 = (rect1.left - bgRect.left) / bgRect.width * 100;
                const y1 = (rect1.top - bgRect.top) / bgRect.height * 100;
                const x2 = (rect2.left - bgRect.left) / bgRect.width * 100;
                const y2 = (rect2.top - bgRect.top) / bgRect.height * 100;
                
                const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
                const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
                
                connection.style.width = length + '%';
                connection.style.left = x1 + '%';
                connection.style.top = y1 + '%';
                connection.style.transform = `rotate(${angle}deg)`;
                connection.style.animationDelay = Math.random() * 3 + 's';
                
                neuralBg.appendChild(connection);
            }
        });
    });
}

// Expertise Section Cascade Animations
function initExpertiseAnimations() {
    console.log('🎯 Initializing expertise animations...');
    
    const observerOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const expertiseObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const category = entry.target;
                const delay = parseInt(category.getAttribute('data-delay')) || 0;
                
                setTimeout(() => {
                    category.classList.add('animate');
                    
                    // Animate progress bar with dynamic effects
                    const indicatorFill = category.querySelector('.indicator-fill');
                    const progress = indicatorFill.getAttribute('data-progress');
                    setTimeout(() => {
                        indicatorFill.style.width = progress + '%';
                        
                        // Add continuous flowing animation
                        indicatorFill.style.animation = 'indicatorFlow 2s linear infinite';
                        
                        // Add pulsing effect to the bar itself
                        const indicatorBar = category.querySelector('.indicator-bar');
                        indicatorBar.style.animation = 'barPulse 3s ease-in-out infinite';
                    }, 300);
                    
                    // Animate skill items with cascade effect
                    const skillItems = category.querySelectorAll('.skill-item');
                    skillItems.forEach((item, index) => {
                        const itemDelay = parseInt(item.getAttribute('data-delay')) || 0;
                        setTimeout(() => {
                            item.classList.add('animate');
                        }, itemDelay);
                    });
                }, delay);
                
                expertiseObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observe all expertise categories
    const expertiseCategories = document.querySelectorAll('.expertise-category');
    console.log(`Found ${expertiseCategories.length} expertise categories`);
    
    if (expertiseCategories.length === 0) {
        console.error('No expertise categories found! Check HTML structure.');
        return;
    }
    
    expertiseCategories.forEach((category, index) => {
        console.log(`Observing category ${index}:`, category);
        expertiseObserver.observe(category);
    });
    
    // Fallback: Show categories after 2 seconds if observer doesn't work
    setTimeout(() => {
        expertiseCategories.forEach(category => {
            if (!category.classList.contains('animate')) {
                console.log('Fallback: Showing expertise category');
                category.classList.add('animate');
                
                // Animate progress bar
                const indicatorFill = category.querySelector('.indicator-fill');
                if (indicatorFill) {
                    const progress = indicatorFill.getAttribute('data-progress');
                    indicatorFill.style.width = progress + '%';
                }
                
                // Show skill items
                const skillItems = category.querySelectorAll('.skill-item');
                skillItems.forEach(item => {
                    item.classList.add('animate');
                });
            }
        });
    }, 2000);
}

// Add CSS for counter glow animation
const style = document.createElement('style');
style.textContent = `
    @keyframes counterGlow {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); filter: brightness(1.5); }
        100% { transform: scale(1); }
    }
`;
document.head.appendChild(style);

// Assistant Section - Just provides space for robot
function initAssistantAnimations() {
    // No animations needed - just space for the robot to be visible
    console.log('Assistant section ready for robot interaction');
}

// Generic Carousel Scroll Function
window.scrollCarousel = function(containerId, direction) {
    const container = document.getElementById(containerId);
    if (container) {
        const scrollAmount = 350 * direction;
        container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
};

// Horizontal Scroll Carousel Logic
function initCarousels() {
    const projectsGrid = document.getElementById('projects-grid');
    
    // Add event listeners for project filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const filter = e.target.dataset.filter;
            generateProjectCards(filter);
            
            // Reset scroll position
            if (projectsGrid) projectsGrid.scrollLeft = 0;
        });
    });
    const scrollLeftBtn = document.getElementById('scroll-left');
    const scrollRightBtn = document.getElementById('scroll-right');

    if (projectsGrid && scrollLeftBtn && scrollRightBtn) {
        scrollLeftBtn.addEventListener('click', () => window.scrollCarousel('projects-grid', -1));
        scrollRightBtn.addEventListener('click', () => window.scrollCarousel('projects-grid', 1));
    }

    // Advanced Drag to Scroll for all grids
    const grids = document.querySelectorAll('.projects-grid');
    grids.forEach(slider => {
        let isDown = false;
        let startX;
        let scrollLeft;

        slider.addEventListener('mousedown', (e) => {
            isDown = true;
            slider.style.scrollSnapType = 'none'; // Disable snap while dragging for smoother feel
            startX = e.pageX - slider.offsetLeft;
            scrollLeft = slider.scrollLeft;
        });
        
        slider.addEventListener('mouseleave', () => {
            isDown = false;
            slider.style.scrollSnapType = 'x mandatory';
        });
        
        slider.addEventListener('mouseup', () => {
            isDown = false;
            slider.style.scrollSnapType = 'x mandatory';
        });
        
        slider.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - slider.offsetLeft;
            const walk = (x - startX) * 2; // Scroll-fast multiplier
            slider.scrollLeft = scrollLeft - walk;
        });
    });

    // Auto Scroll Logic for Clubs Experience
    const autoScrollCarousels = document.querySelectorAll('.auto-scroll-carousel');
    let autoScrollStopped = false;
    
    // Stop auto-scroll on click anywhere
    document.addEventListener('mousedown', () => {
        autoScrollStopped = true;
    });

    autoScrollCarousels.forEach(carousel => {
        let scrollSpeed = 0.5; 
        let isHovered = false;

        carousel.addEventListener('mouseenter', () => isHovered = true);
        carousel.addEventListener('mouseleave', () => isHovered = false);

        function autoScroll() {
            if (!autoScrollStopped && !isHovered) {
                carousel.scrollLeft += scrollSpeed;
                // Loop back to start
                if (carousel.scrollLeft >= carousel.scrollWidth - carousel.clientWidth - 1) {
                    carousel.scrollLeft = 0;
                }
            }
            requestAnimationFrame(autoScroll);
        }
        
        // Start auto-scroll
        requestAnimationFrame(autoScroll);
    });

    // Mouse tracking for exp-card hover glow effects
    const expCards = document.querySelectorAll('.exp-card');
    expCards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouseX', `${x}px`);
            card.style.setProperty('--mouseY', `${y}px`);
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initCarousels();
    
    // Project filtering logic
    const filterBtns = document.querySelectorAll('.filter-btn');
    if (filterBtns.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const filter = btn.dataset.filter;
                generateProjectCards(filter);
            });
        });
    }
});

console.log('🎯 Script loaded successfully!');