import PortfolioModel from '../models/PortfolioModel.js';
import ClientView from '../views/ClientView.js';

export default class AppPresenter {
    saveAuthToken(value) {
        try { sessionStorage.setItem('sys_auth_token', value); return true; } catch (e) { }
        try { localStorage.setItem('sys_auth_token', value); return true; } catch (e) { }
        return false;
    }

    constructor() {
        this.model = new PortfolioModel();
        this.clientView = new ClientView();
        
        this.clientView.onSendMessage = async (msgData) => {
            await this.model.addMessage(msgData);
            await this.model.logEvent('MESSAGE_SENT');
            const profile = await this.model.getProfile();
            if (profile && profile.email) {
                this.openMailClient(profile.email, msgData);
            }
            this.clientView.showContactSuccess();
        };

        this.clientView.onTrackEvent = async (type, metadata) => {
            await this.model.logEvent(type, metadata);
        };

        const uiStores = new Set(['profile', 'projects', 'skills', 'experience', 'education', 'settings']);
        this.model.setOnSync((storeName) => {
            if (!storeName || uiStores.has(storeName)) {
                this.refreshApp();
            }
        });
    }

    async init() {
        try {
            await this.model.init({ skipSeed: true });
            await this.refreshApp();
            await this.model.logEvent('PAGE_LOAD', { referrer: document.referrer, screen: `${window.innerWidth}x${window.innerHeight}` });
        } catch (error) {
            // Keep pre-rendered static HTML intact if Firebase is unreachable
            console.warn("Firebase hydration skipped, using static fallback:", error);
        }
    }

    async getFullData() {
        return {
            profile: await this.model.getProfile(),
            projects: await this.model.getAllItems('projects'),
            skills: await this.model.getAllItems('skills'),
            experience: await this.model.getAllItems('experience'),
            education: await this.model.getAllItems('education'),
            layout: await this.model.getLayoutConfig() || { sections: ['about', 'skills', 'projects', 'experience', 'contact'] }
        };
    }

    async refreshApp() {
        // Fetch fresh data from Firebase backend
        const data = await this.getFullData();
        
        // Render UI
        this.clientView.render(data);
    }

    openMailClient(toEmail, msgData) {
        const subject = `Portfolio Inquiry: ${msgData.subject || 'New Message'}`;
        const bodyLines = [
            `Name: ${msgData.name || 'Anonymous'}`,
            `Reply-To: ${msgData.email || 'Not provided'}`,
            '',
            `${msgData.message || ''}`,
            '',
            '---',
            'Sent from portfolio contact form.'
        ];
        const body = encodeURIComponent(bodyLines.join('\r\n'));
        const mailtoUrl = `mailto:${encodeURIComponent(toEmail)}?subject=${encodeURIComponent(subject)}&body=${body}`;

        try {
            window.location.href = mailtoUrl;
        } catch (err) {
            console.error('Failed to open email client:', err);
        }
    }
}
