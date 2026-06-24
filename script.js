/* ==========================================================================
   CANVAS ELECTRIC CIRCUIT GRID ANIMATION
   ========================================================================== */
const canvas = document.getElementById('circuitCanvas');
const ctx = canvas.getContext('2d');

let particlesArray = [];
const maxParticles = 65; // Density of circuit nodes
const connectionDistance = 140; // Max distance for nodes to connect

// Resize Canvas to fill viewport
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Track Mouse Movement
let mouse = {
    x: null,
    y: null,
    radius: 150
};

window.addEventListener('mousemove', function(event) {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
});

window.addEventListener('mouseout', function() {
    mouse.x = null;
    mouse.y = null;
});

// Particle Class representing electrical nodes
class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.6; // Speed X (very slow, smooth)
        this.vy = (Math.random() - 0.5) * 0.6; // Speed Y
        this.size = Math.random() * 2 + 1.5;   // Small node size
        this.pulseSpeed = 0.05 + Math.random() * 0.05;
        this.pulseDir = 1;
        this.opacity = Math.random() * 0.5 + 0.3;
    }

    update() {
        // Wall boundaries
        if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
        if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

        // Apply velocities
        this.x += this.vx;
        this.y += this.vy;

        // Interaction with mouse pointer
        if (mouse.x != null && mouse.y != null) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < mouse.radius) {
                // Gently pull particles towards cursor
                const force = (mouse.radius - distance) / mouse.radius;
                this.x -= dx * force * 0.03;
                this.y -= dy * force * 0.03;
            }
        }

        // Pulse the node size to look alive
        this.size += 0.02 * this.pulseDir;
        if (this.size > 3.5 || this.size < 1) {
            this.pulseDir = -this.pulseDir;
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        // Glow effect
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#00F2FE';
        ctx.fillStyle = `rgba(0, 242, 254, ${this.opacity})`;
        ctx.fill();
        ctx.shadowBlur = 0; // Reset shadow for lines
    }
}

// Initialise Particle Array
function initParticles() {
    particlesArray = [];
    for (let i = 0; i < maxParticles; i++) {
        particlesArray.push(new Particle());
    }
}
initParticles();

// Connect nodes with electric grid lines
function drawConnections() {
    for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a + 1; b < particlesArray.length; b++) {
            let dx = particlesArray[a].x - particlesArray[b].x;
            let dy = particlesArray[a].y - particlesArray[b].y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < connectionDistance) {
                // Closer particles get brighter connections
                let alpha = (1 - (distance / connectionDistance)) * 0.15;
                
                // Set line colors representing signal flow
                ctx.beginPath();
                ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                
                // Multi-colored connection (glowing cyan/blue)
                let gradient = ctx.createLinearGradient(
                    particlesArray[a].x, particlesArray[a].y, 
                    particlesArray[b].x, particlesArray[b].y
                );
                gradient.addColorStop(0, `rgba(0, 242, 254, ${alpha})`);
                gradient.addColorStop(1, `rgba(79, 172, 254, ${alpha * 0.5})`);
                
                ctx.strokeStyle = gradient;
                ctx.lineWidth = 0.8;
                ctx.stroke();
            }
        }
    }
}

// Animation loop
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
    }
    drawConnections();
    requestAnimationFrame(animate);
}
animate();

// Click Spark Interaction
window.addEventListener('click', function(event) {
    // Generate temporary glowing particles on click
    for (let i = 0; i < 5; i++) {
        let p = new Particle();
        p.x = event.clientX;
        p.y = event.clientY;
        p.vx = (Math.random() - 0.5) * 4;
        p.vy = (Math.random() - 0.5) * 4;
        p.opacity = 0.9;
        particlesArray.push(p);
        // Remove old particles to prevent lag
        if (particlesArray.length > maxParticles + 15) {
            particlesArray.shift();
        }
    }
});


/* ==========================================================================
   MOBILE MENU HAMBURGER NAVIGATION
   ========================================================================== */
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close menu when a link is clicked
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});


/* ==========================================================================
   SCROLL EFFECTS: ACTIVE NAV LINK & NAVBAR COLOR CHANGE
   ========================================================================== */
const navbar = document.getElementById('navbar');
const sections = document.querySelectorAll('section');

window.addEventListener('scroll', () => {
    // 1. Shrink/Solid Navbar background on scroll
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    // 2. Active nav indicator on scroll
    let currentSectionId = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100; // offset for nav height
        const sectionHeight = section.clientHeight;
        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            currentSectionId = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSectionId}`) {
            link.classList.add('active');
        }
    });
});


/* ==========================================================================
   REVEAL-ON-SCROLL ANIMATION (OBSERVER API & STAGGERED GRID DELAYS)
   ========================================================================== */
// Dynamically add staggered delays to adjacent items in grid or flex layouts
document.querySelectorAll('.skills-grid, .publications-grid, .projects-grid, .certs-grid, .about-grid').forEach(grid => {
    const revealItems = grid.querySelectorAll('.reveal');
    revealItems.forEach((item, index) => {
        item.style.transitionDelay = `${index * 0.12}s`;
    });
});

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            // Unobserve after revealing to prevent repeated triggering
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.08,             // Trigger when 8% is visible for a faster feel
    rootMargin: '0px 0px -80px 0px' // Offset slightly so it triggers earlier on scroll
});

// Register all reveal items to observer
document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
});


/* ==========================================================================
   FILTERABLE PROJECTS & ACTIVITIES SECTION
   ========================================================================== */
function filterSelection(category) {
    const items = document.querySelectorAll('.filter-item');
    const buttons = document.querySelectorAll('.tab-btn');
    
    // Update active tab button style
    buttons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('onclick').includes(category)) {
            btn.classList.add('active');
        }
    });

    // Apply filtering
    items.forEach(item => {
        if (category === 'all') {
            item.style.display = 'block';
            setTimeout(() => item.classList.add('active'), 50);
        } else {
            if (item.classList.contains(category)) {
                item.style.display = 'block';
                setTimeout(() => item.classList.add('active'), 50);
            } else {
                item.style.display = 'none';
                item.classList.remove('active');
            }
        }
    });
}


/* ==========================================================================
   CLIPBOARD UTILITY (COPY CONTACT INFO) & TOAST NOTIFICATION
   ========================================================================== */
const toast = document.getElementById('toast');

function showToast(message, icon = 'fa-circle-check') {
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> ${message}`;
    toast.classList.add('show');
    
    // Hide toast after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function copyText(text, successMessage) {
    navigator.clipboard.writeText(text).then(() => {
        showToast(successMessage, 'fa-copy');
    }).catch(err => {
        console.error('Failed to copy text: ', err);
        showToast('Failed to copy to clipboard', 'fa-triangle-exclamation');
    });
}


/* ==========================================================================
   CONTACT FORM SUBMISSION HANDLER (MOCKUP)
   ========================================================================== */
function handleContactSubmit(event) {
    event.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const subject = document.getElementById('subject').value;
    const message = document.getElementById('message').value;

    // Perform validation check
    if (!name || !email || !subject || !message) {
        showToast('Please fill out all fields.', 'fa-circle-exclamation');
        return;
    }

    // Send form data via AJAX (using FormSubmit.co API)
    // If you host the site on a PHP-enabled server, you can switch this to './contact.php'
    const endpoint = "https://formsubmit.co/ajax/raghuvardhanankamreddy78@gmail.com";

    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Sending...';

    fetch(endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        body: JSON.stringify({
            name: name,
            email: email,
            subject: subject,
            message: message
        })
    })
    .then(response => {
        if (response.ok) {
            return response.json();
        } else {
            throw new Error("Form submission failed");
        }
    })
    .then(data => {
        showToast(`Thank you, ${name}! Your message has been sent.`, 'fa-circle-check');
        event.target.reset(); // clear form inputs
    })
    .catch(error => {
        console.error("Error submitting form:", error);
        showToast("Error sending message. Please try again.", "fa-triangle-exclamation");
    })
    .finally(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    });
}


/* ==========================================================================
   CASE STUDIES DATA & MODAL CONTROLLER
   ========================================================================== */
const caseStudies = {
    'smart-cities': {
        title: 'Energy-Efficient Communication Protocols for Low-Power IoT Networks in Smart Cities',
        badgeClass: 'ieee',
        badgeText: 'IEEE-MPCON',
        year: '2026',
        authors: 'A. Raghu Vardhan, et al.',
        venue: 'IEEE International Conference on Smart Infrastructures',
        abstract: 'Low-power wide-area networks (LPWAN) form the backbones of modern smart cities. In resource-constrained environments, wireless transmission collisions and idle listening overheads deplete sensor node batteries rapidly. This research introduces a routing optimization protocol coupled with dynamic transmission power scaling to double the operational lifespan of IoT nodes deployed in dense urban sectors.',
        methodology: [
            'Organized nodes in a dynamic cluster-tree topology using an enhanced LEACH (Low-Energy Adaptive Clustering Hierarchy) protocol.',
            'Implemented an Adaptive Transmission Power Control (ATPC) loop that estimates link quality via LQI and RSSI metrics and calibrates RF output power.',
            'Deployed MQTT-SN (MQTT for Sensor Networks) for application-layer telemetry dispatching to reduce payload packet header size.'
        ],
        innovations: [
            'Designed a closed-loop RSSI-driven transmitter tuning mechanism that prevents nodes from over-transmitting when close to regional gateways.',
            'Developed a randomized duty-cycle scheduler that dynamically adjusts listening windows, avoiding slot synchronization collisions.'
        ],
        metrics: [
            { value: '44%', label: 'RF Tx Power Reduction' },
            { value: '97.8%', label: 'Packet Delivery Ratio' },
            { value: '2.4x', label: 'Battery Lifespan Extension' }
        ]
    },
    'bms-ev': {
        title: 'Efficient Battery Management Systems for Electric Vehicles: Architectures, Challenges and Emerging Trends',
        badgeClass: 'ijareeie',
        badgeText: 'IJAREEIE',
        year: '2025',
        authors: 'A. Raghu Vardhan, et al.',
        venue: 'International Journal of Advanced Research in Electrical, Electronics and Instrumentation Engineering',
        abstract: 'Battery Management Systems (BMS) are the critical controllers ensuring safety, life extension, and peak power delivery from lithium-ion battery packs. This study evaluates centralized, modular, and distributed topologies alongside cell balancing dynamics and state estimation algorithms under transient electric vehicle load profiles.',
        methodology: [
            'Compared active and passive balancing strategies, sizing an active balancing scheme using bidirectional flyback converters.',
            'Modeled cell charge/discharge characteristics and integrated an Extended Kalman Filter (EKF) algorithm to track State of Charge (SoC).',
            'Evaluated wireless BMS (wBMS) communication frameworks utilizing low-power radio networks to replace heavy physical wiring harnesses.'
        ],
        innovations: [
            'Designed active cell balancing topology that transfers excess charge from high-voltage cells to weak cells rather than dissipating it as heat.',
            'Implemented EKF model showing superior resistance to current-sensor measurement noise and temperature-induced model drift.'
        ],
        metrics: [
            { value: '< 1.5%', label: 'SoC Estimation Error' },
            { value: '12%', label: 'Pack Capacity Recovery' },
            { value: '88%', label: 'Pack Harness Reduction' }
        ]
    },
    'edge-ai-ev': {
        title: 'Multi-Modal Energy Forecasting and Smart Load Balancing for EV Battery System Using Edge AI and IoT',
        badgeClass: 'ieee',
        badgeText: 'IEEE-MPCON',
        year: '2026',
        authors: 'A. Raghu Vardhan, et al.',
        venue: 'IEEE Global Power & Energy Conference',
        abstract: 'High-density electric vehicle (EV) charging demands place severe thermal stress on battery cells and transient loading on local grids. This work presents a multi-modal energy forecasting system that executes edge artificial intelligence algorithms to forecast load requirements and balance charging currents in real-time.',
        methodology: [
            'Developed a multi-modal predictor combining current SoC, cell temperatures, local solar PV curves, and time-of-use tariffs.',
            'Ported a lightweight Neural Network model (TinyML) to an STM32-based Edge microcontroller to calculate prediction weights.',
            'Designed a closed-loop current throttle controller that dynamically allocates charging rates across nodes based on cell temperatures.'
        ],
        innovations: [
            'Localized a neural demand-forecasting model directly at the charging plug, removing communication dependencies and latency.',
            'Engineered an thermal-mitigating current distribution algorithm that limits rapid thermal run risk during fast-charging cycles.'
        ],
        metrics: [
            { value: '94.2%', label: 'TinyML Forecast Accuracy' },
            { value: '4.8°C', label: 'Peak Cell Temp Reduction' },
            { value: '32%', label: 'Charging Station Peak Load Shift' }
        ]
    }
};

// Case Study Modal Management
function openCaseStudy(studyId) {
    const study = caseStudies[studyId];
    if (!study) return;

    const modalBody = document.getElementById('modalBody');
    const modal = document.getElementById('caseStudyModal');

    // Build metrics HTML
    let metricsHtml = '';
    if (study.metrics && study.metrics.length > 0) {
        metricsHtml = `
            <div class="modal-section">
                <h5 class="modal-section-title"><i class="fa-solid fa-chart-simple"></i> Key Metrics & Impact</h5>
                <div class="modal-metrics-grid">
                    ${study.metrics.map(m => `
                        <div class="modal-metric-card">
                            <div class="modal-metric-value">${m.value}</div>
                            <div class="modal-metric-label">${m.label}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // Build methodology HTML
    const methodologyHtml = study.methodology.map(point => `
        <li>
            <i class="fa-solid fa-chevron-right"></i>
            <span>${point}</span>
        </li>
    `).join('');

    // Build innovations HTML
    const innovationsHtml = study.innovations.map(point => `
        <li>
            <i class="fa-solid fa-circle-check"></i>
            <span>${point}</span>
        </li>
    `).join('');

    // Construct full content
    modalBody.innerHTML = `
        <div class="modal-header-info">
            <div class="modal-meta-row">
                <span class="pub-badge-wrapper ${study.badgeClass}">
                    <i class="fa-solid ${study.badgeClass === 'ieee' ? 'fa-graduation-cap' : 'fa-book-open'}"></i> ${study.badgeText}
                </span>
                <span class="pub-year">${study.year}</span>
            </div>
            <h3>${study.title}</h3>
            <span class="pub-authors">${study.authors}</span>
            <span class="pub-venue">${study.venue}</span>
        </div>

        <div class="modal-body-content">
            <div class="modal-section">
                <h5 class="modal-section-title"><i class="fa-solid fa-file-lines"></i> Abstract / Introduction</h5>
                <p class="modal-text">${study.abstract}</p>
            </div>

            <div class="modal-section">
                <h5 class="modal-section-title"><i class="fa-solid fa-gears"></i> Methodology & System Architecture</h5>
                <ul class="modal-list">
                    ${methodologyHtml}
                </ul>
            </div>

            <div class="modal-section">
                <h5 class="modal-section-title"><i class="fa-solid fa-lightbulb"></i> Key Technical Innovations</h5>
                <ul class="modal-list">
                    ${innovationsHtml}
                </ul>
            </div>

            ${metricsHtml}
        </div>
    `;

    // Show modal and disable body scroll
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCaseStudy(event) {
    const modal = document.getElementById('caseStudyModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Add Escape key handler to close modal
window.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeCaseStudy();
    }
});

/* ==========================================================================
   CHATBOT WIDGET LOGIC
   ========================================================================== */
const chatbotToggleBtn = document.getElementById('chatbotToggleBtn');
const chatbotWindow = document.getElementById('chatbotWindow');
const chatbotCloseBtn = document.getElementById('chatbotCloseBtn');
const chatbotMessages = document.getElementById('chatbotMessages');
const chatbotInput = document.getElementById('chatbotInput');
const chatbotInputForm = document.getElementById('chatbotInputForm');

let isChatbotOpen = false;
let hasGreeted = false;

// Chatbot Knowledge Base (Expanded for all frontend content)
const chatBotKnowledge = [
    {
        keywords: ['intern', 'internship', 'semiconductor', 'abhayasa', 'vlsi', 'rtl', 'verilog', 'xilinx', 'cadence', 'vivado', 'design', 'verification'],
        response: 'I interned at <strong>Abhayasa Semicon Technologies</strong> as a Semiconductor Intern in July 2025. I focused on VLSI, RTL design, and functional verification using Verilog HDL, Cadence, and Xilinx Vivado tools.'
    },
    {
        keywords: ['research', 'paper', 'papers', 'publication', 'publications', 'ieee', 'smart city', 'battery', 'bms', 'ijareeie', 'edge ai', 'load balancing', 'forecasting'],
        response: 'I have co-authored 3 research papers:<br><ul><li><strong>Smart Cities IoT Networks</strong> (IEEE-MPCON 2026)</li><li><strong>EV Battery Management Systems</strong> (IJAREEIE 2025)</li><li><strong>Edge AI Smart Load Balancing</strong> (IEEE-MPCON 2026)</li></ul><br>Check the <a href="#publications">Research section</a> for Case Studies!'
    },
    {
        keywords: ['skill', 'skills', 'technologies', 'software', 'programming', 'languages', 'tools', 'matlab', 'python', 'c programming', 'html', 'css', 'js', 'pspice', 'power bi', 'autocad'],
        response: 'My core technical skills include:<br><ul><li><strong>Programming:</strong> MATLAB, Python, C, HTML/CSS/JS</li><li><strong>Electrical:</strong> Control Systems, Power Electronics, Network Analysis</li><li><strong>Tools:</strong> MATLAB/Simulink, PSPICE, Power BI, Xilinx Vivado</li></ul>'
    },
    {
        keywords: ['project', 'projects', 'arduino', 'monitoring', 'industrial', 'bluetooth', 'telemetry', 'relay', 'sensor', 'safety loop', 'manufacturing'],
        response: 'My main engineering project is a <strong>Real-Time Industrial Process Controlling & Monitoring System</strong> using Arduino, Bluetooth telemetry, and sensor integration for smart manufacturing. I also worked on Auto Intensity Control of Street Lights and an Electronic Voting Machine.'
    },
    {
        keywords: ['education', 'college', 'school', 'cgpa', 'degree', 'btech', 'engineering', 'gmrit', 'sri chaitanya', 'gmr institute', 'marks', 'percentage', 'gpa', 'study', 'studied'],
        response: 'I am pursuing my <strong>B.Tech in Electrical & Electronics Engineering</strong> at GMR Institute of Technology (2023-2027) with a CGPA of 8.13. Before that, I studied at Sri Chaitanya Junior College (93.6%) and ZP High School (97.6%).'
    },
    {
        keywords: ['contact', 'email', 'phone', 'location', 'reach', 'hire', 'message', 'address', 'city', 'state', 'country', 'live', 'where do you', 'where are you'],
        response: 'You can reach me via email at <a href="mailto:raghuvardhanankamreddy78@gmail.com">raghuvardhanankamreddy78@gmail.com</a> or call me at <strong>+91 70755 90320</strong>. I am based in Narsipatnam, Anakapalle, Andhra Pradesh, India.'
    },
    {
        keywords: ['about', 'who are you', 'profile', 'summary', 'raghu', 'vardhan', 'bio', 'introduce', 'tell me about yourself', 'yourself'],
        response: 'I am Ankamreddy Raghu Vardhan, an Electrical & Electronics Engineering undergraduate focused on control systems, power electronics, IoT, and EV battery management. I love bridging theoretical engineering with real-world smart solutions!'
    },
    {
        keywords: ['leadership', 'stepcone', 'secretary', 'spoc', 'event', 'organizer', 'coordinator', 'achievement', 'expo', 'efficiency', 'innovation', 'power factor'],
        response: 'I was the <strong>Student Council General Secretary for STEPCONE 2025</strong> and participated in the STEPCONE 2026 Project Expo. I also serve as the Branch SPOC for EEE at GMRIT, where I led an efficiency innovation improving active power by 15%.'
    },
    {
        keywords: ['certifications', 'certification', 'certificate', 'certificates', 'coursera', 'aws', 'nptel', 'edutech', 'l&t', 'cloud', 'machine learning', 'data science', 'mobility', 'renewable'],
        response: 'I hold several certifications, including: <ul><li><strong>Electric Vehicles & Mobility</strong> (Coursera)</li><li><strong>Renewable Energy</strong> (Coursera)</li><li><strong>Grid Integration</strong> (L&T EduTech)</li><li><strong>AWS Cloud Technical Essentials</strong></li><li><strong>Machine Learning</strong> (NPTEL)</li></ul>'
    },
    {
        keywords: ['hello', 'hi', 'hey', 'greetings', 'morning', 'afternoon', 'evening'],
        response: 'Hello! I am Raghu\'s AI Assistant. How can I help you explore his portfolio today?'
    }
];

// Toggle Chatbot
function toggleChatbot() {
    isChatbotOpen = !isChatbotOpen;
    if (isChatbotOpen) {
        chatbotWindow.classList.remove('hidden');
        chatbotToggleBtn.classList.add('active');
        if (!hasGreeted) {
            setTimeout(sendGreeting, 500);
            hasGreeted = true;
        }
    } else {
        chatbotWindow.classList.add('hidden');
        chatbotToggleBtn.classList.remove('active');
    }
}

chatbotToggleBtn?.addEventListener('click', toggleChatbot);
chatbotCloseBtn?.addEventListener('click', toggleChatbot);

// Add Message to Chat
function addChatMessage(message, sender = 'bot') {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('chat-msg', sender);
    
    const bubble = document.createElement('div');
    bubble.classList.add('msg-bubble');
    bubble.innerHTML = message;
    
    msgDiv.appendChild(bubble);
    chatbotMessages.appendChild(msgDiv);
    
    // Auto scroll to bottom
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

// Typing Indicator
let typingIndicatorObj = null;

function showTyping() {
    if (typingIndicatorObj) return;
    typingIndicatorObj = document.createElement('div');
    typingIndicatorObj.classList.add('typing-indicator');
    typingIndicatorObj.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
    chatbotMessages.appendChild(typingIndicatorObj);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

function removeTyping() {
    if (typingIndicatorObj) {
        typingIndicatorObj.remove();
        typingIndicatorObj = null;
    }
}

// Initial Greeting
function sendGreeting() {
    showTyping();
    setTimeout(() => {
        removeTyping();
        addChatMessage('Hi there! 👋 I\'m Raghu\'s AI assistant. Ask me anything about his VLSI internship, publications, engineering projects, skills, or education!');
    }, 1000);
}

// Dynamic DOM Search (Fallback)
function searchFrontendContent(text) {
    const stopWords = ['what','is','the','tell','me','about','a','an','do','did','have','has','can','you','his','raghu','vardhan','portfolio','resume','show','in','of','for','and','to','with','from','where','how','why','when','are'];
    // Strip punctuation to ensure words like "live?" match "live" in the DOM
    const cleanText = text.toLowerCase().replace(/[^\w\s]/g, '');
    const words = cleanText.split(/\s+/).filter(w => !stopWords.includes(w) && w.length > 2);
    
    if (words.length === 0) return null;
    
    let bestMatch = null;
    let maxScore = 0;

    // Search paragraphs, list items, and headings
    const searchableElements = document.querySelectorAll('p, li, h4, h5');
    
    searchableElements.forEach(el => {
        if (el.closest('.chatbot-container') || el.closest('.modal-overlay')) return;
        
        const content = el.innerText.toLowerCase();
        let score = 0;
        
        words.forEach(w => {
            if (content.includes(w)) {
                score++;
            }
        });

        if (score > 0 && score > maxScore) {
            maxScore = score;
            bestMatch = el;
        }
    });

    if (maxScore > 0 && bestMatch) {
        let snippet = bestMatch.innerText;
        if ((bestMatch.tagName === 'H4' || bestMatch.tagName === 'H5') && bestMatch.nextElementSibling && bestMatch.nextElementSibling.tagName === 'P') {
            snippet += " - " + bestMatch.nextElementSibling.innerText;
        }
        
        if (snippet.length > 250) {
            snippet = snippet.substring(0, 250) + '...';
        }

        const section = bestMatch.closest('section');
        const sectionName = section ? (section.querySelector('.section-title')?.innerText || 'Portfolio') : 'Portfolio';
        const sectionLink = section ? `<br><br><small><em>Found in: <a href="#${section.id}">${sectionName}</a></em></small>` : '';

        return `Based on the portfolio content:<br><br><strong>"${snippet}"</strong>${sectionLink}`;
    }
    
    return null;
}

// Process User Input
function processUserMessage(text) {
    addChatMessage(text, 'user');
    showTyping();
    
    const lowerText = text.toLowerCase();
    
    setTimeout(() => {
        removeTyping();
        
        let foundResponse = null;
        
        // Find matching intent from knowledge base
        for (const intent of chatBotKnowledge) {
            if (intent.keywords.some(kw => lowerText.includes(kw))) {
                foundResponse = intent.response;
                break;
            }
        }
        
        // If no static intent, search the entire frontend DOM dynamically
        if (!foundResponse) {
            foundResponse = searchFrontendContent(lowerText);
        }
        
        if (foundResponse) {
            addChatMessage(foundResponse, 'bot');
        } else {
            addChatMessage('I couldn\'t find that specific information in the portfolio. Try asking about my <strong>skills</strong>, <strong>projects</strong>, <strong>internship</strong>, <strong>research</strong>, or <strong>certifications</strong>!', 'bot');
        }
    }, 1000 + Math.random() * 800); // Simulate network delay
}

// Handle Form Submit
function handleChatSubmit(event) {
    event.preventDefault();
    if (!chatbotInput) return;
    const text = chatbotInput.value.trim();
    if (!text) return;
    
    chatbotInput.value = '';
    processUserMessage(text);
}

// Quick Query Chips
window.sendQuickQuery = function(query) {
    processUserMessage(query);
};
