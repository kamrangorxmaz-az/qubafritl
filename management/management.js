// Rəhbərlik Paneli Xüsusi JavaScript Faylı
class ManagementPanel {
    constructor() {
        this.currentUser = null;
        this.charts = {};
        this.modals = {};
        this.data = {
            students: [],
            teachers: [],
            classes: [],
            attendance: [],
            grades: [],
            events: [],
            reports: []
        };
        
        this.initialize();
    }

    // İlkin işləri həyata keçir
    initialize() {
        this.loadCurrentUser();
        this.setupEventListeners();
        this.initializeCharts();
        this.loadAllData();
        this.updateCurrentTime();
        this.showDashboard();
    }

    // Cari istifadəçini yüklə
    loadCurrentUser() {
        const userData = localStorage.getItem('currentUser');
        if (userData) {
            this.currentUser = JSON.parse(userData);
            document.getElementById('managerName').textContent = this.currentUser.name;
            document.getElementById('managerEmail').textContent = this.currentUser.email;
        } else {
            // Nümunə məlumat
            this.currentUser = {
                name: 'Direktor Əhmədov İlqar',
                email: 'rehber@qubafritl.edu.az',
                role: 'director'
            };
        }
    }

    // Event listener-ləri quraşdır
    setupEventListeners() {
        // Menyu klikləri
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const target = item.dataset.target;
                this.openSection(target);
            });
        });

        // Çıxış düyməsi
        document.querySelector('.btn-logout').addEventListener('click', () => this.logout());

        // Dashboard yeniləmə düyməsi
        document.querySelectorAll('.btn-sm').forEach(btn => {
            if (btn.textContent.includes('Yenilə')) {
                btn.addEventListener('click', () => this.loadDashboardData());
            }
        });

        // Tab düymələri
        document.querySelectorAll('.tab-btn').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabId = tab.getAttribute('onclick').match(/showStatsTab\('(.*?)'\)/)[1];
                this.showTab(tabId);
            });
        });

        // Modal bağlama düymələri
        document.querySelectorAll('.modal-close, .modal .btn-secondary').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) this.closeModal(modal.id);
            });
        });

        // Tarix filtrləri
        document.getElementById('attendanceDate').addEventListener('change', () => this.loadAttendance());
        document.getElementById('attendanceClass').addEventListener('change', () => this.loadAttendance());
        document.getElementById('attendanceSubject').addEventListener('change', () => this.loadAttendance());

        // Performans filtrləri
        document.getElementById('performancePeriod').addEventListener('change', () => this.loadPerformance());
        document.getElementById('performanceClass').addEventListener('change', () => this.loadPerformance());
        document.getElementById('performanceSubject').addEventListener('change', () => this.loadPerformance());

        // Axtarış input-ları
        document.getElementById('studentStatsSearch').addEventListener('input', () => this.filterStudentStats());
        document.getElementById('userSearch').addEventListener('input', () => this.filterUsers());

        // Klaviatura əmrləri
        document.addEventListener('keydown', (e) => {
            // ESC ilə modal bağlama
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    this.closeModal(modal.id);
                });
            }
            
            // Ctrl+S ilə yadda saxla
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.saveChanges();
            }
        });

        // Təqvim naviqasiyası
        document.querySelector('.calendar-header .btn-sm:nth-child(1)').addEventListener('click', () => this.prevMonth());
        document.querySelector('.calendar-header .btn-sm:nth-child(3)').addEventListener('click', () => this.nextMonth());
    }

    // Chart-ları işə sal
    initializeCharts() {
        // Cins paylanması üçün pie chart
        this.charts.gender = this.createChart('genderChart', {
            type: 'pie',
            data: {
                labels: ['Qızlar', 'Oğlanlar'],
                datasets: [{
                    data: [45, 55],
                    backgroundColor: ['#ff6b6b', '#4d96ff'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.raw}%`;
                            }
                        }
                    }
                }
            }
        });

        // Davamiyyət trendi üçün line chart
        this.charts.attendanceTrend = this.createChart('attendanceTrendChart', {
            type: 'line',
            data: {
                labels: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'İyn'],
                datasets: [{
                    label: 'Davamiyyət (%)',
                    data: [92, 94, 91, 95, 93, 96],
                    borderColor: '#27ae60',
                    backgroundColor: 'rgba(39, 174, 96, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 85,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });

        // Sinif üzrə orta qiymət üçün bar chart
        this.charts.classAvg = this.createChart('classAvgChart', {
            type: 'bar',
            data: {
                labels: ['9A', '9B', '10A', '10B', '11A', '11B', '12A'],
                datasets: [{
                    label: 'Orta qiymət',
                    data: [78, 82, 85, 79, 88, 91, 87],
                    backgroundColor: '#3498db',
                    borderColor: '#2980b9',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 70,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value;
                            }
                        }
                    }
                }
            }
        });

        // Aylıq davamiyyət üçün bar chart
        this.charts.monthlyAttendance = this.createChart('monthlyAttendanceChart', {
            type: 'bar',
            data: {
                labels: ['Həftə 1', 'Həftə 2', 'Həftə 3', 'Həftə 4'],
                datasets: [
                    {
                        label: 'İştirak',
                        data: [92, 94, 91, 95],
                        backgroundColor: '#27ae60'
                    },
                    {
                        label: 'Qeyri-iştirak',
                        data: [5, 3, 6, 2],
                        backgroundColor: '#e74c3c'
                    },
                    {
                        label: 'Gecikmə',
                        data: [3, 3, 3, 3],
                        backgroundColor: '#f39c12'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        stacked: true
                    },
                    y: {
                        stacked: true,
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    // Chart yarat
    createChart(canvasId, config) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;
        
        return new Chart(ctx, config);
    }

    // Bütün məlumatları yüklə
    async loadAllData() {
        try {
            await Promise.all([
                this.loadDashboardData(),
                this.loadStudents(),
                this.loadTeachers(),
                this.loadClasses(),
                this.loadAttendance(),
                this.loadEvents()
            ]);
            
            this.showToast('Məlumatlar uğurla yükləndi', 'success');
        } catch (error) {
            console.error('Məlumat yükləmə xətası:', error);
            this.showToast('Məlumatlar yüklənərkən xəta baş verdi', 'error');
        }
    }

    // Dashboard məlumatlarını yüklə
    async loadDashboardData() {
        // Nümunə məlumatlar - real tətbiqdə API çağırışı olacaq
        const dashboardData = {
            totalStudents: 450,
            activeTeachers: 24,
            avgAttendance: 93.5,
            avgGrade: 84.2,
            warnings: [
                { id: 1, name: 'Aydın Həsənov', class: '9A', reason: 'Davamiyyət problemi', avatar: 'AH' },
                { id: 2, name: 'Leyla Məmmədova', class: '10B', reason: 'Qiymət enişi', avatar: 'LM' },
                { id: 3, name: 'Rəşad Quliyev', class: '11A', reason: 'Davranış problemləri', avatar: 'RQ' }
            ],
            topPerformers: [
                { id: 1, name: 'Nərmin Əliyeva', class: '12A', average: 96.5, avatar: 'NƏ' },
                { id: 2, name: 'Kəmal Hüseynov', class: '11B', average: 95.8, avatar: 'KH' },
                { id: 3, name: 'Sevinc Qasımova', class: '10A', average: 94.2, avatar: 'SQ' }
            ],
            recentActivities: [
                { 
                    id: 1,
                    type: 'success',
                    icon: 'user-check',
                    title: 'Yeni şagird qeydiyyatı',
                    description: 'Əli Məmmədov 9A sinfinə əlavə edildi',
                    time: '10 dəqiqə əvvəl'
                },
                { 
                    id: 2,
                    type: 'warning',
                    icon: 'exclamation-triangle',
                    title: 'Davamiyyət xəbərdarlığı',
                    description: '9B sinfində davamiyyət aşağıdır',
                    time: '1 saat əvvəl'
                },
                { 
                    id: 3,
                    type: 'info',
                    icon: 'chalkboard-teacher',
                    title: 'Müəllim təyin edildi',
                    description: 'Fərqanə Həsənova 10A sinfinə fizika müəllimi təyin edildi',
                    time: '3 saat əvvəl'
                },
                { 
                    id: 4,
                    type: 'primary',
                    icon: 'chart-line',
                    title: 'Hesabat yaradıldı',
                    description: 'Aylıq akademik hesabat avtomatik yaradıldı',
                    time: '5 saat əvvəl'
                }
            ]
        };

        // Statistik məlumatları yenilə
        document.getElementById('totalStudents').textContent = dashboardData.totalStudents;
        document.getElementById('activeTeachers').textContent = dashboardData.activeTeachers;
        document.getElementById('avgAttendance').textContent = `${dashboardData.avgAttendance}%`;
        document.getElementById('avgGrade').textContent = dashboardData.avgGrade.toFixed(1);

        // Diqqət tələb edənlər siyahısı
        const warningList = document.getElementById('warningList');
        if (warningList) {
            warningList.innerHTML = dashboardData.warnings.map(warning => `
                <div class="warning-item">
                    <div class="warning-avatar">${warning.avatar}</div>
                    <div class="warning-info">
                        <h4>${warning.name}</h4>
                        <p>${warning.class} - ${warning.reason}</p>
                    </div>
                </div>
            `).join('');
        }

        // Ən yaxşı performans siyahısı
        const topPerformers = document.getElementById('topPerformers');
        if (topPerformers) {
            topPerformers.innerHTML = dashboardData.topPerformers.map(performer => `
                <div class="performer-item">
                    <div class="performer-avatar">${performer.avatar}</div>
                    <div class="performer-info">
                        <h4>${performer.name}</h4>
                        <p>${performer.class} - Orta: ${performer.average}</p>
                    </div>
                </div>
            `).join('');
        }

        // Son fəaliyyətlər siyahısı
        const activitiesList = document.getElementById('activitiesList');
        if (activitiesList) {
            activitiesList.innerHTML = dashboardData.recentActivities.map(activity => `
                <div class="activity-item">
                    <div class="activity-icon ${activity.type}">
                        <i class="fas fa-${activity.icon}"></i>
                    </div>
                    <div class="activity-details">
                        <p><strong>${activity.title}</strong> - ${activity.description}</p>
                        <span class="activity-time">${activity.time}</span>
                    </div>
                </div>
            `).join('');
        }

        return dashboardData;
    }

    // Şagird məlumatlarını yüklə
    async loadStudents() {
        // Nümunə məlumatlar
        this.data.students = [
            { id: 1, name: 'Aydın Həsənov', class: '9A', average: 78.5, attendance: 85, behavior: 'Yaxşı', performance: 'Kafi' },
            { id: 2, name: 'Leyla Məmmədova', class: '10B', average: 92.3, attendance: 97, behavior: 'Əla', performance: 'Əla' },
            { id: 3, name: 'Rəşad Quliyev', class: '11A', average: 65.2, attendance: 72, behavior: 'Orta', performance: 'Zəif' },
            { id: 4, name: 'Nərmin Əliyeva', class: '12A', average: 96.5, attendance: 99, behavior: 'Əla', performance: 'Əla' },
            { id: 5, name: 'Kəmal Hüseynov', class: '11B', average: 95.8, attendance: 98, behavior: 'Yaxşı', performance: 'Əla' },
            { id: 6, name: 'Sevinc Qasımova', class: '10A', average: 94.2, attendance: 96, behavior: 'Yaxşı', performance: 'Əla' }
        ];

        // Sinif filtrləri üçün təkrar olmayan sinif siyahısı
        const uniqueClasses = [...new Set(this.data.students.map(s => s.class))];
        
        // Filtrləri doldur
        const classSelectors = [
            'classFilterStats', 'attendanceClass', 'performanceClass', 'selectedClass',
            'compareClass1', 'compareClass2'
        ];
        
        classSelectors.forEach(selector => {
            const element = document.getElementById(selector);
            if (element) {
                element.innerHTML = '<option value="">Bütün Siniflər</option>' +
                    uniqueClasses.map(cls => `<option value="${cls}">${cls}</option>`).join('');
            }
        });

        return this.data.students;
    }

    // Müəllim məlumatlarını yüklə
    async loadTeachers() {
        // Nümunə məlumatlar
        this.data.teachers = [
            { 
                id: 1, 
                name: 'Fərqanə Həsənova', 
                subject: 'Fizika', 
                classes: ['10A', '10B', '11A'], 
                hours: 24, 
                averageGrade: 86.5, 
                studentRating: 4.8,
                performance: 'Əla'
            },
            { 
                id: 2, 
                name: 'Elvin Əliyev', 
                subject: 'Riyaziyyat', 
                classes: ['9A', '9B', '12A'], 
                hours: 30, 
                averageGrade: 89.2, 
                studentRating: 4.9,
                performance: 'Əla'
            },
            { 
                id: 3, 
                name: 'Günel Məmmədova', 
                subject: 'İnformatika', 
                classes: ['11A', '11B', '12A'], 
                hours: 28, 
                averageGrade: 91.5, 
                studentRating: 4.7,
                performance: 'Əla'
            },
            { 
                id: 4, 
                name: 'Rəşad Qurbanov', 
                subject: 'Kimya', 
                classes: ['10A', '11A', '11B'], 
                hours: 26, 
                averageGrade: 82.3, 
                studentRating: 4.5,
                performance: 'Yaxşı'
            }
        ];

        // Fənn filtrləri üçün təkrar olmayan fənn siyahısı
        const uniqueSubjects = [...new Set(this.data.teachers.map(t => t.subject))];
        const subjectSelectors = ['attendanceSubject', 'performanceSubject'];
        
        subjectSelectors.forEach(selector => {
            const element = document.getElementById(selector);
            if (element) {
                element.innerHTML = '<option value="">Bütün Fənlər</option>' +
                    uniqueSubjects.map(subject => `<option value="${subject}">${subject}</option>`).join('');
            }
        });

        // Müəllim cədvəlini yenilə
        this.updateTeachersTable();

        return this.data.teachers;
    }

    // Sinif məlumatlarını yüklə
    async loadClasses() {
        // Nümunə məlumatlar
        this.data.classes = [
            { id: 1, name: '9A', teacher: 'Elvin Əliyev', students: 25, averageGrade: 78.5, attendance: 92 },
            { id: 2, name: '9B', teacher: 'Elvin Əliyev', students: 24, averageGrade: 82.3, attendance: 94 },
            { id: 3, name: '10A', teacher: 'Fərqanə Həsənova', students: 26, averageGrade: 85.7, attendance: 91 },
            { id: 4, name: '10B', teacher: 'Fərqanə Həsənova', students: 25, averageGrade: 79.8, attendance: 89 },
            { id: 5, name: '11A', teacher: 'Günel Məmmədova', students: 27, averageGrade: 88.2, attendance: 96 },
            { id: 6, name: '11B', teacher: 'Günel Məmmədova', students: 26, averageGrade: 91.5, attendance: 98 },
            { id: 7, name: '12A', teacher: 'Elvin Əliyev', students: 28, averageGrade: 87.9, attendance: 95 }
        ];

        return this.data.classes;
    }

    // Davamiyyət məlumatlarını yüklə
    async loadAttendance() {
        const date = document.getElementById('attendanceDate').value;
        const classFilter = document.getElementById('attendanceClass').value;
        const subjectFilter = document.getElementById('attendanceSubject').value;

        // Nümunə məlumatlar - real tətbiqdə filtrə əsasən API çağırışı olacaq
        this.data.attendance = [
            { id: 1, student: 'Aydın Həsənov', class: '9A', date: '2025-01-15', subject: 'Riyaziyyat', status: 'absent', reason: 'Xəstə', note: 'Həkim arayışı təqdim edib' },
            { id: 2, student: 'Leyla Məmmədova', class: '10B', date: '2025-01-15', subject: 'Fizika', status: 'present', reason: '', note: '' },
            { id: 3, student: 'Rəşad Quliyev', class: '11A', date: '2025-01-15', subject: 'İnformatika', status: 'late', reason: 'Nəqliyyat problemi', note: '30 dəqiqə gecikmə' },
            { id: 4, student: 'Nərmin Əliyeva', class: '12A', date: '2025-01-15', subject: 'Kimya', status: 'present', reason: '', note: '' },
            { id: 5, student: 'Kəmal Hüseynov', class: '11B', date: '2025-01-15', subject: 'Riyaziyyat', status: 'excused', reason: 'Ailəvi vəziyyət', note: 'Valideyn məlumatlandırılıb' }
        ];

        // Filtrləmə
        let filteredAttendance = this.data.attendance;
        if (classFilter) {
            filteredAttendance = filteredAttendance.filter(a => a.class === classFilter);
        }
        if (subjectFilter) {
            filteredAttendance = filteredAttendance.filter(a => a.subject === subjectFilter);
        }

        // Cədvəli yenilə
        this.updateAttendanceTable(filteredAttendance);

        // Xülasəni hesabla
        this.calculateAttendanceSummary(filteredAttendance);

        return filteredAttendance;
    }

    // Tədbirləri yüklə
    async loadEvents() {
        // Nümunə məlumatlar
        this.data.events = [
            { id: 1, title: 'Məktəb Olimpiadası', date: '2025-01-20', type: 'competition', description: 'Riyaziyyat və fizika olimpiadası' },
            { id: 2, title: 'Valideyn Görüşü', date: '2025-01-25', type: 'meeting', description: '1-ci dövr nəticələrinin müzakirəsi' },
            { id: 3, title: 'Elmi Konfrans', date: '2025-02-05', type: 'conference', description: 'Gənc alimlər elmi konfransı' },
            { id: 4, title: 'İdman Yarışı', date: '2025-02-15', type: 'sports', description: 'Məktəblərarası idman yarışı' }
        ];

        // Təqvimi yenilə
        this.updateCalendar();

        // Yaxınlaşan tədbirləri yenilə
        this.updateUpcomingEvents();

        return this.data.events;
    }

    // Cədvəli yenilə
    updateAttendanceTable(attendanceData) {
        const tableBody = document.getElementById('attendanceTable');
        if (!tableBody) return;

        tableBody.innerHTML = attendanceData.map(record => {
            let statusBadge = '';
            switch (record.status) {
                case 'present':
                    statusBadge = '<span class="badge badge-success">İştirak</span>';
                    break;
                case 'absent':
                    statusBadge = '<span class="badge badge-danger">Qeyri-iştirak</span>';
                    break;
                case 'late':
                    statusBadge = '<span class="badge badge-warning">Gecikmə</span>';
                    break;
                case 'excused':
                    statusBadge = '<span class="badge badge-info">Üzrlü</span>';
                    break;
            }

            return `
                <tr>
                    <td>${record.student}</td>
                    <td>${record.class}</td>
                    <td>${record.date}</td>
                    <td>${record.subject}</td>
                    <td>${statusBadge}</td>
                    <td>${record.reason || '-'}</td>
                    <td>${record.note || '-'}</td>
                    <td>
                        <button class="btn-sm" onclick="managementPanel.editAttendance(${record.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-sm btn-danger" onclick="managementPanel.deleteAttendance(${record.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Davamiyyət xülasəsini hesabla
    calculateAttendanceSummary(attendanceData) {
        const total = attendanceData.length;
        if (total === 0) {
            document.getElementById('presentCount').textContent = '0';
            document.getElementById('presentPercent').textContent = '0%';
            document.getElementById('absentCount').textContent = '0';
            document.getElementById('absentPercent').textContent = '0%';
            document.getElementById('lateCount').textContent = '0';
            document.getElementById('latePercent').textContent = '0%';
            document.getElementById('excusedCount').textContent = '0';
            document.getElementById('excusedPercent').textContent = '0%';
            return;
        }

        const present = attendanceData.filter(a => a.status === 'present').length;
        const absent = attendanceData.filter(a => a.status === 'absent').length;
        const late = attendanceData.filter(a => a.status === 'late').length;
        const excused = attendanceData.filter(a => a.status === 'excused').length;

        document.getElementById('presentCount').textContent = present;
        document.getElementById('presentPercent').textContent = `${Math.round((present / total) * 100)}%`;
        document.getElementById('absentCount').textContent = absent;
        document.getElementById('absentPercent').textContent = `${Math.round((absent / total) * 100)}%`;
        document.getElementById('lateCount').textContent = late;
        document.getElementById('latePercent').textContent = `${Math.round((late / total) * 100)}%`;
        document.getElementById('excusedCount').textContent = excused;
        document.getElementById('excusedPercent').textContent = `${Math.round((excused / total) * 100)}%`;
    }

    // Müəllim cədvəlini yenilə
    updateTeachersTable() {
        const tableBody = document.getElementById('teachersPerformanceTable');
        if (!tableBody) return;

        tableBody.innerHTML = this.data.teachers.map(teacher => {
            const ratingStars = '★'.repeat(Math.floor(teacher.studentRating)) + 
                              (teacher.studentRating % 1 >= 0.5 ? '½' : '') +
                              '☆'.repeat(5 - Math.ceil(teacher.studentRating));
            
            let performanceBadge = '';
            switch (teacher.performance) {
                case 'Əla':
                    performanceBadge = '<span class="badge badge-success">Əla</span>';
                    break;
                case 'Yaxşı':
                    performanceBadge = '<span class="badge badge-primary">Yaxşı</span>';
                    break;
                case 'Orta':
                    performanceBadge = '<span class="badge badge-warning">Orta</span>';
                    break;
                case 'Zəif':
                    performanceBadge = '<span class="badge badge-danger">Zəif</span>';
                    break;
            }

            return `
                <tr>
                    <td>${teacher.name}</td>
                    <td>${teacher.subject}</td>
                    <td>${teacher.classes.join(', ')}</td>
                    <td>${teacher.hours} saat</td>
                    <td>${teacher.averageGrade.toFixed(1)}</td>
                    <td>${ratingStars} (${teacher.studentRating})</td>
                    <td>${performanceBadge}</td>
                    <td>
                        <button class="btn-sm" onclick="managementPanel.viewTeacherDetails(${teacher.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-sm" onclick="managementPanel.editTeacher(${teacher.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Təqvimi yenilə
    updateCalendar() {
        const calendar = document.getElementById('calendar');
        if (!calendar) return;

        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        
        document.getElementById('currentMonth').textContent = 
            now.toLocaleDateString('az-AZ', { month: 'long', year: 'numeric' });

        // Ayın ilk günü
        const firstDay = new Date(year, month, 1);
        // Ayın son günü
        const lastDay = new Date(year, month + 1, 0);
        // Ayın ilk gününün həftənin neçənci günü olduğu (0 = Bazar, 1 = Bazar ertəsi, ...)
        const firstDayIndex = firstDay.getDay();
        // Ayın günlərinin sayı
        const daysInMonth = lastDay.getDate();

        let calendarHTML = '';
        
        // Həftə günləri
        const weekdays = ['B', 'Be', 'Ça', 'C', 'Ca', 'Cü', 'Ş'];
        weekdays.forEach(day => {
            calendarHTML += `<div class="calendar-day weekday">${day}</div>`;
        });

        // Boş günlər
        for (let i = 0; i < firstDayIndex; i++) {
            calendarHTML += `<div class="calendar-day empty"></div>`;
        }

        // Günlər
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const isToday = date.toDateString() === new Date().toDateString();
            const isWeekend = date.getDay() === 0 || date.getDay() === 6;
            const hasEvent = this.data.events.some(event => 
                new Date(event.date).getDate() === day
            );
            
            let dayClass = 'calendar-day';
            if (isToday) dayClass += ' today';
            if (isWeekend) dayClass += ' weekend';
            if (hasEvent) dayClass += ' event';
            
            calendarHTML += `<div class="${dayClass}" data-date="${date.toISOString().split('T')[0]}">
                ${day}
                ${hasEvent ? '<div class="event-dot"></div>' : ''}
            </div>`;
        }

        calendar.innerHTML = calendarHTML;

        // Gün klikləri
        calendar.querySelectorAll('.calendar-day[data-date]').forEach(day => {
            day.addEventListener('click', () => {
                const date = day.dataset.date;
                this.showDayEvents(date);
            });
        });
    }

    // Yaxınlaşan tədbirləri yenilə
    updateUpcomingEvents() {
        const upcomingEvents = document.getElementById('upcomingEvents');
        if (!upcomingEvents) return;

        // Gələcək tədbirləri götür
        const now = new Date();
        const futureEvents = this.data.events
            .filter(event => new Date(event.date) > now)
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 5);

        upcomingEvents.innerHTML = futureEvents.map(event => {
            const date = new Date(event.date);
            const day = date.getDate();
            const month = date.toLocaleDateString('az-AZ', { month: 'short' });
            
            return `
                <div class="event-item">
                    <div class="event-date">
                        <span class="event-day">${day}</span>
                        <span class="event-month">${month}</span>
                    </div>
                    <div class="event-details">
                        <h4>${event.title}</h4>
                        <p>${event.description}</p>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Bölməni aç
    openSection(sectionId) {
        // Aktiv menyu elementlərini yenilə
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.target === sectionId) {
                item.classList.add('active');
            }
        });

        // Aktiv kontent bölmələrini yenilə
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
            if (section.id === sectionId) {
                section.classList.add('active');
                // Bölmə xüsusi işləri
                this.onSectionOpen(sectionId);
            }
        });

        // Mobil üçün sidebarı bağla
        if (window.innerWidth < 992) {
            document.querySelector('.sidebar').classList.remove('active');
        }
    }

    // Bölmə açıldıqda işləyəcək metod
    onSectionOpen(sectionId) {
        switch (sectionId) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'statistics':
                this.loadStatistics();
                break;
            case 'attendance':
                this.loadAttendance();
                break;
            case 'academic-performance':
                this.loadPerformance();
                break;
            case 'teachers-performance':
                this.loadTeachers();
                break;
            case 'class-monitoring':
                this.loadClassDetails();
                break;
            case 'reports':
                this.loadReports();
                break;
            case 'events':
                this.loadEvents();
                break;
        }
    }

    // Dashboard-u göstər
    showDashboard() {
        this.openSection('dashboard');
    }

    // Tab göstər
    showTab(tabId) {
        // Tab düymələrini yenilə
        document.querySelectorAll('.tab-btn').forEach(tab => {
            tab.classList.remove('active');
            if (tab.getAttribute('onclick').includes(tabId)) {
                tab.classList.add('active');
            }
        });

        // Tab məzmununu yenilə
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
            if (content.id === tabId) {
                content.classList.add('active');
            }
        });
    }

    // Modal göstər
    showModal(modalId, data = null) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            // Modal data ilə doldur
            if (data && this.modals[modalId]) {
                this.modals[modalId](data);
            }
        }
    }

    // Modal bağla
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    // Hazırkı vaxtı yenilə
    updateCurrentTime() {
        const update = () => {
            const now = new Date();
            const options = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            };
            
            const timeElement = document.getElementById('currentTime');
            if (timeElement) {
                timeElement.textContent = now.toLocaleDateString('az-AZ', options);
            }
        };
        
        update();
        setInterval(update, 1000);
    }

    // Statistikaları yüklə
    loadStatistics() {
        // Chart-ları yenilə
        if (this.charts.gender) {
            // Məlumatları yenilə
            this.charts.gender.data.datasets[0].data = [48, 52];
            this.charts.gender.update();
        }
        
        // Şagird statistikası cədvəlini doldur
        this.updateStudentStatsTable();
        
        // Müəllim statistikası cədvəlini doldur
        this.updateTeacherStatsTable();
    }

    // Şagird statistikası cədvəlini yenilə
    updateStudentStatsTable() {
        const tableBody = document.getElementById('studentStatsTable');
        if (!tableBody) return;

        tableBody.innerHTML = this.data.students.map(student => {
            let performanceLevel = '';
            let performanceClass = '';
            
            if (student.average >= 90) {
                performanceLevel = 'Əla';
                performanceClass = 'badge-success';
            } else if (student.average >= 75) {
                performanceLevel = 'Yaxşı';
                performanceClass = 'badge-primary';
            } else if (student.average >= 50) {
                performanceLevel = 'Kafi';
                performanceClass = 'badge-warning';
            } else {
                performanceLevel = 'Zəif';
                performanceClass = 'badge-danger';
            }

            let behaviorBadge = '';
            switch (student.behavior) {
                case 'Əla':
                    behaviorBadge = '<span class="badge badge-success">Əla</span>';
                    break;
                case 'Yaxşı':
                    behaviorBadge = '<span class="badge badge-primary">Yaxşı</span>';
                    break;
                case 'Orta':
                    behaviorBadge = '<span class="badge badge-warning">Orta</span>';
                    break;
                case 'Zəif':
                    behaviorBadge = '<span class="badge badge-danger">Zəif</span>';
                    break;
            }

            return `
                <tr>
                    <td>${student.name}</td>
                    <td>${student.class}</td>
                    <td>${student.average.toFixed(1)}</td>
                    <td>${student.attendance}%</td>
                    <td>${behaviorBadge}</td>
                    <td><span class="badge ${performanceClass}">${performanceLevel}</span></td>
                    <td>
                        <button class="btn-sm" onclick="managementPanel.viewStudentDetails(${student.id})">
                            <i class="fas fa-info-circle"></i> Detallar
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Müəllim statistikası cədvəlini yenilə
    updateTeacherStatsTable() {
        const tableBody = document.getElementById('teacherStatsTable');
        if (!tableBody) return;

        tableBody.innerHTML = this.data.teachers.map(teacher => {
            const ratingStars = '★'.repeat(Math.floor(teacher.studentRating)) + 
                              (teacher.studentRating % 1 >= 0.5 ? '½' : '') +
                              '☆'.repeat(5 - Math.ceil(teacher.studentRating));
            
            let performanceBadge = '';
            switch (teacher.performance) {
                case 'Əla':
                    performanceBadge = '<span class="badge badge-success">Əla</span>';
                    break;
                case 'Yaxşı':
                    performanceBadge = '<span class="badge badge-primary">Yaxşı</span>';
                    break;
                case 'Orta':
                    performanceBadge = '<span class="badge badge-warning">Orta</span>';
                    break;
                case 'Zəif':
                    performanceBadge = '<span class="badge badge-danger">Zəif</span>';
                    break;
            }

            return `
                <tr>
                    <td>${teacher.name}</td>
                    <td>${teacher.subject}</td>
                    <td>${teacher.classes.join(', ')}</td>
                    <td>${teacher.hours} saat</td>
                    <td>${teacher.averageGrade.toFixed(1)}</td>
                    <td>${ratingStars}</td>
                    <td>${performanceBadge}</td>
                </tr>
            `;
        }).join('');
    }

    // Performans məlumatlarını yüklə
    loadPerformance() {
        const period = document.getElementById('performancePeriod').value;
        const classFilter = document.getElementById('performanceClass').value;
        const subjectFilter = document.getElementById('performanceSubject').value;

        // Nümunə məlumatlar - real tətbiqdə filtrə əsasən API çağırışı olacaq
        const performanceData = {
            overallAverage: 84.2,
            highestAverage: 91.5,
            highestClass: '11B',
            excellentDist: 15,
            goodDist: 45,
            satisfactoryDist: 30,
            weakDist: 10
        };

        // Metrikaları yenilə
        document.getElementById('overallAverage').textContent = performanceData.overallAverage.toFixed(1);
        document.getElementById('highestAverage').textContent = performanceData.highestAverage.toFixed(1);
        document.getElementById('highestClass').textContent = performanceData.highestClass;
        document.getElementById('excellentDist').textContent = `${performanceData.excellentDist}%`;
        document.getElementById('goodDist').textContent = `${performanceData.goodDist}%`;
        document.getElementById('satisfactoryDist').textContent = `${performanceData.satisfactoryDist}%`;
        document.getElementById('weakDist').textContent = `${performanceData.weakDist}%`;

        // Performans cədvəlini yenilə
        this.updatePerformanceTable();
    }

    // Performans cədvəlini yenilə
    updatePerformanceTable() {
        const tableBody = document.getElementById('performanceTable');
        if (!tableBody) return;

        // Nümunə məlumatlar
        const performanceData = [
            { name: 'Nərmin Əliyeva', class: '12A', average: 96.5, math: 98, physics: 95, chemistry: 97, informatics: 99, azLang: 94, engLang: 96, trend: 'up' },
            { name: 'Kəmal Hüseynov', class: '11B', average: 95.8, math: 99, physics: 96, chemistry: 94, informatics: 98, azLang: 93, engLang: 95, trend: 'up' },
            { name: 'Sevinc Qasımova', class: '10A', average: 94.2, math: 97, physics: 93, chemistry: 95, informatics: 96, azLang: 92, engLang: 94, trend: 'stable' },
            { name: 'Leyla Məmmədova', class: '10B', average: 92.3, math: 95, physics: 94, chemistry: 91, informatics: 93, azLang: 90, engLang: 92, trend: 'up' },
            { name: 'Aydın Həsənov', class: '9A', average: 78.5, math: 80, physics: 75, chemistry: 82, informatics: 85, azLang: 76, engLang: 78, trend: 'down' }
        ];

        tableBody.innerHTML = performanceData.map(student => {
            let trendIcon = '';
            switch (student.trend) {
                case 'up':
                    trendIcon = '<i class="fas fa-arrow-up text-success"></i>';
                    break;
                case 'down':
                    trendIcon = '<i class="fas fa-arrow-down text-danger"></i>';
                    break;
                case 'stable':
                    trendIcon = '<i class="fas fa-minus text-warning"></i>';
                    break;
            }

            return `
                <tr>
                    <td>${student.name}</td>
                    <td>${student.class}</td>
                    <td><strong>${student.average.toFixed(1)}</strong></td>
                    <td>${student.math}</td>
                    <td>${student.physics}</td>
                    <td>${student.chemistry}</td>
                    <td>${student.informatics}</td>
                    <td>${student.azLang}</td>
                    <td>${student.engLang}</td>
                    <td>${trendIcon}</td>
                </tr>
            `;
        }).join('');
    }

    // Sinif məlumatlarını yüklə
    loadClassDetails() {
        const classId = document.getElementById('selectedClass').value;
        if (!classId) return;

        // Nümunə məlumatlar
        const classData = this.data.classes.find(c => c.name === classId);
        if (!classData) return;

        // Ümumi məlumat kartını yenilə
        const classInfoCard = document.getElementById('classInfoCard');
        if (classInfoCard) {
            classInfoCard.innerHTML = `
                <div class="class-header">
                    <h3>${classData.name} Sinifi</h3>
                    <span class="badge badge-primary">${classData.students} şagird</span>
                </div>
                <div class="class-details">
                    <p><strong>Sinif rəhbəri:</strong> ${classData.teacher}</p>
                    <p><strong>Orta qiymət:</strong> ${classData.averageGrade}</p>
                    <p><strong>Davamiyyət:</strong> ${classData.attendance}%</p>
                    <p><strong>Status:</strong> <span class="badge badge-success">Aktiv</span></p>
                </div>
            `;
        }

        // Şagirdlər cədvəlini yenilə
        this.updateClassStudentsTable(classData.name);
    }

    // Sinif şagirdlərini yenilə
    updateClassStudentsTable(className) {
        const tableBody = document.getElementById('classStudentsTable');
        if (!tableBody) return;

        const classStudents = this.data.students.filter(s => s.class === className);

        tableBody.innerHTML = classStudents.map(student => {
            let behaviorBadge = '';
            switch (student.behavior) {
                case 'Əla':
                    behaviorBadge = '<span class="badge badge-success">Əla</span>';
                    break;
                case 'Yaxşı':
                    behaviorBadge = '<span class="badge badge-primary">Yaxşı</span>';
                    break;
                case 'Orta':
                    behaviorBadge = '<span class="badge badge-warning">Orta</span>';
                    break;
            }

            return `
                <tr>
                    <td>${student.name}</td>
                    <td>${student.average.toFixed(1)}</td>
                    <td>${student.attendance}%</td>
                    <td>${behaviorBadge}</td>
                    <td>Valideyn adı</td>
                    <td>valideyn@email.com</td>
                    <td>
                        <button class="btn-sm" onclick="managementPanel.viewStudentNotes(${student.id})">
                            <i class="fas fa-sticky-note"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Hesabatları yüklə
    loadReports() {
        // Son hesabatlar cədvəlini yenilə
        this.updateRecentReportsTable();
    }

    // Son hesabatlar cədvəlini yenilə
    updateRecentReportsTable() {
        const tableBody = document.getElementById('recentReportsTable');
        if (!tableBody) return;

        // Nümunə məlumatlar
        const recentReports = [
            { name: '2025 Yanvar Akademik Hesabat', type: 'Akademik', date: '2025-01-31', author: 'Direktor', size: '2.4 MB', url: '#' },
            { name: 'Davamiyyət Statistikası', type: 'Davamiyyət', date: '2025-01-30', author: 'Rəhbər', size: '1.8 MB', url: '#' },
            { name: 'Müəllim Performansı', type: 'Müəllim', date: '2025-01-29', author: 'Direktor', size: '3.1 MB', url: '#' },
            { name: 'Valideyn Görüşü Materialları', type: 'Valideyn', date: '2025-01-28', author: 'Rəhbər', size: '4.2 MB', url: '#' }
        ];

        tableBody.innerHTML = recentReports.map(report => `
            <tr>
                <td>${report.name}</td>
                <td><span class="badge badge-info">${report.type}</span></td>
                <td>${report.date}</td>
                <td>${report.author}</td>
                <td>${report.size}</td>
                <td>
                    <a href="${report.url}" class="btn-sm btn-success" download>
                        <i class="fas fa-download"></i> Yüklə
                    </a>
                </td>
            </tr>
        `).join('');
    }

    // Şagird statistikasını filtrlə
    filterStudentStats() {
        const searchText = document.getElementById('studentStatsSearch').value.toLowerCase();
        const classFilter = document.getElementById('classFilterStats').value;
        const performanceFilter = document.getElementById('performanceFilter').value;

        const filteredStudents = this.data.students.filter(student => {
            // Axtarış mətni
            if (searchText && !student.name.toLowerCase().includes(searchText)) {
                return false;
            }
            
            // Sinif filtrasiyası
            if (classFilter && student.class !== classFilter) {
                return false;
            }
            
            // Performans filtrasiyası
            if (performanceFilter) {
                switch (performanceFilter) {
                    case 'excellent':
                        if (student.average < 90) return false;
                        break;
                    case 'good':
                        if (student.average < 75 || student.average >= 90) return false;
                        break;
                    case 'satisfactory':
                        if (student.average < 50 || student.average >= 75) return false;
                        break;
                    case 'weak':
                        if (student.average >= 50) return false;
                        break;
                }
            }
            
            return true;
        });

        // Cədvəli yenilə
        const tableBody = document.getElementById('studentStatsTable');
        if (tableBody) {
            tableBody.innerHTML = filteredStudents.map(student => {
                // ... eyni cədvəl HTML kodu
                return `<tr>...</tr>`;
            }).join('');
        }
    }

    // İstifadəçiləri filtrlə
    filterUsers() {
        const searchText = document.getElementById('userSearch').value.toLowerCase();
        const roleFilter = document.getElementById('roleFilter').value;
        
        // Burada real filtr məntiqi olardı
        console.log('Axtarış:', searchText, 'Rol:', roleFilter);
    }

    // Əvvəlki aya keç
    prevMonth() {
        const currentMonth = document.getElementById('currentMonth').textContent;
        // Təqvimi bir ay geri qaytar
        console.log('Əvvəlki ay:', currentMonth);
        this.updateCalendar();
    }

    // Növbəti aya keç
    nextMonth() {
        const currentMonth = document.getElementById('currentMonth').textContent;
        // Təqvimi bir ay irəli apar
        console.log('Növbəti ay:', currentMonth);
        this.updateCalendar();
    }

    // Günün tədbirlərini göstər
    showDayEvents(date) {
        const dayEvents = this.data.events.filter(event => event.date === date);
        
        if (dayEvents.length > 0) {
            let eventsHTML = '<h4>Bu günün tədbirləri:</h4><ul>';
            dayEvents.forEach(event => {
                eventsHTML += `<li><strong>${event.title}</strong> - ${event.description}</li>`;
            });
            eventsHTML += '</ul>';
            
            this.showToast(eventsHTML, 'info');
        } else {
            this.showToast('Bu gün heç bir tədbir yoxdur', 'info');
        }
    }

    // Sinifləri müqayisə et
    compareClasses() {
        const class1 = document.getElementById('compareClass1').value;
        const class2 = document.getElementById('compareClass2').value;
        
        if (!class1 || !class2) {
            this.showToast('Zəhmət olmasa hər iki sinifi seçin', 'warning');
            return;
        }
        
        if (class1 === class2) {
            this.showToast('Fərqli sinifləri seçin', 'warning');
            return;
        }
        
        const class1Data = this.data.classes.find(c => c.name === class1);
        const class2Data = this.data.classes.find(c => c.name === class2);
        
        if (!class1Data || !class2Data) {
            this.showToast('Sinif məlumatları tapılmadı', 'error');
            return;
        }
        
        const comparisonResults = document.getElementById('comparisonResults');
        if (comparisonResults) {
            comparisonResults.innerHTML = `
                <div class="comparison-row">
                    <div class="comparison-item">
                        <h4>${class1Data.name}</h4>
                        <p>Şagird sayı: ${class1Data.students}</p>
                        <p>Orta qiymət: ${class1Data.averageGrade}</p>
                        <p>Davamiyyət: ${class1Data.attendance}%</p>
                    </div>
                    <div class="comparison-item">
                        <h4>${class2Data.name}</h4>
                        <p>Şagird sayı: ${class2Data.students}</p>
                        <p>Orta qiymət: ${class2Data.averageGrade}</p>
                        <p>Davamiyyət: ${class2Data.attendance}%</p>
                    </div>
                </div>
            `;
        }
    }

    // Bildiriş göstər
    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toastContainer') || this.createToastContainer();
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="toast-icon">
                <i class="fas fa-${this.getToastIcon(type)}"></i>
            </div>
            <div class="toast-message">${message}</div>
            <div class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </div>
        `;
        
        toastContainer.appendChild(toast);
        
        // 5 saniyədən sonra sil
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    }

    // Bildiriş konteyneri yarat
    createToastContainer() {
        const container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    }

    // Bildiriş ikonunu təyin et
    getToastIcon(type) {
        switch (type) {
            case 'success': return 'check-circle';
            case 'error': return 'exclamation-circle';
            case 'warning': return 'exclamation-triangle';
            case 'info': return 'info-circle';
            default: return 'info-circle';
        }
    }

    // Dəyişiklikləri yadda saxla
    saveChanges() {
        this.showToast('Dəyişikliklər yadda saxlandı', 'success');
        // Burada real API çağırışı olacaq
    }

    // Çıxış
    logout() {
        if (confirm('Hesabdan çıxmaq istədiyinizə əminsiniz?')) {
            localStorage.removeItem('currentUser');
            window.location.href = '../index.html';
        }
    }

    // Yardımçı metodlar
    editAttendance(id) {
        this.showToast('Davamiyyət redaktəsi funksiyası aktivləşdirildi', 'info');
    }

    deleteAttendance(id) {
        if (confirm('Bu davamiyyət qeydini silmək istədiyinizə əminsiniz?')) {
            this.showToast('Davamiyyət qeydi silindi', 'success');
        }
    }

    viewTeacherDetails(id) {
        this.showToast('Müəllim detalları göstərilir', 'info');
    }

    editTeacher(id) {
        this.showToast('Müəllim redaktəsi funksiyası aktivləşdirildi', 'info');
    }

    viewStudentDetails(id) {
        this.showToast('Şagird detalları göstərilir', 'info');
    }

    viewStudentNotes(id) {
        this.showToast('Şagird qeydləri göstərilir', 'info');
    }

    // Hesabat generasiyası
    generateReport(type) {
        switch (type) {
            case 'attendance':
                this.showToast('Davamiyyət hesabatı yaradılır...', 'info');
                break;
            case 'academic':
                this.showToast('Akademik hesabat yaradılır...', 'info');
                break;
            case 'teacher':
                this.showToast('Müəllim hesabatı yaradılır...', 'info');
                break;
            case 'financial':
                this.showToast('Maliyyə hesabatı yaradılır...', 'info');
                break;
            case 'discipline':
                this.showToast('İntizam hesabatı yaradılır...', 'info');
                break;
            case 'parent':
                this.showToast('Valideyn hesabatı yaradılır...', 'info');
                break;
        }
        
        // 2 saniyə sonra uğurlu bildiriş
        setTimeout(() => {
            this.showToast('Hesabat uğurla yaradıldı', 'success');
        }, 2000);
    }

    // Hesabat ön baxışı
    previewReport(type) {
        this.showToast(`${type} hesabatının ön baxışı göstərilir`, 'info');
    }

    // Hesabat exportu
    exportReport(type) {
        this.showToast(`${type} hesabatı PDF formatında yüklənir`, 'success');
    }

    // Bütün hesabatları generasiya et
    generateAllReports() {
        this.showToast('Bütün hesabatlar yaradılır...', 'info');
        
        // Simulyasiya
        setTimeout(() => {
            this.showToast('Bütün hesabatlar uğurla yaradıldı və arxivləndi', 'success');
        }, 3000);
    }

    // Təqvim exportu
    exportCalendar() {
        this.showToast('Təqvim məlumatları yüklənir...', 'info');
        
        setTimeout(() => {
            this.showToast('Təqvim uğurla yükləndi', 'success');
        }, 2000);
    }

    // Davamiyyət exportu
    exportAttendance() {
        this.showToast('Davamiyyət məlumatları yüklənir...', 'info');
        
        setTimeout(() => {
            this.showToast('Davamiyyət məlumatları uğurla yükləndi', 'success');
        }, 2000);
    }

    // Performans exportu
    exportPerformance() {
        this.showToast('Performans məlumatları yüklənir...', 'info');
        
        setTimeout(() => {
            this.showToast('Performans məlumatları uğurla yükləndi', 'success');
        }, 2000);
    }

    // Müəllim performansı exportu
    exportTeacherPerformance() {
        this.showToast('Müəllim performans məlumatları yüklənir...', 'info');
        
        setTimeout(() => {
            this.showToast('Müəllim performans məlumatları uğurla yükləndi', 'success');
        }, 2000);
    }

    // Sinif hesabatı generasiyası
    generateClassReport() {
        this.showToast('Sinif hesabatı PDF formatında yaradılır...', 'info');
        
        setTimeout(() => {
            this.showToast('Sinif hesabatı uğurla yaradıldı', 'success');
        }, 2000);
    }

    // Statistikaları export et
    exportStatistics() {
        this.showToast('Statistika məlumatları yüklənir...', 'info');
        
        setTimeout(() => {
            this.showToast('Statistika məlumatları uğurla yükləndi', 'success');
        }, 2000);
    }

    // Statistikaları çap et
    printStatistics() {
        window.print();
    }
}

// Sənəd yükləndikdə ManagementPanel-i işə sal
document.addEventListener('DOMContentLoaded', () => {
    window.managementPanel = new ManagementPanel();
});

// Qlobal funksiyalar
function logout() {
    if (window.managementPanel) {
        window.managementPanel.logout();
    }
}

function openSection(sectionId) {
    if (window.managementPanel) {
        window.managementPanel.openSection(sectionId);
    }
}

function showModal(modalId) {
    if (window.managementPanel) {
        window.managementPanel.showModal(modalId);
    }
}

function closeModal(modalId) {
    if (window.managementPanel) {
        window.managementPanel.closeModal(modalId);
    }
}

function showStatsTab(tabId) {
    if (window.managementPanel) {
        window.managementPanel.showTab(tabId);
    }
}

function showClassTab(tabId) {
    // Sinif tab funksiyası
    document.querySelectorAll('.class-tabs .tab-btn').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.class-details .tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    document.querySelector(`.class-tabs .tab-btn[onclick*="${tabId}"]`).classList.add('active');
    document.getElementById(tabId).classList.add('active');
}

function loadAttendance() {
    if (window.managementPanel) {
        window.managementPanel.loadAttendance();
    }
}

function loadPerformance() {
    if (window.managementPanel) {
        window.managementPanel.loadPerformance();
    }
}

function loadClassDetails() {
    if (window.managementPanel) {
        window.managementPanel.loadClassDetails();
    }
}

function compareClasses() {
    if (window.managementPanel) {
        window.managementPanel.compareClasses();
    }
}

function searchStudentStats() {
    if (window.managementPanel) {
        window.managementPanel.filterStudentStats();
    }
}

function filterStudentStats() {
    if (window.managementPanel) {
        window.managementPanel.filterStudentStats();
    }
}

function filterUsers() {
    if (window.managementPanel) {
        window.managementPanel.filterUsers();
    }
}

function refreshActivities() {
    if (window.managementPanel) {
        window.managementPanel.loadDashboardData();
    }
}

function generateReport(type) {
    if (window.managementPanel) {
        window.managementPanel.generateReport(type);
    }
}

function previewReport(type) {
    if (window.managementPanel) {
        window.managementPanel.previewReport(type);
    }
}

function exportReport(type) {
    if (window.managementPanel) {
        window.managementPanel.exportReport(type);
    }
}

function generateAllReports() {
    if (window.managementPanel) {
        window.managementPanel.generateAllReports();
    }
}

function exportAttendance() {
    if (window.managementPanel) {
        window.managementPanel.exportAttendance();
    }
}

function exportPerformance() {
    if (window.managementPanel) {
        window.managementPanel.exportPerformance();
    }
}

function exportTeacherPerformance() {
    if (window.managementPanel) {
        window.managementPanel.exportTeacherPerformance();
    }
}

function generateClassReport() {
    if (window.managementPanel) {
        window.managementPanel.generateClassReport();
    }
}

function exportStatistics() {
    if (window.managementPanel) {
        window.managementPanel.exportStatistics();
    }
}

function printStatistics() {
    if (window.managementPanel) {
        window.managementPanel.printStatistics();
    }
}

function exportCalendar() {
    if (window.managementPanel) {
        window.managementPanel.exportCalendar();
    }
}

function prevMonth() {
    if (window.managementPanel) {
        window.managementPanel.prevMonth();
    }
}

function nextMonth() {
    if (window.managementPanel) {
        window.managementPanel.nextMonth();
    }
}