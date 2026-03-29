// Müəllim Paneli Xüsusi JavaScript Faylı
class TeacherPanel {
    constructor() {
        this.currentTeacher = null;
        this.currentClass = null;
        this.currentStudent = null;
        this.currentWeek = new Date();
        this.charts = {};
        this.data = {
            classes: [],
            students: [],
            formatives: [],
            notes: [],
            observations: [],
            resources: [],
            messages: []
        };
        
        this.initialize();
    }

    // İlkin işləri həyata keçir
    initialize() {
        this.loadCurrentTeacher();
        this.setupEventListeners();
        this.loadAllData();
        this.updateCurrentTime();
        this.showDashboard();
        this.initializeCharts();
    }

    // Cari müəllimi yüklə
    loadCurrentTeacher() {
        const teacherData = localStorage.getItem('currentTeacher');
        if (teacherData) {
            this.currentTeacher = JSON.parse(teacherData);
            document.getElementById('teacherName').textContent = this.currentTeacher.name;
            document.getElementById('teacherSubject').textContent = this.currentTeacher.subject;
            document.getElementById('sidebarTeacherName').textContent = this.currentTeacher.name.split(' ')[0] + ' ' + this.currentTeacher.name.split(' ')[1][0] + '.';
        } else {
            // Nümunə məlumat
            this.currentTeacher = {
                id: 1,
                name: 'Fərqanə Həsənova',
                email: 'fergane.h@qubafritl.edu.az',
                phone: '+994 50 123 45 67',
                subject: 'Fizika',
                classes: ['10A', '10B', '11A']
            };
            localStorage.setItem('currentTeacher', JSON.stringify(this.currentTeacher));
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

        // Modal bağlama
        document.querySelectorAll('.modal-close, .modal .btn-secondary').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) this.closeModal(modal.id);
            });
        });

        // Qeyd növü seçimi
        document.getElementById('noteType').addEventListener('change', (e) => {
            this.toggleNoteFields(e.target.value);
        });

        // Resource növü seçimi
        document.getElementById('resourceType').addEventListener('change', (e) => {
            this.toggleResourceFields(e.target.value);
        });

        // Mesaj alıcı seçimi
        document.getElementById('messageRecipient').addEventListener('change', (e) => {
            this.toggleMessageFields(e.target.value);
        });

        // Statistik dövr seçimi
        document.getElementById('statsPeriod').addEventListener('change', (e) => {
            this.toggleCustomDateRange(e.target.value);
        });

        // Ulduz reytinq
        document.querySelectorAll('.rating-stars i').forEach(star => {
            star.addEventListener('click', (e) => {
                const starsContainer = e.target.parentElement;
                const value = e.target.dataset.value;
                this.setStarRating(starsContainer, value);
            });
        });

        // Klaviatura əmrləri
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    this.closeModal(modal.id);
                });
            }
        });

        // Sinif seçimi
        document.getElementById('selectedClass').addEventListener('change', (e) => {
            this.currentClass = e.target.value;
            this.loadClassStudents();
        });
    }

    // Bütün məlumatları yüklə
    async loadAllData() {
        try {
            await Promise.all([
                this.loadClasses(),
                this.loadStudents(),
                this.loadFormatives(),
                this.loadNotes(),
                this.loadObservations(),
                this.loadTodaySchedule()
            ]);
            
            this.showToast('Məlumatlar uğurla yükləndi', 'success');
        } catch (error) {
            console.error('Məlumat yükləmə xətası:', error);
            this.showToast('Məlumatlar yüklənərkən xəta baş verdi', 'error');
        }
    }

    // Sinifləri yüklə
    async loadClasses() {
        // Nümunə məlumatlar
        this.data.classes = [
            {
                id: 1,
                name: '10A',
                subject: 'Fizika',
                teacher: 'Fərqanə Həsənova',
                students: 26,
                avgFormative: 3.8,
                attendance: 94,
                formativesThisWeek: 2
            },
            {
                id: 2,
                name: '10B',
                subject: 'Fizika',
                teacher: 'Fərqanə Həsənova',
                students: 25,
                avgFormative: 4.1,
                attendance: 96,
                formativesThisWeek: 3
            },
            {
                id: 3,
                name: '11A',
                subject: 'Fizika',
                teacher: 'Fərqanə Həsənova',
                students: 27,
                avgFormative: 3.9,
                attendance: 92,
                formativesThisWeek: 1
            }
        ];

        // Sinif kartlarını yenilə
        this.updateClassesGrid();

        // Sinif filtrləri üçün seçimləri doldur
        this.populateClassFilters();

        return this.data.classes;
    }

    // Şagirdləri yüklə
    async loadStudents() {
        // Nümunə məlumatlar
        this.data.students = [
            {
                id: 1,
                name: 'Nərmin Əliyeva',
                class: '10A',
                avgFormative: 4.8,
                lastFormative: 5,
                attendance: 98,
                notes: 3,
                avatar: 'NƏ'
            },
            {
                id: 2,
                name: 'Kəmal Hüseynov',
                class: '10A',
                avgFormative: 4.5,
                lastFormative: 4,
                attendance: 95,
                notes: 2,
                avatar: 'KH'
            },
            {
                id: 3,
                name: 'Sevinc Qasımova',
                class: '10B',
                avgFormative: 4.7,
                lastFormative: 5,
                attendance: 99,
                notes: 1,
                avatar: 'SQ'
            },
            {
                id: 4,
                name: 'Leyla Məmmədova',
                class: '10B',
                avgFormative: 4.2,
                lastFormative: 4,
                attendance: 97,
                notes: 4,
                avatar: 'LM'
            },
            {
                id: 5,
                name: 'Rəşad Quliyev',
                class: '11A',
                avgFormative: 3.5,
                lastFormative: 3,
                attendance: 85,
                notes: 5,
                avatar: 'RQ'
            }
        ];

        // Şagird siyahısını yenilə
        this.updateStudentList();

        return this.data.students;
    }

    // Formativləri yüklə
    async loadFormatives() {
        // Nümunə məlumatlar
        this.data.formatives = [
            {
                id: 1,
                class: '10A',
                date: '2024-12-23',
                type: 'Test',
                topic: 'Mexanika',
                avgScore: 4.2,
                status: 'completed'
            },
            {
                id: 2,
                class: '10B',
                date: '2024-12-24',
                type: 'Ev tapşırığı',
                topic: 'Termodinamika',
                avgScore: 4.5,
                status: 'pending'
            },
            {
                id: 3,
                class: '11A',
                date: '2024-12-25',
                type: 'Dərs işi',
                topic: 'Elektrik',
                avgScore: null,
                status: 'draft'
            }
        ];

        // Formativ cədvəlini yenilə
        this.updateFormativeCalendar();

        // Gözləyən formativləri yenilə
        this.updatePendingFormatives();

        return this.data.formatives;
    }

    // Qeydləri yüklə
    async loadNotes() {
        // Nümunə məlumatlar
        this.data.notes = [
            {
                id: 1,
                type: 'student',
                student: 'Nərmin Əliyeva',
                class: '10A',
                title: 'Əla iş!',
                content: 'Nərmin son testdə əla nəticə göstərdi. Mövzunu çox yaxşı başa düşüb.',
                date: '2024-12-22',
                important: true
            },
            {
                id: 2,
                type: 'class',
                class: '10B',
                title: 'Qrup işi üçün qeyd',
                content: 'Sinif qrup işlərində çox aktiv iştirak edir. Komanda işi bacarıqları yaxşı inkişaf edib.',
                date: '2024-12-21',
                important: false
            },
            {
                id: 3,
                type: 'lesson',
                class: '11A',
                title: 'Növbəti dərs üçün',
                content: 'Elektrik dövrələri mövzusunda praktiki nümunələr gətirmək lazımdır.',
                date: '2024-12-20',
                important: true
            }
        ];

        // Qeydləri yenilə
        this.updateNotesGrid();

        // Qeyd statistikasını yenilə
        this.updateNotesSummary();

        return this.data.notes;
    }

    // Müşahidələri yüklə
    async loadObservations() {
        // Nümunə məlumatlar
        this.data.observations = [
            {
                id: 1,
                class: '10A',
                date: '2024-12-20',
                topic: 'Qüvvə və hərəkət',
                positive: 'Şagirdlər aktiv iştirak edirdi, suallara cavab verirdilər',
                improvement: 'Praktiki nümunələr az idi',
                suggestions: 'Daha çox praktiki nümunə gətirmək'
            },
            {
                id: 2,
                class: '10B',
                date: '2024-12-18',
                topic: 'İş və enerji',
                positive: 'Vizual köməkçilər yaxşı hazırlanmışdı',
                improvement: 'Vaxt idarə edilməsi',
                suggestions: 'Dərsin vaxtını daha yaxşı planlaşdırmaq'
            }
        ];

        // Müşahidələri yenilə
        this.updateObservationsGrid();

        return this.data.observations;
    }

    // Bugünkü dərs cədvəlini yüklə
    async loadTodaySchedule() {
        const today = new Date().toLocaleDateString('az-AZ', { weekday: 'long' });
        
        // Nümunə məlumatlar
        const todaysLessons = [
            {
                class: '10A',
                subject: 'Fizika',
                time: '09:00',
                duration: '45 dəq',
                topic: 'Mexanika',
                room: '302'
            },
            {
                class: '10B',
                subject: 'Fizika',
                time: '10:00',
                duration: '45 dəq',
                topic: 'Termodinamika',
                room: '302'
            },
            {
                class: '11A',
                subject: 'Fizika',
                time: '11:00',
                duration: '45 dəq',
                topic: 'Elektrik',
                room: '305'
            }
        ];

        // Dərs cədvəlini yenilə
        this.updateTodaySchedule(todaysLessons);

        return todaysLessons;
    }

    // Chart-ları işə sal
    initializeCharts() {
        // Formativ trendi üçün line chart
        this.charts.formativeTrend = this.createChart('formativeTrendChart', {
            type: 'line',
            data: {
                labels: ['Həftə 1', 'Həftə 2', 'Həftə 3', 'Həftə 4'],
                datasets: [{
                    label: 'Orta Formativ Bal',
                    data: [3.5, 3.8, 4.1, 3.9],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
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
                        min: 3,
                        max: 5,
                        ticks: {
                            callback: function(value) {
                                return value.toFixed(1);
                            }
                        }
                    }
                }
            }
        });

        // Sinif müqayisəsi üçün bar chart
        this.charts.classComparison = this.createChart('classComparisonChart', {
            type: 'bar',
            data: {
                labels: ['10A', '10B', '11A'],
                datasets: [{
                    label: 'Orta Formativ',
                    data: [3.8, 4.1, 3.9],
                    backgroundColor: '#764ba2',
                    borderColor: '#667eea',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 3,
                        max: 5,
                        ticks: {
                            callback: function(value) {
                                return value.toFixed(1);
                            }
                        }
                    }
                }
            }
        });

        // Davamiyyət paylanması üçün pie chart
        this.charts.attendanceDistribution = this.createChart('attendanceDistributionChart', {
            type: 'pie',
            data: {
                labels: ['İştirak', 'Qeyri-iştirak', 'Gecikmə', 'Üzrlü'],
                datasets: [{
                    data: [85, 5, 7, 3],
                    backgroundColor: ['#2ecc71', '#e74c3c', '#f39c12', '#3498db'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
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
    }

    // Bölmə açıldıqda işləyəcək metod
    onSectionOpen(sectionId) {
        switch (sectionId) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'my-classes':
                this.loadClasses();
                break;
            case 'formative-schedule':
                this.loadFormativeSchedule();
                break;
            case 'student-profile':
                this.loadStudentProfile();
                break;
            case 'notes':
                this.loadNotes();
                break;
            case 'my-statistics':
                this.loadStatistics();
                break;
            case 'lesson-observations':
                this.loadObservations();
                break;
            case 'resources':
                this.loadResources();
                break;
            case 'messages':
                this.loadMessages();
                break;
        }
    }

    // Dashboard məlumatlarını yüklə
    loadDashboardData() {
        // Statistik məlumatları yenilə
        document.getElementById('totalClasses').textContent = this.data.classes.length;
        document.getElementById('totalStudents').textContent = this.data.students.length;
        document.getElementById('avgFormative').textContent = '3.8';
        document.getElementById('absenceRate').textContent = '4.2%';

        // Son formativ qiymətləndirmələri yenilə
        this.updateRecentAssessments();
    }

    // Sinif kartlarını yenilə
    updateClassesGrid() {
        const grid = document.getElementById('classesGrid');
        if (!grid) return;

        grid.innerHTML = this.data.classes.map(cls => `
            <div class="class-card" onclick="teacherPanel.selectClass('${cls.name}')">
                <div class="class-header">
                    <div>
                        <div class="class-name">${cls.name}</div>
                        <div class="class-subject">${cls.subject}</div>
                    </div>
                    <div class="class-stats">
                        <div class="class-stat">
                            <span class="class-stat-value">${cls.students}</span>
                            <span class="class-stat-label">Şagird</span>
                        </div>
                        <div class="class-stat">
                            <span class="class-stat-value">${cls.avgFormative}</span>
                            <span class="class-stat-label">Orta bal</span>
                        </div>
                        <div class="class-stat">
                            <span class="class-stat-value">${cls.attendance}%</span>
                            <span class="class-stat-label">Davamiyyət</span>
                        </div>
                    </div>
                </div>
                <div class="class-actions">
                    <button class="btn-sm" onclick="event.stopPropagation(); teacherPanel.addFormativeToClass('${cls.name}')">
                        <i class="fas fa-plus"></i> Formativ əlavə et
                    </button>
                    <button class="btn-sm" onclick="event.stopPropagation(); teacherPanel.viewClassDetails('${cls.name}')">
                        <i class="fas fa-eye"></i> Detallar
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Sinif filtrlərini doldur
    populateClassFilters() {
        const classSelectors = [
            'selectedClass', 'noteClass', 'observationClass', 'resourceClassFilter',
            'statsClass', 'formativeClass', 'messageClass'
        ];
        
        classSelectors.forEach(selector => {
            const element = document.getElementById(selector);
            if (element) {
                element.innerHTML = '<option value="">Seçin</option>' +
                    this.data.classes.map(cls => `<option value="${cls.name}">${cls.name}</option>`).join('');
            }
        });
    }

    // Şagird siyahısını yenilə
    updateStudentList() {
        const list = document.getElementById('studentList');
        if (!list) return;

        list.innerHTML = this.data.students.map(student => `
            <div class="student-item" onclick="teacherPanel.selectStudent(${student.id})">
                <div class="student-avatar">${student.avatar}</div>
                <div class="student-info">
                    <h4>${student.name}</h4>
                    <p>${student.class} | Orta: ${student.avgFormative}</p>
                </div>
            </div>
        `).join('');
    }

    // Formativ cədvəlini yenilə
    updateFormativeCalendar() {
        const calendar = document.getElementById('formativeCalendar');
        if (!calendar) return;

        // Həftənin günləri üçün boş kartlar
        const days = [];
        for (let i = 0; i < 6; i++) {
            const date = new Date(this.currentWeek);
            date.setDate(date.getDate() + i);
            
            const dayFormatives = this.data.formatives.filter(f => {
                const formativeDate = new Date(f.date);
                return formativeDate.toDateString() === date.toDateString();
            });
            
            days.push(`
                <div class="calendar-day ${dayFormatives.length > 0 ? 'has-formative' : ''}">
                    <span class="day-number">${date.getDate()}</span>
                    ${dayFormatives.length > 0 ? 
                        `<span class="formative-count">${dayFormatives.length} formativ</span>` : 
                        ''
                    }
                </div>
            `);
        }

        calendar.innerHTML = days.join('');
    }

    // Gözləyən formativləri yenilə
    updatePendingFormatives() {
        const container = document.getElementById('pendingFormatives');
        if (!container) return;

        const pending = this.data.formatives.filter(f => f.status === 'pending' || f.status === 'draft');
        
        if (pending.length === 0) {
            container.innerHTML = '<div class="empty-state">Gözləyən formativ tapşırığı yoxdur</div>';
            return;
        }

        container.innerHTML = pending.map(formative => `
            <div class="assessment-item">
                <div class="assessment-icon">
                    <i class="fas fa-${formative.type === 'Test' ? 'clipboard-check' : 
                                      formative.type === 'Ev tapşırığı' ? 'home' : 
                                      'chalkboard-teacher'}"></i>
                </div>
                <div class="assessment-details">
                    <h4>${formative.class} - ${formative.topic}</h4>
                    <p>${formative.type} | ${formative.date}</p>
                </div>
                <button class="btn-sm ${formative.status === 'pending' ? 'btn-primary' : 'btn-secondary'}" 
                        onclick="teacherPanel.markFormative(${formative.id})">
                    ${formative.status === 'pending' ? 'Qiymətləndir' : 'Davam et'}
                </button>
            </div>
        `).join('');
    }

    // Bugünkü dərs cədvəlini yenilə
    updateTodaySchedule(lessons) {
        const container = document.getElementById('todaysLessons');
        if (!container) return;

        if (lessons.length === 0) {
            container.innerHTML = '<div class="empty-state">Bugün dərsiniz yoxdur</div>';
            return;
        }

        container.innerHTML = lessons.map(lesson => `
            <div class="schedule-card">
                <div class="schedule-info">
                    <h4>${lesson.class} - ${lesson.subject}</h4>
                    <p>${lesson.topic} | Otaq: ${lesson.room}</p>
                </div>
                <div class="schedule-time">
                    <span class="time">${lesson.time}</span>
                    <span class="duration">${lesson.duration}</span>
                </div>
            </div>
        `).join('');
    }

    // Son formativ qiymətləndirmələri yenilə
    updateRecentAssessments() {
        const container = document.getElementById('recentAssessments');
        if (!container) return;

        const recent = this.data.formatives
            .filter(f => f.status === 'completed')
            .slice(0, 3);

        if (recent.length === 0) {
            container.innerHTML = '<div class="empty-state">Hələ formativ qiymətləndirmə yoxdur</div>';
            return;
        }

        container.innerHTML = recent.map(formative => `
            <div class="assessment-item">
                <div class="assessment-icon">
                    <i class="fas fa-${formative.type === 'Test' ? 'clipboard-check' : 
                                      formative.type === 'Ev tapşırığı' ? 'home' : 
                                      'chalkboard-teacher'}"></i>
                </div>
                <div class="assessment-details">
                    <h4>${formative.class} - ${formative.topic}</h4>
                    <p>${formative.type} | ${formative.date}</p>
                </div>
                <div class="assessment-score">${formative.avgScore}</div>
            </div>
        `).join('');
    }

    // Qeydləri yenilə
    updateNotesGrid() {
        const grid = document.getElementById('notesGrid');
        if (!grid) return;

        if (this.data.notes.length === 0) {
            grid.innerHTML = '<div class="empty-state">Hələ qeyd yoxdur</div>';
            return;
        }

        grid.innerHTML = this.data.notes.map(note => `
            <div class="note-card ${note.important ? 'important' : ''}">
                <div class="note-header">
                    <div class="note-title">${note.title}</div>
                    <div class="note-type">${this.getNoteTypeLabel(note.type)}</div>
                </div>
                <div class="note-content">${note.content}</div>
                <div class="note-footer">
                    <span>${note.class || note.student || ''}</span>
                    <span>${note.date}</span>
                </div>
            </div>
        `).join('');
    }

    // Qeyd statistikasını yenilə
    updateNotesSummary() {
        document.getElementById('totalNotes').textContent = this.data.notes.length;
        document.getElementById('studentNotesCount').textContent = 
            this.data.notes.filter(n => n.type === 'student').length;
        document.getElementById('classNotesCount').textContent = 
            this.data.notes.filter(n => n.type === 'class').length;
        
        // Bu həftəki qeydlər
        const thisWeek = this.data.notes.filter(n => {
            const noteDate = new Date(n.date);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return noteDate >= weekAgo;
        }).length;
        
        document.getElementById('thisWeekNotes').textContent = thisWeek;
    }

    // Müşahidələri yenilə
    updateObservationsGrid() {
        const grid = document.getElementById('observationsGrid');
        if (!grid) return;

        if (this.data.observations.length === 0) {
            grid.innerHTML = '<div class="empty-state">Hələ dərs müşahidəsi yoxdur</div>';
            return;
        }

        grid.innerHTML = this.data.observations.map(obs => `
            <div class="observation-card">
                <div class="observation-header">
                    <div class="observation-title">${obs.topic}</div>
                    <div class="observation-class">${obs.class}</div>
                </div>
                <div class="observation-content">
                    <div class="observation-aspects">
                        <div class="aspect positive">
                            <strong>Müsbət:</strong> ${obs.positive}
                        </div>
                        <div class="aspect improvement">
                            <strong>İnkişaf:</strong> ${obs.improvement}
                        </div>
                    </div>
                    <p><strong>Təklif:</strong> ${obs.suggestions}</p>
                </div>
                <div class="observation-footer">
                    <span>${obs.date}</span>
                </div>
            </div>
        `).join('');
    }

    // Qeyd növünə görə label qaytar
    getNoteTypeLabel(type) {
        const labels = {
            'student': 'Şagird qeydi',
            'class': 'Sinif qeydi',
            'lesson': 'Dərs qeydi',
            'personal': 'Şəxsi qeyd'
        };
        return labels[type] || type;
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

    // Qeyd növünə görə sahələri göstər/gizlət
    toggleNoteFields(noteType) {
        const studentGroup = document.getElementById('noteStudentGroup');
        const classGroup = document.getElementById('noteClassGroup');
        
        studentGroup.style.display = noteType === 'student' ? 'block' : 'none';
        classGroup.style.display = (noteType === 'class' || noteType === 'lesson') ? 'block' : 'none';
        
        // Şagird seçimini doldur
        if (noteType === 'student') {
            this.populateStudentSelect('noteStudent');
        }
    }

    // Resource növünə görə sahələri göstər/gizlət
    toggleResourceFields(resourceType) {
        const fileGroup = document.getElementById('resourceFileGroup');
        const linkGroup = document.getElementById('resourceLinkGroup');
        
        fileGroup.style.display = resourceType !== 'link' ? 'block' : 'none';
        linkGroup.style.display = resourceType === 'link' ? 'block' : 'none';
    }

    // Mesaj alıcısına görə sahələri göstər/gizlət
    toggleMessageFields(recipientType) {
        const classGroup = document.getElementById('messageClassGroup');
        const studentGroup = document.getElementById('messageStudentGroup');
        
        classGroup.style.display = recipientType === 'specific_class' ? 'block' : 'none';
        studentGroup.style.display = recipientType === 'specific_student' ? 'block' : 'none';
        
        if (recipientType === 'specific_student') {
            this.populateStudentSelect('messageStudent');
        }
    }

    // Xüsusi tarix aralığını göstər/gizlət
    toggleCustomDateRange(period) {
        const customRange = document.getElementById('customDateRange');
        customRange.style.display = period === 'custom' ? 'block' : 'none';
    }

    // Şagird seçimini doldur
    populateStudentSelect(selectId) {
        const select = document.getElementById(selectId);
        if (!select) return;
        
        select.innerHTML = '<option value="">Seçin</option>' +
            this.data.students.map(student => 
                `<option value="${student.id}">${student.name} (${student.class})</option>`
            ).join('');
    }

    // Ulduz reytinqi təyin et
    setStarRating(container, value) {
        container.dataset.rating = value;
        
        // Ulduzları yenilə
        container.querySelectorAll('i').forEach(star => {
            if (star.dataset.value <= value) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    // Sinif şagirdlərini yüklə
    loadClassStudents() {
        const classId = document.getElementById('selectedClass').value;
        if (!classId) return;

        const classStudents = this.data.students.filter(s => s.class === classId);
        const tableBody = document.getElementById('classStudentsTable');
        
        if (!tableBody) return;

        tableBody.innerHTML = classStudents.map((student, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div class="student-avatar">${student.avatar}</div>
                        <div>
                            <div>${student.name}</div>
                            <div style="font-size: 12px; color: #666;">${student.class}</div>
                        </div>
                    </div>
                </td>
                <td>${student.avgFormative}</td>
                <td>${student.lastFormative}</td>
                <td>${student.attendance}%</td>
                <td>${student.notes}</td>
                <td>
                    <button class="btn-sm" onclick="teacherPanel.viewStudentNotes(${student.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-sm" onclick="teacherPanel.addFormativeForStudent(${student.id})">
                        <i class="fas fa-plus"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    // Statistikaları yüklə
    loadStatistics() {
        // Statistik məlumatları yenilə
        document.getElementById('avgFormativeScore').textContent = '3.8';
        document.getElementById('totalFormatives').textContent = '12';
        document.getElementById('highestAvg').textContent = '4.1';
        document.getElementById('highestClass').textContent = '10B';
        document.getElementById('avgAttendance').textContent = '94%';
        document.getElementById('absencePercentage').textContent = '4.2%';
        document.getElementById('latePercentage').textContent = '3.1%';

        // Chart-ları yenilə
        if (this.charts.formativeTrend) {
            this.charts.formativeTrend.update();
        }
        if (this.charts.classComparison) {
            this.charts.classComparison.update();
        }
        if (this.charts.attendanceDistribution) {
            this.charts.attendanceDistribution.update();
        }

        // Detallı statistik cədvəlini yenilə
        this.updateDetailedStatsTable();
    }

    // Detallı statistik cədvəlini yenilə
    updateDetailedStatsTable() {
        const tableBody = document.getElementById('detailedStatsTable');
        if (!tableBody) return;

        tableBody.innerHTML = this.data.classes.map(cls => `
            <tr>
                <td>${cls.name}</td>
                <td>${cls.avgFormative}</td>
                <td>${cls.attendance}%</td>
                <td>${100 - cls.attendance}%</td>
                <td>${cls.formativesThisWeek}</td>
                <td>${this.data.notes.filter(n => n.class === cls.name).length}</td>
                <td>12</td>
            </tr>
        `).join('');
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

    // Bildiriş göstər
    showToast(message, type = 'info') {
        Toastify({
            text: message,
            duration: 3000,
            gravity: "top",
            position: "right",
            backgroundColor: type === 'success' ? '#2ecc71' :
                           type === 'error' ? '#e74c3c' :
                           type === 'warning' ? '#f39c12' : '#3498db',
            stopOnFocus: true
        }).showToast();
    }

    // Çıxış
    logout() {
        if (confirm('Hesabdan çıxmaq istədiyinizə əminsiniz?')) {
            localStorage.removeItem('currentTeacher');
            window.location.href = '../index.html';
        }
    }

    // Yardımçı metodlar
    selectClass(className) {
        this.currentClass = className;
        document.getElementById('selectedClass').value = className;
        this.loadClassStudents();
        this.openSection('my-classes');
    }

    selectStudent(studentId) {
        this.currentStudent = this.data.students.find(s => s.id === studentId);
        if (this.currentStudent) {
            this.showStudentProfile(this.currentStudent);
        }
    }

    showStudentProfile(student) {
        // Profil başlığını yenilə
        const header = document.getElementById('profileHeader');
        if (header) {
            header.innerHTML = `
                <div class="profile-avatar">${student.avatar}</div>
                <div class="profile-info">
                    <h3>${student.name}</h3>
                    <p>${student.class} | Orta formativ: ${student.avgFormative} | Davamiyyət: ${student.attendance}%</p>
                </div>
            `;
        }

        // Şagird ümumi məlumatlarını yenilə
        const overview = document.getElementById('studentOverview');
        if (overview) {
            overview.innerHTML = `
                <div class="student-stats">
                    <div class="stat-card">
                        <h4>Formativ Statistikası</h4>
                        <p>Orta bal: ${student.avgFormative}</p>
                        <p>Son formativ: ${student.lastFormative}</p>
                        <p>Formativ sayı: 8</p>
                    </div>
                    <div class="stat-card">
                        <h4>Davamiyyət</h4>
                        <p>Ümumi: ${student.attendance}%</p>
                        <p>Bu ay: 96%</p>
                        <p>Qaib: 4%</p>
                    </div>
                </div>
            `;
        }
    }

    // Formativ əlavə et
    addFormativeToClass(className) {
        document.getElementById('formativeClass').value = className;
        this.showModal('addFormativeModal');
    }

    // Formativ qiymətləndir
    markFormative(formativeId) {
        const formative = this.data.formatives.find(f => f.id === formativeId);
        if (!formative) return;

        // Modal başlığını doldur
        document.getElementById('formativeTitle').textContent = formative.topic;
        document.getElementById('markingClass').textContent = formative.class;
        document.getElementById('markingDate').textContent = formative.date;
        document.getElementById('markingTopic').textContent = formative.topic;

        // Şagird cədvəlini doldur
        const classStudents = this.data.students.filter(s => s.class === formative.class);
        const tableBody = document.getElementById('formativeMarksTable');
        
        if (tableBody) {
            tableBody.innerHTML = classStudents.map(student => `
                <tr>
                    <td>${student.name}</td>
                    <td>
                        <select class="formative-score">
                            <option value="">Seçin</option>
                            ${[1,2,3,4,5].map(score => 
                                `<option value="${score}">${score}</option>`
                            ).join('')}
                            <option value="0">Qaib</option>
                        </select>
                    </td>
                    <td><input type="text" class="formative-note" placeholder="Qeyd..."></td>
                    <td><span class="badge-success">Gözləyir</span></td>
                </tr>
            `).join('');
        }

        this.showModal('markFormativeModal');
    }

    // Bütün şagirdləri qaib qeyd et
    markAllAbsent() {
        document.querySelectorAll('.formative-score').forEach(select => {
            select.value = '0';
        });
    }

    // Bütün şagirdləri iştirak qeyd et
    markAllPresent() {
        document.querySelectorAll('.formative-score').forEach(select => {
            select.value = '3';
        });
    }

    // Formativ qiymətlərini yadda saxla
    saveFormativeMarks() {
        this.showToast('Formativ qiymətləri yadda saxlandı', 'success');
        this.closeModal('markFormativeModal');
    }

    // Yeni formativ yarat
    saveFormative() {
        const formData = {
            class: document.getElementById('formativeClass').value,
            date: document.getElementById('formativeDate').value,
            type: document.getElementById('formativeType').value,
            topic: document.getElementById('formativeTopic').value,
            note: document.getElementById('formativeNote').value
        };

        // Validasiya
        if (!formData.class || !formData.date || !formData.type || !formData.topic) {
            this.showToast('Zəhmət olmasa bütün tələb olunan sahələri doldurun', 'error');
            return;
        }

        this.showToast('Formativ yaradıldı, indi qiymətləndirə bilərsiniz', 'success');
        this.closeModal('addFormativeModal');
        this.showModal('markFormativeModal');
    }

    // Qeydi yadda saxla
    saveNote() {
        const formData = {
            type: document.getElementById('noteType').value,
            student: document.getElementById('noteStudent').value,
            class: document.getElementById('noteClass').value,
            title: document.getElementById('noteTitle').value,
            text: document.getElementById('noteText').value,
            important: document.getElementById('noteImportant').checked
        };

        if (!formData.type || !formData.title || !formData.text) {
            this.showToast('Zəhmət olmasa bütün tələb olunan sahələri doldurun', 'error');
            return;
        }

        this.showToast('Qeyd yadda saxlandı', 'success');
        this.closeModal('addNoteModal');
        this.loadNotes();
    }

    // Müşahidəni yadda saxla
    saveObservation() {
        const formData = {
            class: document.getElementById('observationClass').value,
            dateTime: document.getElementById('observationDateTime').value,
            topic: document.getElementById('observationTopic').value,
            positive: document.getElementById('positiveAspects').value,
            improvement: document.getElementById('improvementAspects').value,
            suggestions: document.getElementById('observationSuggestions').value
        };

        if (!formData.class || !formData.dateTime || !formData.topic) {
            this.showToast('Zəhmət olmasa bütün tələb olunan sahələri doldurun', 'error');
            return;
        }

        this.showToast('Dərs müşahidəsi yadda saxlandı', 'success');
        this.closeModal('addObservationModal');
        this.loadObservations();
    }

    // Materialı yüklə
    uploadResource() {
        const formData = {
            type: document.getElementById('resourceType').value,
            title: document.getElementById('resourceTitle').value,
            description: document.getElementById('resourceDescription').value,
            link: document.getElementById('resourceLink').value,
            file: document.getElementById('resourceFile').files[0]
        };

        if (!formData.type || !formData.title) {
            this.showToast('Zəhmət olmasa bütün tələb olunan sahələri doldurun', 'error');
            return;
        }

        if (formData.type !== 'link' && !formData.file) {
            this.showToast('Zəhmət olmasa fayl seçin', 'error');
            return;
        }

        if (formData.type === 'link' && !formData.link) {
            this.showToast('Zəhmət olmasa link daxil edin', 'error');
            return;
        }

        this.showToast('Material uğurla yükləndi', 'success');
        this.closeModal('uploadResourceModal');
    }

    // Toplu mesaj göndər
    sendBulkMessage() {
        const formData = {
            recipient: document.getElementById('messageRecipient').value,
            class: document.getElementById('messageClass').value,
            student: document.getElementById('messageStudent').value,
            title: document.getElementById('messageTitle').value,
            text: document.getElementById('messageText').value,
            important: document.getElementById('messageImportant').checked
        };

        if (!formData.recipient || !formData.title || !formData.text) {
            this.showToast('Zəhmət olmasa bütün tələb olunan sahələri doldurun', 'error');
            return;
        }

        this.showToast('Mesaj uğurla göndərildi', 'success');
        this.closeModal('sendMessageModal');
    }

    // Profil tənzimləmələrini saxla
    saveProfileSettings() {
        const formData = {
            name: document.getElementById('teacherFullName').value,
            email: document.getElementById('teacherEmail').value,
            phone: document.getElementById('teacherPhone').value,
            subject: document.getElementById('teacherSubjectInput').value
        };

        // Müəllim məlumatlarını yenilə
        this.currentTeacher = { ...this.currentTeacher, ...formData };
        localStorage.setItem('currentTeacher', JSON.stringify(this.currentTeacher));

        // UI-da yenilə
        this.loadCurrentTeacher();

        this.showToast('Profil məlumatları yadda saxlandı', 'success');
    }

    // Bildiriş tənzimləmələrini saxla
    saveNotificationSettings() {
        const settings = {
            formative: document.getElementById('notifFormative').checked,
            attendance: document.getElementById('notifAttendance').checked,
            messages: document.getElementById('notifMessages').checked,
            reports: document.getElementById('notifReports').checked
        };

        localStorage.setItem('teacherNotifications', JSON.stringify(settings));
        this.showToast('Bildiriş tənzimləmələri yadda saxlandı', 'success');
    }

    // Export funksiyaları
    exportClassList() {
        this.showToast('Sinif siyahısı export olunur...', 'info');
        // Real tətbiqdə Excel/PDF generasiyası olacaq
    }

    exportFormativeSchedule() {
        this.showToast('Formativ cədvəli export olunur...', 'info');
    }

    exportNotes() {
        this.showToast('Qeydlər export olunur...', 'info');
    }

    exportStatistics() {
        this.showToast('Statistikalar export olunur...', 'info');
    }

    // Həftə naviqasiyası
    prevWeek() {
        this.currentWeek.setDate(this.currentWeek.getDate() - 7);
        this.updateFormativeCalendar();
        this.updateWeekHeader();
    }

    nextWeek() {
        this.currentWeek.setDate(this.currentWeek.getDate() + 7);
        this.updateFormativeCalendar();
        this.updateWeekHeader();
    }

    // Həftə başlığını yenilə
    updateWeekHeader() {
        const startOfWeek = new Date(this.currentWeek);
        const endOfWeek = new Date(this.currentWeek);
        endOfWeek.setDate(endOfWeek.getDate() + 5);
        
        const header = document.getElementById('currentWeek');
        if (header) {
            header.textContent = 
                `${startOfWeek.getDate()}-${endOfWeek.getDate()} ` +
                startOfWeek.toLocaleDateString('az-AZ', { month: 'long' }) +
                ` ${startOfWeek.getFullYear()}`;
        }
    }

    // Dashboard-ı göstər
    showDashboard() {
        this.openSection('dashboard');
    }
}

// Global funksiyalar
window.openSection = function(sectionId) {
    if (window.teacherPanel) {
        window.teacherPanel.openSection(sectionId);
    }
};

window.showModal = function(modalId) {
    if (window.teacherPanel) {
        window.teacherPanel.showModal(modalId);
    }
};

window.closeModal = function(modalId) {
    if (window.teacherPanel) {
        window.teacherPanel.closeModal(modalId);
    }
};

window.logout = function() {
    if (window.teacherPanel) {
        window.teacherPanel.logout();
    }
};

// Sənəd yükləndikdə TeacherPanel-i işə sal
document.addEventListener('DOMContentLoaded', () => {
    window.teacherPanel = new TeacherPanel();
});