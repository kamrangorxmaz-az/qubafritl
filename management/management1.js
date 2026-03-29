// Management Paneli Xüsusi JavaScript Faylı

class ManagementPanel {
    constructor() {
        this.initializeEventListeners();
        this.loadManagementData();
        this.updateRealTimeData();
    }

    // Event listener-ləri işə sal
    initializeEventListeners() {
        // Quick action düymələri
        document.querySelectorAll('.quick-action-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                this.handleQuickAction(action);
            });
        });

        // Action düymələri
        document.querySelectorAll('.action-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                this.performAction(action);
            });
        });

        // Axtarış funksiyası
        const searchInput = document.getElementById('managementSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchManagementData(e.target.value);
            });
        }

        // Filtrləmə
        const filterSelect = document.getElementById('managementFilter');
        if (filterSelect) {
            filterSelect.addEventListener('change', (e) => {
                this.filterManagementData(e.target.value);
            });
        }
    }

    // İdarəetmə məlumatlarını yüklə
    async loadManagementData() {
        try {
            // Nümunə məlumatlar - real tətbiqdə API çağırışı olacaq
            const managementData = {
                stats: {
                    totalUsers: 245,
                    activeTeachers: 24,
                    activeStudents: 450,
                    activeClasses: 15
                },
                recentActivities: [
                    { type: 'user', action: 'created', user: 'Əli Məmmədov', time: '5 dəqiqə əvvəl' },
                    { type: 'class', action: 'updated', class: '10-A Fizika', time: '1 saat əvvəl' },
                    { type: 'grade', action: 'added', subject: 'Riyaziyyat', time: '3 saat əvvəl' },
                    { type: 'attendance', action: 'marked', date: 'Bugün', time: '4 saat əvvəl' }
                ],
                pendingTasks: [
                    { id: 1, task: 'Yeni şagird qeydiyyatları', priority: 'high', deadline: 'Bu gün' },
                    { id: 2, task: 'Hesabat generasiyası', priority: 'medium', deadline: 'Həftə sonu' },
                    { id: 3, task: 'Müəllim performansı qiymətləndirməsi', priority: 'low', deadline: 'Növbəti həftə' }
                ]
            };

            this.updateStats(managementData.stats);
            this.updateActivities(managementData.recentActivities);
            this.updateTasks(managementData.pendingTasks);
        } catch (error) {
            console.error('Məlumat yüklənmə xətası:', error);
            this.showNotification('Məlumatlar yüklənərkən xəta baş verdi', 'error');
        }
    }

    // Statistik məlumatları yenilə
    updateStats(stats) {
        document.getElementById('totalUsersCount').textContent = stats.totalUsers;
        document.getElementById('activeTeachersCount').textContent = stats.activeTeachers;
        document.getElementById('activeStudentsCount').textContent = stats.activeStudents;
        document.getElementById('activeClassesCount').textContent = stats.activeClasses;

        // Animasiya əlavə et
        this.animateNumbers();
    }

    // Rəqəmləri animasiya ilə göstər
    animateNumbers() {
        const counters = document.querySelectorAll('.stat-number');
        counters.forEach(counter => {
            const target = parseInt(counter.textContent);
            let current = 0;
            const increment = target / 100;
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    counter.textContent = target;
                    clearInterval(timer);
                } else {
                    counter.textContent = Math.floor(current);
                }
            }, 20);
        });
    }

    // Son fəaliyyətləri yenilə
    updateActivities(activities) {
        const activitiesList = document.getElementById('activitiesList');
        if (!activitiesList) return;

        activitiesList.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon ${activity.type}">
                    <i class="fas fa-${this.getActivityIcon(activity.type)}"></i>
                </div>
                <div class="activity-details">
                    <p><strong>${activity.user || activity.class || activity.subject}</strong> 
                    ${this.getActionText(activity.action)}</p>
                    <span class="activity-time">${activity.time}</span>
                </div>
            </div>
        `).join('');
    }

    // Tapşırıqları yenilə
    updateTasks(tasks) {
        const tasksList = document.getElementById('tasksList');
        if (!tasksList) return;

        tasksList.innerHTML = tasks.map(task => `
            <div class="task-item priority-${task.priority}">
                <div class="task-info">
                    <h4>${task.task}</h4>
                    <p>Son tarix: ${task.deadline}</p>
                </div>
                <div class="task-actions">
                    <button class="task-btn complete" data-task-id="${task.id}">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="task-btn edit" data-task-id="${task.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                </div>
            </div>
        `).join('');

        // Tapşırıq düymələri üçün event listener əlavə et
        document.querySelectorAll('.task-btn.complete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const taskId = e.currentTarget.dataset.taskId;
                this.completeTask(taskId);
            });
        });
    }

    // Real-time məlumatları yenilə
    updateRealTimeData() {
        // Hər 30 saniyədən bir məlumatları yenilə
        setInterval(() => {
            this.refreshData();
        }, 30000);

        // Saatı yenilə
        this.updateClock();
        setInterval(() => {
            this.updateClock();
        }, 1000);
    }

    // Saatı yenilə
    updateClock() {
        const now = new Date();
        const clockElement = document.getElementById('currentTime');
        if (clockElement) {
            clockElement.textContent = now.toLocaleTimeString('az-AZ', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
        }
    }

    // Məlumatları yenilə
    refreshData() {
        // API çağırışı üçün placeholder
        console.log('Məlumatlar yenilənir...');
        
        // Nümunə: Təsadüfi sayı yenilə
        const usersElement = document.getElementById('totalUsersCount');
        if (usersElement) {
            const current = parseInt(usersElement.textContent);
            const change = Math.floor(Math.random() * 5) - 2; // -2 və 2 arasında
            usersElement.textContent = Math.max(0, current + change);
        }
    }

    // Sürətli əməliyyatları idarə et
    handleQuickAction(action) {
        const actions = {
            'add-student': () => this.openAddStudentModal(),
            'add-teacher': () => this.openAddTeacherModal(),
            'create-class': () => this.openCreateClassModal(),
            'generate-report': () => this.generateReport(),
            'mark-attendance': () => this.markAttendance(),
            'send-notification': () => this.sendNotification()
        };

        if (actions[action]) {
            actions[action]();
        }
    }

    // Əməliyyatları yerinə yetir
    performAction(action) {
        switch(action) {
            case 'edit-user':
                this.editUser();
                break;
            case 'delete-user':
                this.deleteUser();
                break;
            case 'view-details':
                this.viewDetails();
                break;
            default:
                console.log('Naməlum əməliyyat:', action);
        }
    }

    // Modal pəncərələri
    openAddStudentModal() {
        this.showModal('Yeni Şagird', `
            <form id="addStudentForm">
                <div class="form-group">
                    <label>Ad Soyad *</label>
                    <input type="text" id="studentName" required>
                </div>
                <div class="form-group">
                    <label>Sinif *</label>
                    <select id="studentClass" required>
                        <option value="">Seçin</option>
                        <option value="9">9-cu sinif</option>
                        <option value="10">10-cu sinif</option>
                        <option value="11">11-ci sinif</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Valideyn Email</label>
                    <input type="email" id="parentEmail">
                </div>
            </form>
        `, () => this.addStudent());
    }

    openAddTeacherModal() {
        this.showModal('Yeni Müəllim', `
            <form id="addTeacherForm">
                <div class="form-group">
                    <label>Ad Soyad *</label>
                    <input type="text" id="teacherName" required>
                </div>
                <div class="form-group">
                    <label>İxtisas *</label>
                    <select id="teacherSubject" required>
                        <option value="">Seçin</option>
                        <option value="math">Riyaziyyat</option>
                        <option value="physics">Fizika</option>
                        <option value="informatics">İnformatika</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Email *</label>
                    <input type="email" id="teacherEmail" required>
                </div>
            </form>
        `, () => this.addTeacher());
    }

    // Modal göstər
    showModal(title, content, onConfirm) {
        const modalHTML = `
            <div class="modal-overlay" id="managementModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>${title}</h3>
                        <span class="modal-close">&times;</span>
                    </div>
                    <div class="modal-body">
                        ${content}
                    </div>
                    <div class="modal-footer">
                        <button class="btn-secondary" id="modalCancel">Ləğv et</button>
                        <button class="btn-primary" id="modalConfirm">Təsdiq et</button>
                    </div>
                </div>
            </div>
        `;

        // Köhnə modalı sil
        const oldModal = document.getElementById('managementModal');
        if (oldModal) oldModal.remove();

        // Yeni modalı əlavə et
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Event listener-ləri əlavə et
        document.querySelector('.modal-close').addEventListener('click', this.closeModal);
        document.getElementById('modalCancel').addEventListener('click', this.closeModal);
        document.getElementById('modalConfirm').addEventListener('click', () => {
            if (onConfirm) onConfirm();
            this.closeModal();
        });
    }

    // Modalı bağla
    closeModal() {
        const modal = document.getElementById('managementModal');
        if (modal) modal.remove();
    }

    // Bildiriş göstər
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 
                              type === 'error' ? 'exclamation-circle' : 
                              'info-circle'}"></i>
            <span>${message}</span>
        `;

        document.body.appendChild(notification);

        // 5 saniyədən sonra sil
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    // Yardımçı funksiyalar
    getActivityIcon(type) {
        const icons = {
            user: 'user-plus',
            class: 'chalkboard-teacher',
            grade: 'chart-line',
            attendance: 'calendar-check'
        };
        return icons[type] || 'circle';
    }

    getActionText(action) {
        const texts = {
            created: 'qeydiyyata alındı',
            updated: 'yeniləndi',
            added: 'əlavə edildi',
            marked: 'qeyd edildi'
        };
        return texts[action] || action;
    }

    // Axtarış funksiyası
    searchManagementData(query) {
        console.log('Axtarış:', query);
        // Real tətbiqdə API çağırışı olacaq
    }

    // Filtrləmə funksiyası
    filterManagementData(filter) {
        console.log('Filtr:', filter);
        // Real tətbiqdə API çağırışı olacaq
    }

    // Nümunə metodlar
    addStudent() {
        const name = document.getElementById('studentName').value;
        const className = document.getElementById('studentClass').value;
        
        if (!name || !className) {
            this.showNotification('Zəhmət olmasa bütün tələb olunan sahələri doldurun', 'error');
            return;
        }

        this.showNotification(`${name} adlı şagird uğurla əlavə edildi`, 'success');
        this.loadManagementData(); // Məlumatları yenilə
    }

    addTeacher() {
        const name = document.getElementById('teacherName').value;
        const subject = document.getElementById('teacherSubject').value;
        const email = document.getElementById('teacherEmail').value;
        
        if (!name || !subject || !email) {
            this.showNotification('Zəhmət olmasa bütün tələb olunan sahələri doldurun', 'error');
            return;
        }

        this.showNotification(`${name} adlı müəllim uğurla əlavə edildi`, 'success');
        this.loadManagementData(); // Məlumatları yenilə
    }

    completeTask(taskId) {
        this.showNotification(`Tapşırıq #${taskId} tamamlandı olaraq qeyd edildi`, 'success');
        // Real tətbiqdə API çağırışı olacaq
    }
}

// Sənəd yükləndikdə ManagementPanel-i işə sal
document.addEventListener('DOMContentLoaded', () => {
    const managementPanel = new ManagementPanel();
    
    // Qlobal olaraq əlçatan etmək üçün (lazım ola bilər)
    window.managementPanel = managementPanel;
});