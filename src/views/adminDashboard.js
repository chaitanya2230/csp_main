export function renderAdminDashboard(container, auth, user, onLogout) {
  // Format current date dynamically
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const formattedDate = new Date().toLocaleDateString('en-US', options);

  // Set page-specific dashboard wrapper styles dynamically
  container.innerHTML = `
    <style>
      /* Dashboard Layout Adjustments */
      .admin-layout {
        display: flex;
        background-color: #f8fafc;
        min-height: calc(100vh - 74px);
        width: 100%;
      }

      .admin-sidebar {
        width: 280px;
        background-color: #061c33;
        color: #ffffff;
        padding: 2rem 1.25rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        border-right: 1px solid rgba(255, 255, 255, 0.05);
        flex-shrink: 0;
      }

      .admin-logo-wrapper {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding-bottom: 2rem;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        margin-bottom: 2rem;
      }

      .admin-logo-text {
        font-family: 'Outfit', sans-serif;
        font-size: 1.6rem;
        font-weight: 800;
        color: #ffffff;
      }

      .admin-logo-text span {
        color: #008080;
      }

      .admin-sidebar-menu {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        flex-grow: 1;
      }

      .admin-menu-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.8rem 1.25rem;
        color: #94a3b8;
        text-decoration: none;
        font-size: 0.95rem;
        font-weight: 500;
        border-radius: 8px;
        transition: all 0.2s ease;
        cursor: pointer;
      }

      .admin-menu-item:hover, .admin-menu-item.active {
        color: #ffffff;
        background-color: rgba(255, 255, 255, 0.06);
      }

      .admin-menu-item.active {
        background-color: #008080;
        color: #ffffff;
        box-shadow: 0 4px 12px rgba(0, 128, 128, 0.25);
      }

      .admin-workspace {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow-x: hidden;
      }

      /* Top Navbar */
      .admin-navbar {
        background-color: #ffffff;
        border-bottom: 1px solid #e2e8f0;
        padding: 1rem 2.5rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        position: sticky;
        top: 0;
        z-index: 10;
      }

      .navbar-search {
        position: relative;
        width: 320px;
      }

      .navbar-search i {
        position: absolute;
        left: 1rem;
        top: 50%;
        transform: translateY(-50%);
        color: #64748b;
        width: 16px;
      }

      .navbar-search input {
        width: 100%;
        padding: 0.6rem 1rem 0.6rem 2.5rem;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        outline: none;
        font-size: 0.9rem;
        transition: all 0.2s ease;
        background-color: #f8fafc;
      }

      .navbar-search input:focus {
        border-color: #008080;
        background-color: #ffffff;
        box-shadow: 0 0 0 3px rgba(0, 128, 128, 0.1);
      }

      .navbar-actions {
        display: flex;
        align-items: center;
        gap: 1.5rem;
      }

      .date-badge {
        font-size: 0.85rem;
        color: #64748b;
        font-weight: 500;
        background-color: #f1f5f9;
        padding: 0.4rem 0.75rem;
        border-radius: 6px;
      }

      .notification-bell {
        position: relative;
        cursor: pointer;
        color: #64748b;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .bell-badge {
        position: absolute;
        top: -4px;
        right: -4px;
        background-color: #ef4444;
        color: #ffffff;
        font-size: 0.65rem;
        font-weight: 700;
        border-radius: 50%;
        width: 15px;
        height: 15px;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid #ffffff;
      }

      .profile-info {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        border-left: 1px solid #cbd5e1;
        padding-left: 1.5rem;
      }

      .admin-avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background-color: #0ea5e9;
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 0.95rem;
        border: 2px solid #ffffff;
        box-shadow: 0 0 8px rgba(14, 165, 233, 0.2);
      }

      .admin-meta {
        display: flex;
        flex-direction: column;
      }

      .admin-name {
        font-size: 0.9rem;
        font-weight: 700;
        color: #0f172a;
      }

      .admin-role {
        font-size: 0.75rem;
        color: #64748b;
        font-weight: 500;
      }

      /* Main Workspace Container */
      .workspace-grid {
        display: grid;
        grid-template-columns: 1fr 320px;
        padding: 2rem 2.5rem;
        gap: 2rem;
        flex-grow: 1;
      }

      .workspace-content {
        display: flex;
        flex-direction: column;
        gap: 2rem;
      }

      /* Section Cards */
      .enterprise-card {
        background-color: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -2px rgba(0, 0, 0, 0.02);
        overflow: hidden;
      }

      .enterprise-card-header {
        padding: 1.25rem 1.5rem;
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .enterprise-card-header h3 {
        font-size: 1.05rem;
        color: #0f172a;
        font-weight: 700;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .enterprise-card-body {
        padding: 1.5rem;
      }

      /* KPI Cards */
      .kpi-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 1.5rem;
      }

      .kpi-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 1.5rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        position: relative;
        overflow: hidden;
        transition: all 0.3s ease;
      }

      .kpi-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 20px -10px rgba(6, 28, 51, 0.08);
      }

      .kpi-card::before {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        width: 100%;
        height: 4px;
        background-color: transparent;
      }

      .kpi-total::before { background-color: #0ea5e9; }
      .kpi-approved::before { background-color: #10b981; }
      .kpi-pending::before { background-color: #f59e0b; }
      .kpi-rejected::before { background-color: #ef4444; }

      .kpi-info {
        display: flex;
        flex-direction: column;
      }

      .kpi-label {
        font-size: 0.8rem;
        font-weight: 600;
        color: #64748b;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 0.25rem;
      }

      .kpi-val {
        font-size: 1.85rem;
        font-weight: 800;
        color: #0f172a;
        line-height: 1.1;
      }

      .kpi-badge {
        font-size: 0.7rem;
        font-weight: 700;
        padding: 0.15rem 0.5rem;
        border-radius: 50px;
        margin-top: 0.4rem;
        display: inline-flex;
        align-items: center;
        gap: 0.2rem;
        width: fit-content;
      }

      .kpi-badge-up { background-color: rgba(16, 185, 129, 0.1); color: #10b981; }
      .kpi-badge-warn { background-color: rgba(245, 158, 11, 0.1); color: #f59e0b; }

      .kpi-icon-wrapper {
        width: 48px;
        height: 48px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.25rem;
      }

      .kpi-total .kpi-icon-wrapper { background-color: rgba(14, 165, 233, 0.1); color: #0ea5e9; }
      .kpi-approved .kpi-icon-wrapper { background-color: rgba(16, 185, 129, 0.1); color: #10b981; }
      .kpi-pending .kpi-icon-wrapper { background-color: rgba(245, 158, 11, 0.1); color: #f59e0b; }
      .kpi-rejected .kpi-icon-wrapper { background-color: rgba(239, 68, 68, 0.1); color: #ef4444; }

      /* Monitoring SVG Chart Placeholders */
      .monitoring-grid {
        display: grid;
        grid-template-columns: 1.5fr 1fr;
        gap: 1.5rem;
      }

      .mock-chart-container {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        background-color: #fafbfc;
        border: 1px dashed #cbd5e1;
        border-radius: 8px;
        height: 220px;
        position: relative;
        padding: 1rem;
      }

      /* Resource & Alerts Layout */
      .resource-alerts-grid {
        display: grid;
        grid-template-columns: 1.2fr 1fr;
        gap: 1.5rem;
      }

      /* Forecast / Demand Prediction Cards */
      .demand-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
      }

      .demand-card {
        background-color: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        padding: 1.25rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        transition: all 0.2s ease;
      }

      .demand-card:hover {
        border-color: rgba(0, 128, 128, 0.3);
      }

      .demand-meta h5 {
        font-size: 0.9rem;
        color: #0f172a;
        margin-bottom: 0.25rem;
      }

      .demand-trend {
        font-size: 0.8rem;
        font-weight: 700;
        color: #10b981;
        display: flex;
        align-items: center;
        gap: 0.25rem;
      }

      .demand-badge {
        font-size: 0.7rem;
        font-weight: 600;
        color: #64748b;
        background-color: #f1f5f9;
        padding: 0.25rem 0.5rem;
        border-radius: 4px;
      }

      /* Report Center Cards */
      .report-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1.25rem;
      }

      .report-card {
        background-color: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        padding: 1.25rem;
        text-align: center;
        display: flex;
        flex-direction: column;
        gap: 1rem;
        align-items: center;
      }

      .report-icon-box {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background-color: rgba(0, 128, 128, 0.06);
        color: #008080;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.4rem;
      }

      /* Right Activity Panel */
      .activity-panel {
        background-color: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 1.5rem 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
        height: fit-content;
      }

      .activity-header h4 {
        font-size: 1.05rem;
        color: #0f172a;
        font-weight: 700;
        border-bottom: 1px solid #cbd5e1;
        padding-bottom: 0.75rem;
        margin-bottom: 1rem;
      }

      .activity-list {
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
      }

      .activity-item {
        display: flex;
        gap: 0.75rem;
        align-items: flex-start;
      }

      .activity-marker {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        margin-top: 0.35rem;
        flex-shrink: 0;
      }

      .marker-new { background-color: #0ea5e9; box-shadow: 0 0 6px #0ea5e9; }
      .marker-approved { background-color: #10b981; box-shadow: 0 0 6px #10b981; }
      .marker-system { background-color: #f59e0b; box-shadow: 0 0 6px #f59e0b; }

      .activity-info {
        display: flex;
        flex-direction: column;
        font-size: 0.85rem;
      }

      .activity-desc {
        color: #0f172a;
        font-weight: 500;
        line-height: 1.4;
      }

      .activity-time {
        font-size: 0.75rem;
        color: #94a3b8;
        margin-top: 0.15rem;
      }
    </style>

    <div class="admin-layout animate-fade-in">
      <!-- Left Sidebar -->
      <aside class="admin-sidebar">
        <div class="admin-sidebar-top">
          <div class="admin-logo-wrapper">
            <img src="/src/assets/emblem.svg" alt="Emblem" style="width: 36px; height: 36px; filter: brightness(0) invert(1);">
            <span class="admin-logo-text">Certi<span>Flow</span></span>
          </div>

          <nav class="admin-sidebar-menu">
            <a class="admin-menu-item active"><i data-lucide="layout-dashboard"></i> Dashboard</a>
            <a class="admin-menu-item"><i data-lucide="folder-open"></i> Applications</a>
            <a class="admin-menu-item"><i data-lucide="users-2"></i> Resource Allocation</a>
            <a class="admin-menu-item"><i data-lucide="line-chart"></i> Demand Prediction</a>
            <a class="admin-menu-item"><i data-lucide="file-spreadsheet"></i> Reports</a>
            <a class="admin-menu-item"><i data-lucide="bell"></i> Alerts</a>
            <a class="admin-menu-item"><i data-lucide="contact-2"></i> Citizens</a>
            <a class="admin-menu-item"><i data-lucide="settings"></i> Settings</a>
          </nav>
        </div>

        <div class="admin-sidebar-bottom">
          <button class="admin-menu-item" id="admin-logout-btn" style="width: 100%; border: none; background: none; text-align: left; color: #ef4444;">
            <i data-lucide="log-out"></i> Logout
          </button>
        </div>
      </aside>

      <!-- Main Workspace -->
      <div class="admin-workspace">
        <!-- Top Navbar -->
        <header class="admin-navbar">
          <div class="navbar-search">
            <i data-lucide="search"></i>
            <input type="text" placeholder="Search applications, citizens, mandals...">
          </div>

          <div class="navbar-actions">
            <span class="date-badge">${formattedDate}</span>
            
            <div class="notification-bell">
              <i data-lucide="bell" style="width: 20px; height: 20px;"></i>
              <span class="bell-badge">3</span>
            </div>

            <div class="profile-info">
              <div class="admin-avatar">KV</div>
              <div class="admin-meta">
                <span class="admin-name">Sri K. Vijay Kumar, IAS</span>
                <span class="admin-role">District Collector & Magistrate</span>
              </div>
            </div>
          </div>
        </header>

        <!-- Workspace Grid -->
        <div class="workspace-grid">
          
          <!-- Left Main Column -->
          <div class="workspace-content">
            
            <!-- Overview KPI Cards -->
            <div class="kpi-grid">
              <div class="kpi-card kpi-total">
                <div class="kpi-info">
                  <span class="kpi-label">Total Applications</span>
                  <span class="kpi-val">14,829</span>
                  <span class="kpi-badge kpi-badge-up"><i data-lucide="trending-up" style="width:10px;"></i> +12% MoM</span>
                </div>
                <div class="kpi-icon-wrapper"><i data-lucide="folders"></i></div>
              </div>

              <div class="kpi-card kpi-approved">
                <div class="kpi-info">
                  <span class="kpi-label">Approved</span>
                  <span class="kpi-val">12,492</span>
                  <span class="kpi-badge kpi-badge-up" style="background-color:rgba(16,185,129,0.1); color:#10b981;">94.2% Rate</span>
                </div>
                <div class="kpi-icon-wrapper"><i data-lucide="check-circle-2"></i></div>
              </div>

              <div class="kpi-card kpi-pending">
                <div class="kpi-info">
                  <span class="kpi-label">Pending Queue</span>
                  <span class="kpi-val">1,894</span>
                  <span class="kpi-badge kpi-badge-warn"><i data-lucide="alert-circle" style="width:10px;"></i> SLA Warning</span>
                </div>
                <div class="kpi-icon-wrapper"><i data-lucide="hourglass"></i></div>
              </div>

              <div class="kpi-card kpi-rejected">
                <div class="kpi-info">
                  <span class="kpi-label">Rejected</span>
                  <span class="kpi-val">443</span>
                  <span class="kpi-badge" style="background-color:rgba(100,116,139,0.1); color:#64748b;">Audited</span>
                </div>
                <div class="kpi-icon-wrapper"><i data-lucide="x-circle"></i></div>
              </div>
            </div>

            <!-- Monitoring Section -->
            <div class="enterprise-card">
              <div class="enterprise-card-header">
                <h3><i data-lucide="activity" style="color: #008080;"></i> Monitoring & Infrastructure Metrics</h3>
              </div>
              <div class="enterprise-card-body">
                <div class="monitoring-grid">
                  
                  <!-- Application Trends Chart -->
                  <div class="mock-chart-container">
                    <h5 style="position:absolute; top:12px; left:16px; font-size:0.85rem; color:#64748b;">Application Volumetric Trends</h5>
                    <!-- Beautiful Mock SVG Graph -->
                    <svg viewBox="0 0 400 150" width="100%" height="80%" style="margin-top: 20px;">
                      <defs>
                        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stop-color="#008080" stop-opacity="0.2"/>
                          <stop offset="100%" stop-color="#008080" stop-opacity="0.0"/>
                        </linearGradient>
                      </defs>
                      <!-- Gridlines -->
                      <line x1="20" y1="10" x2="380" y2="10" stroke="#f1f5f9" stroke-width="1"/>
                      <line x1="20" y1="50" x2="380" y2="50" stroke="#f1f5f9" stroke-width="1"/>
                      <line x1="20" y1="90" x2="380" y2="90" stroke="#f1f5f9" stroke-width="1"/>
                      <line x1="20" y1="130" x2="380" y2="130" stroke="#cbd5e1" stroke-width="1"/>
                      <!-- Area Fill -->
                      <path d="M 20 130 L 20 90 Q 80 40, 140 100 T 260 30 T 380 70 L 380 130 Z" fill="url(#chartGrad)"/>
                      <!-- Line -->
                      <path d="M 20 90 Q 80 40, 140 100 T 260 30 T 380 70" fill="none" stroke="#008080" stroke-width="3"/>
                      <!-- Nodes -->
                      <circle cx="20" cy="90" r="4" fill="#008080"/>
                      <circle cx="140" cy="100" r="4" fill="#008080"/>
                      <circle cx="260" cy="30" r="4" fill="#008080"/>
                      <circle cx="380" cy="70" r="4" fill="#008080"/>
                    </svg>
                  </div>

                  <!-- Type Distribution Placeholder -->
                  <div class="mock-chart-container">
                    <h5 style="position:absolute; top:12px; left:16px; font-size:0.85rem; color:#64748b;">Distribution by Type</h5>
                    <!-- Beautiful Mock Donut Chart SVG -->
                    <svg viewBox="0 0 120 120" width="100%" height="80%">
                      <circle cx="60" cy="60" r="40" fill="none" stroke="#061c33" stroke-width="12" stroke-dasharray="100 250" stroke-dashoffset="0"/>
                      <circle cx="60" cy="60" r="40" fill="none" stroke="#008080" stroke-width="12" stroke-dasharray="80 250" stroke-dashoffset="-100"/>
                      <circle cx="60" cy="60" r="40" fill="none" stroke="#0ea5e9" stroke-width="12" stroke-dasharray="40 250" stroke-dashoffset="-180"/>
                      <circle cx="60" cy="60" r="40" fill="none" stroke="#f59e0b" stroke-width="12" stroke-dasharray="30 250" stroke-dashoffset="-220"/>
                    </svg>
                    <!-- Small Legend -->
                    <div class="flex gap-2" style="font-size:0.65rem; color:#64748b; margin-top:0.25rem;">
                      <span><span style="color:#061c33;">■</span> Income</span>
                      <span><span style="color:#008080;">■</span> Caste</span>
                      <span><span style="color:#0ea5e9;">■</span> Residence</span>
                      <span><span style="color:#f59e0b;">■</span> Birth</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Lower Double Grid: Resource Allocation + Alerts -->
            <div class="resource-alerts-grid">
              
              <!-- Resource Allocation Section -->
              <div class="enterprise-card">
                <div class="enterprise-card-header">
                  <h3><i data-lucide="users-2" style="color:#008080;"></i> Mandal-wise Resource Allocation</h3>
                </div>
                <div class="table-wrapper">
                  <table class="table">
                    <thead>
                      <tr>
                        <th>Mandal</th>
                        <th>Applications</th>
                        <th>Staff Available</th>
                        <th>Workload Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style="font-weight:600;">Visakhapatnam (Urban)</td>
                        <td>4,290</td>
                        <td>12 Officers</td>
                        <td><span class="badge-status badge-rejected"><span></span>Critical Load</span></td>
                      </tr>
                      <tr>
                        <td style="font-weight:600;">Gajuwaka</td>
                        <td>2,840</td>
                        <td>9 Officers</td>
                        <td><span class="badge-status badge-approved"><span></span>Optimal</span></td>
                      </tr>
                      <tr>
                        <td style="font-weight:600;">Pendurthi</td>
                        <td>1,950</td>
                        <td>8 Officers</td>
                        <td><span class="badge-status badge-approved"><span></span>Optimal</span></td>
                      </tr>
                      <tr>
                        <td style="font-weight:600;">Bheemili</td>
                        <td>820</td>
                        <td>5 Officers</td>
                        <td><span class="badge-status badge-pending"><span></span>Under-Utilized</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- Alerts Section -->
              <div class="enterprise-card">
                <div class="enterprise-card-header">
                  <h3><i data-lucide="alert-triangle" style="color:#f59e0b;"></i> Real-time SLA Alerts</h3>
                </div>
                <div class="enterprise-card-body" style="display:flex; flex-direction:column; gap:0.75rem;">
                  <div class="alert-item alert-item-danger" style="margin-bottom:0;">
                    <i data-lucide="alert-circle" class="alert-item-icon"></i>
                    <div class="alert-item-content">
                      <p class="alert-item-title" style="font-size:0.85rem;">High Pending Applications</p>
                      <p class="alert-item-desc">Visakhapatnam Urban queue exceeds SLA thresholds (>1000 items).</p>
                    </div>
                  </div>
                  
                  <div class="alert-item alert-item-warning" style="margin-bottom:0;">
                    <i data-lucide="hourglass" class="alert-item-icon"></i>
                    <div class="alert-item-content">
                      <p class="alert-item-title" style="font-size:0.85rem;">Processing Delay Warning</p>
                      <p class="alert-item-desc">Income Certificate verification average exceeds 48 hours in Gajuwaka.</p>
                    </div>
                  </div>

                  <div class="alert-item alert-item-info" style="margin-bottom:0; border-left-color: #0ea5e9; background-color: rgba(14,165,233,0.05);">
                    <i data-lucide="user-plus" class="alert-item-icon" style="color:#0ea5e9;"></i>
                    <div class="alert-item-content">
                      <p class="alert-item-title" style="font-size:0.85rem; color:#061c33;">Resource Shortage Detected</p>
                      <p class="alert-item-desc">Bheemili node triggers staff shortage based on recent submission spikes.</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <!-- Demand Prediction Section -->
            <div class="enterprise-card">
              <div class="enterprise-card-header">
                <h3><i data-lucide="cpu" style="color: #008080;"></i> AI Workload & Demand Predictions</h3>
              </div>
              <div class="enterprise-card-body">
                <div class="demand-grid">
                  <div class="demand-card">
                    <div class="demand-meta">
                      <h5>Income Certificates</h5>
                      <span class="demand-trend"><i data-lucide="trending-up" style="width:14px;"></i> ↑ 12%</span>
                    </div>
                    <span class="demand-badge">Peak Season</span>
                  </div>

                  <div class="demand-card">
                    <div class="demand-meta">
                      <h5>Residence Certificates</h5>
                      <span class="demand-trend" style="color:#0ea5e9;"><i data-lucide="trending-up" style="width:14px;"></i> ↑ 8%</span>
                    </div>
                    <span class="demand-badge">Normal</span>
                  </div>

                  <div class="demand-card">
                    <div class="demand-meta">
                      <h5>EWS Certificates</h5>
                      <span class="demand-trend"><i data-lucide="trending-up" style="width:14px;"></i> ↑ 15%</span>
                    </div>
                    <span class="demand-badge">Admission Spike</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Recent Applications Table -->
            <div class="enterprise-card">
              <div class="enterprise-card-header">
                <h3><i data-lucide="list" style="color:#008080;"></i> Recent Submissions Log</h3>
              </div>
              <div class="table-wrapper">
                <table class="table">
                  <thead>
                    <tr>
                      <th>Application ID</th>
                      <th>Citizen Name</th>
                      <th>Certificate Type</th>
                      <th>Submission Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style="font-family:monospace; font-weight:700; color:var(--primary-navy);">CF-849201</td>
                      <td>Rahul Sharma</td>
                      <td>Income Certificate</td>
                      <td>2026-06-08</td>
                      <td><span class="badge-status badge-approved"><span></span>Approved</span></td>
                    </tr>
                    <tr>
                      <td style="font-family:monospace; font-weight:700; color:var(--primary-navy);">CF-104928</td>
                      <td>Priya Patel</td>
                      <td>Caste/Community Certificate</td>
                      <td>2026-06-10</td>
                      <td><span class="badge-status badge-approved" style="background-color:rgba(0,128,128,0.1); color:#008080;"><span></span>In Review</span></td>
                    </tr>
                    <tr>
                      <td style="font-family:monospace; font-weight:700; color:var(--primary-navy);">CF-305829</td>
                      <td>Arjun Verma</td>
                      <td>Residence/Domicile Certificate</td>
                      <td>2026-06-11</td>
                      <td><span class="badge-status badge-pending"><span></span>Pending</span></td>
                    </tr>
                    <tr>
                      <td style="font-family:monospace; font-weight:700; color:var(--primary-navy);">CF-720194</td>
                      <td>Meera Nair</td>
                      <td>Birth Certificate</td>
                      <td>2026-06-05</td>
                      <td><span class="badge-status badge-approved"><span></span>Approved</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Report Center -->
            <div class="enterprise-card">
              <div class="enterprise-card-header">
                <h3><i data-lucide="file-text" style="color:#008080;"></i> District Report Center</h3>
              </div>
              <div class="enterprise-card-body">
                <div class="report-grid">
                  <div class="report-card">
                    <div class="report-icon-box"><i data-lucide="file-bar-chart"></i></div>
                    <h4 style="font-size:0.95rem;">Monthly SLA Audit</h4>
                    <p style="font-size:0.75rem; color:#64748b;">Includes regional breakdown & compliance metrics.</p>
                    <button class="btn btn-outline-teal btn-sm" style="width:100%;"><i data-lucide="download" style="width:14px;"></i> Download PDF</button>
                  </div>

                  <div class="report-card">
                    <div class="report-icon-box"><i data-lucide="file-line-chart"></i></div>
                    <h4 style="font-size:0.95rem;">Quarterly Forecast</h4>
                    <p style="font-size:0.75rem; color:#64748b;">AI predictions & workload projection models.</p>
                    <button class="btn btn-outline-teal btn-sm" style="width:100%;"><i data-lucide="download" style="width:14px;"></i> Download PDF</button>
                  </div>

                  <div class="report-card">
                    <div class="report-icon-box"><i data-lucide="file-check-2"></i></div>
                    <h4 style="font-size:0.95rem;">Annual Audit Report</h4>
                    <p style="font-size:0.75rem; color:#64748b;">Platform performance logs & certification counts.</p>
                    <button class="btn btn-outline-teal btn-sm" style="width:100%;"><i data-lucide="download" style="width:14px;"></i> Download PDF</button>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- Right Activity Panel Column -->
          <aside class="activity-panel">
            <div class="activity-header">
              <h4>Live Administrative Log</h4>
            </div>
            
            <div class="activity-list">
              <div class="activity-item">
                <span class="activity-marker marker-new"></span>
                <div class="activity-info">
                  <span class="activity-desc">New Caste Application submitted by Priya Patel.</span>
                  <span class="activity-time">5 minutes ago</span>
                </div>
              </div>

              <div class="activity-item">
                <span class="activity-marker marker-approved"></span>
                <div class="activity-info">
                  <span class="activity-desc">Application <strong>#CF-849201</strong> approved by Collector.</span>
                  <span class="activity-time">12 minutes ago</span>
                </div>
              </div>

              <div class="activity-item">
                <span class="activity-marker marker-system"></span>
                <div class="activity-info">
                  <span class="activity-desc">SLA alert generated for Pendurthi verification queue.</span>
                  <span class="activity-time">1 hour ago</span>
                </div>
              </div>

              <div class="activity-item">
                <span class="activity-marker marker-approved"></span>
                <div class="activity-info">
                  <span class="activity-desc">Auto-backup replica generated on State Data Center.</span>
                  <span class="activity-time">3 hours ago</span>
                </div>
              </div>

              <div class="activity-item">
                <span class="activity-marker marker-new"></span>
                <div class="activity-info">
                  <span class="activity-desc">2 verification officers allocated to Gajuwaka Mandal.</span>
                  <span class="activity-time">5 hours ago</span>
                </div>
              </div>
            </div>
          </aside>

        </div>
      </div>
    </div>
  `;

  // Bind logout action
  document.getElementById('admin-logout-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    onLogout();
  });

  // Reinitialize Lucide Icons
  lucide.createIcons();
}
