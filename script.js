// ==================== TYPING ANIMATION ====================
const typingPhrases = [
    "Master's graduate in Computer Science • University of Algiers",
    "Exploring digital assets, blockchain, and financial tech",
    "Startup Project, Beez AI for Beehive Management",
    "ProtoMarket II National Winner",
    "Economic Enterprise Project Certificate Holder (Decree 1275)"
];
let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;
const typingEl = document.getElementById('typing-text');

function typeEffect() {
    const current = typingPhrases[phraseIndex];

    if (isDeleting) {
        typingEl.textContent = current.substring(0, charIndex - 1);
        charIndex--;
    } else {
        typingEl.textContent = current.substring(0, charIndex + 1);
        charIndex++;
    }

    let speed = isDeleting ? 30 : 60;

    if (!isDeleting && charIndex === current.length) {
        speed = 2000;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % typingPhrases.length;
        speed = 400;
    }

    setTimeout(typeEffect, speed);
}

typeEffect();

// ==================== TOAST NOTIFICATION SYSTEM ====================
function showToast(message, type = 'info') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';

    const icons = {
        info: 'fa-circle-info',
        warning: 'fa-triangle-exclamation',
        error: 'fa-circle-exclamation',
        success: 'fa-circle-check'
    };

    toast.innerHTML = `
        <i class="fas ${icons[type]} toast-icon"></i>
        <span class="toast-message">${message}</span>
        <button class="toast-close" aria-label="Close">&times;</button>
      `;

    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);

    const timeout = setTimeout(() => hideToast(toast), 4000);

    toast.querySelector('.toast-close').addEventListener('click', () => {
        clearTimeout(timeout);
        hideToast(toast);
    });
}

function hideToast(toast) {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
}

// ==================== LINK INTERCEPTION ====================
function isPlaceholderLink(href) {
    return !href || href === '#' || href.endsWith('#') ||
        href.toLowerCase().includes('coming soon') ||
        href === window.location.href.split('#')[0] + '#';
}

function handleLinkClick(e, href, element) {
    const isComingSoon = element.closest('[data-status="coming-soon"]') ||
        element.textContent.toLowerCase().includes('coming soon') ||
        element.closest('.project-card')?.querySelector('p')?.textContent.toLowerCase().includes('coming soon');

    if (isPlaceholderLink(href) || isComingSoon) {
        e.preventDefault();
        showToast('🚧 This feature is coming soon! Check back later.', 'warning');
        return false;
    }

    if (href && !href.startsWith('http') && !href.startsWith('#') && !href.startsWith('mailto:')) {
        fetch(href, { method: 'HEAD' })
            .then(response => {
                if (!response.ok) {
                    showToast('📄 File not found. Please check back later!', 'error');
                }
            })
            .catch(() => {
                if (href.toLowerCase().endsWith('.pdf') || href.toLowerCase().endsWith('.zip')) {
                    console.warn(`Could not verify file: ${href}`);
                }
            });
    }

    return true;
}

document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;

    const href = link.getAttribute('href');

    if (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
    }

    if (href.startsWith('#')) {
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
                navLinks.classList.remove('active');
            } else {
                showToast('⚠️ Section not found on this page.', 'info');
            }
        }
        return;
    }

    handleLinkClick(e, href, link);
});

// Modal link handlers
document.addEventListener('DOMContentLoaded', () => {
    const modalDemoLink = document.getElementById('modal-demo-link');
    const modalGithubLink = document.getElementById('modal-github-link');

    if (modalDemoLink) {
        modalDemoLink.addEventListener('click', (e) => {
            const href = modalDemoLink.getAttribute('href');
            if (isPlaceholderLink(href)) {
                e.preventDefault();
                showToast('🔗 Live demo coming soon! The project is still in development.', 'warning');
            }
        });
    }

    if (modalGithubLink) {
        modalGithubLink.addEventListener('click', (e) => {
            const href = modalGithubLink.getAttribute('href');
            if (href === '#' || href.endsWith('/')) {
                e.preventDefault();
                showToast('💻 Source code will be available soon!', 'warning');
            }
        });
    }
});

// ==================== NAVIGATION ====================
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');
const navbar = document.getElementById('navbar');

hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    hamburger.textContent = navLinks.classList.contains('active') ? '✕' : '☰';
});

document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        hamburger.textContent = '☰';
    });
});

// Navbar scroll effect
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// Active nav link highlight
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 120;
    sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');
        const link = document.querySelector(`.nav-links a[href="#${id}"]`);
        if (link) {
            link.classList.toggle('active', scrollY >= top && scrollY < top + height);
        }
    });
});

// ==================== ANIMATIONS ====================
const fadeElements = document.querySelectorAll('.fade-in');
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');

            // Animate ALL progress bars in the category with staggered delay
            const progressBars = entry.target.querySelectorAll('.progress[data-width]');
            progressBars.forEach((bar, index) => {
                setTimeout(() => {
                    bar.style.width = bar.dataset.width + '%';
                }, 150 + (index * 60));
            });

            // Animate stat numbers (if any)
            const statNumbers = entry.target.querySelectorAll('.stat-number[data-count]');
            statNumbers.forEach(stat => {
                animateCounter(stat, parseInt(stat.dataset.count));
            });
        }
    });
}, { threshold: 0.15 });
fadeElements.forEach(el => observer.observe(el));

function animateCounter(el, target) {
    let current = 0;
    const step = Math.ceil(target / 30);
    const interval = setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            clearInterval(interval);
        }
        el.textContent = current + '+';
    }, 40);
}

// ==================== BACK TO TOP & SHARE BUTTON ====================
const backToTop = document.getElementById('back-to-top');
const shareBtn = document.getElementById('share-btn');
const cvViewBtn = document.getElementById("view-cv-btn");
const chatBtn = document.getElementById('chat-btn');

window.addEventListener('scroll', () => {
    const scrolled = window.scrollY > 500;
    backToTop.style.display = scrolled ? 'flex' : 'none';
    if (shareBtn) shareBtn.classList.toggle('shifted', scrolled);
    if (cvViewBtn) cvViewBtn.classList.toggle('shifted', scrolled);
    if (chatBtn) chatBtn.classList.toggle('shifted', scrolled);
});

backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ==================== THEME TOGGLE ====================
const themeToggle = document.getElementById('theme-toggle');

// Check saved preference
if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light-mode');
    themeToggle.innerHTML = '<i class="fas fa-sun" style="color:#f59e0b;"></i>';
}

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    themeToggle.innerHTML = isLight
        ? '<i class="fas fa-sun" style="color:#f59e0b;"></i>'
        : '<i class="fas fa-moon" style="color:white;"></i>';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
});



// ==================== QR CODE SHARE MODAL ====================
const qrModal = document.getElementById('qr-modal');
const qrModalClose = document.getElementById('qr-modal-close');
const qrUrlText = document.getElementById('qr-url');
const downloadQrBtn = document.getElementById('download-qr');
const qrImage = document.getElementById('qr-image');

function openQrModal() {
    qrUrlText.textContent = window.location.href;
    qrModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeQrModal() {
    qrModal.style.display = 'none';
    document.body.style.overflow = '';
}

if (shareBtn) {
    shareBtn.addEventListener('click', openQrModal);
}

if (qrModalClose) {
    qrModalClose.addEventListener('click', closeQrModal);
}

if (qrModal) {
    qrModal.addEventListener('click', (e) => {
        if (e.target === qrModal) closeQrModal();
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && qrModal && qrModal.style.display === 'flex') {
        closeQrModal();
    }
});

if (downloadQrBtn) {
    downloadQrBtn.addEventListener('click', () => {
        const link = document.createElement('a');
        link.href = './assets/qr-code.png';
        link.download = 'rouibah-hanine-portfolio-qr.png';
        link.click();
        showToast('✅ QR code downloaded!', 'success');
    });
}


// ==================== CV VIEWER MODAL (INTERACTIVE) ====================
(function initInteractiveCV() {
    const cvModal = document.getElementById("cv-modal");
    const cvModalClose = document.getElementById("cv-modal-close");
    const viewCvBtn = document.getElementById("view-cv-btn");
    if (!cvModal) return;

    const CONTACTS = [
        { label: "Rouibah.Hanine@gmail.com", icon: "fas fa-envelope", copy: "Rouibah.Hanine@gmail.com", copyName: "Email" },
        { label: "+213 549 404 936", icon: "fas fa-phone", copy: "+213 549 404 936", copyName: "Phone" },
        { label: "Algiers, Algeria", icon: "fas fa-map-marker-alt" },
        { label: "LinkedIn", icon: "fab fa-linkedin", href: "https://www.linkedin.com/in/rouibah-hanine-305930318/" },
        { label: "GitHub", icon: "fab fa-github", href: "https://github.com/Haninehr" },
        { label: "BlueSky", icon: "fa-brands fa-bluesky", href: "https://bsky.app/profile/hrouibah.bsky.social" },
        { label: "X", icon: "fab fa-x-twitter", href: "https://x.com/Hanine_Rouibah" }
    ];

    const SUMMARY = "Passionate Master\u2019s graduate in Computer Science specializing in Intelligent Computer Systems Engineering. Skilled Full-Stack & Mobile Developer with experience in designing scalable web, mobile, and AI-powered systems. Strong interests in Artificial Intelligence, Retrieval-Augmented Generation (RAG), Intelligent Chatbots, and Computer Vision. Experienced in developing complete software ecosystems that combine modern application development with intelligent decision-support solutions. Seeking internships or entry-level opportunities in software engineering, full-stack development, or AI-related fields.";

    const ACHIEVEMENTS = [
        { title: "Master\u2019s Degree (M2):", text: "Graduated with an overall average of <strong>17.04/20</strong>." },
        { title: "Master\u2019s Final Year Project:", text: "Awarded <strong>19.5/20</strong> for the development of the <strong>Beez AI</strong> intelligent beekeeping ecosystem." },
        { title: "Innovative Startup Label:", text: "Granted official startup project status under Ministerial Decree No. 1275 (\u201cAn Innovation Patent / A Startup Diploma\u201d) for the <strong>Beez AI</strong> project." ,image: "./assets/certificate-startup.jpg"},
        { title: "Protomarket Competition \u2013 2nd Edition:", text: "Winner for the <strong>Beez AI</strong> project in the second edition of the Protomarket national competition." , image: "./assets/certificate-protomarket.jpeg"}
    ];

    const LANGUAGES = [
        { name: "Arabic", level: "Native", bars: 5 },
        { name: "English", level: "Fluent", bars: 4 },
        { name: "French", level: "Advanced", bars: 4 }
    ];

    const ADDITIONAL_INFO = [
        "Open to internships, research collaborations, and entry-level positions in Full-Stack Development, Mobile Engineering, or AI/Intelligent Systems.",
        "Passionate about leveraging technology to create impactful, user-friendly solutions.",
        "Based in Algiers, Algeria \u2013 open to remote opportunities and relocation."
    ];

    const PROJECTS = [
        {
            id: "beez-ai",
            meta: "MASTER\u2019S FINAL YEAR PROJECT \u2013 GRADE: 19.5/20",
            title: "Beez AI \u2013 Intelligent Beekeeping Ecosystem",
            short: "Complete AI-powered ecosystem for modern beekeeping with Flutter app, Node.js/Firebase backend, and fine-tuned RAG chatbot.",
            award: "Awarded 19.5/20 \u00b7 Innovative Startup Label (Decree No. 1275) \u00b7 Protomarket II National Winner",
            bullets: [
                "Designed and developed a complete AI-powered ecosystem for modern beekeeping, combining a Flutter mobile application, backend services, and intelligent AI components.",
                "Developed a Retrieval-Augmented Generation (RAG) chatbot providing expert beekeeping assistance using optimized embedding models, vector databases, and Large Language Models.",
                "Fine-tuned the embedding model to improve semantic retrieval accuracy and the relevance of chatbot responses.",
                "Developed AI automation services to analyze beekeeper feedback and support requests, enabling intelligent response generation and decision support.",
                "Implemented the backend using Node.js and Firebase with authentication, real-time synchronization, and data management."
            ],
            tags: ["Flutter", "Next.js", "Node.js", "Firebase", "FastAPI", "ChromaDB", "Groq API", "RAG", "LLMs"]
        },
        {
            id: "food-waste",
            meta: "BACHELOR\u2019S FINAL YEAR PROJECT \u00b7 2024",
            title: "Smart Food Waste Reduction Platform",
            short: "Web platform to reduce household food waste through inventory management, recipe planning, and shopping lists.",
            bullets: [
                "Designed and developed a web platform to reduce household food waste through intelligent food inventory management.",
                "Implemented recipe planning, stock management, shopping list generation, and personalized recipe recommendations.",
                "Developed an intuitive system that encourages sustainable food consumption while minimizing food waste.",
                "Built with PHP, MySQL and jQuery."
            ],
            tags: ["PHP", "MySQL", "jQuery", "HTML", "CSS"]
        },
        {
            id: "event-mgmt",
            meta: "M2 ING\u00c9NIERIE WEB MODULE",
            title: "Event Management Web Application",
            short: "Full-stack microservices platform for conferences, trainings, and cultural/scientific events.",
            bullets: [
                "Full-stack web platform for managing conferences, trainings, and cultural/scientific events.",
                "Backend developed with Spring Boot microservices architecture. Frontend built with Angular.",
                "Features include JWT security, real-time notifications, media uploads, and role-based dashboards for organizers and participants."
            ],
            tags: ["Spring Boot", "Angular", "JWT", "MySQL", "Microservices"],
            github: "https://github.com/Haninehr/Event-Management-Web-Application"
        },
        {
            id: "hugo",
            meta: "FINTECH / MOBILE APPLICATION \u00b7 IN DEVELOPMENT",
            title: "Hugo \u2013 Multi-Exchange Crypto Portfolio Dashboard & AI Assistant",
            short: "Privacy-first Flutter app tracking spot holdings, daily PnL, and trade history across exchanges with read-only APIs.",
            bullets: [
                "Developed a privacy-first Flutter application to aggregate spot holdings, total valuation, daily PnL, and trade history across supported exchanges.",
                "Integrated encrypted, read-only API connections (strictly non-trading and non-withdrawal) with balance-hiding controls and bilingual (EN/AR) support.",
                "Engineered a backend API gateway and AI assistant service using Python, REST APIs, and Firebase for authentication, storage, and real-time state synchronization.",
                "Built a transparent recommendations engine scoring ~120 liquid coins plus user holdings on daily/4h trend, MACD momentum, regime-aware RSI/Bollinger, volume, relative strength vs Bitcoin, and taker flow, with live multi-exchange order-book checks for liquidity and slippage."
            ],
            tags: ["Flutter", "Dart", "Python", "REST APIs", "Firebase", "AI Assistant"]
        },
        {
            id: "3d-renderer",
            meta: "COMPUTER GRAPHICS PROJECT",
            title: "3D Realistic Scene Renderer",
            short: "Interactive and realistic 3D bedroom scene in C++ and OpenGL with dynamic lighting, camera modes, and shaders.",
            bullets: [
                "Created an interactive and realistic 3D bedroom scene using C++ and OpenGL.",
                "Implemented dynamic lighting (sunlight through windows + toggleable lamps), interactive camera (auto/free mode), animations, OBJ model loading, textures, and shaders.",
                "Utilized libraries: GLM, GLEW, TinyOBJLoader, and STB_Image. Demonstrates strong low-level programming and computer graphics skills."
            ],
            tags: ["C++", "OpenGL", "GLM", "GLEW", "TinyOBJLoader", "STB_Image"],
            github: "https://github.com/Haninehr/3D-Realistic-Scene-Project"
        }
    ];

    const EDUCATION = [
        {
            degree: "Master of Science in Computer Science",
            school: "University of Algiers 1, Algiers, Algeria",
            meta: "Specialization: Intelligent Computer Systems Engineering | Graduated: 2026",
            bullets: [
                "Graduated with an overall average of 17.04/20.",
                "Final Year Project awarded 19.5/20 for the development of the Beez AI intelligent beekeeping ecosystem.",
                "Granted official startup project status under Ministerial Decree No. 1275 (\u201cAn Innovation Patent / A Startup Diploma\u201d).",
                "Focus on AI, intelligent systems, software engineering, and web technologies."
            ]
        },
        {
            degree: "Bachelor of Science in Computer Science",
            school: "University of Algiers 1, Algiers, Algeria",
            meta: "Graduated: 2024",
            bullets: [
                "Strong foundation in programming, algorithms, data structures, databases, and software development.",
                "Final Year Project: Smart Food Waste Reduction Platform (PHP, MySQL, jQuery)."
            ]
        }
    ];

    const SKILL_GROUPS = [
        {
            title: "Languages",
            tags: ["Python", "Java", "C++", "JavaScript", "Dart", "SQL"]
        },
        {
            title: "Frameworks & Libraries",
            tags: ["Flutter", "Spring Boot", "Angular", "Node.js", "OpenGL"]
        },
        {
            title: "Databases & Tools",
            tags: ["SQL", "MongoDB", "Supabase", "Git & GitHub", "JWT", "Firebase"]
        },
        {
            title: "AI & Specialized Areas",
            tags: ["AI & ML Basics", "Computer Vision", "Intelligent Chatbots", "3D Graphics & Rendering", "Retrieval Augmented Generation", "AI agents"]
        }
    ];

    

    const openProjects = {
        "beez-ai": true,
        "hugo": true,
        "food-waste": false,
        "event-mgmt": false,
        "3d-renderer": false
    };

    let showCertificates = true; // 👈 Toggle state for certificate previews

    function esc(s) {
        return String(s)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function renderContact() {
        const el = document.getElementById("icv-contact");
        if (!el) return;
        el.innerHTML = CONTACTS.map((c) => {
            if (c.copy) {
                return `<button type="button" data-copy="${esc(c.copy)}" data-copy-name="${esc(c.copyName)}" title="Click to copy"><i class="${c.icon}"></i><span>${esc(c.label)}</span></button>`;
            }
            if (c.href) {
                return `<a href="${esc(c.href)}" target="_blank" rel="noopener noreferrer"><i class="${c.icon}"></i><span>${esc(c.label)}</span></a>`;
            }
            return `<span><i class="${c.icon}"></i> ${esc(c.label)}</span>`;
        }).join("");
    }

    function renderOverview() {
        const el = document.getElementById("icv-panel-overview");
        if (!el) return;
        const langHtml = LANGUAGES.map((l) => {
            const bars = [1, 2, 3, 4, 5].map((n) => `<span class="${n <= l.bars ? "is-on" : ""}"></span>`).join("");
            return `<div class="icv-lang-item"><div class="icv-lang-top"><strong>${esc(l.name)}</strong><span>${esc(l.level)}</span></div><div class="icv-lang-bars">${bars}</div></div>`;
        }).join("");

        el.innerHTML = `
            <div class="icv-block">
                <h4 class="icv-section-heading">Professional Summary</h4>
                <p class="icv-text">${esc(SUMMARY)}</p>
                <div class="icv-stats">
                    <div class="icv-stat"><div class="icv-stat-num">17.04/20</div><div class="icv-stat-label">M.Sc. Average</div></div>
                    <div class="icv-stat"><div class="icv-stat-num">19.5/20</div><div class="icv-stat-label">Final Year Project</div></div>
                    <div class="icv-stat"><div class="icv-stat-num">5</div><div class="icv-stat-label">Projects</div></div>
                    <div class="icv-stat"><div class="icv-stat-num">2026</div><div class="icv-stat-label">M.Sc. Graduated</div></div>
                </div>
            </div>
            <div class="icv-block">
    <div class="icv-section-heading-row">
        <h4 class="icv-section-heading">Achievements</h4>
        <button type="button" class="icv-cert-toggle ${showCertificates ? 'is-active' : ''}" id="icv-cert-toggle" title="${showCertificates ? 'Hide certificate previews' : 'Show certificate previews'}" aria-pressed="${showCertificates}">
            <i class="fas ${showCertificates ? 'fa-certificate' : 'fa-eye-slash'}"></i>
            <span class="icv-cert-toggle-label">${showCertificates ? 'Certificates on' : 'Certificates off'}</span>
        </button>
    </div>
    <ul class="icv-list icv-achievements ${showCertificates ? 'show-certs' : ''}">${ACHIEVEMENTS.map((a) => {
        let content = `<span><strong>${esc(a.title)}</strong> ${a.text}</span>`;
        if (a.image) {
            content += `<div class="icv-achievement-img-wrap"><img src="${esc(a.image)}" alt="Certificate" class="icv-achievement-img" /></div>`;
            return `<li class="icv-achievement-item">${content}</li>`;
        }
        return `<li>${content}</li>`;
    }).join("")}</ul>
</div>
            <div class="icv-block">
                <h4 class="icv-section-heading">Languages</h4>
                <div class="icv-langs">${langHtml}</div>
            </div>
            <div class="icv-block">
                <h4 class="icv-section-heading">Additional Information</h4>
                <ul class="icv-list">${ADDITIONAL_INFO.map((i) => `<li><span>${esc(i)}</span></li>`).join("")}</ul>
                <div class="icv-sig-row">
                    <div>
                        <img src="./assets/signature-white.png" alt="Rouibah Hanine signature" class="icv-sig icv-sig-dark" />
                        <img src="./assets/signature-black.png" alt="Rouibah Hanine signature" class="icv-sig icv-sig-light" />
                    </div>
                    <span class="icv-updated">Last updated: December 2026</span>
                </div>
            </div>
        `;
    }

    function renderProjects() {
        const el = document.getElementById("icv-panel-projects");
        if (!el) return;
        const allOpen = PROJECTS.every((p) => openProjects[p.id]);
        el.innerHTML = `
            <h4 class="icv-print-heading">Projects</h4>
            <div class="icv-proj-toolbar icv-no-print">
                <span class="icv-proj-count">${PROJECTS.length} Projects</span>
                <button type="button" class="icv-link-btn" id="icv-toggle-all">${allOpen ? "Collapse all" : "Expand all"}</button>
            </div>
            <div class="icv-proj-list">` +
            PROJECTS.map((p) => {
                const open = !!openProjects[p.id];
                const tagsHtml = p.tags.map((t) => `<span class="icv-tag">${esc(t)}</span>`).join("");
                return `<div class="icv-proj${open ? " is-open" : ""}">
                    <button type="button" class="icv-proj-head" data-toggle="${esc(p.id)}" aria-expanded="${open}">
                        <div>
                            <div class="icv-proj-meta">${esc(p.meta)}</div>
                            <h4 class="icv-proj-title">${esc(p.title)}</h4>
                            <p class="icv-proj-short">${esc(p.short)}</p>
                        </div>
                        <i class="fas ${open ? "fa-chevron-up" : "fa-chevron-down"} icv-proj-icon"></i>
                    </button>
                    <div class="icv-proj-body"${open ? "" : " hidden"}>
                        ${p.award ? `<p class="icv-proj-award"><i class="fas fa-trophy"></i> ${esc(p.award)}</p>` : ""}
                        <ul class="icv-list">${p.bullets.map((b) => `<li><span>${esc(b)}</span></li>`).join("")}</ul>
                        <div class="icv-proj-foot">
                            <div class="icv-tags">${tagsHtml}</div>
                            ${p.github ? `<a href="${esc(p.github)}" target="_blank" rel="noopener noreferrer" class="icv-proj-link">View source <i class="fas fa-arrow-right"></i></a>` : ""}
                        </div>
                    </div>
                </div>`;
            }).join("") + `</div>`;
    }

    function renderEducation() {
        const el = document.getElementById("icv-panel-education");
        if (!el) return;
        el.innerHTML = `<h4 class="icv-print-heading">Education</h4>` + EDUCATION.map((e) =>
            `<div class="icv-edu-card">
                <h4>${esc(e.degree)}</h4>
                <div class="icv-edu-school">${esc(e.school)}</div>
                <div class="icv-edu-meta">${esc(e.meta)}</div>
                <ul class="icv-list">${e.bullets.map((b) => `<li><span>${esc(b)}</span></li>`).join("")}</ul>
            </div>`
        ).join("");
    }

    function renderSkills() {
        const el = document.getElementById("icv-panel-skills");
        if (!el) return;
        el.innerHTML = `
            <h4 class="icv-print-heading">Technical Skills</h4>
            <div class="icv-skills-grid">` +
            SKILL_GROUPS.map((g) =>
                `<div class="icv-skill-card">
                    <h4>${esc(g.title)}</h4>
                    <div class="icv-tags">${g.tags.map((t) => `<span class="icv-tag">${esc(t)}</span>`).join("")}</div>
                </div>`
            ).join("") +
            `</div>
            
        `;
    }

    function switchTab(name) {
        cvModal.querySelectorAll("[data-icv-tab]").forEach((btn) => {
            const active = btn.getAttribute("data-icv-tab") === name;
            btn.classList.toggle("is-active", active);
            btn.setAttribute("aria-selected", active ? "true" : "false");
        });
        cvModal.querySelectorAll("[data-icv-panel]").forEach((panel) => {
            panel.classList.toggle("is-active", panel.getAttribute("data-icv-panel") === name);
        });
    }

    function openCvModal() {
        cvModal.style.display = "flex";
        document.body.style.overflow = "hidden";
    }

    function closeCvModal() {
        cvModal.style.display = "none";
        document.body.style.overflow = "";
    }

    if (viewCvBtn) {
        viewCvBtn.addEventListener("click", (e) => {
            e.preventDefault();
            openCvModal();
        });
    }
    if (cvModalClose) {
        cvModalClose.addEventListener("click", closeCvModal);
    }

    cvModal.addEventListener("click", (e) => {
        if (e.target === cvModal) {
            closeCvModal();
            return;
        }
        const tabBtn = e.target.closest("[data-icv-tab]");
        if (tabBtn) {
            switchTab(tabBtn.getAttribute("data-icv-tab"));
            return;
        }
        const toggleBtn = e.target.closest("[data-toggle]");
        if (toggleBtn) {
            const id = toggleBtn.getAttribute("data-toggle");
            openProjects[id] = !openProjects[id];
            renderProjects();
            return;
        }
        if (e.target.closest("#icv-toggle-all")) {
            const shouldOpen = !PROJECTS.every((p) => openProjects[p.id]);
            PROJECTS.forEach((p) => { openProjects[p.id] = shouldOpen; });
            renderProjects();
            return;
        }
        const copyBtn = e.target.closest("[data-copy]");
        if (copyBtn && navigator.clipboard) {
            const val = copyBtn.getAttribute("data-copy");
            const name = copyBtn.getAttribute("data-copy-name");
            navigator.clipboard.writeText(val).then(() => {
                if (typeof showToast === "function") showToast(name + " copied!", "success");
            });
        }

        const certToggle = e.target.closest("#icv-cert-toggle");
if (certToggle) {
    showCertificates = !showCertificates;
    renderOverview();
    return;
}
    });

    const printBtn = document.getElementById("icv-print-btn");
    if (printBtn) {
        printBtn.addEventListener("click", () => {
            PROJECTS.forEach((p) => { openProjects[p.id] = true; });
            renderProjects();
            document.body.classList.add("icv-printing");
            setTimeout(() => {
                window.print();
                setTimeout(() => document.body.classList.remove("icv-printing"), 300);
            }, 120);
        });
    }

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && cvModal.style.display === "flex") {
            closeCvModal();
        }
    });

    renderContact();
    renderOverview();
    renderProjects();
    renderEducation();
    renderSkills();
})();

// ==================== PROTECTION ====================
/*document.addEventListener('contextmenu', (event) => event.preventDefault());
document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'u') {
        event.preventDefault();
    }
});*/

// ==================== LAST UPDATED DATE ====================
document.addEventListener('DOMContentLoaded', () => {
    const dateEl = document.getElementById('last-updated-date');
    if (!dateEl) return;

    const lastMod = new Date(document.lastModified);
    
    dateEl.textContent = lastMod.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
});
// ==================== CHAT WIDGET ====================
const chatWidget = document.getElementById('chat-widget');
const chatClose = document.getElementById('chat-close');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const chatMessages = document.getElementById('chat-messages');
const chatSuggestions = document.getElementById('chat-suggestions');

function openChat() {
    if (!chatWidget) return;
    chatWidget.classList.add('open');
    chatWidget.setAttribute('aria-hidden', 'false');
    // Hide floating buttons while chat is open for cleaner look
    if (chatBtn) chatBtn.style.display = 'none';
    if (cvViewBtn) cvViewBtn.style.display = 'none';
    if (shareBtn) shareBtn.style.display = 'none';
    if (backToTop) backToTop.style.display = 'none';
    setTimeout(() => chatInput && chatInput.focus(), 280);
}

function closeChat() {
    if (!chatWidget) return;
    chatWidget.classList.remove('open');
    chatWidget.setAttribute('aria-hidden', 'true');
    if (chatBtn) chatBtn.style.display = 'flex';
    if (cvViewBtn) cvViewBtn.style.display = 'flex';
    if (shareBtn) shareBtn.style.display = 'flex';
    // Restore back-to-top visibility based on scroll
    if (backToTop) {
        backToTop.style.display = window.scrollY > 500 ? 'flex' : 'none';
    }
}

if (chatBtn) {
    chatBtn.addEventListener('click', openChat);
}

if (chatClose) {
    chatClose.addEventListener('click', closeChat);
}

// Close on Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && chatWidget && chatWidget.classList.contains('open')) {
        closeChat();
    }
});

// Enable/disable send button
if (chatInput && chatSend) {
    chatInput.addEventListener('input', () => {
        chatSend.disabled = chatInput.value.trim().length === 0;
    });

    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !chatSend.disabled) {
            e.preventDefault();
            handleSendMessage();
        }
    });
}

if (chatSend) {
    chatSend.addEventListener('click', handleSendMessage);
}

// Suggestion chips
if (chatSuggestions) {
    chatSuggestions.addEventListener('click', (e) => {
        const chip = e.target.closest('.suggestion-chip');
        if (!chip) return;
        const question = chip.dataset.question || chip.textContent;
        chatInput.value = question;
        chatSend.disabled = false;
        handleSendMessage();
    });
}

function getCurrentTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// ---------- Safe Markdown renderer (no external libs) ----------
// Everything is HTML-escaped FIRST, then a small whitelist of Markdown is turned
// into tags. Links are limited to http(s)/mailto, so model output can never inject
// scripts, images or attributes.
function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderInline(s) {
    const codes = [];
    s = s.replace(/`([^`]+)`/g, (m, c) => {
        codes.push(c);
        return `\u0000${codes.length - 1}\u0000`;
    });
    // [text](https://...) and [text](mailto:...)
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g,
        (m, t, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`);
    // bare URLs
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;!?])/g,
        (m, p, u) => `${p}<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
    // bare emails
    s = s.replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.-]*\w)/g,
        (m, p, e) => `${p}<a href="mailto:${e}">${e}</a>`);
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
    s = s.replace(/\u0000(\d+)\u0000/g, (m, i) => `<code>${codes[i]}</code>`);
    return s;
}

function renderMarkdown(text) {
    text = escapeHtml(String(text).replace(/\u0000/g, '').replace(/\r\n/g, '\n'));
    const html = [];

    // split out fenced code blocks
    const parts = text.split(/```[^\n]*\n?/);
    parts.forEach((part, idx) => {
        if (idx % 2 === 1) {
            html.push(`<pre><code>${part.replace(/\n$/, '')}</code></pre>`);
            return;
        }
        let list = null; // 'ul' | 'ol'
        let para = [];
        const flushPara = () => {
            if (para.length) { html.push(`<p>${renderInline(para.join('<br>'))}</p>`); para = []; }
        };
        const closeList = () => { if (list) { html.push(`</${list}>`); list = null; } };

        part.split('\n').forEach((line) => {
            const trimmed = line.trim();
            let m;
            if (!trimmed) { flushPara(); closeList(); return; }
            if ((m = trimmed.match(/^(#{1,4})\s+(.+)$/))) {
                flushPara(); closeList();
                const lvl = Math.min(m[1].length + 2, 6); // h3..h6 inside a small bubble
                html.push(`<h${lvl}>${renderInline(m[2])}</h${lvl}>`);
            } else if ((m = trimmed.match(/^[-*•]\s+(.+)$/))) {
                flushPara();
                if (list !== 'ul') { closeList(); html.push('<ul>'); list = 'ul'; }
                html.push(`<li>${renderInline(m[1])}</li>`);
            } else if ((m = trimmed.match(/^\d+[.)]\s+(.+)$/))) {
                flushPara();
                if (list !== 'ol') { closeList(); html.push('<ol>'); list = 'ol'; }
                html.push(`<li>${renderInline(m[1])}</li>`);
            } else if ((m = trimmed.match(/^&gt;\s?(.+)$/))) {
                flushPara(); closeList();
                html.push(`<blockquote>${renderInline(m[1])}</blockquote>`);
            } else {
                closeList();
                para.push(trimmed);
            }
        });
        flushPara(); closeList();
    });
    return html.join('');
}

function appendMessage(role, text) {
    const msg = document.createElement('div');
    msg.className = `chat-message ${role}`;

    const avatarIcon = role === 'bot' ? 'fa-robot' : 'fa-user';
    msg.innerHTML = `
        <div class="message-avatar"><i class="fas ${avatarIcon}"></i></div>
        <div class="message-bubble">
            <div class="message-content"></div>
            <span class="message-time">${getCurrentTime()}</span>
        </div>
    `;
    const content = msg.querySelector('.message-content');
    if (role === 'bot') {
        content.classList.add('markdown');
        content.innerHTML = renderMarkdown(text);   // escaped + whitelisted
    } else {
        const p = document.createElement('p');
        p.textContent = text;                        // user text is never parsed as HTML
        content.appendChild(p);
    }
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return msg;
}

function showTyping() {
    const typing = document.createElement('div');
    typing.className = 'chat-message bot';
    typing.id = 'typing-indicator';
    typing.innerHTML = `
        <div class="message-avatar"><div class="message-avatar"><span class="chat-btn-icon" style="    font-weight: 800;
    letter-spacing: 1.2px;">AI</span></div></div>
        <div class="message-bubble">
            <div class="typing-indicator">
                <span></span><span></span><span></span>
            </div>
        </div>
    `;
    chatMessages.appendChild(typing);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function hideTyping() {
    const el = document.getElementById('typing-indicator');
    if (el) el.remove();
}

// ==================== REAL AI BACKEND ====================
// 👉 Replace with your Render service URL after deploying the backend.
const CHAT_API_URL = 'https://hanine-portfolio-gateway.onrender.com';

const MAX_HISTORY = 6;       // messages sent back to the server for context
let chatHistory = [];        // [{ role: 'user' | 'assistant', content }]
let isWaitingForReply = false;
let backendWarmed = false;

// Render's free tier sleeps after inactivity; ping /health when the chat opens
// so the server is awake by the time the visitor sends the first question.
function warmUpBackend() {
    if (backendWarmed || CHAT_API_URL.includes('YOUR-SERVICE-NAME')) return;
    backendWarmed = true;
    fetch(`${CHAT_API_URL}/health`).catch(() => { backendWarmed = false; });
}
if (chatBtn) chatBtn.addEventListener('click', warmUpBackend);

async function getBotReply(userMessage) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000); // allow for a cold start

    try {
        const res = await fetch(`${CHAT_API_URL}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: userMessage, history: chatHistory.slice(-MAX_HISTORY) }),
            signal: controller.signal
        });

        let data = {};
        try { data = await res.json(); } catch (_) { /* non-JSON error page */ }

        if (!res.ok) {
            throw new Error(data.error || `Request failed (${res.status})`);
        }
        if (!data.reply) throw new Error('Empty reply');
        return data.reply;
    } finally {
        clearTimeout(timeout);
    }
}

async function handleSendMessage() {
    const text = chatInput.value.trim();
    if (!text || isWaitingForReply) return;
    isWaitingForReply = true;

    // Hide suggestions after first message
    if (chatSuggestions) {
        chatSuggestions.style.display = 'none';
    }

    // Add user message
    appendMessage('user', text);
    chatInput.value = '';
    chatSend.disabled = true;

    // Show typing indicator
    showTyping();

    try {
        const reply = await getBotReply(text);
        hideTyping();
        appendMessage('bot', reply);
        chatHistory.push({ role: 'user', content: text }, { role: 'assistant', content: reply });
        chatHistory = chatHistory.slice(-MAX_HISTORY);
    } catch (err) {
        hideTyping();
        const msg = err.name === 'AbortError'
            ? "The assistant is taking too long to wake up. Please try again in a few seconds."
            : (err.message && !/failed to fetch|networkerror|load failed/i.test(err.message)
                ? err.message
                : "Sorry, I couldn't reach the assistant. Please try again in a moment.");
        appendMessage('bot', msg);
        console.error(err);
    } finally {
        isWaitingForReply = false;
    }

    chatInput.focus();
}

// ==================== RECOGNITIONS FILTER & LIGHTBOX ====================
(function initRecognitions() {
    const filterButtons = document.querySelectorAll('[data-recog-filter]');
    const certsGrid = document.getElementById('recog-certs-grid');
    const honorsGrid = document.getElementById('recog-honors-grid');
    const cards = document.querySelectorAll('[data-recog-category]');

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const selected = btn.getAttribute('data-recog-filter');

            filterButtons.forEach((b) => {
                const active = b === btn;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-selected', active ? 'true' : 'false');
            });

            let visibleCerts = 0;
            let visibleHonors = 0;

            cards.forEach((card) => {
                const match = selected === 'all' || card.getAttribute('data-recog-category') === selected;
                card.classList.toggle('is-hidden', !match);
                if (match) {
                    if (card.classList.contains('recog-cert-card')) visibleCerts++;
                    if (card.classList.contains('recog-honor-card')) visibleHonors++;
                }
            });

            if (certsGrid) {
                certsGrid.classList.toggle('is-hidden', visibleCerts === 0);
                certsGrid.classList.toggle('is-single', visibleCerts === 1);
            }
            if (honorsGrid) {
                honorsGrid.classList.toggle('is-hidden', visibleHonors === 0);
            }
        });
    });

    // Lightbox modal
    const modal = document.getElementById('cert-lightbox');
    if (!modal) return;

    const closeBtn = document.getElementById('cert-lightbox-close');
    const imgEl = document.getElementById('cert-lightbox-img');
    const titleEl = document.getElementById('cert-lightbox-title-text');
    const metaEl = document.getElementById('cert-lightbox-meta');
    const descEl = document.getElementById('cert-lightbox-desc');
    const zoomBtn = document.getElementById('cert-lightbox-zoom');
    const downloadLink = document.getElementById('cert-lightbox-download');

    let isZoomed = false;

    function updateZoom() {
        imgEl.classList.toggle('is-zoomed', isZoomed);
        zoomBtn.innerHTML = isZoomed
            ? '<i class="fa-solid fa-magnifying-glass-minus"></i> Fit view'
            : '<i class="fa-solid fa-magnifying-glass-plus"></i> Zoom in';
    }

    function openLightbox(trigger) {
        const src = trigger.getAttribute('data-cert-src') || '';
        const title = trigger.getAttribute('data-cert-title') || 'Certificate';
        const meta = trigger.getAttribute('data-cert-meta') || '';
        const desc = trigger.getAttribute('data-cert-desc') || '';
        const filename = trigger.getAttribute('data-cert-download') || 'certificate';

        isZoomed = false;
        updateZoom();

        imgEl.src = src;
        imgEl.alt = title;
        titleEl.textContent = title;
        metaEl.textContent = meta;
        descEl.textContent = desc;
        downloadLink.href = src;
        downloadLink.setAttribute('download', filename);

        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        modal.style.display = 'none';
        document.body.style.overflow = '';
        isZoomed = false;
        updateZoom();
    }

    document.querySelectorAll('[data-cert-open]').forEach((trigger) => {
        trigger.addEventListener('click', () => openLightbox(trigger));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (zoomBtn) {
        zoomBtn.addEventListener('click', () => {
            isZoomed = !isZoomed;
            updateZoom();
        });
    }

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display === 'flex') {
            closeLightbox();
        }
    });
})();