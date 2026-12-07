import PortfolioModel from '../models/PortfolioModel.js';
import AdminView from '../views/AdminView_v33.js';

export default class AdminPresenter {
    getAuthToken() {
        try { const token = sessionStorage.getItem('sys_auth_token'); if (token) return token; } catch (e) { }
        try { const token = localStorage.getItem('sys_auth_token'); if (token) return token; } catch (e) { }
        return null;
    }

    clearAuthToken() {
        try { sessionStorage.removeItem('sys_auth_token'); } catch (e) { }
        try { localStorage.removeItem('sys_auth_token'); } catch (e) { }
    }

    constructor() {
        this.model = new PortfolioModel();
        this.adminView = new AdminView();

        this.adminView.onSaveProfile = async (data) => {
            try {
                await this.model.updateProfile(data);
                this.refreshApp();
            } catch (error) {
                console.error("CRITICAL_SYSTEM_ERROR: Profile Sync Failed.", error);
                alert(`SYSTEM ERROR: [${error.name}] Failed to save identity core. Details: ${error.message}`);
            }
        };

        this.adminView.onSaveItem = async (collection, data) => {
            try {
                if (data.id) {
                    // Keep existing order if merely editing content
                    let item = await this.model.db.get(collection, data.id);
                    if(data.order === null || isNaN(data.order)) data.order = item ? item.order : null;
                    await this.model.updateItem(collection, data);
                } else {
                    // Remove empty id to allow Firebase to generate a stable key via model helper
                    delete data.id;
                    await this.model.addItem(collection, data);
                }
                this.refreshApp();
            } catch (error) {
                console.error(`CRITICAL_SYSTEM_ERROR: ${collection.toUpperCase()}_PERSISTENCE_FAILURE`, error);
                alert(`SYSTEM ERROR: [${error.name}] Failed to commit changes to ${collection}. Details: ${error.message}`);
            }
        };

        this.adminView.onMarkMessageRead = async (id) => {
            try {
                await this.model.markMessageRead(id);
                this.refreshApp();
            } catch (error) {
                alert(`SYSTEM ERROR: Failed to update transmission status: ${error.message}`);
            }
        };

        this.adminView.onReorderSections = async (sectionsArray) => {
            await this.model.updateLayoutConfig(sectionsArray);
            // Non-destructive layout save - no reload necessary
        };

        this.adminView.onDeleteItem = async (collection, id) => {
            try {
                await this.model.deleteItem(collection, id);
                this.refreshApp();
            } catch (error) {
                alert(`SYSTEM ERROR: Failed to delete ${collection} record: ${error.message}`);
            }
        };

        this.adminView.onReorderItems = async (collection, orderMapping) => {
            await this.model.updateOrder(collection, orderMapping);
            // We do NOT call refreshApp() here to respect the user's dragged state immediately without flickering
            // The dragged state accurately reflects the saved DB state conceptually until hard reload.
        };

        this.adminView.onExportData = async () => {
            const data = await this.model.exportFullData();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `portfolio_vault_backup_${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
        };

        this.adminView.onImportData = async (jsonData) => {
            if(confirm("CRITICAL WARNING: This will overwrite your entire system state and permanently delete all current records. Proceed with system restoration?")) {
                try {
                    await this.model.importFullData(jsonData);
                    alert("SYSTEM RESTORE COMPLETE. RELOADING MAIN CONTROL INTERFACE.");
                    window.location.reload();
                } catch(e) {
                    alert("FATAL ERROR DURING RESTORE: " + e.message);
                }
            }
        };

        this.adminView.onLogout = async () => {
            await this.model.db.signOutAdmin();
            window.location.href = 'index.html';
        };

        this.model.setOnSync((storeName) => {
            const uiStores = new Set(['profile', 'projects', 'skills', 'experience', 'education', 'settings', 'messages', 'analytics']);
            if (!storeName || uiStores.has(storeName)) {
                this.refreshApp();
            }
        });
    }

    renderLoginScreen(errorMsg = '') {
        const root = document.getElementById('admin-root');
        if (!root) return;
        root.innerHTML = `
            <div class="vw-100 vh-100 d-flex justify-content-center align-items-center bg-dark text-white p-3" style="background: #07070a;">
                <div class="glass-card p-4 p-md-5 rounded-4 shadow-lg" style="width: 420px; max-width: 100%; border: 1px solid rgba(0, 240, 255, 0.2);">
                    <h2 class="h4 fw-bold font-monospace mb-2 text-white">OS<span style="color: var(--accent-primary);">.PRIME</span> ADMIN</h2>
                    <p class="text-secondary small mb-4">Sign in with your Firebase Admin email and password.</p>
                    <form id="admin-login-form">
                        <div class="mb-3">
                            <label for="admin-email" class="form-label small text-secondary text-uppercase font-monospace">Email</label>
                            <input id="admin-email" type="email" class="form-control bg-dark text-white border-secondary" required autocomplete="email" placeholder="charuka03bc@gmail.com">
                        </div>
                        <div class="mb-3">
                            <label for="admin-password" class="form-label small text-secondary text-uppercase font-monospace">Password</label>
                            <input id="admin-password" type="password" class="form-control bg-dark text-white border-secondary" required autocomplete="current-password">
                        </div>
                        <div id="admin-login-error" class="text-danger small mb-3 ${errorMsg ? '' : 'd-none'}"></div>
                        <button type="submit" class="btn w-100 rounded-pill py-2 fw-bold" style="background: linear-gradient(90deg, var(--accent-primary), var(--accent-secondary)); color: #000; border: none;">
                            Sign In
                        </button>
                    </form>
                    <div class="text-center mt-4">
                        <a href="index.html" class="text-secondary small text-decoration-none font-monospace">&larr; Back to Portfolio</a>
                    </div>
                </div>
            </div>`;
        if (errorMsg) {
            root.querySelector('#admin-login-error').textContent = errorMsg;
        }
        root.querySelector('#admin-login-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = root.querySelector('#admin-email').value.trim();
            const pwd = root.querySelector('#admin-password').value;
            const errEl = root.querySelector('#admin-login-error');
            errEl.classList.add('d-none');
            try {
                await this.model.db.signInAdmin(email, pwd);
                await this.refreshApp();
            } catch (err) {
                errEl.textContent = err?.message || 'Sign-in failed.';
                errEl.classList.remove('d-none');
            }
        });
    }

    async init() {
        try {
            await this.model.init({ requireAdminAuth: true, skipSeed: true });
            const user = await this.model.db.getCurrentUser();
            if (!user || user.isAnonymous) {
                this.renderLoginScreen();
                return;
            }
            await this.refreshApp();
        } catch (error) {
            console.error("Failed to initialize Admin System:", error);
            document.getElementById('admin-root').innerHTML = `
                <div class="vw-100 vh-100 d-flex justify-content-center align-items-center bg-dark text-white">
                    <div class="text-center">
                        <i class="fas fa-lock fa-3x text-danger mb-4"></i>
                        <h2 class="text-danger fw-bold">Initialization Failed</h2>
                        <p class="text-secondary">Failed to initialize Firebase admin pipeline: <code class="text-light">${error.name || error.message || 'Unknown Error'}</code></p>
                    </div>
                </div>`;
        }
    }

    async getFullData() {
        return {
            profile: await this.model.getProfile(),
            projects: await this.model.getAllItems('projects'),
            skills: await this.model.getAllItems('skills'),
            experience: await this.model.getAllItems('experience'),
            education: await this.model.getAllItems('education'),
            messages: await this.model.getMessages(),
            layout: await this.model.getLayoutConfig() || { sections: ['about', 'skills', 'projects', 'experience', 'contact'] },
            analytics: await this.model.getAnalyticsSummary()
        };
    }

    async refreshApp() {
        // Fetch fresh data from Firebase backend which applies sorting via the model automatically
        const data = await this.getFullData();
        
        // Render UI
        this.adminView.render(data);
    }
}
