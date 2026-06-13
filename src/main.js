import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth';
import { renderHome } from './views/home';
import { renderCitizenAuth, renderAdminAuth } from './views/auth';
import { renderCitizenDashboard } from './views/citizenDashboard';
import { renderAdminDashboard } from './views/adminDashboard';
import { initializeDB } from './utils/db';

// Firebase Configuration provided by user
const firebaseConfig = {
  apiKey: "AIzaSyApkEVirzD2epDRUsJmw7YJXkItDPMZpXY",
  authDomain: "cspproject-2226.firebaseapp.com",
  projectId: "cspproject-2226",
  storageBucket: "cspproject-2226.firebasestorage.app",
  messagingSenderId: "455290750881",
  appId: "1:455290750881:web:98d74e8f487ec35ff2ade0",
  measurementId: "G-WJ7PLL1FS3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Predefined Admin Emails
const adminEmails = ["admin@certiflow.com"];

// Global Auth State
let currentUser = null;
let userRole = null; // 'citizen' or 'admin'

// Initialize Mock Database and trigger router once loaded
initializeDB().then(() => {
  router();
});

// Router DOM Viewport
const viewport = document.getElementById('app-viewport');

// Hash Router
async function router() {
  const hash = window.location.hash || '#/';

  // Highlight active link in header
  updateActiveHeaderLink(hash);

  // Sync session from localStorage if present
  if (!currentUser) {
    const localSession = localStorage.getItem('certiflow_session');
    if (localSession) {
      const parsed = JSON.parse(localSession);
      currentUser = parsed;
      userRole = parsed.email === 'admin@certiflow.com' ? 'admin' : 'citizen';
      updateHeaderActions();
    }
  }

  // Protected route redirects
  if (hash === '#/citizen-dashboard') {
    if (!currentUser) {
      window.location.hash = '#/citizen-auth';
      return;
    }
    if (userRole === 'admin') {
      window.location.hash = '#/admin-dashboard';
      return;
    }
    renderCitizenDashboard(viewport, auth, currentUser, handleLogout);
    return;
  }

  if (hash === '#/admin-dashboard') {
    if (!currentUser) {
      window.location.hash = '#/admin-login';
      return;
    }
    if (userRole !== 'admin') {
      // User is logged in but not an admin -> show unauthorized in the admin login view
      window.location.hash = '#/admin-login';
      return;
    }
    renderAdminDashboard(viewport, auth, currentUser, handleLogout);
    return;
  }

  // Guest Redirects (if logged in, don't show login forms)
  if (hash === '#/citizen-auth') {
    if (currentUser && userRole === 'citizen') {
      window.location.hash = '#/citizen-dashboard';
      return;
    }
    renderCitizenAuth(viewport, auth, (role) => handleLoginSuccess(role));
    return;
  }

  if (hash === '#/admin-login') {
    if (currentUser && userRole === 'admin') {
      window.location.hash = '#/admin-dashboard';
      return;
    }
    renderAdminAuth(viewport, auth, (role) => handleLoginSuccess(role));
    return;
  }

  // Section Anchors for Landing Page
  if (hash.startsWith('#/about') || hash.startsWith('#/services') || hash.startsWith('#/contact')) {
    renderHome(viewport);
    // Smooth scroll to element
    const id = hash.replace('#/', '');
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
    return;
  }

  // Default Fallback: Home View
  renderHome(viewport);
}

// Update Active Nav Link
function updateActiveHeaderLink(hash) {
  document.querySelectorAll('.nav-link').forEach(link => {
    const route = link.getAttribute('data-route');
    if (hash === '#/' && route === 'home') {
      link.classList.add('active');
    } else if (hash.startsWith('#/' + route) && route !== 'home') {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Update Header Navigation & CTA Actions dynamically based on Auth Status
function updateHeaderActions() {
  const actionsContainer = document.getElementById('header-auth-actions');
  const navMenu = document.getElementById('main-nav-menu');
  if (!actionsContainer) return;

  if (currentUser) {
    if (userRole === 'admin') {
      // Admin Header view
      navMenu.innerHTML = `
        <a href="#/admin-dashboard" class="nav-link active" data-route="admin-dashboard">Admin Panel</a>
        <a href="#/admin-dashboard" class="nav-link" data-route="resources">Infrastructure</a>
      `;
      actionsContainer.innerHTML = `
        <span style="font-size:0.85rem; font-weight:600; color:#ffffff; background-color: var(--primary-navy-light); padding: 0.5rem 1rem; border-radius: 6px; border: 1px solid rgba(255,255,255,0.1);">
          <i data-lucide="shield-check" style="width:14px; height:14px; display:inline-block; vertical-align:middle; margin-right:4px;"></i> Admin Mode
        </span>
        <button class="btn btn-secondary" id="btn-header-logout" style="border-color: rgba(255,255,255,0.2);">
          <i data-lucide="log-out"></i> Log Out
        </button>
      `;
    } else {
      // Citizen Header view
      navMenu.innerHTML = `
        <a href="#/" class="nav-link" data-route="home">Home</a>
        <a href="#/citizen-dashboard" class="nav-link active" data-route="citizen-dashboard">My Dashboard</a>
        <a href="#/citizen-dashboard" class="nav-link" data-route="track">Track Applications</a>
      `;
      actionsContainer.innerHTML = `
        <a href="#/citizen-dashboard" class="btn btn-secondary" style="border-color: rgba(255,255,255,0.2);">
          <i data-lucide="user"></i> Portal Overview
        </a>
        <button class="btn btn-secondary" id="btn-header-logout" style="border-color: rgba(255,255,255,0.2);">
          <i data-lucide="log-out"></i> Log Out
        </button>
      `;
    }

    document.getElementById('btn-header-logout')?.addEventListener('click', handleLogout);
  } else {
    // Guest Header view
    navMenu.innerHTML = `
      <a href="#/" class="nav-link active" data-route="home">Home</a>
      <a href="#/about" class="nav-link" data-route="about">About</a>
      <a href="#/services" class="nav-link" data-route="services">Services</a>
      <a href="#/contact" class="nav-link" data-route="contact">Contact</a>
    `;
    actionsContainer.innerHTML = `
      <a href="#/citizen-auth" class="btn btn-secondary" id="nav-btn-citizen">
        <i data-lucide="user"></i> Citizen Login
      </a>
      <a href="#/admin-login" class="btn btn-outline-teal" id="nav-btn-admin" style="color: #ffffff; border-color: rgba(255,255,255,0.4)">
        <i data-lucide="shield-check"></i> Admin Login
      </a>
    `;
  }
  lucide.createIcons();
}

// Redirect Handlers on Authentication Actions
function handleLoginSuccess(role) {
  userRole = role;
  if (role === 'admin') {
    window.location.hash = '#/admin-dashboard';
  } else {
    window.location.hash = '#/citizen-dashboard';
  }
}

async function handleLogout() {
  try {
    await signOut(auth);
    currentUser = null;
    userRole = null;
    window.location.hash = '#/';
  } catch (err) {
    console.error('Logout error:', err);
  }
}

// Monitor Authentication State
onAuthStateChanged(auth, (user) => {
  currentUser = user;
  if (user) {
    // Resolve role based on email check
    if (adminEmails.includes(user.email.toLowerCase())) {
      userRole = 'admin';
    } else {
      userRole = 'citizen';
    }
  } else {
    userRole = null;
  }

  updateHeaderActions();
  router(); // Force-trigger routing to handle dashboard protection on state resolves
});

// Routing listeners
window.addEventListener('hashchange', router);
window.addEventListener('load', router);
window.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
});
