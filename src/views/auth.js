import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile
} from 'firebase/auth';

export function renderCitizenAuth(container, auth, onLoginSuccess) {
  let activeTab = 'login'; // 'login' or 'signup' or 'forgot'

  function render() {
    if (activeTab === 'login') {
      container.innerHTML = `
        <div class="auth-page-wrapper animate-fade-in">
          <div class="auth-card">
            <div class="auth-card-header">
              <img src="/src/assets/emblem.svg" alt="Emblem" class="gov-emblem" style="width: 50px; height: 50px; margin: 0 auto 0.5rem; filter: brightness(0) invert(1);">
              <h2>Citizen Portal</h2>
              <p>Secure login to access digital certificate services</p>
            </div>
            
            <div class="auth-tabs">
              <button class="auth-tab-btn active" id="tab-login">Login</button>
              <button class="auth-tab-btn" id="tab-signup">Register</button>
            </div>

            <div class="auth-card-body">
              <div id="auth-alert" style="display:none; padding: 0.75rem 1rem; border-radius: 6px; margin-bottom: 1.25rem; font-size: 0.85rem; font-weight: 500;"></div>
              
              <!-- Demo Credentials Helper -->
              <div style="background-color: var(--accent-teal-glow); border: 1px solid rgba(0,128,128,0.2); border-radius: 8px; padding: 0.75rem; margin-bottom: 1.25rem; font-size: 0.8rem; color: var(--primary-navy); display: flex; align-items: center; gap: 0.5rem;">
                <i data-lucide="info" style="color: var(--accent-teal); width: 16px; flex-shrink: 0;"></i>
                <span><strong>Demo Login:</strong> citizen@certiflow.com / citizen123</span>
              </div>

              <form id="citizen-login-form">
                <div class="form-group">
                  <label class="form-label">Email Address</label>
                  <div class="form-input-wrapper">
                    <i data-lucide="mail" class="form-input-icon"></i>
                    <input type="email" id="login-email" class="form-input" placeholder="e.g. citizen@example.com" required>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">Password</label>
                  <div class="form-input-wrapper">
                    <i data-lucide="lock" class="form-input-icon"></i>
                    <input type="password" id="login-password" class="form-input" placeholder="••••••••" required>
                  </div>
                </div>

                <div class="form-actions">
                  <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer; color: var(--text-muted);">
                    <input type="checkbox" style="accent-color: var(--accent-teal);"> Remember Me
                  </label>
                  <a href="#" class="forgot-link" id="btn-goto-forgot">Forgot Password?</a>
                </div>

                <button type="submit" class="auth-submit-btn" id="btn-login-submit">
                  <i data-lucide="log-in"></i> Sign In
                </button>
              </form>

              <div class="auth-divider">or sign in with</div>

              <button class="btn-google" id="btn-google-signin">
                <svg class="google-icon" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.48 14.98 1 12 1 7.35 1 3.37 3.68 1.43 7.62l3.87 3C6.21 7.62 8.89 5.04 12 5.04z"/>
                  <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.7 2.87c2.16-2 3.73-4.94 3.73-8.6z"/>
                  <path fill="#FBBC05" d="M5.3 14.62c-.24-.73-.38-1.5-.38-2.31s.14-1.58.38-2.31l-3.87-3C.53 8.89 0 10.39 0 12s.53 3.11 1.43 5.02l3.87-3z"/>
                  <path fill="#34A853" d="M12 23c3.24 0 5.97-1.09 7.96-2.96l-3.7-2.87c-1.03.69-2.36 1.11-4.26 1.11-3.11 0-5.79-2.58-6.7-5.58l-3.87 3C3.37 20.32 7.35 23 12 23z"/>
                </svg>
                Google Account
              </button>
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'signup') {
      container.innerHTML = `
        <div class="auth-page-wrapper animate-fade-in">
          <div class="auth-card">
            <div class="auth-card-header">
              <img src="/src/assets/emblem.svg" alt="Emblem" class="gov-emblem" style="width: 50px; height: 50px; margin: 0 auto 0.5rem; filter: brightness(0) invert(1);">
              <h2>Citizen Registration</h2>
              <p>Create a secure account to apply for certificates online</p>
            </div>
            
            <div class="auth-tabs">
              <button class="auth-tab-btn" id="tab-login">Login</button>
              <button class="auth-tab-btn active" id="tab-signup">Register</button>
            </div>

            <div class="auth-card-body">
              <div id="auth-alert" style="display:none; padding: 0.75rem 1rem; border-radius: 6px; margin-bottom: 1.25rem; font-size: 0.85rem; font-weight: 500;"></div>
              
              <form id="citizen-signup-form">
                <div class="form-group">
                  <label class="form-label">Full Name</label>
                  <div class="form-input-wrapper">
                    <i data-lucide="user" class="form-input-icon"></i>
                    <input type="text" id="signup-name" class="form-input" placeholder="e.g. Rahul Sharma" required>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">Email Address</label>
                  <div class="form-input-wrapper">
                    <i data-lucide="mail" class="form-input-icon"></i>
                    <input type="email" id="signup-email" class="form-input" placeholder="e.g. rahul@example.com" required>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">Password</label>
                  <div class="form-input-wrapper">
                    <i data-lucide="lock" class="form-input-icon"></i>
                    <input type="password" id="signup-password" class="form-input" placeholder="Min. 6 characters" required>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">Confirm Password</label>
                  <div class="form-input-wrapper">
                    <i data-lucide="lock" class="form-input-icon"></i>
                    <input type="password" id="signup-confirm-password" class="form-input" placeholder="Repeat password" required>
                  </div>
                </div>

                <button type="submit" class="auth-submit-btn" id="btn-signup-submit" style="margin-top: 1rem;">
                  <i data-lucide="user-plus"></i> Create Account
                </button>
              </form>
            </div>
          </div>
        </div>
      `;
    } else {
      // Forgot Password tab
      container.innerHTML = `
        <div class="auth-page-wrapper animate-fade-in">
          <div class="auth-card">
            <div class="auth-card-header">
              <img src="/src/assets/emblem.svg" alt="Emblem" class="gov-emblem" style="width: 50px; height: 50px; margin: 0 auto 0.5rem; filter: brightness(0) invert(1);">
              <h2>Reset Password</h2>
              <p>Enter your email to receive a password reset link</p>
            </div>

            <div class="auth-card-body">
              <div id="auth-alert" style="display:none; padding: 0.75rem 1rem; border-radius: 6px; margin-bottom: 1.25rem; font-size: 0.85rem; font-weight: 500;"></div>
              
              <form id="citizen-forgot-form">
                <div class="form-group" style="margin-bottom: 2rem;">
                  <label class="form-label">Email Address</label>
                  <div class="form-input-wrapper">
                    <i data-lucide="mail" class="form-input-icon"></i>
                    <input type="email" id="forgot-email" class="form-input" placeholder="e.g. citizen@example.com" required>
                  </div>
                </div>

                <button type="submit" class="auth-submit-btn" id="btn-forgot-submit" style="margin-bottom: 1rem;">
                  <i data-lucide="mail-warning"></i> Send Reset Link
                </button>
                
                <button type="button" class="btn btn-secondary" id="btn-back-to-login" style="width: 100%; color: var(--text-dark); border-color: #cbd5e1;">
                  Back to Login
                </button>
              </form>
            </div>
          </div>
        </div>
      `;
    }

    lucide.createIcons();
    bindEvents();
  }

  function showAlert(msg, isSuccess = false) {
    const alertEl = document.getElementById('auth-alert');
    if (!alertEl) return;
    alertEl.style.display = 'block';
    alertEl.innerText = msg;
    if (isSuccess) {
      alertEl.style.backgroundColor = 'var(--success-green-bg)';
      alertEl.style.color = 'var(--success-green)';
      alertEl.style.border = '1px solid rgba(16, 185, 129, 0.2)';
    } else {
      alertEl.style.backgroundColor = 'var(--danger-red-bg)';
      alertEl.style.color = 'var(--danger-red)';
      alertEl.style.border = '1px solid rgba(239, 68, 68, 0.2)';
    }
  }

  function bindEvents() {
    // Tabs
    document.getElementById('tab-login')?.addEventListener('click', () => {
      activeTab = 'login';
      render();
    });
    document.getElementById('tab-signup')?.addEventListener('click', () => {
      activeTab = 'signup';
      render();
    });
    document.getElementById('btn-goto-forgot')?.addEventListener('click', (e) => {
      e.preventDefault();
      activeTab = 'forgot';
      render();
    });
    document.getElementById('btn-back-to-login')?.addEventListener('click', () => {
      activeTab = 'login';
      render();
    });

    // Form Submissions
    document.getElementById('citizen-login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const btn = document.getElementById('btn-login-submit');

      // Offline bypass fallback credentials
      if (email.toLowerCase() === 'citizen@certiflow.com' && password === 'citizen123') {
        localStorage.setItem('certiflow_session', JSON.stringify({
          email: 'citizen@certiflow.com',
          displayName: 'Demo Citizen',
          providerData: [{ providerId: 'custom' }]
        }));
        onLoginSuccess('citizen');
        return;
      }

      try {
        btn.disabled = true;
        btn.innerHTML = `<span style="animation: pulse-subtle 1s infinite;">Signing In...</span>`;
        await signInWithEmailAndPassword(auth, email, password);
        onLoginSuccess('citizen');
      } catch (err) {
        console.error(err);
        let errorMsg = 'Invalid email or password. Please try again.';
        if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
          errorMsg = 'Incorrect email or password combination.';
        } else if (err.code === 'auth/invalid-credential') {
          errorMsg = 'Invalid credentials entered.';
        }
        showAlert(errorMsg, false);
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="log-in"></i> Sign In`;
        lucide.createIcons();
      }
    });

    document.getElementById('citizen-signup-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('signup-name').value.trim();
      const email = document.getElementById('signup-email').value.trim();
      const password = document.getElementById('signup-password').value;
      const confirmPassword = document.getElementById('signup-confirm-password').value;
      const btn = document.getElementById('btn-signup-submit');

      if (password !== confirmPassword) {
        showAlert('Passwords do not match.', false);
        return;
      }

      if (password.length < 6) {
        showAlert('Password must be at least 6 characters.', false);
        return;
      }

      try {
        btn.disabled = true;
        btn.innerHTML = `<span style="animation: pulse-subtle 1s infinite;">Registering...</span>`;
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        showAlert('Registration successful! Redirecting...', true);
        setTimeout(() => {
          onLoginSuccess('citizen');
        }, 1000);
      } catch (err) {
        console.error(err);
        let errorMsg = 'Registration failed. Please check details.';
        if (err.code === 'auth/email-already-in-use') {
          errorMsg = 'This email is already registered.';
        }
        showAlert(errorMsg, false);
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="user-plus"></i> Create Account`;
        lucide.createIcons();
      }
    });

    document.getElementById('citizen-forgot-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('forgot-email').value.trim();
      const btn = document.getElementById('btn-forgot-submit');

      try {
        btn.disabled = true;
        btn.innerHTML = `<span style="animation: pulse-subtle 1s infinite;">Sending...</span>`;
        await sendPasswordResetEmail(auth, email);
        showAlert('Password reset email sent. Please check your inbox.', true);
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="mail-warning"></i> Send Reset Link`;
        lucide.createIcons();
      } catch (err) {
        console.error(err);
        showAlert('Could not send reset link. Verify your email address.', false);
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="mail-warning"></i> Send Reset Link`;
        lucide.createIcons();
      }
    });

    document.getElementById('btn-google-signin')?.addEventListener('click', async () => {
      const provider = new GoogleAuthProvider();
      try {
        await signInWithPopup(auth, provider);
        onLoginSuccess('citizen');
      } catch (err) {
        console.error(err);
        showAlert('Google Sign-in failed or cancelled.', false);
      }
    });
  }

  render();
}

export function renderAdminAuth(container, auth, onLoginSuccess) {
  const adminEmails = ["admin@certiflow.com"];
  let isUnauthorized = false;

  function render() {
    if (isUnauthorized) {
      container.innerHTML = `
        <div class="auth-page-wrapper animate-fade-in">
          <div class="auth-card" style="border-color: var(--danger-red);">
            <div class="auth-card-header" style="background-color: var(--primary-navy-dark);">
              <i data-lucide="shield-alert" style="width: 50px; height: 50px; color: var(--danger-red); margin: 0 auto 0.5rem; display: block;"></i>
              <h2 style="color: var(--danger-red);">Unauthorized Access</h2>
              <p>Your account credentials are not registered as an Administrator</p>
            </div>
            <div class="auth-card-body" style="text-align: center;">
              <p style="margin-bottom: 2rem; font-size: 0.95rem; color: var(--text-muted);">
                Access is restricted to authorized department personnel only. Please sign in with an administrator account or contact system IT support.
              </p>
              <button class="btn btn-teal" id="btn-unauth-back" style="width: 100%;">
                Return to Login
              </button>
            </div>
          </div>
        </div>
      `;
      lucide.createIcons();
      document.getElementById('btn-unauth-back')?.addEventListener('click', () => {
        isUnauthorized = false;
        render();
      });
      return;
    }

    container.innerHTML = `
      <div class="auth-page-wrapper animate-fade-in">
        <div class="auth-card">
          <div class="auth-card-header" style="background-color: var(--primary-navy-dark);">
            <img src="/src/assets/emblem.svg" alt="Emblem" class="gov-emblem" style="width: 50px; height: 50px; margin: 0 auto 0.5rem; filter: brightness(0) invert(1);">
            <h2>Administrator Login</h2>
            <p>Access administration controls and workflow monitoring</p>
          </div>

          <div class="auth-card-body">
            <div id="auth-alert" style="display:none; padding: 0.75rem 1rem; border-radius: 6px; margin-bottom: 1.25rem; font-size: 0.85rem; font-weight: 500;"></div>
            
            <!-- Demo Credentials Helper -->
            <div style="background-color: var(--accent-teal-glow); border: 1px solid rgba(0,128,128,0.2); border-radius: 8px; padding: 0.75rem; margin-bottom: 1.25rem; font-size: 0.8rem; color: var(--primary-navy); display: flex; align-items: center; gap: 0.5rem;">
              <i data-lucide="info" style="color: var(--accent-teal); width: 16px; flex-shrink: 0;"></i>
              <span><strong>Demo Login:</strong> admin@certiflow.com / admin123</span>
            </div>

            <form id="admin-login-form">
              <div class="form-group">
                <label class="form-label">Admin Email</label>
                <div class="form-input-wrapper">
                  <i data-lucide="shield" class="form-input-icon"></i>
                  <input type="email" id="admin-email" class="form-input" placeholder="e.g. admin@certiflow.com" required>
                </div>
              </div>

              <div class="form-group" style="margin-bottom: 2rem;">
                <label class="form-label">Password</label>
                <div class="form-input-wrapper">
                  <i data-lucide="lock" class="form-input-icon"></i>
                  <input type="password" id="admin-password" class="form-input" placeholder="••••••••" required>
                </div>
              </div>

              <button type="submit" class="auth-submit-btn" id="btn-admin-submit" style="background-color: var(--primary-navy);">
                <i data-lucide="shield-check"></i> Sign In as Admin
              </button>
              
              <button type="button" class="btn btn-outline-teal" id="btn-admin-autofill" style="width: 100%; margin-top: 1rem; border-color: rgba(0, 128, 128, 0.3); color: var(--accent-teal);">
                <i data-lucide="sparkles"></i> One-Click Admin Sign In
              </button>
            </form>
          </div>
        </div>
      </div>
    `;

    lucide.createIcons();
    bindAdminEvents();
  }

  function showAlert(msg) {
    const alertEl = document.getElementById('auth-alert');
    if (!alertEl) return;
    alertEl.style.display = 'block';
    alertEl.innerText = msg;
    alertEl.style.backgroundColor = 'var(--danger-red-bg)';
    alertEl.style.color = 'var(--danger-red)';
    alertEl.style.border = '1px solid rgba(239, 68, 68, 0.2)';
  }

  function bindAdminEvents() {
    document.getElementById('btn-admin-autofill')?.addEventListener('click', () => {
      document.getElementById('admin-email').value = 'admin@certiflow.com';
      document.getElementById('admin-password').value = 'admin123';
      document.getElementById('btn-admin-submit').click();
    });

    document.getElementById('admin-login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('admin-email').value.trim();
      const password = document.getElementById('admin-password').value;
      const btn = document.getElementById('btn-admin-submit');

      // Offline bypass fallback credentials
      if (email.toLowerCase() === 'admin@certiflow.com' && password === 'admin123') {
        localStorage.setItem('certiflow_session', JSON.stringify({
          email: 'admin@certiflow.com',
          displayName: 'System Admin',
          providerData: [{ providerId: 'custom' }]
        }));
        onLoginSuccess('admin');
        return;
      }

      try {
        btn.disabled = true;
        btn.innerHTML = `<span style="animation: pulse-subtle 1s infinite;">Authorizing...</span>`;
        
        // Log in the user via Firebase auth
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        
        // Check if email exists in predefined admin list
        if (adminEmails.includes(userCredential.user.email.toLowerCase())) {
          onLoginSuccess('admin');
        } else {
          // Log out immediately as they are not authorized admin
          await auth.signOut();
          isUnauthorized = true;
          render();
        }
      } catch (err) {
        console.error(err);
        showAlert('Incorrect Administrator credentials or network issue.');
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="shield-check"></i> Sign In as Admin`;
        lucide.createIcons();
      }
    });
  }

  render();
}
