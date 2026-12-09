
class SituationRoom {
    constructor() {
        this.sidebar = document.getElementById('sidebar');
        this.sidebarToggle = document.getElementById('sidebarToggle');
        this.sidebarOverlay = document.getElementById('sidebarOverlay');

        this.init();
    }

    init() {
        alert('Welcome to situation room')
        if (!this.sidebar || !this.sidebarToggle || !this.sidebarOverlay) {
            return;
        }

        this.sidebarToggle.addEventListener('click', () => {
            this.toggleSidebar();
        });

        this.sidebarOverlay.addEventListener('click', () => {
            this.closeSidebar();
        });

        this.sidebar.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                this.closeSidebar();
            });
        });
    }

    toggleSidebar() {
        const isOpen = this.sidebar.classList.toggle('show');

        this.sidebarOverlay.classList.toggle('show', isOpen);
        this.sidebarToggle.setAttribute('aria-expanded', String(isOpen));
    }

    closeSidebar() {
        this.sidebar.classList.remove('show');
        this.sidebarOverlay.classList.remove('show');
        this.sidebarToggle.setAttribute('aria-expanded', 'false');
    }
}

export default SituationRoom;
