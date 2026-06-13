import { getApplicationsByUser, addApplication } from '../utils/db';

export function renderCitizenDashboard(container, auth, user, onLogout) {
  let activeTab = 'dashboard'; // 'dashboard', 'new-app', 'track', 'documents', 'profile'
  let selectedAppId = null;
  let openFolders = new Set(['income']); // Track which folders are open

  function render() {
    const apps = getApplicationsByUser(user.email);
    const pendingCount = apps.filter(a => a.status === 'Pending').length;
    const approvedCount = apps.filter(a => a.status === 'Approved').length;
    const totalCount = apps.length;

    // Default select the first application if tracking tab is open and none selected
    if (activeTab === 'track' && !selectedAppId && apps.length > 0) {
      selectedAppId = apps[0].id;
    }

    container.innerHTML = `
      <div class="dashboard-layout animate-fade-in">
        <!-- Sidebar Navigation -->
        <aside class="dashboard-sidebar">
          <div class="sidebar-menu">
            <span class="sidebar-heading">Citizen Menu</span>
            
            <a class="sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}" id="side-db">
              <i data-lucide="layout-dashboard"></i> Overview
            </a>
            
            <a class="sidebar-item ${activeTab === 'new-app' ? 'active' : ''}" id="side-new-app">
              <i data-lucide="file-plus-2"></i> New Application
            </a>
            
            <a class="sidebar-item ${activeTab === 'track' ? 'active' : ''}" id="side-track">
              <i data-lucide="map-pin"></i> Track Status
            </a>
            
            <a class="sidebar-item ${activeTab === 'documents' ? 'active' : ''}" id="side-documents">
              <i data-lucide="folder-open"></i> My Documents
            </a>
            
            <a class="sidebar-item ${activeTab === 'profile' ? 'active' : ''}" id="side-profile">
              <i data-lucide="user-cog"></i> Profile Settings
            </a>
          </div>

          <div class="sidebar-footer">
            <div class="sidebar-user-card" style="margin-bottom: 0.75rem;">
              <div class="sidebar-user-avatar">
                ${(user.displayName || user.email).charAt(0).toUpperCase()}
              </div>
              <div class="sidebar-user-info">
                <span class="sidebar-user-name">${user.displayName || 'Citizen'}</span>
                <span class="sidebar-user-role">${user.email}</span>
              </div>
            </div>
            
            <button class="sidebar-item" id="side-logout" style="width:100%; border:none; background:none; text-align:left; color: var(--danger-red);">
              <i data-lucide="log-out"></i> Sign Out
            </button>
          </div>
        </aside>

        <!-- Main Dashboard Viewport -->
        <main class="dashboard-main">
          ${renderTabContent(apps, totalCount, pendingCount, approvedCount)}
        </main>
      </div>
    `;

    lucide.createIcons();
    bindEvents();
  }

  function renderTabContent(apps, total, pending, approved) {
    if (activeTab === 'dashboard') {
      return `
        <div class="dashboard-header">
          <div class="dashboard-title-group">
            <h1>Welcome back, ${user.displayName || 'Citizen'}</h1>
            <p>Access and request official certificates from the Department of IT & Communications</p>
          </div>
        </div>

        <!-- Metric Cards -->
        <div class="metrics-grid">
          <div class="metric-card">
            <div class="metric-details">
              <span class="metric-label">Total Applications</span>
              <span class="metric-value">${total}</span>
            </div>
            <div class="metric-icon" style="background-color: var(--accent-teal-glow); color: var(--accent-teal);"><i data-lucide="folder-open"></i></div>
          </div>
          
          <div class="metric-card">
            <div class="metric-details">
              <span class="metric-label">Verification Pending</span>
              <span class="metric-value">${pending}</span>
            </div>
            <div class="metric-icon" style="background-color: var(--warning-yellow-bg); color: var(--warning-yellow);"><i data-lucide="clock"></i></div>
          </div>
          
          <div class="metric-card">
            <div class="metric-details">
              <span class="metric-label">Approved & Issued</span>
              <span class="metric-value">${approved}</span>
            </div>
            <div class="metric-icon" style="background-color: var(--success-green-bg); color: var(--success-green);"><i data-lucide="badge-check"></i></div>
          </div>

          <div class="metric-card">
            <div class="metric-details">
              <span class="metric-label">System SLA Status</span>
              <span class="metric-value" style="color: var(--success-green); font-size: 1.4rem;">Normal</span>
            </div>
            <div class="metric-icon" style="background-color: rgba(16, 185, 129, 0.1); color: var(--success-green);"><i data-lucide="heart-pulse"></i></div>
          </div>
        </div>

        <!-- Recent Applications Table -->
        <div class="dashboard-card">
          <div class="card-header">
            <h3>Recent Applications</h3>
            <button class="btn btn-teal btn-sm" id="btn-quick-apply"><i data-lucide="plus"></i> Apply for Certificate</button>
          </div>
          
          <div class="table-wrapper">
            ${apps.length === 0 ? `
              <div style="padding: 3rem; text-align: center; color: var(--text-muted);">
                <i data-lucide="inbox" style="font-size: 2.5rem; margin-bottom: 1rem; color: #cbd5e1;"></i>
                <p>No active applications found. Click "Apply for Certificate" to begin.</p>
              </div>
            ` : `
              <table class="table">
                <thead>
                  <tr>
                    <th>Application ID</th>
                    <th>Certificate Type</th>
                    <th>Date Submitted</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${apps.map(app => `
                    <tr>
                      <td style="font-family: monospace; font-weight: 700; color: var(--primary-navy);">${app.id}</td>
                      <td>${app.certificateType}</td>
                      <td>${app.dateSubmitted}</td>
                      <td>
                        <span class="badge-status ${
                          app.status === 'Approved' ? 'badge-approved' : 
                          app.status === 'Rejected' ? 'badge-rejected' : 'badge-pending'
                        }">
                          <span></span>${app.status}
                        </span>
                      </td>
                      <td>
                        <button class="btn btn-outline-teal btn-sm btn-track-app" data-id="${app.id}">Track</button>
                        ${app.status === 'Approved' ? `
                          <button class="btn btn-teal btn-sm btn-download-cert" data-id="${app.id}">Download</button>
                        ` : ''}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            `}
          </div>
        </div>

        <!-- Document Folders Quick Preview -->
        <div class="dashboard-card animate-fade-in-up" style="margin-top: 1.5rem;">
          <div class="card-header" style="border-bottom: 1px solid #e2e8f0; padding-bottom: 0.75rem;">
            <h3 style="display:flex; align-items:center; gap:0.5rem;">
              <i data-lucide="folder-open" style="color:var(--accent-teal);"></i> Document Requirement Folders
            </h3>
            <button class="btn btn-outline-teal btn-sm" id="btn-goto-docs" style="font-size:0.8rem;">
              <i data-lucide="external-link"></i> View All
            </button>
          </div>

          <style>
            .doc-folder-row { display: flex; gap: 1rem; padding: 1rem 0 0.5rem 0; overflow-x: auto; flex-wrap: nowrap; }
            .doc-folder-card {
              flex-shrink: 0;
              width: 170px;
              background: linear-gradient(145deg, #fffbeb 0%, #fef3c7 100%);
              border: 1px solid #fcd34d;
              border-radius: 10px;
              padding: 0.85rem 1rem;
              cursor: pointer;
              transition: all 0.2s ease;
              display: flex;
              flex-direction: column;
              gap: 0.4rem;
              position: relative;
              overflow: hidden;
            }
            .doc-folder-card::before {
              content: '';
              position: absolute;
              top: -6px;
              left: 12px;
              width: 50px;
              height: 12px;
              background-color: #fbbf24;
              border-radius: 4px 4px 0 0;
            }
            .doc-folder-card:hover {
              transform: translateY(-3px);
              box-shadow: 0 8px 20px rgba(251, 191, 36, 0.25);
              border-color: #f59e0b;
            }
            .doc-folder-card.folder-teal {
              background: linear-gradient(145deg, #f0fdfa 0%, #ccfbf1 100%);
              border-color: #6ee7b7;
            }
            .doc-folder-card.folder-teal::before { background-color: #10b981; }
            .doc-folder-card.folder-teal:hover { box-shadow: 0 8px 20px rgba(16, 185, 129, 0.25); border-color: #10b981; }
            .doc-folder-card.folder-blue {
              background: linear-gradient(145deg, #eff6ff 0%, #dbeafe 100%);
              border-color: #93c5fd;
            }
            .doc-folder-card.folder-blue::before { background-color: #3b82f6; }
            .doc-folder-card.folder-blue:hover { box-shadow: 0 8px 20px rgba(59, 130, 246, 0.2); border-color: #3b82f6; }
            .doc-folder-card.folder-purple {
              background: linear-gradient(145deg, #faf5ff 0%, #ede9fe 100%);
              border-color: #c4b5fd;
            }
            .doc-folder-card.folder-purple::before { background-color: #8b5cf6; }
            .doc-folder-card.folder-purple:hover { box-shadow: 0 8px 20px rgba(139, 92, 246, 0.2); border-color: #8b5cf6; }
            .doc-folder-title { font-weight: 700; font-size: 0.8rem; color: var(--primary-navy); margin-top: 0.25rem; }
            .doc-folder-count { font-size: 0.72rem; color: var(--text-muted); }
          </style>

          <div class="doc-folder-row">
            <div class="doc-folder-card" onclick="document.getElementById('side-documents').click()">
              <i data-lucide="folder" style="color:#f59e0b; width:28px; height:28px;"></i>
              <span class="doc-folder-title">Income Certificate</span>
              <span class="doc-folder-count">4 required documents</span>
            </div>
            <div class="doc-folder-card folder-teal" onclick="document.getElementById('side-documents').click()">
              <i data-lucide="folder" style="color:#10b981; width:28px; height:28px;"></i>
              <span class="doc-folder-title">Caste Certificate</span>
              <span class="doc-folder-count">4 required documents</span>
            </div>
            <div class="doc-folder-card folder-blue" onclick="document.getElementById('side-documents').click()">
              <i data-lucide="folder" style="color:#3b82f6; width:28px; height:28px;"></i>
              <span class="doc-folder-title">Residence Certificate</span>
              <span class="doc-folder-count">4 required documents</span>
            </div>
            <div class="doc-folder-card folder-purple" onclick="document.getElementById('side-documents').click()">
              <i data-lucide="folder" style="color:#8b5cf6; width:28px; height:28px;"></i>
              <span class="doc-folder-title">Birth Certificate</span>
              <span class="doc-folder-count">4 required documents</span>
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'new-app') {
      return `
        <div class="dashboard-header">
          <div class="dashboard-title-group">
            <h1>New Certificate Request</h1>
            <p>Provide authentic details and attachments to initiate verification workflows</p>
          </div>
        </div>

        <div class="dashboard-card" style="max-width: 800px;">
          <div class="card-header">
            <h3>Application Form</h3>
          </div>
          
          <form id="form-submit-application">
            <div class="dashboard-form-grid">
              <div class="form-group">
                <label class="form-label">Applicant Full Name</label>
                <div class="form-input-wrapper">
                  <i data-lucide="user" class="form-input-icon"></i>
                  <input type="text" id="app-fullname" class="form-input" value="${user.displayName || ''}" required>
                </div>
              </div>
              
              <div class="form-group">
                <label class="form-label">Aadhaar Identification Number</label>
                <div class="form-input-wrapper">
                  <i data-lucide="credit-card" class="form-input-icon"></i>
                  <input type="text" id="app-aadhaar" class="form-input" placeholder="e.g. 1234 5678 9012" pattern="^[0-9]{4}\\s?[0-9]{4}\\s?[0-9]{4}$" required>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Certificate Type Required</label>
                <select id="app-certtype" class="select-input" required>
                  <option value="" disabled selected>-- Select Certificate --</option>
                  <option value="Income Certificate">Income Certificate</option>
                  <option value="Caste Certificate">Caste/Community Certificate</option>
                  <option value="Residence Certificate">Residence/Domicile Certificate</option>
                  <option value="Birth Certificate">Birth Certificate</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Mandal / Region</label>
                <select id="app-mandal" class="select-input" required>
                  <option value="" disabled selected>-- Select Mandal --</option>
                  <option value="Bheemunipatnam">Bheemunipatnam</option>
                  <option value="Bheemili">Bheemili</option>
                  <option value="Bowluvada">Bowluvada</option>
                  <option value="Butchayyapeta">Butchayyapeta</option>
                  <option value="Chodavaram">Chodavaram</option>
                  <option value="Devarapalle">Devarapalle</option>
                  <option value="Gajuwaka">Gajuwaka</option>
                  <option value="Kotauratla">Kotauratla</option>
                  <option value="Koyyuru">Koyyuru</option>
                  <option value="Makavarapalem">Makavarapalem</option>
                  <option value="Munagapaka">Munagapaka</option>
                  <option value="Nakkapalle">Nakkapalle</option>
                  <option value="Narsipatnam">Narsipatnam</option>
                  <option value="Nathavaram">Nathavaram</option>
                  <option value="Paderu">Paderu</option>
                  <option value="Payakaraopeta">Payakaraopeta</option>
                  <option value="Pendurthi">Pendurthi</option>
                  <option value="Ravikamatham">Ravikamatham</option>
                  <option value="Rambilli">Rambilli</option>
                  <option value="Rolugunta">Rolugunta</option>
                  <option value="S Rayavaram">S Rayavaram</option>
                  <option value="Sabbavaram">Sabbavaram</option>
                  <option value="Visakhapatnam Urban">Visakhapatnam Urban</option>
                  <option value="Yelamanchali">Yelamanchali</option>
                </select>
              </div>
            </div>

            <!-- Dynamic Additional Fields based on certificate choice -->
            <div id="dynamic-fields-area" style="padding: 0 1.5rem 1.5rem;"></div>

            <div style="padding: 0 1.5rem 1.5rem;">
              <label class="form-label">Supporting Document Upload (PDF or JPEG)</label>
              <div class="dropzone" id="document-dropzone">
                <i data-lucide="cloud-upload" class="dropzone-icon"></i>
                <h4>Drag and drop files here, or click to browse</h4>
                <p style="font-size:0.75rem; color: var(--text-muted); margin-top:0.25rem;">Upload files such as identity cards, income statements, or birth declarations. Max size: 5MB.</p>
                <div id="upload-status" style="margin-top: 1rem; font-weight: 600; color: var(--accent-teal); display:none;">
                  <i data-lucide="file-check"></i> <span id="uploaded-filename">income_proof.pdf</span> uploaded successfully!
                </div>
              </div>
            </div>

            <div style="padding: 1.5rem; background-color: #f8fafc; border-top:1px solid #e2e8f0; display:flex; justify-content: flex-end; gap:1rem;">
              <button type="button" class="btn btn-secondary" id="btn-cancel-apply" style="color: var(--text-dark); border-color:#cbd5e1;">Cancel</button>
              <button type="submit" class="btn btn-teal" id="btn-submit-application">
                <i data-lucide="send"></i> Submit Application
              </button>
            </div>
          </form>
        </div>
      `;
    } else if (activeTab === 'track') {
      const activeApp = apps.find(a => a.id === selectedAppId);
      
      return `
        <div class="dashboard-header">
          <div class="dashboard-title-group">
            <h1>Application Tracking & Verification Status</h1>
            <p>Real-time lifecycle monitoring of digital applications</p>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-4">
          <!-- Applications List on Left -->
          <div class="dashboard-card" style="grid-column: span 1;">
            <div class="card-header">
              <h3>Your Applications</h3>
            </div>
            <div class="sidebar-menu" style="padding: 1rem; gap: 0.5rem; max-height: 400px; overflow-y:auto;">
              ${apps.length === 0 ? `
                <p style="text-align: center; color: var(--text-muted); padding: 2rem 0;">No applications found.</p>
              ` : apps.map(app => `
                <div class="sidebar-item ${selectedAppId === app.id ? 'active' : ''} track-item-select" data-id="${app.id}" style="color: var(--text-dark); background-color: ${selectedAppId === app.id ? 'var(--accent-teal)' : '#f1f5f9'}; border: 1px solid #cbd5e1;">
                  <div style="display:flex; flex-direction:column; width:100%;">
                    <div style="display:flex; justify-content:space-between; align-items:center; width:100%;">
                      <span style="font-weight:700; font-family: monospace; color: ${selectedAppId === app.id ? '#ffffff' : 'var(--primary-navy)'};">${app.id}</span>
                      <span class="badge-status ${
                        app.status === 'Approved' ? 'badge-approved' : 
                        app.status === 'Rejected' ? 'badge-rejected' : 'badge-pending'
                      }" style="padding: 0.1rem 0.4rem; font-size: 0.7rem;">${app.status}</span>
                    </div>
                    <span style="font-size:0.75rem; color: ${selectedAppId === app.id ? '#e2e8f0' : 'var(--text-muted)'}; margin-top:0.25rem;">${app.certificateType}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Tracking Stepper Details on Right -->
          <div class="dashboard-card" style="grid-column: span 2;">
            <div class="card-header">
              <h3>Status Stepper: ${selectedAppId || 'No Application Selected'}</h3>
            </div>
            
            <div style="padding: 2rem;">
              ${!activeApp ? `
                <div style="text-align: center; padding: 3rem; color: var(--text-muted);">
                  <i data-lucide="file-question" style="font-size: 2.5rem; margin-bottom: 1rem;"></i>
                  <p>Select an application from the side panel to track status.</p>
                </div>
              ` : `
                <h4 style="margin-bottom: 1.5rem; font-size: 1.25rem;">${activeApp.certificateType}</h4>
                
                <div class="stepper-container">
                  <div class="stepper">
                    <!-- Dynamic Stepper Fill -->
                    ${renderTimelineStepper(activeApp)}
                  </div>
                </div>

                <div style="margin-top: 2rem; border-top: 1px solid #e2e8f0; padding-top: 1.5rem;">
                  <h4 style="margin-bottom: 1rem;">Application Information</h4>
                  <div class="dashboard-form-grid" style="padding: 0; grid-template-columns: repeat(2, 1fr);">
                    <div>
                      <p style="font-size:0.8rem; color:var(--text-muted);">Applicant Name</p>
                      <p style="font-weight:600;">${activeApp.applicantName}</p>
                    </div>
                    <div>
                      <p style="font-size:0.8rem; color:var(--text-muted);">Aadhaar Card Reference</p>
                      <p style="font-weight:600; font-family: monospace;">XXXX XXXX 5092 (Mocked)</p>
                    </div>
                    <div style="margin-top:1rem;">
                      <p style="font-size:0.8rem; color:var(--text-muted);">Submission Date</p>
                      <p style="font-weight:600;">${activeApp.dateSubmitted}</p>
                    </div>
                    <div style="margin-top:1rem;">
                      <p style="font-size:0.8rem; color:var(--text-muted);">Status</p>
                      <span class="badge-status ${
                        activeApp.status === 'Approved' ? 'badge-approved' : 
                        activeApp.status === 'Rejected' ? 'badge-rejected' : 'badge-pending'
                      }"><span></span>${activeApp.status}</span>
                    </div>
                  </div>

                  ${activeApp.remarks ? `
                    <div style="margin-top: 1.5rem; padding: 1rem; border-radius: 6px; ${
                      activeApp.status === 'Rejected'
                        ? 'background-color: rgba(239, 68, 68, 0.08); border-left: 4px solid #ef4444;'
                        : 'background-color: var(--accent-teal-glow); border-left: 4px solid var(--accent-teal);'
                    }">
                      <p style="font-size:0.8rem; font-weight:700; color: ${
                        activeApp.status === 'Rejected' ? '#b91c1c' : 'var(--primary-navy)'
                      };">${activeApp.status === 'Rejected' ? 'Rejection Reason / Remarks:' : 'Official remarks:'}</p>
                      <p style="font-size:0.85rem; color: ${
                        activeApp.status === 'Rejected' ? '#ef4444' : 'var(--text-dark)'
                      }; margin-top:0.25rem;">${activeApp.remarks}</p>
                    </div>
                  ` : ''}

                  <!-- Actions -->
                  <div style="margin-top: 2rem; display:flex; gap:1rem;">
                    ${activeApp.status === 'Approved' ? `
                      <button class="btn btn-teal btn-download-cert" data-id="${activeApp.id}">
                        <i data-lucide="download"></i> Download Digitally Signed Certificate
                      </button>
                    ` : `
                      <p style="font-size:0.85rem; color:var(--text-muted); display:flex; align-items:center; gap:0.5rem;">
                        <i data-lucide="info" style="color: var(--accent-teal);"></i> 
                        Verification processes generally complete within 48-72 working hours.
                      </p>
                    `}
                  </div>
                </div>
              `}
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'documents') {
      return renderDocumentsTab();
    } else {
      // Profile Tab
      return `
        <div class="dashboard-header">
          <div class="dashboard-title-group">
            <h1>Citizen Profile Settings</h1>
            <p>Manage your account settings and contact credentials</p>
          </div>
        </div>

        <div class="dashboard-card" style="max-width: 600px;">
          <div class="card-header">
            <h3>Profile Credentials</h3>
          </div>
          <div class="auth-card-body">
            <div id="profile-alert" style="display:none; padding: 0.75rem 1rem; border-radius: 6px; margin-bottom: 1.25rem; font-size: 0.85rem; font-weight: 500; background-color: var(--success-green-bg); color: var(--success-green); border: 1px solid rgba(16, 185, 129, 0.2);"></div>
            
            <form id="form-update-profile">
              <div class="form-group">
                <label class="form-label">Full Name</label>
                <div class="form-input-wrapper">
                  <i data-lucide="user" class="form-input-icon"></i>
                  <input type="text" id="profile-name" class="form-input" value="${user.displayName || ''}" required>
                </div>
              </div>
              
              <div class="form-group">
                <label class="form-label">Email Address (Registered)</label>
                <div class="form-input-wrapper">
                  <i data-lucide="mail" class="form-input-icon"></i>
                  <input type="email" class="form-input" value="${user.email}" disabled>
                </div>
              </div>
              
              <div class="form-group">
                <label class="form-label">Authentication Type</label>
                <div class="form-input-wrapper">
                  <i data-lucide="shield" class="form-input-icon"></i>
                  <input type="text" class="form-input" value="${user.providerData[0]?.providerId === 'google.com' ? 'Google Authenticated' : 'Email & Password'}" disabled>
                </div>
              </div>
              
              <button type="submit" class="btn btn-teal" style="width:100%; margin-top: 1.5rem;">
                <i data-lucide="save"></i> Save Profile Details
              </button>
            </form>
          </div>
        </div>
      `;
    }
  }

  function renderDocumentsTab() {
    const folders = [
      {
        id: 'income',
        title: 'Income Certificate',
        subtitle: 'Financial Eligibility Proof',
        icon: 'indian-rupee',
        color: '#f59e0b',
        colorRgb: '245,158,11',
        gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        lightBg: '#fffbeb',
        note: 'Required to prove annual household income for subsidy, scholarship, or welfare schemes.',
        docs: [
          { name: 'Application Form', note: 'Duly filled & signed by applicant', required: true, icon: 'file-text' },
          { name: 'Aadhaar Card Copy', note: 'Self-attested photocopy of original', required: true, icon: 'credit-card' },
          { name: 'Ration Card / Voter Card', note: 'Any one valid government-issued ID', required: true, icon: 'id-card' },
          { name: 'Salary Slip / IT Returns', note: 'Last 3 months or last assessment year', required: true, icon: 'receipt' },
          { name: 'Employer Certificate', note: 'From employer on letterhead (if salaried)', required: false, icon: 'building-2' },
          { name: 'Bank Statement', note: 'Last 6 months (optional but recommended)', required: false, icon: 'landmark' },
        ]
      },
      {
        id: 'caste',
        title: 'Caste Certificate',
        subtitle: 'Community Category Proof',
        icon: 'users',
        color: '#10b981',
        colorRgb: '16,185,129',
        gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        lightBg: '#f0fdfa',
        note: 'Certifies community/caste of applicant for reservations and government schemes.',
        docs: [
          { name: 'Application Form', note: 'Duly filled with caste details', required: true, icon: 'file-text' },
          { name: 'Aadhaar Card Copy', note: 'Self-attested photocopy of original', required: true, icon: 'credit-card' },
          { name: 'School TC / Certificate', note: 'With caste mentioned by the institution', required: true, icon: 'graduation-cap' },
          { name: "Parents' Caste Certificate", note: 'Or revenue records showing caste', required: true, icon: 'file-check' },
          { name: 'Birth Certificate', note: 'To verify date of birth if TC unavailable', required: false, icon: 'calendar-heart' },
          { name: 'Affidavit / Declaration', note: 'Sworn statement before notary', required: false, icon: 'scroll-text' },
        ]
      },
      {
        id: 'residence',
        title: 'Residence Certificate',
        subtitle: 'Domicile Address Verification',
        icon: 'home',
        color: '#3b82f6',
        colorRgb: '59,130,246',
        gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
        lightBg: '#eff6ff',
        note: 'Verifies that the applicant is a bonafide resident of the specified address for the stated years.',
        docs: [
          { name: 'Application Form', note: 'With address and duration of stay', required: true, icon: 'file-text' },
          { name: 'Aadhaar Card Copy', note: 'With current address as matching proof', required: true, icon: 'credit-card' },
          { name: 'Electricity Bill / Gas Bill', note: 'Current month utility bill at the address', required: true, icon: 'zap' },
          { name: 'Property Tax Receipt', note: 'Municipal tax payment proof', required: true, icon: 'receipt' },
          { name: 'Tenancy / Rental Agreement', note: 'If renting — notarized agreement', required: false, icon: 'file-signature' },
          { name: 'Voter ID Card', note: 'With same address for added proof', required: false, icon: 'vote' },
        ]
      },
      {
        id: 'birth',
        title: 'Birth Certificate',
        subtitle: 'Official Birth Registration',
        icon: 'baby',
        color: '#8b5cf6',
        colorRgb: '139,92,246',
        gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
        lightBg: '#faf5ff',
        note: 'Official record of birth date and place. Required for school admissions, passport, and legal matters.',
        docs: [
          { name: 'Hospital Discharge Summary', note: 'Issued by hospital at time of birth', required: true, icon: 'hospital' },
          { name: 'Application Form', note: 'Filled by parents or legal guardian', required: true, icon: 'file-text' },
          { name: "Father's Aadhaar Card", note: 'Self-attested photocopy', required: true, icon: 'user' },
          { name: "Mother's Aadhaar Card", note: 'Self-attested photocopy', required: true, icon: 'user' },
          { name: 'Parental Declaration / Affidavit', note: 'Notarized if birth not registered at birth', required: false, icon: 'scroll-text' },
          { name: 'Marriage Certificate of Parents', note: 'May be required in some cases', required: false, icon: 'heart-handshake' },
        ]
      },
    ];
    return `
      <style>
        @keyframes docFadeSlide {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .doc-tab-main { display: flex; flex-direction: column; gap: 1.5rem; }
        .doc-card-premium {
          background: #ffffff;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 2px 12px rgba(0,0,0,0.07);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
          animation: docFadeSlide 0.4s ease both;
        }
        .doc-card-premium:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 32px rgba(0,0,0,0.11);
        }
        .doc-card-banner {
          position: relative;
          padding: 1.5rem 1.75rem 1.35rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          overflow: hidden;
          cursor: pointer;
          user-select: none;
        }
        .doc-card-banner::after {
          content: '';
          position: absolute;
          top: -30px; right: -30px;
          width: 120px; height: 120px;
          border-radius: 50%;
          background: rgba(255,255,255,0.12);
          pointer-events: none;
        }
        .doc-banner-left { display: flex; align-items: center; gap: 1rem; }
        .doc-banner-icon-circle {
          width: 52px; height: 52px;
          border-radius: 50%;
          background: rgba(255,255,255,0.22);
          display: flex; align-items: center; justify-content: center;
          border: 2px solid rgba(255,255,255,0.35);
          flex-shrink: 0;
        }
        .doc-banner-text { display: flex; flex-direction: column; gap: 0.2rem; }
        .doc-banner-title { font-size: 1.1rem; font-weight: 800; color: #ffffff; line-height: 1.2; }
        .doc-banner-subtitle {
          font-size: 0.72rem; font-weight: 600;
          color: rgba(255,255,255,0.8);
          text-transform: uppercase; letter-spacing: 0.6px;
        }
        .doc-banner-right { display: flex; flex-direction: column; align-items: flex-end; gap: 0.4rem; }
        .doc-banner-count-pill {
          font-size: 0.72rem; font-weight: 700; color: #ffffff;
          background: rgba(255,255,255,0.22);
          padding: 0.25rem 0.65rem; border-radius: 50px;
          border: 1px solid rgba(255,255,255,0.35);
        }
        .doc-banner-chevron { color: rgba(255,255,255,0.8); transition: transform 0.3s ease; }
        .doc-banner-chevron.open { transform: rotate(180deg); }
        .doc-progress-bar-wrap { height: 4px; }
        .doc-progress-bar-fill { height: 100%; transition: width 0.6s ease; }
        .doc-card-body {
          padding: 1.5rem 1.75rem;
          display: flex; flex-direction: column; gap: 1rem;
          background: #ffffff;
        }
        .doc-purpose-strip {
          display: flex; gap: 0.6rem; align-items: flex-start;
          padding: 0.7rem 1rem; border-radius: 10px;
          font-size: 0.82rem; color: #475569; line-height: 1.5;
        }
        .doc-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;
        }
        .doc-chip {
          display: flex; align-items: flex-start; gap: 0.7rem;
          padding: 0.75rem 0.9rem; border-radius: 12px;
          border: 1.5px solid #e2e8f0; background: #ffffff;
          transition: all 0.18s ease; position: relative; overflow: hidden;
        }
        .doc-chip:hover {
          border-color: var(--chip-color, #008080);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.07);
        }
        .doc-chip-icon {
          width: 34px; height: 34px; border-radius: 8px;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .doc-chip-body { display: flex; flex-direction: column; gap: 0.1rem; flex: 1; min-width: 0; }
        .doc-chip-name { font-weight: 700; font-size: 0.82rem; color: #1e293b; line-height: 1.3; }
        .doc-chip-note { font-size: 0.72rem; color: #64748b; line-height: 1.4; }
        .doc-chip-badge {
          position: absolute; top: 0.5rem; right: 0.5rem;
          font-size: 0.58rem; font-weight: 800;
          padding: 0.1rem 0.4rem; border-radius: 50px;
          text-transform: uppercase; letter-spacing: 0.4px;
        }
        .doc-chip-badge.req {
          background: rgba(var(--chip-rgb,0,128,128), 0.12);
          color: var(--chip-color, #008080);
          border: 1px solid rgba(var(--chip-rgb,0,128,128), 0.25);
        }
        .doc-chip-badge.opt {
          background: #f1f5f9; color: #94a3b8; border: 1px solid #e2e8f0;
        }
        .doc-section-label {
          display: flex; align-items: center; gap: 0.5rem;
          font-size: 0.72rem; font-weight: 700;
          text-transform: uppercase; letter-spacing: 0.5px; color: #94a3b8;
          padding: 0 0.25rem;
        }
        .doc-section-label::after {
          content: ''; flex: 1; height: 1px; background: #e2e8f0;
        }
      </style>

      <div class="dashboard-header">
        <div class="dashboard-title-group">
          <h1>Document Requirement Guide</h1>
          <p>Review all required and optional documents for each certificate type before applying.</p>
        </div>
      </div>

      <div class="doc-tab-main">
        ${folders.map((folder, idx) => {
          const reqDocs = folder.docs.filter(d => d.required);
          const optDocs = folder.docs.filter(d => !d.required);
          const progress = Math.round((reqDocs.length / folder.docs.length) * 100);
          return `
          <div class="doc-card-premium" style="animation-delay:${idx * 0.08}s">
            <div class="doc-card-banner" id="folder-toggle-${folder.id}" style="background:${folder.gradient}">
              <div class="doc-banner-left">
                <div class="doc-banner-icon-circle">
                  <i data-lucide="${folder.icon}" style="width:26px;height:26px;color:#ffffff;"></i>
                </div>
                <div class="doc-banner-text">
                  <span class="doc-banner-title">${folder.title}</span>
                  <span class="doc-banner-subtitle">${folder.subtitle}</span>
                </div>
              </div>
              <div class="doc-banner-right">
                <span class="doc-banner-count-pill">${reqDocs.length} Required · ${optDocs.length} Optional</span>
                <i data-lucide="chevron-down" class="doc-banner-chevron open" style="width:18px;height:18px;"></i>
              </div>
            </div>

            <div class="doc-progress-bar-wrap" style="background:rgba(${folder.colorRgb},0.15)">
              <div class="doc-progress-bar-fill" style="width:${progress}%;background:${folder.color};"></div>
            </div>

            <div class="doc-card-body" id="folder-body-${folder.id}">
              <div class="doc-purpose-strip" style="background:rgba(${folder.colorRgb},0.07);border-left:3px solid ${folder.color};">
                <i data-lucide="info" style="width:15px;height:15px;color:${folder.color};flex-shrink:0;margin-top:1px;"></i>
                <span>${folder.note}</span>
              </div>

              ${reqDocs.length > 0 ? `
                <div class="doc-section-label">
                  <i data-lucide="shield-check" style="width:12px;height:12px;color:${folder.color};"></i>
                  Mandatory Documents
                </div>
                <div class="doc-grid">
                  ${reqDocs.map(doc => `
                    <div class="doc-chip" style="--chip-color:${folder.color};--chip-rgb:${folder.colorRgb};">
                      <div class="doc-chip-icon" style="background:rgba(${folder.colorRgb},0.1);">
                        <i data-lucide="${doc.icon}" style="width:16px;height:16px;color:${folder.color};"></i>
                      </div>
                      <div class="doc-chip-body">
                        <span class="doc-chip-name">${doc.name}</span>
                        <span class="doc-chip-note">${doc.note}</span>
                      </div>
                      <span class="doc-chip-badge req" style="--chip-color:${folder.color};--chip-rgb:${folder.colorRgb};">Required</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}

              ${optDocs.length > 0 ? `
                <div class="doc-section-label">
                  <i data-lucide="circle-dashed" style="width:12px;height:12px;color:#94a3b8;"></i>
                  Optional / Supporting
                </div>
                <div class="doc-grid">
                  ${optDocs.map(doc => `
                    <div class="doc-chip" style="--chip-color:#94a3b8;--chip-rgb:148,163,184;">
                      <div class="doc-chip-icon" style="background:#f1f5f9;">
                        <i data-lucide="${doc.icon}" style="width:16px;height:16px;color:#64748b;"></i>
                      </div>
                      <div class="doc-chip-body">
                        <span class="doc-chip-name">${doc.name}</span>
                        <span class="doc-chip-note">${doc.note}</span>
                      </div>
                      <span class="doc-chip-badge opt">Optional</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderTimelineStepper(app) {
    // Determine completed index
    let completedCount = 0;
    if (app.status === 'Approved') {
      completedCount = 4;
    } else if (app.status === 'Rejected') {
      completedCount = 1; // only submitted is green
    } else {
      // Pending or Under Review
      // if timeline[2].completed is true, then Under Review
      if (app.timeline[2].completed) {
        completedCount = 3;
      } else if (app.timeline[1].completed) {
        completedCount = 2;
      } else {
        completedCount = 1;
      }
    }

    const percentage = completedCount === 4 ? 90 : completedCount === 3 ? 60 : completedCount === 2 ? 30 : 0;

    return `
      <div class="stepper-progress-fill" style="width: ${percentage}%;"></div>
      
      <div class="stepper-step ${completedCount >= 1 ? 'completed' : ''} ${completedCount === 1 ? 'active' : ''}">
        <div class="step-circle">${completedCount >= 1 ? '✓' : '1'}</div>
        <span class="step-label">Submitted</span>
        <span class="step-date">${app.timeline[0].date || ''}</span>
      </div>
      
      <div class="stepper-step ${completedCount >= 2 ? 'completed' : ''} ${completedCount === 2 ? 'active' : ''}">
        <div class="step-circle">${completedCount >= 2 ? '✓' : '2'}</div>
        <span class="step-label">Verification Pending</span>
        <span class="step-date">${app.timeline[1].date || ''}</span>
      </div>
      
      <div class="stepper-step ${completedCount >= 3 ? 'completed' : ''} ${completedCount === 3 ? 'active' : ''}">
        <div class="step-circle">${completedCount >= 3 ? '✓' : '3'}</div>
        <span class="step-label">Under Review</span>
        <span class="step-date">${app.timeline[2].date || ''}</span>
      </div>
      
      <div class="stepper-step ${completedCount === 4 ? 'completed' : ''} ${completedCount === 4 ? 'active' : ''} ${app.status === 'Rejected' ? 'rejected-step' : ''}">
        <div class="step-circle">${app.status === 'Rejected' ? '✗' : completedCount === 4 ? '✓' : '4'}</div>
        <span class="step-label">${app.status === 'Rejected' ? 'Rejected' : 'Issued'}</span>
        <span class="step-date">${app.timeline[3].date || ''}</span>
      </div>
    `;
  }

  function bindEvents() {
    // Tab switching
    document.getElementById('side-db')?.addEventListener('click', () => { activeTab = 'dashboard'; render(); });
    document.getElementById('side-new-app')?.addEventListener('click', () => { activeTab = 'new-app'; render(); });
    document.getElementById('side-track')?.addEventListener('click', () => { activeTab = 'track'; render(); });
    document.getElementById('side-documents')?.addEventListener('click', () => { activeTab = 'documents'; render(); });
    document.getElementById('side-profile')?.addEventListener('click', () => { activeTab = 'profile'; render(); });
    document.getElementById('side-logout')?.addEventListener('click', () => onLogout());
    document.getElementById('btn-quick-apply')?.addEventListener('click', () => { activeTab = 'new-app'; render(); });
    document.getElementById('btn-cancel-apply')?.addEventListener('click', () => { activeTab = 'dashboard'; render(); });
    document.getElementById('btn-goto-docs')?.addEventListener('click', () => { activeTab = 'documents'; render(); });

    // Folder toggle accordion
    ['income','caste','residence','birth'].forEach(id => {
      const toggle = document.getElementById(`folder-toggle-${id}`);
      const body = document.getElementById(`folder-body-${id}`);
      const chevron = toggle?.querySelector('.doc-banner-chevron');
      if (toggle && body) {
        toggle.addEventListener('click', () => {
          const isOpen = body.style.display !== 'none';
          body.style.display = isOpen ? 'none' : 'flex';
          if (chevron) {
            chevron.classList.toggle('open', !isOpen);
          }
        });
      }
    });

    // Track Button inside Table
    document.querySelectorAll('.btn-track-app').forEach(btn => {
      btn.addEventListener('click', (e) => {
        selectedAppId = e.target.getAttribute('data-id');
        activeTab = 'track';
        render();
      });
    });

    // Track selection side panel clicks
    document.querySelectorAll('.track-item-select').forEach(card => {
      card.addEventListener('click', (e) => {
        const id = card.getAttribute('data-id');
        selectedAppId = id;
        render();
      });
    });

    // Certificate Type select listener for dynamic inputs
    const selectCert = document.getElementById('app-certtype');
    selectCert?.addEventListener('change', (e) => {
      const type = e.target.value;
      const area = document.getElementById('dynamic-fields-area');
      if (!area) return;

      if (type === 'Income Certificate') {
        area.innerHTML = `
          <div class="dashboard-form-grid" style="padding:0; border-top:1px solid #e2e8f0; padding-top:1.5rem; margin-top:1.5rem;">
            <div class="form-group">
              <label class="form-label">Annual Family Income (INR)</label>
              <div class="form-input-wrapper">
                <i data-lucide="indian-rupee" class="form-input-icon"></i>
                <input type="number" id="field-income" class="form-input" placeholder="e.g. 150000" required>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Source of Income</label>
              <input type="text" id="field-income-src" class="form-input" style="padding-left:1rem;" placeholder="e.g. Agriculture / Business" required>
            </div>
          </div>
        `;
      } else if (type === 'Caste Certificate') {
        area.innerHTML = `
          <div class="dashboard-form-grid" style="padding:0; border-top:1px solid #e2e8f0; padding-top:1.5rem; margin-top:1.5rem;">
            <div class="form-group">
              <label class="form-label">Caste Category</label>
              <select id="field-caste" class="select-input" required>
                <option value="" disabled selected>Select Category</option>
                <option value="SC">Scheduled Caste (SC)</option>
                <option value="ST">Scheduled Tribe (ST)</option>
                <option value="BC">Backward Class (BC)</option>
                <option value="OC">Open Category (OC)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Sub-Caste Name</label>
              <input type="text" id="field-subcaste" class="form-input" style="padding-left:1rem;" placeholder="e.g. Mala / Madiga / Kapu" required>
            </div>
          </div>
        `;
      } else if (type === 'Residence Certificate') {
        area.innerHTML = `
          <div class="dashboard-form-grid" style="padding:0; border-top:1px solid #e2e8f0; padding-top:1.5rem; margin-top:1.5rem;">
            <div class="form-group">
              <label class="form-label">Years of Stay at Current Address</label>
              <div class="form-input-wrapper">
                <i data-lucide="calendar" class="form-input-icon"></i>
                <input type="number" id="field-stay-years" class="form-input" placeholder="e.g. 5" required>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Land Registry/Property ID (Optional)</label>
              <input type="text" id="field-property-id" class="form-input" style="padding-left:1rem;" placeholder="e.g. VSP-RGD-48209">
            </div>
          </div>
        `;
      } else if (type === 'Birth Certificate') {
        area.innerHTML = `
          <div class="dashboard-form-grid" style="padding:0; border-top:1px solid #e2e8f0; padding-top:1.5rem; margin-top:1.5rem;">
            <div class="form-group">
              <label class="form-label">Date of Birth</label>
              <div class="form-input-wrapper">
                <i data-lucide="calendar-days" class="form-input-icon"></i>
                <input type="date" id="field-dob" class="form-input" required>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Hospital Registration / Birth Mark Reference</label>
              <input type="text" id="field-hospital-ref" class="form-input" style="padding-left:1rem;" placeholder="e.g. VGH-BR-2026/4902" required>
            </div>
          </div>
        `;
      }
      lucide.createIcons();
    });

    // Dropzone Simulation
    const dropzone = document.getElementById('document-dropzone');
    dropzone?.addEventListener('click', () => {
      // Simulate file selection
      const filename = selectCert?.value ? selectCert.value.toLowerCase().replace(' ', '_') + "_proof.pdf" : "uploaded_document.pdf";
      document.getElementById('upload-status').style.display = 'block';
      document.getElementById('uploaded-filename').innerText = filename;
    });

    // Submit Application
    document.getElementById('form-submit-application')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('app-fullname').value.trim();
      const certType = document.getElementById('app-certtype').value;
      const mandal = document.getElementById('app-mandal').value;
      const docname = document.getElementById('uploaded-filename').innerText || "proof_document.pdf";

      if (!mandal) {
        alert('Please select your Mandal / Region before submitting.');
        return;
      }

      const newApp = addApplication(user.email, name, certType, [docname], mandal);
      alert(`Application submitted successfully!\nReference ID: ${newApp.id}\nMandal: ${mandal}\nVerification processes have been scheduled.`);
      activeTab = 'dashboard';
      render();
    });

    // Update Profile
    document.getElementById('form-update-profile')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newName = document.getElementById('profile-name').value.trim();
      try {
        await auth.currentUser.updateProfile({ displayName: newName });
        // Force state update and show alert
        const alertEl = document.getElementById('profile-alert');
        if (alertEl) {
          alertEl.style.display = 'block';
          alertEl.innerText = 'Profile details updated successfully!';
          setTimeout(() => {
            alertEl.style.display = 'none';
          }, 3000);
        }
        user.displayName = newName;
      } catch (err) {
        console.error(err);
        alert('Could not update profile display name.');
      }
    });

    // Download Certificate Simulation
    document.querySelectorAll('.btn-download-cert').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const appsList = getApplicationsByUser(user.email);
        const app = appsList.find(a => a.id === id);
        if (!app) return;

        simulateCertificateDownload(app);
      });
    });
  }

  function simulateCertificateDownload(app) {
    // Generate a simple text-based data URL representing a certificate PDF or document
    const content = `
=============================================================================
                  GOVERNMENT OF ANDHRA PRADESH
              DEPARTMENT OF INFORMATION & TECHNOLOGY
=============================================================================

This is to certify that the application submitted by ${app.applicantName} 
for the issuance of an official:

                 >> ${app.certificateType.toUpperCase()} <<

under Application Reference ID: ${app.id} has been verified and processed by 
authorized departmental verification executives.

Applicant Email: ${app.applicantEmail}
Submission Date: ${app.dateSubmitted}
Issuance Date:   ${app.timeline[3].date ? app.timeline[3].date.split(' ')[0] : '2026-06-12'}

Verification Status: APPROVED & DIGITALLY SIGNED
Remarks: ${app.remarks || 'No remarks.'}

-----------------------------------------------------------------------------
This is a computer-generated certificate. It is cryptographically signed and 
does not require a physical signature. Verify status at https://certiflow.ap.gov.in
=============================================================================
`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CertiFlow_${app.certificateType.replace(' ', '_')}_${app.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  render();
}
