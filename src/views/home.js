export function renderHome(container) {
  container.innerHTML = `
    <!-- Hero Section - Matching reference design -->
    <section class="hero-section-v2">
      <!-- World map background overlay -->
      <div class="hero-bg-map"></div>
      <!-- Gold diagonal accent strips -->
      <div class="hero-gold-strip hero-gold-strip-1"></div>
      <div class="hero-gold-strip hero-gold-strip-2"></div>

      <div class="hero-inner container">
        <!-- LEFT: Text Content -->
        <div class="hero-left animate-fade-in-up">
          <div class="hero-badge-v2">
            <span class="hero-badge-dot"></span>
            Smart. Transparent. Efficient.
            <i data-lucide="activity" class="hero-badge-icon"></i>
          </div>

          <h1 class="hero-title-v2">
            Smart Certificate<br>Issuance &amp; Monitoring<br>System
          </h1>

          <div class="hero-feature-badges">
            <span class="hero-feat-badge">
              <span class="feat-dot feat-dot-green"></span>
              <i data-lucide="trending-up"></i> Smart
            </span>
            <span class="hero-feat-badge">
              <span class="feat-dot feat-dot-blue"></span>
              <i data-lucide="shield"></i> Transparent
            </span>
            <span class="hero-feat-badge">
              <span class="feat-dot feat-dot-teal"></span>
              <i data-lucide="check"></i> Efficient
            </span>
          </div>

          <div class="hero-ctas-v2">
            <a href="#/citizen-auth" class="btn-hero-primary" id="hero-citizen-btn">
              <i data-lucide="users"></i> Citizen Portal
            </a>
            <a href="#/admin-login" class="btn-hero-outline" id="hero-admin-btn">
              <i data-lucide="shield-check"></i> Admin Dashboard
            </a>
          </div>
        </div>

        <!-- RIGHT: Device Mockup + Floating Cards -->
        <div class="hero-right animate-fade-in" style="animation-delay:0.2s;">
          <div class="hero-devices-wrapper">
            <img src="/src/assets/hero_illustration.png" alt="CertiFlow Dashboard on Devices" class="hero-devices-img">

            <!-- Floating Card: Application Tracking (top) -->
            <div class="hero-float-card hero-float-top">
              <div class="hero-float-icon">
                <i data-lucide="compass"></i>
              </div>
              <span>Application Tracking</span>
            </div>

            <!-- Floating Card: Real-time Monitoring (right) -->
            <div class="hero-float-card hero-float-right">
              <div class="hero-float-icon hero-float-icon-pulse">
                <i data-lucide="activity"></i>
              </div>
              <span>Real-time Monitoring</span>
            </div>

            <!-- Floating Card: Secure & Transparent (bottom) -->
            <div class="hero-float-card hero-float-bottom">
              <div class="hero-float-icon">
                <i data-lucide="lock"></i>
              </div>
              <span>Secure &amp; Transparent</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Subfeatures Grid -->
    <section class="landing-subfeatures">
      <div class="container">
        <div class="subfeature-grid">
          <div class="subfeature-card">
            <div class="subfeature-icon"><i data-lucide="user-check"></i></div>
            <div>
              <h4 class="subfeature-title">Citizen Centric</h4>
              <p class="subfeature-desc">Easy application tracking and transparent services for every citizen.</p>
            </div>
          </div>
          
          <div class="subfeature-card">
            <div class="subfeature-icon"><i data-lucide="eye"></i></div>
            <div>
              <h4 class="subfeature-title">Transparency</h4>
              <p class="subfeature-desc">Real-time status updates and clear communication at every approval step.</p>
            </div>
          </div>
          
          <div class="subfeature-card">
            <div class="subfeature-icon"><i data-lucide="zap"></i></div>
            <div>
              <h4 class="subfeature-title">Efficiency</h4>
              <p class="subfeature-desc">Streamlined verification workflows and intelligent resource utilization.</p>
            </div>
          </div>
          
          <div class="subfeature-card">
            <div class="subfeature-icon"><i data-lucide="shield-alert"></i></div>
            <div>
              <h4 class="subfeature-title">Secure &amp; Reliable</h4>
              <p class="subfeature-desc">Advanced data encryption and privacy preservation protocols.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- About Section -->
    <section id="about" class="section-padding" style="background-color: #ffffff;">
      <div class="container grid grid-cols-2 gap-8 items-center">
        <div>
          <span class="section-subtitle">About CertiFlow</span>
          <h2 class="section-title" style="margin-bottom: 1.5rem;">Digital Transformation in Public Service</h2>
          <p class="text-muted" style="margin-bottom: 1.25rem; line-height: 1.7;">
            CertiFlow is the next generation of government digital service infrastructure. Designed to eliminate bureaucracy and paperwork, our system handles application routing, smart document validation, and security auditing automatically.
          </p>
          <p class="text-muted" style="margin-bottom: 2rem; line-height: 1.7;">
            By utilizing real-time analytics and predictive forecasting models, local administrations can monitor application queues, detect bottlenecks instantly, and allocate verification officers dynamically to meet service level agreements (SLAs).
          </p>
          <div class="flex gap-4">
            <div style="text-align: center; border-right: 1px solid #cbd5e1; padding-right: 2rem;">
              <h3 style="font-size: 2.25rem; color: var(--accent-teal);">99.4%</h3>
              <p style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">SLA Compliance</p>
            </div>
            <div style="text-align: center; border-right: 1px solid #cbd5e1; padding-right: 2rem; padding-left: 1rem;">
              <h3 style="font-size: 2.25rem; color: var(--accent-teal);">&lt; 2 Days</h3>
              <p style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">Average Approval Time</p>
            </div>
            <div style="text-align: center; padding-left: 1rem;">
              <h3 style="font-size: 2.25rem; color: var(--accent-teal);">1M+</h3>
              <p style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">Certificates Issued</p>
            </div>
          </div>
        </div>
        <div>
          <div class="feature-card" style="margin-bottom: 1.5rem;">
            <div class="flex gap-4 items-center">
              <div class="subfeature-icon" style="background: var(--accent-teal-glow); color: var(--accent-teal);"><i data-lucide="bar-chart-3"></i></div>
              <div>
                <h4 style="font-size: 1.1rem; margin-bottom: 0.25rem;">Intelligent Workload Forecasting</h4>
                <p class="text-muted" style="font-size: 0.85rem;">Predicts application volumes using seasonal models to prevent department backlogs.</p>
              </div>
            </div>
          </div>
          <div class="feature-card" style="margin-bottom: 1.5rem;">
            <div class="flex gap-4 items-center">
              <div class="subfeature-icon" style="background: var(--accent-teal-glow); color: var(--accent-teal);"><i data-lucide="award"></i></div>
              <div>
                <h4 style="font-size: 1.1rem; margin-bottom: 0.25rem;">Cryptographically Secured Certificates</h4>
                <p class="text-muted" style="font-size: 0.85rem;">Each certificate includes a tamper-proof QR code verifiable instantly by third parties.</p>
              </div>
            </div>
          </div>
          <div class="feature-card">
            <div class="flex gap-4 items-center">
              <div class="subfeature-icon" style="background: var(--accent-teal-glow); color: var(--accent-teal);"><i data-lucide="fingerprint"></i></div>
              <div>
                <h4 style="font-size: 1.1rem; margin-bottom: 0.25rem;">Multi-factor Authentication Integrity</h4>
                <p class="text-muted" style="font-size: 0.85rem;">Secured endpoints connected to core government directory databases.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Services Section -->
    <section id="services" class="section-padding section-bg-alt">
      <div class="container">
        <div class="section-title-wrapper">
          <span class="section-subtitle">Our Services</span>
          <h2 class="section-title">Certificates Available Online</h2>
          <p class="text-muted" style="max-width: 600px; margin: 1rem auto 0; font-size: 0.95rem;">
            Apply securely from your home. All issued certificates are digitally signed and legal under the Information Technology Act.
          </p>
        </div>
        
        <div class="grid grid-cols-4 gap-4">
          <div class="feature-card">
            <div class="feature-card-icon"><i data-lucide="wallet"></i></div>
            <h3 class="feature-card-title">Income Certificate</h3>
            <p class="feature-card-desc">Required for scholarship applications, fee concessions, and government subsidy benefits.</p>
            <a href="#/citizen-auth" class="btn btn-outline-teal btn-sm" style="margin-top: 1.5rem; width: 100%;">Apply Online</a>
          </div>
          
          <div class="feature-card">
            <div class="feature-card-icon"><i data-lucide="users-2"></i></div>
            <h3 class="feature-card-title">Community / Caste</h3>
            <p class="feature-card-desc">Required to substantiate representation claims and obtain education or job reservations.</p>
            <a href="#/citizen-auth" class="btn btn-outline-teal btn-sm" style="margin-top: 1.5rem; width: 100%;">Apply Online</a>
          </div>
          
          <div class="feature-card">
            <div class="feature-card-icon"><i data-lucide="home"></i></div>
            <h3 class="feature-card-title">Residence Certificate</h3>
            <p class="feature-card-desc">Official proof of residency required for local employment and municipal services.</p>
            <a href="#/citizen-auth" class="btn btn-outline-teal btn-sm" style="margin-top: 1.5rem; width: 100%;">Apply Online</a>
          </div>
          
          <div class="feature-card">
            <div class="feature-card-icon"><i data-lucide="baby"></i></div>
            <h3 class="feature-card-title">Birth Certificate</h3>
            <p class="feature-card-desc">Essential documentation certifying birth registration, age proof, and identity identification.</p>
            <a href="#/citizen-auth" class="btn btn-outline-teal btn-sm" style="margin-top: 1.5rem; width: 100%;">Apply Online</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Contact Section -->
    <section id="contact" class="section-padding" style="background-color: #ffffff;">
      <div class="container grid grid-cols-2 gap-8 items-start">
        <div>
          <span class="section-subtitle">Reach Us</span>
          <h2 class="section-title" style="margin-bottom: 1.5rem;">Citizen Helpdesk &amp; Information</h2>
          <p class="text-muted" style="margin-bottom: 2rem; line-height: 1.6;">
            Have questions about certificate validation, submission documents, or pending status? Get in touch with our district support centers.
          </p>
          
          <div style="margin-bottom: 1.5rem;">
            <h4 style="margin-bottom: 0.5rem; font-size: 1.1rem; color: var(--primary-navy);">Technical Support Helpline</h4>
            <p class="text-muted" style="display: flex; align-items: center; gap: 0.5rem;">
              <i data-lucide="phone" style="color: var(--accent-teal); width: 16px;"></i> 1800-425-1111 (Toll-Free, 9 AM - 6 PM)
            </p>
          </div>
          
          <div>
            <h4 style="margin-bottom: 0.5rem; font-size: 1.1rem; color: var(--primary-navy);">Regional Head Office</h4>
            <p class="text-muted" style="display: flex; align-items: flex-start; gap: 0.5rem; line-height: 1.5;">
              <i data-lucide="map-pin" style="color: var(--accent-teal); width: 16px; margin-top: 0.2rem;"></i> 
              IT &amp; Communications Department,<br>
              4th Floor, APIIC Towers, Visakhapatnam,<br>
              Andhra Pradesh - 530003
            </p>
          </div>
        </div>
        
        <div class="feature-card" style="padding: 2rem;">
          <h3 style="margin-bottom: 1.5rem; font-size: 1.25rem;">Submit an Inquiry</h3>
          <form id="contact-form">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <div class="form-input-wrapper">
                <i data-lucide="user" class="form-input-icon"></i>
                <input type="text" class="form-input" placeholder="e.g. Rahul Sharma" required>
              </div>
            </div>
            
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <div class="form-input-wrapper">
                <i data-lucide="mail" class="form-input-icon"></i>
                <input type="email" class="form-input" placeholder="e.g. rahul@example.com" required>
              </div>
            </div>
            
            <div class="form-group">
              <label class="form-label">Message</label>
              <textarea class="textarea-input" placeholder="Please describe your query here..." required></textarea>
            </div>
            
            <button type="submit" class="btn btn-teal" style="width: 100%; padding: 0.75rem;">
              <i data-lucide="send"></i> Send Inquiry
            </button>
          </form>
        </div>
      </div>
    </section>
  `;
  
  // Re-run Lucide icons translation
  lucide.createIcons();

  // Contact form submission logic
  document.getElementById('contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thank you for contacting CertiFlow support. Your query has been logged (Inquiry Reference: CF-' + Math.floor(100000 + Math.random() * 900000) + '). We will respond to your email shortly.');
    e.target.reset();
  });
}
