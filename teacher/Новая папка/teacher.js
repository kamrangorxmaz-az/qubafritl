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
        this.updateWeekHeader();
    }

    // Cari müəllimi yüklə
    loadCurrentTeacher() {
        const teacherData = localStorage.getItem('currentTeacher');
        if (teacherData) {
            this.currentTeacher = JSON.parse(teacherData);
            this.updateTeacherUI();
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
            this.updateTeacherUI();
        }
        
        // Bildiriş tənzimləmələrini yüklə
        this.loadNotificationSettings();
    }

    // Müəllim UI-nı yenilə
    updateTeacherUI() {
        document.getElementById('teacherName').textContent = this.currentTeacher.name;
        document.getElementById('teacherSubject').textContent = this.currentTeacher.subject + ' müəllimi';
        
        const shortName = this.currentTeacher.name.split(' ');
        const sidebarName = shortName[0] + ' ' + (shortName[1] ? shortName[1][0] + '.' : '');
        document.getElementById('sidebarTeacherName').textContent = sidebarName;
        
        // Settings formunu doldur
        if (document.getElementById('teacherFullName')) {
            document.getElementById('teacherFullName').value = this.currentTeacher.name;
            document.getElementById('teacherEmail').value = this.currentTeacher.email;
            document.getElementById('teacherPhone').value = this.currentTeacher.phone;
            document.getElementById('teacherSubjectInput').value = this.currentTeacher.subject;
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

        // Modal bağlama
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) this.closeModal(modal.id);
            });
        });

        // Modal xaricində klikləmə
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target.id);
            }
        });

        // Qeyd növü seçimi
        const noteTypeSelect = document.getElementById('noteType');
        if (noteTypeSelect) {
            noteTypeSelect.addEventListener('change', (e) => {
                this.toggleNoteFields(e.target.value);
            });
        }

        // Resource növü seçimi
        const resourceTypeSelect = document.getElementById('resourceType');
        if (resourceTypeSelect) {
            resourceTypeSelect.addEventListener('change', (e) => {
                this.toggleResourceFields(e.target.value);
            });
        }

        // Mesaj alıcı seçimi
        const messageRecipientSelect = document.getElementById('messageRecipient');
        if (messageRecipientSelect) {
            messageRecipientSelect.addEventListener('change', (e) => {
                this.toggleMessageFields(e.target.value);
            });
        }

        // Statistik dövr seçimi
        const statsPeriodSelect = document.getElementById('statsPeriod');
        if (statsPeriodSelect) {
            statsPeriodSelect.addEventListener('change', (e) => {
                this.toggleCustomDateRange(e.target.value);
            });
        }

        // Klaviatura əmrləri
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    this.closeModal(modal.id);
                });
            }
        });

        // Sinif seçimi
        const selectedClassSelect = document.getElementById('selectedClass');
        if (selectedClassSelect) {
            selectedClassSelect.addEventListener('change', (e) => {
                this.currentClass = e.target.value;
                this.loadClassStudents();
            });
        }

        // Tarix seçiciləri üçün flatpickr
        this.initializeDatePickers();
    }

    // Tarix seçiciləri üçün flatpickr işə sal
    initializeDatePickers() {
        // Formativ tarixi
        const formativeDate = document.getElementById('formativeDate');
        if (formativeDate) {
            const today = new Date();
            formativeDate.value = today.toISOString().split('T')[0];
        }

        // Müşahidə tarixi
        const observationDateTime = document.getElementById('observationDateTime');
        if (observationDateTime) {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            observationDateTime.value = `${year}-${month}-${day}T${hours}:${minutes}`;
        }
    }

    // Bütün məlumatları yüklə
    async loadAllData() {
        try {
            this.showLoading(true);
            
            await Promise.all([
                this.loadClasses(),
                this.loadStudents(),
                this.loadFormatives(),
                this.loadNotes(),
                this.loadObservations(),
                this.loadTodaySchedule()
            ]);
            
            // Həftə başlığını yenilə
            this.updateWeekHeader();
            
            // Dashboard statistikalarını yenilə
            this.loadDashboardData();
            
            this.showToast('Məlumatlar uğurla yükləndi', 'success');
        } catch (error) {
            console.error('Məlumat yükləmə xətası:', error);
            this.showToast('Məlumatlar yüklənərkən xəta baş verdi', 'error');
        } finally {
            this.showLoading(false);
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
                formativesThisWeek: 2,
                room: '302',
                schedule: 'Bazar ertəsi 09:00-09:45'
            },
            {
                id: 2,
                name: '10B',
                subject: 'Fizika',
                teacher: 'Fərqanə Həsənova',
                students: 25,
                avgFormative: 4.1,
                attendance: 96,
                formativesThisWeek: 3,
                room: '302',
                schedule: 'Bazar ertəsi 10:00-10:45'
            },
            {
                id: 3,
                name: '11A',
                subject: 'Fizika',
                teacher: 'Fərqanə Həsənova',
                students: 27,
                avgFormative: 3.9,
                attendance: 92,
                formativesThisWeek: 1,
                room: '305',
                schedule: 'Bazar ertəsi 11:00-11:45'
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
                avatar: 'NƏ',
                parentPhone: '+994 50 111 11 11',
                email: 'nermin.a@qubafritl.edu.az',
                formatives: [
                    { date: '2024-12-20', topic: 'Mexanika', score: 5, type: 'Test' },
                    { date: '2024-12-15', topic: 'Termodinamika', score: 5, type: 'Ev tapşırığı' },
                    { date: '2024-12-10', topic: 'Elektrik', score: 4.5, type: 'Dərs işi' }
                ]
            },
            {
                id: 2,
                name: 'Kəmal Hüseynov',
                class: '10A',
                avgFormative: 4.5,
                lastFormative: 4,
                attendance: 95,
                notes: 2,
                avatar: 'KH',
                parentPhone: '+994 50 222 22 22',
                email: 'kemal.h@qubafritl.edu.az',
                formatives: [
                    { date: '2024-12-20', topic: 'Mexanika', score: 4, type: 'Test' },
                    { date: '2024-12-15', topic: 'Termodinamika', score: 5, type: 'Ev tapşırığı' },
                    { date: '2024-12-10', topic: 'Elektrik', score: 4, type: 'Dərs işi' }
                ]
            },
            {
                id: 3,
                name: 'Sevinc Qasımova',
                class: '10B',
                avgFormative: 4.7,
                lastFormative: 5,
                attendance: 99,
                notes: 1,
                avatar: 'SQ',
                parentPhone: '+994 50 333 33 33',
                email: 'sevinc.q@qubafritl.edu.az',
                formatives: [
                    { date: '2024-12-21', topic: 'Mexanika', score: 5, type: 'Test' },
                    { date: '2024-12-16', topic: 'Termodinamika', score: 4.5, type: 'Ev tapşırığı' }
                ]
            },
            {
                id: 4,
                name: 'Leyla Məmmədova',
                class: '10B',
                avgFormative: 4.2,
                lastFormative: 4,
                attendance: 97,
                notes: 4,
                avatar: 'LM',
                parentPhone: '+994 50 444 44 44',
                email: 'leyla.m@qubafritl.edu.az',
                formatives: [
                    { date: '2024-12-21', topic: 'Mexanika', score: 4, type: 'Test' },
                    { date: '2024-12-16', topic: 'Termodinamika', score: 4, type: 'Ev tapşırığı' }
                ]
            },
            {
                id: 5,
                name: 'Rəşad Quliyev',
                class: '11A',
                avgFormative: 3.5,
                lastFormative: 3,
                attendance: 85,
                notes: 5,
                avatar: 'RQ',
                parentPhone: '+994 50 555 55 55',
                email: 'reshad.q@qubafritl.edu.az',
                formatives: [
                    { date: '2024-12-22', topic: 'Elektrik', score: 3, type: 'Test' },
                    { date: '2024-12-17', topic: 'Maqnetizm', score: 4, type: 'Ev tapşırığı' }
                ]
            }
        ];

        // Şagird siyahısını yenilə
        this.updateStudentList();

        // Şagird cədvəlini yenilə
        if (this.currentClass) {
            this.loadClassStudents();
        }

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

        // Son formativləri yenilə
        this.updateRecentAssessments();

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
                studentId: 1,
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
        const today = new Date();
        const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
        
        // Həftə içi günləri üçün dərslər
        let todaysLessons = [];
        
        if (dayOfWeek >= 1 && dayOfWeek <= 6) { // Monday to Saturday
            todaysLessons = [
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
        }

        // Dərs cədvəlini yenilə
        this.updateTodaySchedule(todaysLessons);

        return todaysLessons;
    }

    // Chart-ları işə sal
    initializeCharts() {
        // Formativ trendi üçün line chart
        const trendCtx = document.getElementById('formativeTrendChart');
        if (trendCtx) {
            this.charts.formativeTrend = new Chart(trendCtx, {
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
        }

        // Sinif müqayisəsi üçün bar chart
        const comparisonCtx = document.getElementById('classComparisonChart');
        if (comparisonCtx) {
            this.charts.classComparison = new Chart(comparisonCtx, {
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
        }

        // Davamiyyət paylanması üçün pie chart
        const attendanceCtx = document.getElementById('attendanceDistributionChart');
        if (attendanceCtx) {
            this.charts.attendanceDistribution = new Chart(attendanceCtx, {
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
        
        // Orta formativ balı hesabla
        const avgFormative = this.data.students.reduce((sum, student) => sum + student.avgFormative, 0) / this.data.students.length;
        document.getElementById('avgFormative').textContent = avgFormative.toFixed(1);
        
        // Qaib faizini hesabla
        const avgAttendance = this.data.students.reduce((sum, student) => sum + student.attendance, 0) / this.data.students.length;
        document.getElementById('absenceRate').textContent = (100 - avgAttendance).toFixed(1) + '%';

        // Son formativ qiymətləndirmələri yenilə
        this.updateRecentAssessments();
    }

    // Sinif kartlarını yenilə
    updateClassesGrid() {
        const grid = document.getElementById('classesGrid');
        if (!grid) return;

        grid.innerHTML = this.data.classes.map(cls => `
            <div class="class-card">
                <div class="class-header">
                    <div>
                        <div class="class-name">${cls.name}</div>
                        <div class="class-subject">${cls.subject}</div>
                        <div class="class-schedule"><i class="fas fa-clock"></i> ${cls.schedule}</div>
                        <div class="class-room"><i class="fas fa-door-open"></i> Otaq: ${cls.room}</div>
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
                    <button class="btn-sm" onclick="teacherPanel.addFormativeToClass('${cls.name}')">
                        <i class="fas fa-plus"></i> Formativ əlavə et
                    </button>
                    <button class="btn-sm" onclick="teacherPanel.viewClassDetails('${cls.name}')">
                        <i class="fas fa-eye"></i> Detallar
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Sinif detallarını göstər
    viewClassDetails(className) {
        const cls = this.data.classes.find(c => c.name === className);
        if (cls) {
            this.currentClass = className;
            document.getElementById('selectedClass').value = className;
            this.loadClassStudents();
            this.openSection('my-classes');
        }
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
                    this.data.classes.map(cls => `<option value="${cls.name}">${cls.name} - ${cls.subject}</option>`).join('');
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
        const startOfWeek = new Date(this.currentWeek);
        startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1); // Monday start
        
        for (let i = 0; i < 6; i++) {
            const date = new Date(startOfWeek);
            date.setDate(date.getDate() + i);
            
            const dayFormatives = this.data.formatives.filter(f => {
                const formativeDate = new Date(f.date);
                return formativeDate.getDate() === date.getDate() && 
                       formativeDate.getMonth() === date.getMonth() &&
                       formativeDate.getFullYear() === date.getFullYear();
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
                    <p>${formative.type} | ${this.formatDate(formative.date)}</p>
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
                    <p>${formative.type} | ${this.formatDate(formative.date)}</p>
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
                    <span>${this.formatDate(note.date)}</span>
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
                    <span>${this.formatDate(obs.date)}</span>
                </div>
            </div>
        `).join('');
    }

    // Tarixi formatlaşdır
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('az-AZ', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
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
            if (data) {
                this.fillModalData(modalId, data);
            }
        }
    }

    // Modal data doldur
    fillModalData(modalId, data) {
        switch (modalId) {
            case 'addFormativeModal':
                if (data && data.class) {
                    document.getElementById('formativeClass').value = data.class;
                }
                break;
            case 'addNoteModal':
                if (data && data.studentId) {
                    document.getElementById('noteType').value = 'student';
                    this.toggleNoteFields('student');
                    this.populateStudentSelect('noteStudent');
                    document.getElementById('noteStudent').value = data.studentId;
                }
                break;
        }
    }

    // Modal bağla
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
            
            // Formları təmizlə
            const form = modal.querySelector('form');
            if (form) {
                form.reset();
            }
        }
    }

    // Qeyd növünə görə sahələri göstər/gizlət
    toggleNoteFields(noteType) {
        const studentGroup = document.getElementById('noteStudentGroup');
        const classGroup = document.getElementById('noteClassGroup');
        
        if (studentGroup) {
            studentGroup.style.display = noteType === 'student' ? 'block' : 'none';
        }
        
        if (classGroup) {
            classGroup.style.display = (noteType === 'class' || noteType === 'lesson') ? 'block' : 'none';
        }
        
        // Şagird seçimini doldur
        if (noteType === 'student' && document.getElementById('noteStudent')) {
            this.populateStudentSelect('noteStudent');
        }
    }

    // Resource növünə görə sahələri göstər/gizlət
    toggleResourceFields(resourceType) {
        const fileGroup = document.getElementById('resourceFileGroup');
        const linkGroup = document.getElementById('resourceLinkGroup');
        
        if (fileGroup) {
            fileGroup.style.display = resourceType !== 'link' ? 'block' : 'none';
        }
        
        if (linkGroup) {
            linkGroup.style.display = resourceType === 'link' ? 'block' : 'none';
        }
    }

    // Mesaj alıcısına görə sahələri göstər/gizlət
    toggleMessageFields(recipientType) {
        const classGroup = document.getElementById('messageClassGroup');
        const studentGroup = document.getElementById('messageStudentGroup');
        
        if (classGroup) {
            classGroup.style.display = recipientType === 'specific_class' ? 'block' : 'none';
        }
        
        if (studentGroup) {
            studentGroup.style.display = recipientType === 'specific_student' ? 'block' : 'none';
        }
        
        if (recipientType === 'specific_student' && document.getElementById('messageStudent')) {
            this.populateStudentSelect('messageStudent');
        }
    }

    // Xüsusi tarix aralığını göstər/gizlət
    toggleCustomDateRange(period) {
        const customRange = document.getElementById('customDateRange');
        if (customRange) {
            customRange.style.display = period === 'custom' ? 'block' : 'none';
        }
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

    // Sinif şagirdlərini yüklə
    loadClassStudents() {
        const classId = document.getElementById('selectedClass')?.value || this.currentClass;
        if (!classId) {
            const tableBody = document.getElementById('classStudentsTable');
            if (tableBody) {
                tableBody.innerHTML = 
                    '<tr><td colspan="7" class="empty-state">Zəhmət olmasa sinif seçin</td></tr>';
            }
            return;
        }

        const classStudents = this.data.students.filter(s => s.class === classId);
        const tableBody = document.getElementById('classStudentsTable');
        
        if (!tableBody) return;

        if (classStudents.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" class="empty-state">Bu sinifdə şagird yoxdur</td></tr>';
            return;
        }

        tableBody.innerHTML = classStudents.map((student, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div class="student-avatar-small">${student.avatar}</div>
                        <div>
                            <div><strong>${student.name}</strong></div>
                            <div style="font-size: 12px; color: #666;">${student.class}</div>
                        </div>
                    </div>
                </td>
                <td><span class="badge-success">${student.avgFormative}</span></td>
                <td><span class="badge-warning">${student.lastFormative}</span></td>
                <td>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${student.attendance}%"></div>
                    </div>
                    <span style="font-size: 12px;">${student.attendance}%</span>
                </td>
                <td>
                    <span class="badge-info">${student.notes} qeyd</span>
                </td>
                <td>
                    <button class="btn-sm" onclick="teacherPanel.viewStudentNotes(${student.id})" title="Qeydlərə bax">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-sm" onclick="teacherPanel.addFormativeForStudent(${student.id})" title="Formativ əlavə et">
                        <i class="fas fa-plus"></i>
                    </button>
                    <button class="btn-sm" onclick="teacherPanel.sendMessageToStudent(${student.id})" title="Mesaj göndər">
                        <i class="fas fa-envelope"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    // Şagird profili göstər
    selectStudent(studentId) {
        const student = this.data.students.find(s => s.id === studentId);
        if (student) {
            this.currentStudent = student;
            this.showStudentProfile(student);
        }
    }

    // Şagird profili göstər
    showStudentProfile(student) {
        // Profil başlığını yenilə
        const header = document.getElementById('profileHeader');
        if (header) {
            header.innerHTML = `
                <div class="profile-avatar-large">${student.avatar}</div>
                <div class="profile-info">
                    <h3>${student.name}</h3>
                    <p>${student.class} | Orta formativ: ${student.avgFormative} | Davamiyyət: ${student.attendance}%</p>
                    <div class="profile-contact">
                        <span><i class="fas fa-envelope"></i> ${student.email}</span>
                        <span><i class="fas fa-phone"></i> Valideyn: ${student.parentPhone}</span>
                    </div>
                </div>
            `;
        }

        // Tab-ları aktivləşdir
        this.showProfileTab('overviewTab');
        
        // Şagird ümumi məlumatlarını yenilə
        this.updateStudentOverview(student);
        
        // Formativ tarixçəsini yenilə
        this.updateFormativeHistory(student);
        
        // Davamiyyət tarixçəsini yenilə
        this.updateAttendanceHistory(student);
        
        // Qeydləri yenilə
        this.updateStudentNotes(student);
    }

    // Şagird ümumi məlumatlarını yenilə
    updateStudentOverview(student) {
        const overview = document.getElementById('studentOverview');
        if (overview) {
            overview.innerHTML = `
                <div class="student-stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon-small">
                            <i class="fas fa-chart-line"></i>
                        </div>
                        <div class="stat-content">
                            <h4>Formativ Statistikası</h4>
                            <div class="stat-details">
                                <div class="stat-row">
                                    <span>Orta bal:</span>
                                    <span class="stat-value">${student.avgFormative}</span>
                                </div>
                                <div class="stat-row">
                                    <span>Son formativ:</span>
                                    <span class="stat-value">${student.lastFormative}</span>
                                </div>
                                <div class="stat-row">
                                    <span>Formativ sayı:</span>
                                    <span class="stat-value">${student.formatives.length}</span>
                                </div>
                                <div class="stat-row">
                                    <span>Ən yüksək bal:</span>
                                    <span class="stat-value">${Math.max(...student.formatives.map(f => f.score))}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon-small">
                            <i class="fas fa-user-check"></i>
                        </div>
                        <div class="stat-content">
                            <h4>Davamiyyət</h4>
                            <div class="stat-details">
                                <div class="stat-row">
                                    <span>Ümumi:</span>
                                    <span class="stat-value">${student.attendance}%</span>
                                </div>
                                <div class="stat-row">
                                    <span>Bu ay:</span>
                                    <span class="stat-value">96%</span>
                                </div>
                                <div class="stat-row">
                                    <span>Qaib:</span>
                                    <span class="stat-value">${100 - student.attendance}%</span>
                                </div>
                                <div class="stat-row">
                                    <span>Gecikmə:</span>
                                    <span class="stat-value">2%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon-small">
                            <i class="fas fa-sticky-note"></i>
                        </div>
                        <div class="stat-content">
                            <h4>Qeydlər</h4>
                            <div class="stat-details">
                                <div class="stat-row">
                                    <span>Ümumi qeyd:</span>
                                    <span class="stat-value">${student.notes}</span>
                                </div>
                                <div class="stat-row">
                                    <span>Müsbət qeyd:</span>
                                    <span class="stat-value">${Math.floor(student.notes * 0.7)}</span>
                                </div>
                                <div class="stat-row">
                                    <span>Xəbərdarlıq:</span>
                                    <span class="stat-value">${Math.floor(student.notes * 0.3)}</span>
                                </div>
                                <div class="stat-row">
                                    <span>Son qeyd:</span>
                                    <span class="stat-value">2 gün əvvəl</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon-small">
                            <i class="fas fa-award"></i>
                        </div>
                        <div class="stat-content">
                            <h4>Nailiyyətlər</h4>
                            <div class="achievements">
                                <div class="achievement">
                                    <i class="fas fa-star"></i>
                                    <span>Ayın şagirdi (Oktyabr)</span>
                                </div>
                                <div class="achievement">
                                    <i class="fas fa-trophy"></i>
                                    <span>Fizika Olimpiadası (3-cü yer)</span>
                                </div>
                                <div class="achievement">
                                    <i class="fas fa-medal"></i>
                                    <span>Layihə yarışması (2-ci yer)</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    // Profil tabını göstər
    showProfileTab(tabId) {
        // Tab düymələrini yenilə
        document.querySelectorAll('.profile-tabs .tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Aktiv tab düyməsini tap
        const tabButtons = document.querySelectorAll('.profile-tabs .tab-btn');
        tabButtons.forEach(btn => {
            if (btn.textContent.trim() === this.getTabName(tabId)) {
                btn.classList.add('active');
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

    // Tab adını al
    getTabName(tabId) {
        const tabNames = {
            'overviewTab': 'Ümumi',
            'formativeTab': 'Formativlər',
            'attendanceTab': 'Davamiyyət',
            'notesTab': 'Qeydlər',
            'progressTab': 'İnkişaf'
        };
        return tabNames[tabId] || tabId;
    }

    // Formativ tarixçəsini yenilə
    updateFormativeHistory(student) {
        const container = document.getElementById('formativeHistory');
        if (!container) return;
        
        if (student.formatives.length === 0) {
            container.innerHTML = '<div class="empty-state">Formativ tarixçəsi yoxdur</div>';
            return;
        }
        
        container.innerHTML = `
            <div class="formative-timeline">
                ${student.formatives.map((formative, index) => `
                    <div class="timeline-item ${index % 2 === 0 ? 'left' : 'right'}">
                        <div class="timeline-date">${this.formatDate(formative.date)}</div>
                        <div class="timeline-content">
                            <h4>${formative.topic}</h4>
                            <p>${formative.type}</p>
                            <div class="timeline-score">${formative.score}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Davamiyyət tarixçəsini yenilə
    updateAttendanceHistory(student) {
        const container = document.getElementById('attendanceHistory');
        if (!container) return;
        
        // Nümunə məlumatlar
        const attendanceData = [
            { date: '2024-12-23', status: 'present', lesson: 'Fizika', time: '09:00' },
            { date: '2024-12-22', status: 'absent', lesson: 'Fizika', time: '09:00' },
            { date: '2024-12-21', status: 'late', lesson: 'Fizika', time: '09:00' },
            { date: '2024-12-20', status: 'present', lesson: 'Fizika', time: '09:00' },
            { date: '2024-12-19', status: 'excused', lesson: 'Fizika', time: '09:00' }
        ];
        
        container.innerHTML = `
            <div class="attendance-calendar">
                <div class="calendar-header">
                    <span>Tarix</span>
                    <span>Dərs</span>
                    <span>Status</span>
                    <span>Qeyd</span>
                </div>
                ${attendanceData.map(item => `
                    <div class="calendar-row">
                        <span>${this.formatDate(item.date)}</span>
                        <span>${item.lesson} (${item.time})</span>
                        <span>
                            <span class="attendance-badge ${item.status}">
                                ${this.getAttendanceStatusText(item.status)}
                            </span>
                        </span>
                        <span>${this.getAttendanceNote(item.status)}</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Şagird qeydlərini yenilə
    updateStudentNotes(student) {
        const container = document.getElementById('studentNotes');
        if (!container) return;
        
        const studentNotes = this.data.notes.filter(n => n.studentId === student.id);
        
        if (studentNotes.length === 0) {
            container.innerHTML = '<div class="empty-state">Bu şagird üçün qeyd yoxdur</div>';
            return;
        }
        
        container.innerHTML = studentNotes.map(note => `
            <div class="note-card ${note.important ? 'important' : ''}">
                <div class="note-header">
                    <div class="note-title">${note.title}</div>
                    <div class="note-type">${this.getNoteTypeLabel(note.type)}</div>
                </div>
                <div class="note-content">${note.content}</div>
                <div class="note-footer">
                    <span>${this.formatDate(note.date)}</span>
                </div>
            </div>
        `).join('');
    }

    // Davamiyyət statusunu mətnə çevir
    getAttendanceStatusText(status) {
        const statusMap = {
            'present': 'İştirak',
            'absent': 'Qaib',
            'late': 'Gecikmə',
            'excused': 'Üzrlü'
        };
        return statusMap[status] || status;
    }

    // Davamiyyət statusuna görə qeyd
    getAttendanceNote(status) {
        const noteMap = {
            'present': '',
            'absent': 'Səbəb bildirilməyib',
            'late': '10 dəqiqə gecikmə',
            'excused': 'Xəstəlik səbəbilə'
        };
        return noteMap[status] || '';
    }

    // Yeni funksiyalar
    viewStudentNotes(studentId) {
        const student = this.data.students.find(s => s.id === studentId);
        if (student) {
            this.selectStudent(studentId);
            this.openSection('student-profile');
            this.showProfileTab('notesTab');
            this.showToast(`${student.name} üçün qeydlər yükləndi`, 'info');
        }
    }

    addFormativeForStudent(studentId) {
        const student = this.data.students.find(s => s.id === studentId);
        if (student) {
            this.showModal('addFormativeModal', { class: student.class });
            this.showToast(`${student.name} üçün formativ əlavə olunacaq`, 'info');
        }
    }

    sendMessageToStudent(studentId) {
        const student = this.data.students.find(s => s.id === studentId);
        if (student) {
            document.getElementById('messageRecipient').value = 'specific_student';
            this.toggleMessageFields('specific_student');
            this.populateStudentSelect('messageStudent');
            document.getElementById('messageStudent').value = studentId;
            this.showModal('sendMessageModal');
        }
    }

    addFormativeToClass(className) {
        this.showModal('addFormativeModal', { class: className });
    }

    // Formativ qiymətləndir
    markFormative(formativeId) {
        const formative = this.data.formatives.find(f => f.id === formativeId);
        if (!formative) return;

        // Modal başlığını doldur
        document.getElementById('formativeTitle').textContent = formative.topic;
        document.getElementById('markingClass').textContent = formative.class;
        document.getElementById('markingDate').textContent = this.formatDate(formative.date);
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
        this.showToast('Bütün şagirdlər qaib qeyd edildi', 'info');
    }

    // Bütün şagirdləri iştirak qeyd et
    markAllPresent() {
        document.querySelectorAll('.formative-score').forEach(select => {
            select.value = '3';
        });
        this.showToast('Bütün şagirdlər iştirak qeyd edildi', 'info');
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
        this.updateTeacherUI();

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

    // Bildiriş tənzimləmələrini yüklə
    loadNotificationSettings() {
        const settings = localStorage.getItem('teacherNotifications');
        if (settings) {
            const parsed = JSON.parse(settings);
            document.getElementById('notifFormative').checked = parsed.formative;
            document.getElementById('notifAttendance').checked = parsed.attendance;
            document.getElementById('notifMessages').checked = parsed.messages;
            document.getElementById('notifReports').checked = parsed.reports;
        }
    }

    // Export funksiyaları
    exportClassList() {
        this.showToast('Sinif siyahısı export olunur...', 'info');
        // Real tətbiqdə Excel/PDF generasiyası olacaq
        setTimeout(() => {
            this.showToast('Sinif siyahısı uğurla export olundu', 'success');
        }, 1500);
    }

    exportFormativeSchedule() {
        this.showToast('Formativ cədvəli export olunur...', 'info');
        setTimeout(() => {
            this.showToast('Formativ cədvəli uğurla export olundu', 'success');
        }, 1500);
    }

    exportNotes() {
        this.showToast('Qeydlər export olunur...', 'info');
        setTimeout(() => {
            this.showToast('Qeydlər uğurla export olundu', 'success');
        }, 1500);
    }

    exportStatistics() {
        this.showToast('Statistikalar export olunur...', 'info');
        setTimeout(() => {
            this.showToast('Statistikalar uğurla export olundu', 'success');
        }, 1500);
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
            const options = { month: 'long' };
            const startMonth = startOfWeek.toLocaleDateString('az-AZ', options);
            const endMonth = endOfWeek.toLocaleDateString('az-AZ', options);
            
            let dateText = `${startOfWeek.getDate()}`;
            if (startMonth !== endMonth) {
                dateText += ` ${startMonth}`;
            }
            dateText += `-${endOfWeek.getDate()} ${endMonth} ${endOfWeek.getFullYear()}`;
            
            header.textContent = dateText;
        }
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

    // Yüklənmə animasiyasını göstər/gizlət
    showLoading(show) {
        const loadingEl = document.getElementById('loadingOverlay');
        if (loadingEl) {
            loadingEl.style.display = show ? 'flex' : 'none';
        }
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

    // Dashboard-ı göstər
    showDashboard() {
        this.openSection('dashboard');
    }

    // Yardımcı funksiyalar
    loadFormativeSchedule() {
        this.updateFormativeCalendar();
        this.updatePendingFormatives();
    }

    loadStudentProfile() {
        this.updateStudentList();
    }

    loadResources() {
        // Resources yükləmə məntiqi
        const resourcesGrid = document.getElementById('resourcesGrid');
        if (resourcesGrid) {
            resourcesGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-book"></i>
                    <h3>Material yoxdur</h3>
                    <p>İlk materialı yükləmək üçün "Material yüklə" düyməsini klikləyin</p>
                </div>
            `;
        }
    }

    loadMessages() {
        // Mesajlar yükləmə məntiqi
        const contactsList = document.getElementById('contactsList');
        if (contactsList) {
            contactsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-comments"></i>
                    <h3>Mesaj yoxdur</h3>
                    <p>İlk mesajınızı göndərmək üçün "Yeni mesaj" düyməsini klikləyin</p>
                </div>
            `;
        }
    }
}

// Global funksiyalar
window.openSection = function(sectionId) {
    if (window.teacherPanel) {
        window.teacherPanel.openSection(sectionId);
    }
};

window.showModal = function(modalId, data) {
    if (window.teacherPanel) {
        window.teacherPanel.showModal(modalId, data);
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

window.markAllAttendance = function() {
    if (window.teacherPanel) {
        window.teacherPanel.showToast('Davamiyyət qeyd edilməsi funksiyası aktivləşdirildi', 'info');
    }
};

window.loadRecentAssessments = function() {
    if (window.teacherPanel) {
        window.teacherPanel.loadFormatives();
        window.teacherPanel.showToast('Son formativlər yeniləndi', 'success');
    }
};

window.loadClassStudents = function() {
    if (window.teacherPanel) {
        window.teacherPanel.loadClassStudents();
    }
};

window.showProfileTab = function(tabId) {
    if (window.teacherPanel) {
        window.teacherPanel.showProfileTab(tabId);
    }
};

window.toggleNoteFields = function(value) {
    if (window.teacherPanel) {
        window.teacherPanel.toggleNoteFields(value);
    }
};

window.toggleResourceFields = function(value) {
    if (window.teacherPanel) {
        window.teacherPanel.toggleResourceFields(value);
    }
};

window.toggleMessageFields = function(value) {
    if (window.teacherPanel) {
        window.teacherPanel.toggleMessageFields(value);
    }
};

window.saveFormative = function() {
    if (window.teacherPanel) {
        window.teacherPanel.saveFormative();
    }
};

window.saveNote = function() {
    if (window.teacherPanel) {
        window.teacherPanel.saveNote();
    }
};

window.saveObservation = function() {
    if (window.teacherPanel) {
        window.teacherPanel.saveObservation();
    }
};

window.uploadResource = function() {
    if (window.teacherPanel) {
        window.teacherPanel.uploadResource();
    }
};

window.sendBulkMessage = function() {
    if (window.teacherPanel) {
        window.teacherPanel.sendBulkMessage();
    }
};

window.saveProfileSettings = function() {
    if (window.teacherPanel) {
        window.teacherPanel.saveProfileSettings();
    }
};

window.saveNotificationSettings = function() {
    if (window.teacherPanel) {
        window.teacherPanel.saveNotificationSettings();
    }
};

window.markAllAbsent = function() {
    if (window.teacherPanel) {
        window.teacherPanel.markAllAbsent();
    }
};

window.markAllPresent = function() {
    if (window.teacherPanel) {
        window.teacherPanel.markAllPresent();
    }
};

window.saveFormativeMarks = function() {
    if (window.teacherPanel) {
        window.teacherPanel.saveFormativeMarks();
    }
};

window.prevWeek = function() {
    if (window.teacherPanel) {
        window.teacherPanel.prevWeek();
    }
};

window.nextWeek = function() {
    if (window.teacherPanel) {
        window.teacherPanel.nextWeek();
    }
};

window.loadStatistics = function() {
    if (window.teacherPanel) {
        window.teacherPanel.loadStatistics();
    }
};

window.exportClassList = function() {
    if (window.teacherPanel) {
        window.teacherPanel.exportClassList();
    }
};

window.exportFormativeSchedule = function() {
    if (window.teacherPanel) {
        window.teacherPanel.exportFormativeSchedule();
    }
};

window.exportNotes = function() {
    if (window.teacherPanel) {
        window.teacherPanel.exportNotes();
    }
};

window.exportStatistics = function() {
    if (window.teacherPanel) {
        window.teacherPanel.exportStatistics();
    }
};

// Sənəd yükləndikdə TeacherPanel-i işə sal
document.addEventListener('DOMContentLoaded', () => {
    window.teacherPanel = new TeacherPanel();
});