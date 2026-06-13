import { getApplications, updateApplicationStatus } from '../utils/db';

export function renderAdminDashboard(container, auth, user, onLogout) {
  let activeTab = 'dashboard'; // 'dashboard', 'applications', 'resources', 'demand', 'reports', 'alerts', 'citizens', 'settings'
  let appSearchQuery = '';
  let appStatusFilter = 'All';
  let appTypeFilter = 'All';
  let selectedApp = null; // for review drawer

  // Chart instances to prevent leaks and overlay bugs
  let trendsChart = null;
  let distChart = null;
  let demandChart = null;

  // Helper: get the actual place (Mandal) of an application
  function getMandalForApp(appId, appsList) {
    const app = appsList.find(a => a.id === appId);
    return app ? (app.place || 'Unknown') : 'Unknown';
  }

  // Initialize Mandal Staff dynamically based on unique places in applications
  function getMandalStaff(appsList) {
    const stored = localStorage.getItem('certiflow_mandal_staff');
    let staffList = stored ? JSON.parse(stored) : [];

    // Extract unique places from applications
    const places = [...new Set(appsList.map(a => a.place || 'Unknown'))].filter(Boolean);

    // Ensure every place has a staff entry (seed with 5 staff officers by default)
    places.forEach(placeName => {
      if (!staffList.some(m => m.name === placeName)) {
        staffList.push({ name: placeName, staff: 5 });
      }
    });

    // Save back to keep updated
    localStorage.setItem('certiflow_mandal_staff', JSON.stringify(staffList));
    return staffList;
  }

  function saveMandalStaff(staff) {
    localStorage.setItem('certiflow_mandal_staff', JSON.stringify(staff));
  }

  function render() {
    const apps = getApplications();
    const mandalStaff = getMandalStaff(apps);

    // Reset applications count per Mandal
    mandalStaff.forEach(m => m.applications = 0);
    apps.forEach(app => {
      const mandalName = app.place || 'Unknown';
      const mandal = mandalStaff.find(m => m.name === mandalName);
      if (mandal) mandal.applications++;
    });
    saveMandalStaff(mandalStaff);

    // Compute dynamic KPIs
    const totalCount = apps.length;
    const approvedCount = apps.filter(a => a.status === 'Approved').length;
    const pendingCount = apps.filter(a => a.status === 'Pending').length;
    const rejectedCount = apps.filter(a => a.status === 'Rejected').length;
    const approvalRate = totalCount > 0 ? ((approvedCount / totalCount) * 100).toFixed(1) : '0';

    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = new Date().toLocaleDateString('en-US', options);

    // Render layout structure
    container.innerHTML = `
      <style>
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
          background: none;
          border: none;
          width: 100%;
          text-align: left;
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
          position: relative;
        }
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
        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          margin-left: auto;
        }
        .date-badge {
          font-size: 0.85rem;
          color: #64748b;
          font-weight: 500;
          background-color: #f1f5f9;
          padding: 0.4rem 0.75rem;
          border-radius: 6px;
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
        .workspace-content {
          padding: 2rem 2.5rem;
          display: flex;
          flex-direction: column;
          gap: 2rem;
          flex-grow: 1;
        }
        .enterprise-card {
          background-color: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          box-shadow: var(--shadow-sm);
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
          margin: 0;
        }
        .enterprise-card-body {
          padding: 1.5rem;
        }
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
          cursor: pointer;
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
        
        .monitoring-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
        }
        @media (max-width: 1024px) {
          .monitoring-grid {
            grid-template-columns: 1fr;
          }
        }
        .chart-container {
          background-color: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          padding: 1.25rem;
          height: 380px;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        .table-wrapper {
          overflow-x: auto;
          width: 100%;
        }
        .table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }
        .table th {
          background-color: #f8fafc;
          border-bottom: 2px solid #e2e8f0;
          padding: 0.75rem 1rem;
          font-weight: 600;
          font-size: 0.85rem;
          color: #64748b;
        }
        .table td {
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #e2e8f0;
          font-size: 0.9rem;
          color: #334155;
          vertical-align: middle;
        }
        .table tbody tr:hover {
          background-color: #f1f5f9;
        }
        .badge-status {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.75rem;
          font-weight: 700;
          padding: 0.2rem 0.6rem;
          border-radius: 50px;
        }
        .badge-approved { background-color: rgba(16, 185, 129, 0.1); color: #10b981; }
        .badge-approved span { width: 6px; height: 6px; border-radius: 50%; background-color: #10b981; }
        .badge-pending { background-color: rgba(245, 158, 11, 0.1); color: #f59e0b; }
        .badge-pending span { width: 6px; height: 6px; border-radius: 50%; background-color: #f59e0b; }
        .badge-rejected { background-color: rgba(239, 68, 68, 0.1); color: #ef4444; }
        .badge-rejected span { width: 6px; height: 6px; border-radius: 50%; background-color: #ef4444; }

        /* Review side-drawer */
        .drawer-overlay {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          left: 0;
          background: rgba(15, 23, 42, 0.4);
          z-index: 100;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.3s ease;
        }
        .drawer-overlay.open {
          opacity: 1;
          pointer-events: auto;
        }
        .drawer-body {
          position: fixed;
          top: 0;
          right: -550px;
          bottom: 0;
          width: 500px;
          background-color: #ffffff;
          box-shadow: -10px 0 30px rgba(0, 0, 0, 0.15);
          z-index: 101;
          padding: 2.5rem 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          overflow-y: auto;
          transition: right 0.3s ease;
        }
        .drawer-body.open {
          right: 0;
        }
        .drawer-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 1rem;
        }
        .drawer-header h3 {
          font-size: 1.25rem;
          margin: 0;
        }
        .drawer-close {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #94a3b8;
        }
        .drawer-close:hover {
          color: #0f172a;
        }
        .timeline-step {
          display: flex;
          gap: 1rem;
          position: relative;
          padding-bottom: 1rem;
        }
        .timeline-step:not(:last-child)::before {
          content: '';
          position: absolute;
          left: 9px;
          top: 20px;
          bottom: 0;
          width: 2px;
          background-color: #cbd5e1;
        }
        .timeline-step.completed:not(:last-child)::before {
          background-color: #10b981;
        }
        .timeline-dot {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background-color: #cbd5e1;
          border: 4px solid #ffffff;
          outline: 1px solid #cbd5e1;
          z-index: 1;
        }
        .timeline-step.completed .timeline-dot {
          background-color: #10b981;
          outline-color: #10b981;
        }
        .timeline-info {
          display: flex;
          flex-direction: column;
          font-size: 0.85rem;
        }
        .timeline-title {
          font-weight: 600;
          color: #0f172a;
        }
        .timeline-date {
          color: #64748b;
          font-size: 0.75rem;
        }

        /* Dashboards Specifics Grid */
        .workspace-grid-overview {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 2rem;
        }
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
          margin-top: 0;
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
        .marker-rejected { background-color: #ef4444; box-shadow: 0 0 6px #ef4444; }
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

        /* Filters Group */
        .filters-bar {
          display: flex;
          gap: 1rem;
          align-items: center;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }
        .filter-input {
          padding: 0.5rem 0.75rem;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          font-size: 0.85rem;
          outline: none;
          transition: border-color 0.2s;
        }
        .filter-input:focus {
          border-color: #008080;
        }
        .search-field {
          flex-grow: 1;
          min-width: 240px;
        }

        /* Resources layout */
        .staff-count-input {
          width: 70px;
          padding: 0.35rem 0.5rem;
          border: 1px solid #cbd5e1;
          border-radius: 4px;
          font-size: 0.85rem;
          font-weight: 600;
          text-align: center;
        }
        .staff-edit-btn {
          padding: 0.35rem 0.5rem;
          background-color: #f1f5f9;
          border: 1px solid #cbd5e1;
          border-radius: 4px;
          cursor: pointer;
          transition: background-color 0.15s;
        }
        .staff-edit-btn:hover {
          background-color: #e2e8f0;
        }

        /* Demand section */
        .demand-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          margin-top: 1.5rem;
        }
        .demand-card {
          background-color: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 1.25rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .demand-meta h5 {
          font-size: 0.9rem;
          color: #0f172a;
          margin: 0 0 0.25rem 0;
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

        /* Toast styling */
        .toast-notification {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          background-color: #061c33;
          color: #ffffff;
          padding: 1rem 1.5rem;
          border-radius: 8px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.2);
          z-index: 1000;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          border-left: 4px solid #10b981;
          opacity: 0;
          transform: translateY(20px);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          pointer-events: none;
        }
        .toast-notification.show {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }

        /* Custom reports page grid */
        .report-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
        }
        .report-card {
          background-color: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 1.5rem;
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

        /* Alerts page */
        .alert-card-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
        }
        .alert-card-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.25rem 1.5rem;
          background-color: #ffffff;
          border: 1px solid #e2e8f0;
          border-left: 5px solid #ef4444;
          border-radius: 8px;
          box-shadow: var(--shadow-sm);
        }
        .alert-card-item.resolved {
          border-left-color: #10b981;
          opacity: 0.85;
        }
        .alert-card-content {
          display: flex;
          gap: 1rem;
          align-items: center;
        }
        .alert-card-icon-box {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          background-color: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }
        .alert-card-item.resolved .alert-card-icon-box {
          background-color: rgba(16, 185, 129, 0.1);
          color: #10b981;
        }
        .alert-card-details h4 {
          font-size: 0.95rem;
          margin: 0 0 0.15rem 0;
          color: #0f172a;
        }
        .alert-card-details p {
          font-size: 0.8rem;
          color: #64748b;
          margin: 0;
        }
      </style>

      <div class="admin-layout animate-fade-in">
        <!-- Sidebar Menu -->
        <aside class="admin-sidebar">
          <div class="admin-sidebar-top">
            <div class="admin-logo-wrapper">
              <img src="/src/assets/emblem.svg" alt="Emblem" style="width: 36px; height: 36px; filter: brightness(0) invert(1);">
              <span class="admin-logo-text">Certi<span>Flow</span></span>
            </div>

            <nav class="admin-sidebar-menu">
              <button class="admin-menu-item ${activeTab === 'dashboard' ? 'active' : ''}" data-tab="dashboard">
                <i data-lucide="layout-dashboard"></i> Dashboard
              </button>
              <button class="admin-menu-item ${activeTab === 'applications' ? 'active' : ''}" data-tab="applications">
                <i data-lucide="folder-open"></i> Applications
              </button>
              <button class="admin-menu-item ${activeTab === 'resources' ? 'active' : ''}" data-tab="resources">
                <i data-lucide="users-2"></i> Resource Allocation
              </button>
              <button class="admin-menu-item ${activeTab === 'demand' ? 'active' : ''}" data-tab="demand">
                <i data-lucide="line-chart"></i> Demand Prediction
              </button>
              <button class="admin-menu-item ${activeTab === 'reports' ? 'active' : ''}" data-tab="reports">
                <i data-lucide="file-spreadsheet"></i> Reports
              </button>
              <button class="admin-menu-item ${activeTab === 'alerts' ? 'active' : ''}" data-tab="alerts">
                <i data-lucide="bell"></i> Alerts ${getAlertCount(mandalStaff) > 0 ? `<span class="bell-badge" style="position:static; margin-left:0.5rem; display:inline-flex; border:none; width:20px; height:20px; align-items:center; justify-content:center; background-color:#ef4444; color:#ffffff; border-radius:50%; font-size:0.75rem;">${getAlertCount(mandalStaff)}</span>` : ''}
              </button>
              <button class="admin-menu-item ${activeTab === 'citizens' ? 'active' : ''}" data-tab="citizens">
                <i data-lucide="contact-2"></i> Citizens
              </button>
              <button class="admin-menu-item ${activeTab === 'settings' ? 'active' : ''}" data-tab="settings">
                <i data-lucide="settings"></i> Settings
              </button>
            </nav>
          </div>

          <div class="admin-sidebar-bottom">
            <button class="admin-menu-item" id="admin-logout-btn" style="color: #ef4444;">
              <i data-lucide="log-out"></i> Logout
            </button>
          </div>
        </aside>

        <!-- Main Workspace -->
        <div class="admin-workspace">
          <!-- Top Navbar -->
          <header class="admin-navbar">
            <div class="navbar-actions">
              <span class="date-badge">${formattedDate}</span>
              
              <div class="profile-info">
                <div class="admin-avatar">KV</div>
                <div class="admin-meta">
                  <span class="admin-name">Sri K. Vijay Kumar, IAS</span>
                  <span class="admin-role">District Collector & Magistrate</span>
                </div>
              </div>
            </div>
          </header>

          <!-- Workspace Content -->
          <div class="workspace-content">
            ${renderTabContent(apps, totalCount, approvedCount, pendingCount, rejectedCount, approvalRate, mandalStaff)}
          </div>
        </div>
      </div>

      <!-- Application Review Detail Drawer -->
      <div class="drawer-overlay" id="review-drawer-overlay"></div>
      <div class="drawer-body" id="review-drawer-body">
        ${renderReviewDrawerContent()}
      </div>

      <!-- Toast Notification Alert -->
      <div id="admin-toast-alert" class="toast-notification">
        <i data-lucide="check-circle" style="color: #10b981; width:20px; height:20px;"></i>
        <span id="toast-message">Configuration saved successfully!</span>
      </div>
    `;

    // Reinitialize Lucide Icons and bind click behaviors
    lucide.createIcons();
    bindEvents();
    initCharts(apps, mandalStaff);
  }

  // Count active workload SLA alerts based on Mandal Critical workloads
  function getAlertCount(mandalStaff) {
    let count = 0;
    mandalStaff.forEach(m => {
      const workloadRatio = m.staff > 0 ? (m.applications / m.staff) : 0;
      if (workloadRatio > 1.5) {
        count++;
      }
    });
    return count;
  }

  // Switch view content dynamically
  function renderTabContent(apps, total, approved, pending, rejected, approvalRate, mandalStaff) {
    if (activeTab === 'dashboard') {
      // OVERVIEW DASHBOARD VIEW
      return `
        <!-- Overview KPI Cards -->
        <div class="kpi-grid">
          <div class="kpi-card kpi-total">
            <div class="kpi-info">
              <span class="kpi-label">Total Applications</span>
              <span class="kpi-val">${total}</span>
              <span class="kpi-badge kpi-badge-up"><i data-lucide="trending-up" style="width:10px;"></i> Live Sync</span>
            </div>
            <div class="kpi-icon-wrapper"><i data-lucide="folders"></i></div>
          </div>

          <div class="kpi-card kpi-approved">
            <div class="kpi-info">
              <span class="kpi-label">Approved</span>
              <span class="kpi-val">${approved}</span>
              <span class="kpi-badge kpi-badge-up">${approvalRate}% Rate</span>
            </div>
            <div class="kpi-icon-wrapper"><i data-lucide="check-circle-2"></i></div>
          </div>

          <div class="kpi-card kpi-pending">
            <div class="kpi-info">
              <span class="kpi-label">Pending Queue</span>
              <span class="kpi-val">${pending}</span>
              <span class="kpi-badge kpi-badge-warn"><i data-lucide="alert-circle" style="width:10px;"></i> Under SLA</span>
            </div>
            <div class="kpi-icon-wrapper"><i data-lucide="hourglass"></i></div>
          </div>

          <div class="kpi-card kpi-rejected">
            <div class="kpi-info">
              <span class="kpi-label">Rejected</span>
              <span class="kpi-val">${rejected}</span>
              <span class="kpi-badge" style="background-color:rgba(100,116,139,0.1); color:#64748b;">Audited</span>
            </div>
            <div class="kpi-icon-wrapper"><i data-lucide="x-circle"></i></div>
          </div>
        </div>

        <!-- Monitoring Section -->
        <div class="enterprise-card">
          <div class="enterprise-card-header">
            <h3><i data-lucide="bar-chart-3" style="color: #008080;"></i> District Certificate Analytics</h3>
          </div>
          <div class="enterprise-card-body">
            <div class="monitoring-grid">
              <!-- Status Breakdown by Type -->
              <div class="chart-container">
                <h5 style="font-size:0.85rem; color:#64748b; margin-top:0; margin-bottom:1rem;">Application Status Breakdown by Type</h5>
                <div style="flex-grow: 1; min-height: 0; position: relative; width: 100%;">
                  <canvas id="adminStatusBreakdownChart"></canvas>
                </div>
              </div>

              <!-- Top Regions by Volume -->
              <div class="chart-container">
                <h5 style="font-size:0.85rem; color:#64748b; margin-top:0; margin-bottom:1rem;">Top Regional Volume (Mandals)</h5>
                <div style="flex-grow: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; width: 100%; padding-right: 4px;">
                  <div style="height: 300px; position: relative; width: 100%;">
                    <canvas id="adminTopRegionsChart"></canvas>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="workspace-grid-overview">
          <!-- Recent Applications Table -->
          <div class="enterprise-card">
            <div class="enterprise-card-header">
              <h3><i data-lucide="list" style="color:#008080;"></i> Recent Submissions Log</h3>
              <button class="btn btn-outline-teal btn-sm" id="btn-dashboard-view-all">View All</button>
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
                  ${apps.slice(-4).reverse().map(app => `
                    <tr class="app-row-clickable" data-id="${app.id}" style="cursor:pointer;">
                      <td style="font-family:monospace; font-weight:700; color:#061c33;">${app.id}</td>
                      <td>${app.applicantName}</td>
                      <td>${app.certificateType}</td>
                      <td>${app.dateSubmitted}</td>
                      <td>
                        <span class="badge-status ${app.status === 'Approved' ? 'badge-approved' : app.status === 'Rejected' ? 'badge-rejected' : 'badge-pending'}">
                          <span></span>${app.status}
                        </span>
                        ${app.status === 'Rejected' && app.remarks ? `
                          <div style="font-size:0.725rem; color:#ef4444; font-weight:500; margin-top:0.2rem; max-width:120px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${app.remarks}">Reason: ${app.remarks}</div>
                        ` : ''}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Sibling Column on Right: Administrative Log -->
          <aside class="activity-panel">
            <div class="activity-header">
              <h4>Live Administrative Log</h4>
            </div>
            <div class="activity-list">
              ${apps.slice().reverse().slice(0, 5).map(app => {
                let markerClass = 'marker-system';
                let actionStr = `Application #${app.id} is in status ${app.status}`;
                if (app.status === 'Approved') {
                  markerClass = 'marker-approved';
                  actionStr = `Application <strong>#${app.id}</strong> approved by Collector.`;
                } else if (app.status === 'Rejected') {
                  markerClass = 'marker-rejected';
                  actionStr = `Application <strong>#${app.id}</strong> rejected due to inspection check.`;
                } else {
                  markerClass = 'marker-new';
                  actionStr = `New application submitted by ${app.applicantName}.`;
                }
                return `
                  <div class="activity-item">
                    <span class="activity-marker ${markerClass}"></span>
                    <div class="activity-info">
                      <span class="activity-desc">${actionStr}</span>
                      <span class="activity-time">${app.dateSubmitted}</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </aside>
        </div>
      `;
    } else if (activeTab === 'applications') {
      // APPLICATIONS MANAGER VIEW
      const filteredApps = apps.filter(app => {
        const matchesSearch = app.id.toLowerCase().includes(appSearchQuery.toLowerCase()) || 
                              app.applicantName.toLowerCase().includes(appSearchQuery.toLowerCase());
        const matchesStatus = appStatusFilter === 'All' || app.status === appStatusFilter;
        const matchesType = appTypeFilter === 'All' || app.certificateType === appTypeFilter;
        return matchesSearch && matchesStatus && matchesType;
      });

      return `
        <div class="enterprise-card animate-fade-in">
          <div class="enterprise-card-header">
            <h3><i data-lucide="folder-open" style="color:#008080;"></i> Central Application Registrar</h3>
          </div>
          <div class="enterprise-card-body">
            <!-- Filter Bar -->
            <div class="filters-bar">
              <input type="text" class="filter-input search-field" id="app-search-input" placeholder="Search by Applicant Name or Reference ID..." value="${appSearchQuery}">
              
              <select class="filter-input" id="app-status-select">
                <option value="All" ${appStatusFilter === 'All' ? 'selected' : ''}>All Statuses</option>
                <option value="Pending" ${appStatusFilter === 'Pending' ? 'selected' : ''}>Pending</option>
                <option value="Under Review" ${appStatusFilter === 'Under Review' ? 'selected' : ''}>Under Review</option>
                <option value="Approved" ${appStatusFilter === 'Approved' ? 'selected' : ''}>Approved</option>
                <option value="Rejected" ${appStatusFilter === 'Rejected' ? 'selected' : ''}>Rejected</option>
              </select>

              <select class="filter-input" id="app-type-select">
                <option value="All" ${appTypeFilter === 'All' ? 'selected' : ''}>All Types</option>
                <option value="Income Certificate" ${appTypeFilter === 'Income Certificate' ? 'selected' : ''}>Income Certificate</option>
                <option value="Caste Certificate" ${appTypeFilter === 'Caste Certificate' ? 'selected' : ''}>Caste Certificate</option>
                <option value="Residence Certificate" ${appTypeFilter === 'Residence Certificate' ? 'selected' : ''}>Residence Certificate</option>
                <option value="Birth Certificate" ${appTypeFilter === 'Birth Certificate' ? 'selected' : ''}>Birth Certificate</option>
              </select>
            </div>

            <div class="table-wrapper">
              <table class="table">
                <thead>
                  <tr>
                    <th>Application ID</th>
                    <th>Citizen Name</th>
                    <th>Certificate Type</th>
                    <th>Mandal Region</th>
                    <th>Submission Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredApps.length === 0 ? `
                    <tr>
                      <td colspan="7" style="text-align:center; padding: 3rem; color: #64748b;">
                        <i data-lucide="inbox" style="width: 40px; height: 40px; margin-bottom: 0.5rem; display:inline-block;"></i>
                        <p>No matching applications found in our registry database.</p>
                      </td>
                    </tr>
                  ` : filteredApps.map(app => `
                    <tr class="app-row-clickable" data-id="${app.id}" style="cursor:pointer;">
                      <td style="font-family:monospace; font-weight:700; color:#061c33;">${app.id}</td>
                      <td style="font-weight:600;">${app.applicantName}</td>
                      <td>${app.certificateType}</td>
                      <td>${getMandalForApp(app.id, apps)}</td>
                      <td>${app.dateSubmitted}</td>
                      <td>
                        <span class="badge-status ${app.status === 'Approved' ? 'badge-approved' : app.status === 'Rejected' ? 'badge-rejected' : 'badge-pending'}">
                          <span></span>${app.status}
                        </span>
                        ${app.status === 'Rejected' && app.remarks ? `
                          <div style="font-size:0.75rem; color:#ef4444; font-weight:500; margin-top:0.2rem; max-width:180px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${app.remarks}">Reason: ${app.remarks}</div>
                        ` : ''}
                      </td>
                      <td>
                        <button class="btn btn-outline-teal btn-sm btn-review-app" data-id="${app.id}">Review</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'resources') {
      // RESOURCE ALLOCATION VIEW
      return `
        <div class="enterprise-card">
          <div class="enterprise-card-header">
            <h3><i data-lucide="users-2" style="color:#008080;"></i> Mandal-wise Resource Allocation</h3>
          </div>
          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>Mandal Region</th>
                  <th>Applications Received</th>
                  <th>Staff Available</th>
                  <th>Workload Ratio</th>
                  <th>Status Warning</th>
                  <th>Operations</th>
                </tr>
              </thead>
              <tbody>
                ${mandalStaff.map(m => {
                  const ratio = m.staff > 0 ? (m.applications / m.staff).toFixed(2) : 'N/A';
                  let statusBadge = '<span class="badge-status badge-approved"><span></span>Optimal</span>';
                  if (m.staff === 0 || ratio > 1.5) {
                    statusBadge = '<span class="badge-status badge-rejected"><span></span>Critical Load</span>';
                  } else if (ratio < 0.5) {
                    statusBadge = '<span class="badge-status badge-pending" style="background-color:rgba(14,165,233,0.1); color:#0ea5e9;"><span></span>Under-Utilized</span>';
                  }
                  return `
                    <tr>
                      <td style="font-weight:700;">${m.name}</td>
                      <td style="font-weight:600; text-align:center;">${m.applications}</td>
                      <td>
                        <div style="display:flex; align-items:center; gap:0.5rem;">
                          <button class="staff-edit-btn btn-staff-dec" data-mandal="${m.name}">-</button>
                          <input type="text" class="staff-count-input" value="${m.staff}" disabled>
                          <button class="staff-edit-btn btn-staff-inc" data-mandal="${m.name}">+</button>
                        </div>
                      </td>
                      <td style="font-family:monospace; font-weight:700; text-align:center;">${ratio}</td>
                      <td>${statusBadge}</td>
                      <td>
                        <button class="btn btn-outline-teal btn-sm btn-reallocate-optim" data-mandal="${m.name}">Optimize Allocation</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="enterprise-card">
          <div class="enterprise-card-header">
            <h3><i data-lucide="shield-alert" style="color: #008080;"></i> Staff Allocation Smart Guideline</h3>
          </div>
          <div class="enterprise-card-body" style="color: #64748b; font-size: 0.9rem; line-height:1.6;">
            <p>Ensure that the **Workload Ratio** (Applications Received / Staff Available) remains **below 1.5** for all regions.</p>
            <p style="margin-top: 0.5rem;">• Critical loads (>1.5 ratio) trigger automated alerts and warnings for processing delay.</p>
            <p>• Staff numbers can be reallocated dynamically based on the current volumetric demands from residents.</p>
          </div>
        </div>
      `;
    } else if (activeTab === 'demand') {
      // DEMAND PREDICTION VIEW
      return `
        <div class="enterprise-card">
          <div class="enterprise-card-header">
            <h3><i data-lucide="line-chart" style="color:#008080;"></i> AI Workload & Demand Forecast</h3>
          </div>
          <div class="enterprise-card-body" style="display:flex; flex-direction:column; gap:1.5rem;">
            <div style="height:350px; position:relative;">
              <canvas id="demandForecastChart"></canvas>
            </div>
            
            <div class="demand-grid">
              <div class="demand-card">
                <div class="demand-meta">
                  <h5>Income Certificates</h5>
                  <span class="demand-trend"><i data-lucide="trending-up" style="width:14px;"></i> ↑ 12% Project</span>
                </div>
                <span class="demand-badge">Admission Spike</span>
              </div>

              <div class="demand-card">
                <div class="demand-meta">
                  <h5>Residence Certificates</h5>
                  <span class="demand-trend" style="color:#0ea5e9;"><i data-lucide="trending-up" style="width:14px;"></i> ↑ 4% Normal</span>
                </div>
                <span class="demand-badge">Steady</span>
              </div>

              <div class="demand-card">
                <div class="demand-meta">
                  <h5>Caste/Birth Certificates</h5>
                  <span class="demand-trend"><i data-lucide="trending-up" style="width:14px;"></i> ↑ 18% Spike</span>
                </div>
                <span class="demand-badge">Admission Peak</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'reports') {
      // REPORTS VIEW
      return `
        <div class="enterprise-card animate-fade-in">
          <div class="enterprise-card-header">
            <h3><i data-lucide="file-spreadsheet" style="color:#008080;"></i> Administrative Reports & Data Exports</h3>
          </div>
          <div class="enterprise-card-body">
            <p style="color: #64748b; font-size: 0.95rem; margin-bottom: 2rem;">Export system records, workload audits, and verification logs. System backups are compiled hourly into download-ready spreadsheets.</p>
            
            <div class="report-grid">
              <div class="report-card">
                <div class="report-icon-box"><i data-lucide="database"></i></div>
                <h4 style="font-size:0.95rem; margin:0.25rem 0 0.5rem 0;">Full Database Export</h4>
                <p style="font-size:0.75rem; color:#64748b; margin-bottom: 1.5rem;">Includes all certificate applications details as a CSV spreadsheet.</p>
                <button class="btn btn-teal btn-sm" id="btn-export-database" style="width:100%;"><i data-lucide="download" style="width:14px;"></i> Export CSV</button>
              </div>

              <div class="report-card">
                <div class="report-icon-box"><i data-lucide="file-bar-chart"></i></div>
                <h4 style="font-size:0.95rem; margin:0.25rem 0 0.5rem 0;">Monthly SLA Audit</h4>
                <p style="font-size:0.75rem; color:#64748b; margin-bottom: 1.5rem;">Includes regional breakdown & mandal compliance metrics.</p>
                <button class="btn btn-outline-teal btn-sm btn-download-template" data-name="Monthly_SLA_Audit" style="width:100%;"><i data-lucide="download" style="width:14px;"></i> Download Audit</button>
              </div>

              <div class="report-card">
                <div class="report-icon-box"><i data-lucide="file-check-2"></i></div>
                <h4 style="font-size:0.95rem; margin:0.25rem 0 0.5rem 0;">Annual Audit Report</h4>
                <p style="font-size:0.75rem; color:#64748b; margin-bottom: 1.5rem;">Platform performance logs & consolidated certification counts.</p>
                <button class="btn btn-outline-teal btn-sm btn-download-template" data-name="Annual_Performance_Audit" style="width:100%;"><i data-lucide="download" style="width:14px;"></i> Download Report</button>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'alerts') {
      // ALERTS VIEW
      const alerts = [];
      mandalStaff.forEach(m => {
        const workloadRatio = m.staff > 0 ? (m.applications / m.staff) : 0;
        if (workloadRatio > 1.5) {
          alerts.push({
            mandal: m.name,
            ratio: workloadRatio.toFixed(2),
            desc: `High Volume Load detected. Overload warning triggered for ${m.name}. Staff queue backlog is growing.`,
            type: 'Critical Load'
          });
        }
      });

      return `
        <div class="enterprise-card">
          <div class="enterprise-card-header">
            <h3><i data-lucide="bell-ring" style="color:#ef4444;"></i> Live SLA Warnings & Escalation Alerts</h3>
          </div>
          <div class="enterprise-card-body">
            <div class="alert-card-grid">
              ${alerts.length === 0 ? `
                <div style="text-align:center; padding:3rem; color:#64748b;">
                  <i data-lucide="shield-check" style="width:40px; height:40px; color:#10b981; margin-bottom:0.5rem; display:inline-block;"></i>
                  <p>All regional systems are operating within normal parameters. No active alerts.</p>
                </div>
              ` : alerts.map(alert => `
                <div class="alert-card-item">
                  <div class="alert-card-content">
                    <div class="alert-card-icon-box"><i data-lucide="alert-triangle"></i></div>
                    <div class="alert-card-details">
                      <h4>SLA Breach Alert: ${alert.type}</h4>
                      <p>${alert.desc}</p>
                      <p style="font-weight:700; margin-top:0.25rem; color:#ef4444;">Workload Ratio: ${alert.ratio} applications per officer</p>
                    </div>
                  </div>
                  <button class="btn btn-teal btn-sm btn-dispatch-support" data-mandal="${alert.mandal}">Dispatch Staff (+2)</button>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'citizens') {
      // CITIZENS VIEW
      // Extract unique applicant details
      const uniqueCitizens = [];
      const emailsSeen = new Set();
      apps.forEach(app => {
        if (!emailsSeen.has(app.applicantEmail.toLowerCase())) {
          emailsSeen.add(app.applicantEmail.toLowerCase());
          const userApps = apps.filter(a => a.applicantEmail.toLowerCase() === app.applicantEmail.toLowerCase());
          const approved = userApps.filter(a => a.status === 'Approved').length;
          const rate = userApps.length > 0 ? ((approved / userApps.length) * 100).toFixed(0) : '0';
          uniqueCitizens.push({
            name: app.applicantName,
            email: app.applicantEmail,
            count: userApps.length,
            successRate: rate
          });
        }
      });

      return `
        <div class="enterprise-card animate-fade-in">
          <div class="enterprise-card-header">
            <h3><i data-lucide="contact-2" style="color:#008080;"></i> Registered Citizen Directory</h3>
          </div>
          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>Citizen Name</th>
                  <th>Email Address</th>
                  <th>Applications Count</th>
                  <th>SLA Resolution Rate</th>
                  <th>Registry Status</th>
                </tr>
              </thead>
              <tbody>
                ${uniqueCitizens.map(cit => `
                  <tr>
                    <td style="font-weight:700;">${cit.name}</td>
                    <td style="font-family:monospace;">${cit.email}</td>
                    <td style="text-align:center; font-weight:600;">${cit.count}</td>
                    <td style="text-align:center; font-weight:700; color:#008080;">${cit.successRate}%</td>
                    <td><span class="badge-status badge-approved"><span></span>Active</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (activeTab === 'settings') {
      // SETTINGS VIEW
      return `
        <div class="enterprise-card animate-fade-in" style="max-width: 600px;">
          <div class="enterprise-card-header">
            <h3><i data-lucide="settings" style="color:#008080;"></i> Platform Configuration Settings</h3>
          </div>
          <div class="enterprise-card-body">
            <form id="admin-settings-form">
              <div class="form-group">
                <label class="form-label">Default SLA Resolution Threshold (Hours)</label>
                <input type="number" class="filter-input" style="width:100%; padding:0.65rem;" value="48" required>
              </div>

              <div class="form-group">
                <label class="form-label">Automatic Database Backup Frequency (Hours)</label>
                <select class="filter-input" style="width:100%; padding:0.65rem;">
                  <option value="6">Every 6 Hours</option>
                  <option value="12">Every 12 Hours</option>
                  <option value="24" selected>Every 24 Hours</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">System Notification Trigger Threshold</label>
                <input type="number" class="filter-input" style="width:100%; padding:0.65rem;" value="1000" required>
              </div>

              <button type="submit" class="btn btn-teal" style="width:100%; margin-top: 1rem;"><i data-lucide="save"></i> Save Settings Configuration</button>
            </form>
          </div>
        </div>
      `;
    }
  }

  // Render review drawer inner body HTML
  function renderReviewDrawerContent() {
    if (!selectedApp) {
      return `
        <div style="text-align:center; padding:4rem 0; color:#94a3b8;">
          <i data-lucide="folder-search" style="width:48px; height:48px; margin-bottom:1rem; display:inline-block;"></i>
          <p>Select an application to review details.</p>
        </div>
      `;
    }

    const apps = getApplications();
    const appMandal = getMandalForApp(selectedApp.id, apps);
    let completedCount = 0;
    if (selectedApp.status === 'Approved') {
      completedCount = 4;
    } else if (selectedApp.status === 'Rejected') {
      completedCount = 1;
    } else if (selectedApp.status === 'Under Review') {
      completedCount = 3;
    } else {
      completedCount = 2;
    }

    const statusColor = selectedApp.status === 'Approved' ? '#10b981'
      : selectedApp.status === 'Rejected' ? '#ef4444'
      : selectedApp.status === 'Under Review' ? '#0ea5e9'
      : '#f59e0b';

    return `
      <div class="drawer-header">
        <h3>Application Review</h3>
        <button class="drawer-close" id="btn-close-drawer">&times;</button>
      </div>

      ${selectedApp.status === 'Rejected' ? `
        <div style="background-color: rgba(239,68,68,0.08); border-left: 4px solid #ef4444; padding: 1rem; border-radius: 6px; display:flex; flex-direction:column; gap:0.25rem;">
          <span style="font-size:0.75rem; text-transform:uppercase; color:#ef4444; font-weight:700; display:flex; align-items:center; gap:0.35rem;">
            <i data-lucide="x-circle" style="width:14px; height:14px;"></i> Rejection Reason
          </span>
          <p style="margin:0; font-size:0.85rem; color:#b91c1c; font-weight:500;">${selectedApp.remarks || 'No official remarks provided.'}</p>
        </div>
      ` : ''}

      <!-- Application Raw Data Card -->
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; overflow:hidden;">
        <div style="background:#061c33; padding:0.75rem 1rem; display:flex; align-items:center; justify-content:space-between;">
          <span style="font-family:monospace; font-size:0.9rem; font-weight:700; color:#ffffff; letter-spacing:0.5px;">${selectedApp.id}</span>
          <span style="font-size:0.72rem; font-weight:700; padding:0.2rem 0.65rem; border-radius:50px; background:${statusColor}20; color:${statusColor}; border:1px solid ${statusColor}40;">${selectedApp.status}</span>
        </div>
        <div style="padding:1rem; display:flex; flex-direction:column; gap:0.65rem;">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
            <div>
              <div style="font-size:0.7rem; text-transform:uppercase; color:#94a3b8; font-weight:700; margin-bottom:0.15rem;">Applicant Name</div>
              <div style="font-size:0.9rem; font-weight:700; color:#061c33;">${selectedApp.applicantName}</div>
            </div>
            <div>
              <div style="font-size:0.7rem; text-transform:uppercase; color:#94a3b8; font-weight:700; margin-bottom:0.15rem;">Certificate Type</div>
              <div style="font-size:0.9rem; font-weight:600; color:#0ea5e9;">${selectedApp.certificateType}</div>
            </div>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
            <div>
              <div style="font-size:0.7rem; text-transform:uppercase; color:#94a3b8; font-weight:700; margin-bottom:0.15rem;">Email Address</div>
              <div style="font-size:0.82rem; color:#334155; word-break:break-all;">${selectedApp.applicantEmail}</div>
            </div>
            <div>
              <div style="font-size:0.7rem; text-transform:uppercase; color:#94a3b8; font-weight:700; margin-bottom:0.15rem;">Mandal / Region</div>
              <div style="font-size:0.82rem; font-weight:600; color:#334155;">${appMandal}</div>
            </div>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
            <div>
              <div style="font-size:0.7rem; text-transform:uppercase; color:#94a3b8; font-weight:700; margin-bottom:0.15rem;">Submission Date</div>
              <div style="font-size:0.82rem; color:#334155;">${selectedApp.dateSubmitted}</div>
            </div>
            <div>
              <div style="font-size:0.7rem; text-transform:uppercase; color:#94a3b8; font-weight:700; margin-bottom:0.15rem;">Annual Income</div>
              <div style="font-size:0.82rem; font-weight:600; color:#334155;">₹${selectedApp.annualIncome ? Number(selectedApp.annualIncome).toLocaleString('en-IN') : 'N/A'}</div>
            </div>
          </div>
          <div>
            <div style="font-size:0.7rem; text-transform:uppercase; color:#94a3b8; font-weight:700; margin-bottom:0.35rem;">Uploaded Documents</div>
            <div style="display:flex; flex-direction:column; gap:0.25rem;">
              ${(selectedApp.documents || []).map(doc => `
                <div style="display:flex; align-items:center; gap:0.5rem; background:#ffffff; border:1px solid #cbd5e1; border-radius:6px; padding:0.4rem 0.65rem; font-size:0.8rem; color:#475569;">
                  <i data-lucide="file-text" style="width:13px; height:13px; color:#008080; flex-shrink:0;"></i>
                  ${doc}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- Status Timeline -->
      <div>
        <div style="font-size:0.75rem; text-transform:uppercase; color:#64748b; font-weight:700; margin-bottom:0.75rem;">Processing Timeline</div>
        <div style="display:flex; flex-direction:column;">
          <div class="timeline-step completed">
            <div class="timeline-dot"></div>
            <div class="timeline-info">
              <span class="timeline-title">Submitted by Citizen</span>
              <span class="timeline-date">${selectedApp.timeline[0]?.date || selectedApp.dateSubmitted}</span>
            </div>
          </div>
          <div class="timeline-step ${completedCount >= 2 ? 'completed' : ''}">
            <div class="timeline-dot"></div>
            <div class="timeline-info">
              <span class="timeline-title">Verification Pending</span>
              <span class="timeline-date">${selectedApp.timeline[1]?.date || 'Pending'}</span>
            </div>
          </div>
          <div class="timeline-step ${completedCount >= 3 ? 'completed' : ''}">
            <div class="timeline-dot"></div>
            <div class="timeline-info">
              <span class="timeline-title">Under Review</span>
              <span class="timeline-date">${selectedApp.timeline[2]?.date || 'Awaiting'}</span>
            </div>
          </div>
          <div class="timeline-step ${completedCount === 4 ? 'completed' : ''}" style="${selectedApp.status === 'Rejected' ? 'color:#ef4444;' : ''}">
            <div class="timeline-dot" style="${selectedApp.status === 'Rejected' ? 'background-color:#ef4444; outline-color:#ef4444;' : ''}"></div>
            <div class="timeline-info">
              <span class="timeline-title" style="${selectedApp.status === 'Rejected' ? 'color:#ef4444; font-weight:700;' : ''}">${selectedApp.status === 'Rejected' ? 'Rejected' : 'Issued & Digitally Signed'}</span>
              <span class="timeline-date">${selectedApp.timeline[3]?.date || 'Awaiting Action'}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Admin Review Section -->
      <div style="border-top:1px solid #e2e8f0; padding-top:1.25rem; display:flex; flex-direction:column; gap:1rem; margin-top:auto;">
        <div>
          <label style="font-size:0.75rem; text-transform:uppercase; color:#064c33; font-weight:700; display:flex; align-items:center; gap:0.4rem; margin-bottom:0.5rem;">
            <i data-lucide="message-square" style="width:14px; height:14px; color:#008080;"></i>
            Your Review / Official Remarks
          </label>
          <textarea id="drawer-remarks"
            style="width:100%; min-height:90px; resize:vertical; padding:0.65rem 0.85rem; border:1.5px solid #cbd5e1; border-radius:8px; font-size:0.875rem; outline:none; font-family:inherit; transition:border-color 0.2s; line-height:1.5;"
            placeholder="Write your review about this application — e.g. Documents verified, income consistent with records, recommend approval..."
            onfocus="this.style.borderColor='#008080'"
            onblur="this.style.borderColor='#cbd5e1'"
          >${selectedApp.remarks || ''}</textarea>
          <p style="font-size:0.72rem; color:#94a3b8; margin:0.25rem 0 0 0;">Your remarks will be attached to this application record permanently.</p>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.65rem;">
          <button class="btn btn-secondary btn-sm" id="btn-drawer-review" style="border-color:#cbd5e1; color:#0f172a;">
            <i data-lucide="eye"></i> Mark Under Review
          </button>
          <button class="btn btn-outline-teal btn-sm" id="btn-drawer-reset" style="color:#0ea5e9; border-color:#0ea5e9;">
            <i data-lucide="refresh-cw"></i> Reset to Pending
          </button>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.65rem;">
          <button class="btn btn-sm" id="btn-drawer-reject" style="background:#ef4444; color:#ffffff; border:none; display:inline-flex; align-items:center; justify-content:center; gap:0.4rem; font-weight:600; border-radius:8px; padding:0.65rem 0.75rem; cursor:pointer; transition:background 0.2s;" onmouseover="this.style.background='#dc2626'" onmouseout="this.style.background='#ef4444'">
            <i data-lucide="x-circle"></i> Reject
          </button>
          <button class="btn btn-teal btn-sm" id="btn-drawer-approve" style="font-weight:600;">
            <i data-lucide="check-circle-2"></i> Approve & Sign
          </button>
        </div>
      </div>
    `;
  }


  // Export full applications list to a CSV spreadsheet in-browser
  function exportDatabaseCSV() {
    const apps = getApplications();
    if (apps.length === 0) {
      alert("No data available to export.");
      return;
    }

    // Define CSV header
    const headers = ["id", "applicantName", "applicantEmail", "certificateType", "dateSubmitted", "status", "remarks", "documents"];
    const csvRows = [headers.join(",")];

    apps.forEach(app => {
      const values = [
        app.id,
        `"${app.applicantName.replace(/"/g, '""')}"`,
        app.applicantEmail,
        app.certificateType,
        app.dateSubmitted,
        app.status,
        `"${(app.remarks || "").replace(/"/g, '""')}"`,
        `"${app.documents.join(", ")}"`
      ];
      csvRows.push(values.join(","));
    });

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `CertiFlow_Database_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast("Database spreadsheet exported successfully!");
  }

  // Trigger simulated template downloads
  function downloadMockReport(reportName) {
    const appsList = getApplications();
    const textContent = `
=============================================================================
                  GOVERNMENT OF ANDHRA PRADESH
                      CERTIFLOW PLATFORM AUDIT
=============================================================================

Report Name:       ${reportName.replace(/_/g, ' ')}
Generated Time:    ${new Date().toLocaleString()}
District:          Visakhapatnam

-----------------------------------------------------------------------------
PLATFORM STATISTICS SUMMARY
-----------------------------------------------------------------------------
Total Applications:    ${appsList.length}
Approved & Issued:     ${appsList.filter(a => a.status === 'Approved').length}
Pending Verification:  ${appsList.filter(a => a.status === 'Pending').length}
Rejections Logged:     ${appsList.filter(a => a.status === 'Rejected').length}

Workload Mandal Summary:
${getMandalStaff(appsList).map(m => ` - ${m.name}: ${m.applications} Applications, Staff Allocated: ${m.staff}`).join('\n')}

This is an official administrative copy prepared for internal monitoring.
=============================================================================
`;
    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `CertiFlow_${reportName}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`${reportName.replace(/_/g, ' ')} downloaded successfully!`);
  }

  // Show dynamic toast alert
  function showToast(message) {
    const toast = document.getElementById('admin-toast-alert');
    const toastMsg = document.getElementById('toast-message');
    if (toast && toastMsg) {
      toastMsg.innerText = message;
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 3000);
    }
  }

  // Bind Event Listeners
  function bindEvents() {
    // Sidebar Navigation Click Handlers
    document.querySelectorAll('.admin-menu-item[data-tab]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const tab = e.currentTarget.getAttribute('data-tab');
        activeTab = tab;
        render();
      });
    });

    // KPI Cards Click Filters
    document.querySelector('.kpi-total')?.addEventListener('click', () => {
      activeTab = 'applications';
      appStatusFilter = 'All';
      render();
    });
    document.querySelector('.kpi-approved')?.addEventListener('click', () => {
      activeTab = 'applications';
      appStatusFilter = 'Approved';
      render();
    });
    document.querySelector('.kpi-pending')?.addEventListener('click', () => {
      activeTab = 'applications';
      appStatusFilter = 'Pending';
      render();
    });
    document.querySelector('.kpi-rejected')?.addEventListener('click', () => {
      activeTab = 'applications';
      appStatusFilter = 'Rejected';
      render();
    });

    // Logout trigger
    document.getElementById('admin-logout-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      onLogout();
    });

    // View All button on dashboard overview
    document.getElementById('btn-dashboard-view-all')?.addEventListener('click', () => {
      activeTab = 'applications';
      render();
    });

    // Clickable table rows in Overview and Applications views to open Drawer
    document.querySelectorAll('.app-row-clickable').forEach(row => {
      row.addEventListener('click', (e) => {
        // Prevent click trigger if they clicked review button directly
        if (e.target.classList.contains('btn-review-app')) return;

        const id = row.getAttribute('data-id');
        const apps = getApplications();
        selectedApp = apps.find(a => a.id === id);
        openDrawer();
      });
    });

    // "Review" button inside applications table
    document.querySelectorAll('.btn-review-app').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const apps = getApplications();
        selectedApp = apps.find(a => a.id === id);
        openDrawer();
      });
    });

    // Close review drawer
    document.getElementById('btn-close-drawer')?.addEventListener('click', closeDrawer);
    document.getElementById('review-drawer-overlay')?.addEventListener('click', closeDrawer);

    // Review Actions in drawer
    document.getElementById('btn-drawer-approve')?.addEventListener('click', () => {
      if (!selectedApp) return;
      const remarks = document.getElementById('drawer-remarks').value.trim();
      updateApplicationStatus(selectedApp.id, 'Approved', remarks);
      showToast(`Application #${selectedApp.id} Approved & Digitally Signed!`);
      closeDrawer();
      render();
    });

    document.getElementById('btn-drawer-reject')?.addEventListener('click', () => {
      if (!selectedApp) return;
      const remarks = document.getElementById('drawer-remarks').value.trim();
      if (!remarks) {
        alert("Please provide official remarks/reasons for rejecting this application.");
        return;
      }
      updateApplicationStatus(selectedApp.id, 'Rejected', remarks);
      showToast(`Application #${selectedApp.id} Rejected.`);
      closeDrawer();
      render();
    });

    document.getElementById('btn-drawer-review')?.addEventListener('click', () => {
      if (!selectedApp) return;
      const remarks = document.getElementById('drawer-remarks').value.trim();
      updateApplicationStatus(selectedApp.id, 'Under Review', remarks);
      showToast(`Application #${selectedApp.id} marked as Under Review.`);
      closeDrawer();
      render();
    });

    document.getElementById('btn-drawer-reset')?.addEventListener('click', () => {
      if (!selectedApp) return;
      const remarks = document.getElementById('drawer-remarks').value.trim();
      // To reset to Pending, we update status and clear timeline steps
      const apps = getApplications();
      const index = apps.findIndex(a => a.id === selectedApp.id);
      if (index !== -1) {
        apps[index].status = 'Pending';
        apps[index].remarks = remarks;
        apps[index].timeline[1].completed = false;
        apps[index].timeline[1].date = "";
        apps[index].timeline[2].completed = false;
        apps[index].timeline[2].date = "";
        apps[index].timeline[3].completed = false;
        apps[index].timeline[3].date = "";
        localStorage.setItem('certiflow_applications', JSON.stringify(apps));
      }
      showToast(`Application #${selectedApp.id} reset to Pending Queue.`);
      closeDrawer();
      render();
    });

    // Interactive Applications Filter elements
    const searchInput = document.getElementById('app-search-input');
    searchInput?.addEventListener('input', (e) => {
      appSearchQuery = e.target.value;
      // Debounce slightly or render directly since search is local
      const filtered = performLocalSearchFilter();
      updateApplicationsTable(filtered);
    });

    const statusSelect = document.getElementById('app-status-select');
    statusSelect?.addEventListener('change', (e) => {
      appStatusFilter = e.target.value;
      const filtered = performLocalSearchFilter();
      updateApplicationsTable(filtered);
    });

    const typeSelect = document.getElementById('app-type-select');
    typeSelect?.addEventListener('change', (e) => {
      appTypeFilter = e.target.value;
      const filtered = performLocalSearchFilter();
      updateApplicationsTable(filtered);
    });

    // Staff allocation increments / decrements
    document.querySelectorAll('.btn-staff-dec').forEach(btn => {
      btn.addEventListener('click', () => {
        const mandalName = btn.getAttribute('data-mandal');
        const staff = getMandalStaff(getApplications());
        const item = staff.find(m => m.name === mandalName);
        if (item && item.staff > 0) {
          item.staff--;
          saveMandalStaff(staff);
          render();
          showToast(`Staff count for ${mandalName} updated.`);
        }
      });
    });

    document.querySelectorAll('.btn-staff-inc').forEach(btn => {
      btn.addEventListener('click', () => {
        const mandalName = btn.getAttribute('data-mandal');
        const staff = getMandalStaff(getApplications());
        const item = staff.find(m => m.name === mandalName);
        if (item) {
          item.staff++;
          saveMandalStaff(staff);
          render();
          showToast(`Staff count for ${mandalName} updated.`);
        }
      });
    });

    // Optimize staff allocation dynamically based on load
    document.querySelectorAll('.btn-reallocate-optim').forEach(btn => {
      btn.addEventListener('click', () => {
        const mandalName = btn.getAttribute('data-mandal');
        const currentApps = getApplications();
        const staff = getMandalStaff(currentApps);
        // Recount applications for this mandal from fresh data
        staff.forEach(m => { m.applications = 0; });
        currentApps.forEach(app => {
          const mandalEntry = staff.find(m => m.name === (app.place || 'Unknown'));
          if (mandalEntry) mandalEntry.applications++;
        });
        const item = staff.find(m => m.name === mandalName);
        if (item) {
          // 1 staff per 1.25 applications, minimum 3 staff
          const targetStaff = Math.max(3, Math.ceil(item.applications / 1.25));
          item.staff = targetStaff;
          saveMandalStaff(staff);
          render();
          showToast(`Resource optimization completed for ${mandalName}! Allocated ${targetStaff} staff officers.`);
        }
      });
    });

    // Dispatch staff support from warnings/alerts page
    document.querySelectorAll('.btn-dispatch-support').forEach(btn => {
      btn.addEventListener('click', () => {
        const mandalName = btn.getAttribute('data-mandal');
        const staff = getMandalStaff(getApplications());
        const item = staff.find(m => m.name === mandalName);
        if (item) {
          item.staff += 2; // allocate 2 extra officers
          saveMandalStaff(staff);
          render();
          showToast(`Dispatched 2 emergency verification officers to ${mandalName}! New total: ${item.staff} staff.`);
        }
      });
    });

    // Reports Export Database Button
    document.getElementById('btn-export-database')?.addEventListener('click', exportDatabaseCSV);

    // Reports Template Downloads
    document.querySelectorAll('.btn-download-template').forEach(btn => {
      btn.addEventListener('click', () => {
        const rName = btn.getAttribute('data-name');
        downloadMockReport(rName);
      });
    });

    // Settings Submit handler
    document.getElementById('admin-settings-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast("Platform configurations updated successfully!");
    });
  }

  // Perform search & filter offline for smoother updates
  function performLocalSearchFilter() {
    const apps = getApplications();
    return apps.filter(app => {
      const matchesSearch = app.id.toLowerCase().includes(appSearchQuery.toLowerCase()) || 
                            app.applicantName.toLowerCase().includes(appSearchQuery.toLowerCase());
      const matchesStatus = appStatusFilter === 'All' || app.status === appStatusFilter;
      const matchesType = appTypeFilter === 'All' || app.certificateType === appTypeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }

  // Refreshes the applications list inside the DOM dynamically to prevent resetting cursor/inputs
  function updateApplicationsTable(filteredApps) {
    const tbody = container.querySelector('.table tbody');
    if (!tbody) return;

    if (filteredApps.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center; padding: 3rem; color: #64748b;">
            <i data-lucide="inbox" style="width: 40px; height: 40px; margin-bottom: 0.5rem; display:inline-block;"></i>
            <p>No matching applications found in our registry database.</p>
          </td>
        </tr>
      `;
      lucide.createIcons();
      return;
    }

    tbody.innerHTML = filteredApps.map(app => `
      <tr class="app-row-clickable" data-id="${app.id}" style="cursor:pointer;">
        <td style="font-family:monospace; font-weight:700; color:#061c33;">${app.id}</td>
        <td style="font-weight:600;">${app.applicantName}</td>
        <td>${app.certificateType}</td>
        <td>${getMandalForApp(app.id, apps)}</td>
        <td>${app.dateSubmitted}</td>
        <td>
          <span class="badge-status ${app.status === 'Approved' ? 'badge-approved' : app.status === 'Rejected' ? 'badge-rejected' : 'badge-pending'}">
            <span></span>${app.status}
          </span>
          ${app.status === 'Rejected' && app.remarks ? `
            <div style="font-size:0.75rem; color:#ef4444; font-weight:500; margin-top:0.2rem; max-width:180px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${app.remarks}">Reason: ${app.remarks}</div>
          ` : ''}
        </td>
        <td>
          <button class="btn btn-outline-teal btn-sm btn-review-app" data-id="${app.id}">Review</button>
        </td>
      </tr>
    `).join('');

    lucide.createIcons();

    // Rebind table click events
    tbody.querySelectorAll('.app-row-clickable').forEach(row => {
      row.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-review-app')) return;
        const id = row.getAttribute('data-id');
        const apps = getApplications();
        selectedApp = apps.find(a => a.id === id);
        openDrawer();
      });
    });

    tbody.querySelectorAll('.btn-review-app').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const apps = getApplications();
        selectedApp = apps.find(a => a.id === id);
        openDrawer();
      });
    });
  }

  function openDrawer() {
    const overlay = document.getElementById('review-drawer-overlay');
    const drawer = document.getElementById('review-drawer-body');
    if (overlay && drawer) {
      drawer.innerHTML = renderReviewDrawerContent();
      overlay.classList.add('open');
      drawer.classList.add('open');
      lucide.createIcons();

      // Bind drawer buttons
      document.getElementById('btn-close-drawer')?.addEventListener('click', closeDrawer);
      
      document.getElementById('btn-drawer-approve')?.addEventListener('click', () => {
        if (!selectedApp) return;
        const remarks = document.getElementById('drawer-remarks').value.trim();
        updateApplicationStatus(selectedApp.id, 'Approved', remarks);
        showToast(`Application #${selectedApp.id} Approved & Signed!`);
        closeDrawer();
        render();
      });

      document.getElementById('btn-drawer-reject')?.addEventListener('click', () => {
        if (!selectedApp) return;
        const remarks = document.getElementById('drawer-remarks').value.trim();
        if (!remarks) {
          alert("Please provide official remarks/reasons for rejecting this application.");
          return;
        }
        updateApplicationStatus(selectedApp.id, 'Rejected', remarks);
        showToast(`Application #${selectedApp.id} Rejected.`);
        closeDrawer();
        render();
      });

      document.getElementById('btn-drawer-review')?.addEventListener('click', () => {
        if (!selectedApp) return;
        const remarks = document.getElementById('drawer-remarks').value.trim();
        updateApplicationStatus(selectedApp.id, 'Under Review', remarks);
        showToast(`Application #${selectedApp.id} marked as Under Review.`);
        closeDrawer();
        render();
      });

      document.getElementById('btn-drawer-reset')?.addEventListener('click', () => {
        if (!selectedApp) return;
        const remarks = document.getElementById('drawer-remarks').value.trim();
        const apps = getApplications();
        const index = apps.findIndex(a => a.id === selectedApp.id);
        if (index !== -1) {
          apps[index].status = 'Pending';
          apps[index].remarks = remarks;
          apps[index].timeline[1].completed = false;
          apps[index].timeline[1].date = "";
          apps[index].timeline[2].completed = false;
          apps[index].timeline[2].date = "";
          apps[index].timeline[3].completed = false;
          apps[index].timeline[3].date = "";
          localStorage.setItem('certiflow_applications', JSON.stringify(apps));
        }
        showToast(`Application #${selectedApp.id} reset to Pending.`);
        closeDrawer();
        render();
      });
    }
  }

  function closeDrawer() {
    const overlay = document.getElementById('review-drawer-overlay');
    const drawer = document.getElementById('review-drawer-body');
    if (overlay && drawer) {
      overlay.classList.remove('open');
      drawer.classList.remove('open');
    }
    selectedApp = null;
  }

  // Initialize dynamic Chart.js charts
  function initCharts(apps, mandalStaff) {
    const ChartClass = window.Chart;
    if (!ChartClass) return;

    if (activeTab === 'dashboard') {
      const breakdownCanvas = document.getElementById('adminStatusBreakdownChart');
      const topRegionsCanvas = document.getElementById('adminTopRegionsChart');

      if (breakdownCanvas) {
        // Group application counts by Certificate Type and Status
        const statusBreakdown = {
          'Income Certificate': { Approved: 0, Pending: 0, Rejected: 0 },
          'Caste Certificate': { Approved: 0, Pending: 0, Rejected: 0 },
          'Residence Certificate': { Approved: 0, Pending: 0, Rejected: 0 },
          'Birth Certificate': { Approved: 0, Pending: 0, Rejected: 0 }
        };

        apps.forEach(app => {
          const type = app.certificateType;
          const status = app.status;
          if (statusBreakdown[type] !== undefined) {
            if (status === 'Approved') statusBreakdown[type].Approved++;
            else if (status === 'Rejected') statusBreakdown[type].Rejected++;
            else statusBreakdown[type].Pending++; // Includes Pending, Under Review, etc.
          }
        });

        const types = ['Income', 'Caste', 'Residence', 'Birth'];
        const approvedData = [
          statusBreakdown['Income Certificate'].Approved,
          statusBreakdown['Caste Certificate'].Approved,
          statusBreakdown['Residence Certificate'].Approved,
          statusBreakdown['Birth Certificate'].Approved
        ];
        const pendingData = [
          statusBreakdown['Income Certificate'].Pending,
          statusBreakdown['Caste Certificate'].Pending,
          statusBreakdown['Residence Certificate'].Pending,
          statusBreakdown['Birth Certificate'].Pending
        ];
        const rejectedData = [
          statusBreakdown['Income Certificate'].Rejected,
          statusBreakdown['Caste Certificate'].Rejected,
          statusBreakdown['Residence Certificate'].Rejected,
          statusBreakdown['Birth Certificate'].Rejected
        ];

        // Cleanup existing chart
        if (trendsChart) trendsChart.destroy();

        trendsChart = new ChartClass(breakdownCanvas, {
          type: 'bar',
          data: {
            labels: types,
            datasets: [
              {
                label: 'Approved',
                data: approvedData,
                backgroundColor: '#10b981',
                borderRadius: 4
              },
              {
                label: 'Pending',
                data: pendingData,
                backgroundColor: '#f59e0b',
                borderRadius: 4
              },
              {
                label: 'Rejected',
                data: rejectedData,
                backgroundColor: '#ef4444',
                borderRadius: 4
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'top',
                labels: { boxWidth: 12, padding: 8, font: { size: 10, weight: '600' } }
              },
              tooltip: {
                backgroundColor: '#061c33',
                titleColor: '#ffffff',
                bodyColor: '#ffffff',
                padding: 10
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { color: '#64748b', font: { size: 10 } }
              },
              x: {
                grid: { display: false },
                ticks: { color: '#64748b', font: { size: 11, weight: '600' } }
              }
            }
          }
        });
      }

      if (topRegionsCanvas) {
        // Group application counts by location/place and find top 5
        const placeCounts = {};
        apps.forEach(app => {
          const place = app.place || 'Unknown';
          placeCounts[place] = (placeCounts[place] || 0) + 1;
        });

        const sortedPlaces = Object.keys(placeCounts).sort((a, b) => placeCounts[b] - placeCounts[a]);
        const topPlaces = sortedPlaces;
        const topCounts = topPlaces.map(p => placeCounts[p]);

        // Dynamically size the chart canvas parent height to prevent squishing and enable scrolling
        const wrapper = topRegionsCanvas.parentElement;
        if (wrapper) {
          wrapper.style.height = `${Math.max(280, topPlaces.length * 32)}px`;
        }

        // Cleanup existing chart
        if (distChart) distChart.destroy();

        distChart = new ChartClass(topRegionsCanvas, {
          type: 'bar',
          data: {
            labels: topPlaces,
            datasets: [{
              label: 'Applications Volume',
              data: topCounts,
              backgroundColor: '#008080',
              borderRadius: 4,
              borderWidth: 0
            }]
          },
          options: {
            indexAxis: 'y', // Makes the bar chart horizontal
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: '#061c33',
                titleColor: '#ffffff',
                bodyColor: '#ffffff',
                padding: 10
              }
            },
            scales: {
              x: {
                beginAtZero: true,
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { color: '#64748b', font: { size: 10 } }
              },
              y: {
                grid: { display: false },
                ticks: { color: '#64748b', font: { size: 10, weight: '600' } }
              }
            }
          }
        });
      }
    } else if (activeTab === 'demand') {
      const forecastCanvas = document.getElementById('demandForecastChart');
      if (forecastCanvas) {
        const typeCounts = {
          'Income Certificate': 0,
          'Caste Certificate': 0,
          'Residence Certificate': 0,
          'Birth Certificate': 0
        };
        apps.forEach(app => {
          if (typeCounts[app.certificateType] !== undefined) {
            typeCounts[app.certificateType]++;
          }
        });

        if (demandChart) demandChart.destroy();

        demandChart = new ChartClass(forecastCanvas, {
          type: 'bar',
          data: {
            labels: ['Income', 'Caste', 'Residence', 'Birth'],
            datasets: [
              {
                label: 'Current Volume',
                data: [
                  typeCounts['Income Certificate'],
                  typeCounts['Caste Certificate'],
                  typeCounts['Residence Certificate'],
                  typeCounts['Birth Certificate']
                ],
                backgroundColor: 'rgba(6, 28, 51, 0.85)',
                borderRadius: 4
              },
              {
                label: 'Projected Demand (Next Week)',
                data: [
                  Math.round(typeCounts['Income Certificate'] * 1.12),
                  Math.round(typeCounts['Caste Certificate'] * 1.18),
                  Math.round(typeCounts['Residence Certificate'] * 1.04),
                  Math.round(typeCounts['Birth Certificate'] * 1.15)
                ],
                backgroundColor: 'rgba(0, 128, 128, 0.85)',
                borderRadius: 4
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { position: 'top' }
            },
            scales: {
              y: {
                beginAtZero: true,
                title: { display: true, text: 'Applications Count' }
              }
            }
          }
        });
      }
    }
  }

  // Initial render trigger
  render();
}
