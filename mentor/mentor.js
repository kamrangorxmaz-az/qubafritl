// Sinif Rəhbəri Paneli JavaScript Faylı
class MentorPanel {
    constructor() {
        this.currentMentor = null;
        this.currentClass = '10A';
        this.currentMonth = new Date();
        this.charts = {};
        this.data = {
            students: [],
            attendance: [],
            discipline: [],
            meetings: [],
            events: [],
            tasks: [],
            socialActivities: [],
            psychologicalNotes: [],
            messages: []
        };
        
        this.initialize();
    }

    // İlkin işləri həyata keçir
    initialize() {
        this.loadCurrentMentor();
        this.setupEventListeners();
        this.loadAllData();
        this.updateCurrentTime();
        this.showDashboard();
        this.initializeCharts();
        this.updateMonthHeader();
    }

    // Cari sinif rəhbərini yüklə
    loadCurrentMentor() {
        const mentorData = localStorage.getItem('currentMentor');
        if (mentorData) {
            this.currentMentor = JSON.parse(mentorData);
            this.updateMentorUI();
        } else {
            // Nümunə məlumat
            this.currentMentor = {
                id: 1,
                name: 'Rəşad Məmmədov',
                email: 'reshad.m@qubafritl.edu.az',
                phone: '+994 50 123 45 68',
                class: '10A',
                subjects: ['Tərbiyə işləri'],
                experience: '8 il'
            };
            localStorage.setItem('currentMentor', JSON.stringify(this.currentMentor));
            this.updateMentorUI();
        }
        
        // Tənzimləmələri yüklə
        this.loadSettings();
    }

    // Sinif rəhbəri UI-nı yenilə
    updateMentorUI() {
        document.getElementById('mentorName').textContent = this.currentMentor.name;
        document.getElementById('mentorClass').textContent = `${this.currentMentor.class} Sinif Rəhbəri`;
        
        const shortName = this.currentMentor.name.split(' ');
        const sidebarName = shortName[0][0] + '. ' + shortName[1];
        document.getElementById('sidebarMentorName').textContent = sidebarName;
        
        // Settings formunu doldur
        if (document.getElementById('mentorFullName')) {
            document.getElementById('mentorFullName').value = this.currentMentor.name;
            document.getElementById('mentorEmail').value = this.currentMentor.email;
            document.getElementById('mentorPhone').value = this.currentMentor.phone;
            document.getElementById('mentorClassInput').value = this.currentMentor.class;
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

        // Klaviatura əmrləri
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    this.closeModal(modal.id);
                });
            }
        });

        // Tarix seçiciləri üçün flatpickr
        this.initializeDatePickers();
    }

    // Tarix seçiciləri üçün flatpickr işə sal
    initializeDatePickers() {
        // Davamiyyət tarixi
        const attendanceDate = document.getElementById('attendanceDate');
        if (attendanceDate) {
            const today = new Date();
            attendanceDate.value = today.toISOString().split('T')[0];
        }

        // Disciplina tarixi
        const disciplineDate = document.getElementById('disciplineDate');
        if (disciplineDate) {
            const today = new Date();
            disciplineDate.value = today.toISOString().split('T')[0];
        }

        // Görüş tarixi
        const meetingDateTime = document.getElementById('meetingDateTime');
        if (meetingDateTime) {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            meetingDateTime.value = `${year}-${month}-${day}T${hours}:${minutes}`;
        }

        // Tədbir tarixi
        const eventDateTime = document.getElementById('eventDateTime');
        if (eventDateTime) {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours() + 1).padStart(2, '0');
            eventDateTime.value = `${year}-${month}-${day}T${hours}:00`;
        }
    }

    // Bütün məlumatları yüklə
    async loadAllData() {
        try {
            this.showLoading(true);
            
            await Promise.all([
                this.loadStudents(),
                this.loadAttendance(),
                this.loadDiscipline(),
                this.loadMeetings(),
                this.loadEvents(),
                this.loadTasks(),
                this.loadSocialActivities(),
                this.loadPsychologicalNotes()
            ]);
            
            // Dashboard statistikalarını yenilə
            this.loadDashboardData();
            
            // Ay başlığını yenilə
            this.updateMonthHeader();
            
            this.showToast('Məlumatlar uğurla yükləndi', 'success');
        } catch (error) {
            console.error('Məlumat yükləmə xətası:', error);
            this.showToast('Məlumatlar yüklənərkən xəta baş verdi', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    // Şagirdləri yüklə
    async loadStudents() {
        try {
            // Nümunə məlumatlar
            this.data.students = [
                {
                    id: 1,
                    name: 'Nərmin Əliyeva',
                    gender: 'qız',
                    avgGrade: 4.8,
                    attendance: 98,
                    discipline: 9.5,
                    status: 'əla',
                    parent: 'Leyla Əliyeva',
                    parentPhone: '+994 50 111 11 11',
                    clubs: ['Debat klub', 'Riyaziyyat klub'],
                    role: 'Sinif rəisi'
                },
                {
                    id: 2,
                    name: 'Kəmal Hüseynov',
                    gender: 'oğlan',
                    avgGrade: 4.5,
                    attendance: 95,
                    discipline: 8.5,
                    status: 'yaxşı',
                    parent: 'Rəşad Hüseynov',
                    parentPhone: '+994 50 222 22 22',
                    clubs: ['İdman klub', 'Texnologiya klub'],
                    role: 'İdman komitəsi rəhbəri'
                },
                {
                    id: 3,
                    name: 'Sevinc Qasımova',
                    gender: 'qız',
                    avgGrade: 4.7,
                    attendance: 99,
                    discipline: 9.0,
                    status: 'əla',
                    parent: 'Nigar Qasımova',
                    parentPhone: '+994 50 333 33 33',
                    clubs: ['Musiqi klub', 'Rəssamlıq klub'],
                    role: 'Mədəniyyət komitəsi rəhbəri'
                },
                {
                    id: 4,
                    name: 'Leyla Məmmədova',
                    gender: 'qız',
                    avgGrade: 4.2,
                    attendance: 97,
                    discipline: 8.0,
                    status: 'orta',
                    parent: 'Fəridə Məmmədova',
                    parentPhone: '+994 50 444 44 44',
                    clubs: ['Jurnalistika klub'],
                    role: null
                },
                {
                    id: 5,
                    name: 'Rəşad Quliyev',
                    gender: 'oğlan',
                    avgGrade: 3.5,
                    attendance: 85,
                    discipline: 6.5,
                    status: 'diqqət tələb edir',
                    parent: 'Vüqar Quliyev',
                    parentPhone: '+994 50 555 55 55',
                    clubs: [],
                    role: null,
                    needsAttention: ['akademik', 'davamiyyət']
                },
                {
                    id: 6,
                    name: 'Aygün Əliyeva',
                    gender: 'qız',
                    avgGrade: 4.0,
                    attendance: 90,
                    discipline: 8.5,
                    status: 'yaxşı',
                    parent: 'Zəhra Əliyeva',
                    parentPhone: '+994 50 666 66 66',
                    clubs: ['Ekologiya klub'],
                    role: 'Sosial komitə üzvü'
                }
            ];

            // Şagird cədvəlini yenilə
            this.updateClassStudentsTable();

            // Şagird seçimlərini doldur
            this.populateStudentSelects();

            return this.data.students;
        } catch (error) {
            console.error('Şagirdlər yüklənərkən xəta:', error);
            throw error;
        }
    }

    // Davamiyyəti yüklə
    async loadAttendance() {
        try {
            // Nümunə məlumatlar
            this.data.attendance = [
                { studentId: 5, date: '2024-12-23', lesson: 1, status: 'absent', reason: 'Xəstəlik' },
                { studentId: 6, date: '2024-12-23', lesson: 2, status: 'late', reason: 'Gecikmə' },
                { studentId: 4, date: '2024-12-22', lesson: 3, status: 'absent', reason: 'Ailəvi səbəb' },
                { studentId: 5, date: '2024-12-21', lesson: 1, status: 'present', reason: '' },
                { studentId: 2, date: '2024-12-20', lesson: 4, status: 'late', reason: 'Nəqliyyat problemi' }
            ];

            // Davamiyyət təqvimini yenilə
            this.updateAttendanceCalendar();

            // Detallı davamiyyət cədvəlini yenilə
            this.updateDetailedAttendanceTable();

            return this.data.attendance;
        } catch (error) {
            console.error('Davamiyyət yüklənərkən xəta:', error);
            throw error;
        }
    }

    // Disciplina qeydlərini yüklə
    async loadDiscipline() {
        try {
            // Nümunə məlumatlar
            this.data.discipline = [
                {
                    id: 1,
                    studentId: 1,
                    studentName: 'Nərmin Əliyeva',
                    type: 'positive',
                    date: '2024-12-20',
                    title: 'Olimpiada qalibi',
                    description: 'Respublika fizika olimpiadasında 1-ci yer',
                    result: 'Təbrik sertifikatı, sinifdə təqdimat'
                },
                {
                    id: 2,
                    studentId: 5,
                    studentName: 'Rəşad Quliyev',
                    type: 'warning',
                    date: '2024-12-19',
                    title: 'Dərsə gecikmə',
                    description: 'Ardıcıl olaraq 3 gün dərsə gecikmə',
                    result: 'Valideynlə əlaqə saxlanıldı, nəzarət artırıldı'
                },
                {
                    id: 3,
                    studentId: 3,
                    studentName: 'Sevinc Qasımova',
                    type: 'positive',
                    date: '2024-12-18',
                    title: 'Komanda liderliyi',
                    description: 'Sinif tədbirində əla təşkilatçılıq',
                    result: 'Təşəkkür sertifikatı'
                },
                {
                    id: 4,
                    studentId: 2,
                    studentName: 'Kəmal Hüseynov',
                    type: 'negative',
                    date: '2024-12-17',
                    title: 'Dərs pozuntusu',
                    description: 'Dərs zamanı telefonla məşğul olma',
                    result: 'Cəza: 1 həftə nəzarət'
                }
            ];

            // Disciplina qeydlərini yenilə
            this.updateDisciplineRecords();

            // Disciplina statistikalarını yenilə
            this.updateDisciplineStats();

            return this.data.discipline;
        } catch (error) {
            console.error('Disciplina yüklənərkən xəta:', error);
            throw error;
        }
    }

    // Valideyn görüşlərini yüklə
    async loadMeetings() {
        try {
            // Nümunə məlumatlar
            this.data.meetings = [
                {
                    id: 1,
                    studentId: 5,
                    studentName: 'Rəşad Quliyev',
                    parentName: 'Vüqar Quliyev',
                    date: '2024-12-24 15:00',
                    topic: 'Akademik nailiyyətlərin artırılması',
                    notes: 'Ev tapşırıqlarına daha çox vaxt ayırmaq lazımdır',
                    status: 'scheduled',
                    important: true
                },
                {
                    id: 2,
                    studentId: 1,
                    studentName: 'Nərmin Əliyeva',
                    parentName: 'Leyla Əliyeva',
                    date: '2024-12-22 14:00',
                    topic: 'Olimpiada hazırlığı',
                    notes: 'Xüsusi proqram təklif olundu',
                    status: 'completed',
                    important: false
                },
                {
                    id: 3,
                    studentId: 4,
                    studentName: 'Leyla Məmmədova',
                    parentName: 'Fəridə Məmmədova',
                    date: '2024-12-26 16:00',
                    topic: 'Sosial aktivliyin artırılması',
                    notes: 'Klub fəaliyyətlərinə qoşulma tövsiyəsi',
                    status: 'scheduled',
                    important: false
                }
            ];

            // Yaxınlaşan görüşləri yenilə
            this.updateUpcomingMeetings();

            // Görüş tarixçəsini yenilə
            this.updateMeetingHistory();

            return this.data.meetings;
        } catch (error) {
            console.error('Görüşlər yüklənərkən xəta:', error);
            throw error;
        }
    }

    // Tədbirləri yüklə
    async loadEvents() {
        try {
            // Nümunə məlumatlar
            this.data.events = [
                {
                    id: 1,
                    name: 'Yeni İl Konserti',
                    date: '2024-12-28 18:00',
                    location: 'Məktəbin konsert salonu',
                    type: 'cultural',
                    description: 'Yeni il münasibətilə tələbə konserti',
                    status: 'upcoming',
                    participants: 20
                },
                {
                    id: 2,
                    name: 'Riyaziyyat Olimpiadası',
                    date: '2024-12-29 10:00',
                    location: '302 nömrəli otaq',
                    type: 'academic',
                    description: 'Sinif daxili riyaziyyat yarışması',
                    status: 'upcoming',
                    participants: 15
                },
                {
                    id: 3,
                    name: 'Valideyn Görüşü Günü',
                    date: '2024-12-20 14:00',
                    location: 'Sinif otağı',
                    type: 'social',
                    description: 'Rüblük valideyn görüşləri',
                    status: 'completed',
                    participants: 18
                }
            ];

            // Yaxınlaşan tədbirləri yenilə
            this.updateUpcomingEvents();

            // Tədbirlər cədvəlini yenilə
            this.updateEventsTable();

            return this.data.events;
        } catch (error) {
            console.error('Tədbirlər yüklənərkən xəta:', error);
            throw error;
        }
    }

    // Tapşırıqları yüklə
    async loadTasks() {
        try {
            // Nümunə məlumatlar
            this.data.tasks = [
                {
                    id: 1,
                    name: 'Aylıq davamiyyət hesabatı',
                    description: 'Dekabr ayı üçün davamiyyət statistikasının hazırlanması',
                    deadline: '2024-12-31',
                    priority: 'high',
                    category: 'report',
                    status: 'pending'
                },
                {
                    id: 2,
                    name: 'Valideyn görüşü - Quliyev',
                    description: 'Rəşad Quliyevin valideyni ilə görüş',
                    deadline: '2024-12-24',
                    priority: 'high',
                    category: 'meeting',
                    status: 'pending'
                },
                {
                    id: 3,
                    name: 'Yeni İl tədbirinin planlaşdırılması',
                    description: 'Yeni il konsertinin təşkilatçılığı',
                    deadline: '2024-12-25',
                    priority: 'medium',
                    category: 'event',
                    status: 'in-progress'
                }
            ];

            // Bugünkü tapşırıqları yenilə
            this.updateTodaysTasks();

            return this.data.tasks;
        } catch (error) {
            console.error('Tapşırıqlar yüklənərkən xəta:', error);
            throw error;
        }
    }

    // Sosial aktivlikləri yüklə
    async loadSocialActivities() {
        try {
            // Nümunə məlumatlar
            this.data.socialActivities = [
                {
                    id: 1,
                    name: 'Yaşlılar evinə ziyarət',
                    date: '2024-12-15',
                    description: 'Yaşlılara qayğı və kömək kampaniyası',
                    participants: 12,
                    hours: 4,
                    type: 'volunteer'
                },
                {
                    id: 2,
                    name: 'Təmizlik kampaniyası',
                    date: '2024-12-10',
                    description: 'Məktəb ətrafının təmizlənməsi',
                    participants: 15,
                    hours: 3,
                    type: 'environmental'
                },
                {
                    id: 3,
                    name: 'Kitab toplama aksiyası',
                    date: '2024-12-05',
                    description: 'Kənd kitabxanası üçün kitab toplanması',
                    participants: 10,
                    hours: 2,
                    type: 'charity'
                }
            ];

            // Sosial aktivlikləri yenilə
            this.updateSocialActivities();

            return this.data.socialActivities;
        } catch (error) {
            console.error('Sosial aktivliklər yüklənərkən xəta:', error);
            throw error;
        }
    }

    // Psixoloji qeydləri yüklə
    async loadPsychologicalNotes() {
        try {
            // Nümunə məlumatlar
            this.data.psychologicalNotes = [
                {
                    id: 1,
                    studentId: 5,
                    studentName: 'Rəşad Quliyev',
                    date: '2024-12-20',
                    type: 'concern',
                    description: 'Özgüvən azlığı, dərsdə iştirak etməkdən çəkinir',
                    action: 'Psixoloqla görüş təyin edildi'
                },
                {
                    id: 2,
                    studentId: 2,
                    studentName: 'Kəmal Hüseynov',
                    date: '2024-12-18',
                    type: 'improvement',
                    description: 'Komanda işində irəliləyiş, liderlik bacarıqları inkişaf edir',
                    action: 'Müsbət motivasiya davam etdirilməlidir'
                }
            ];

            // Psixoloji qeydləri yenilə
            this.updatePsychologicalNotes();

            return this.data.psychologicalNotes;
        } catch (error) {
            console.error('Psixoloji qeydlər yüklənərkən xəta:', error);
            throw error;
        }
    }

    // Chart-ları işə sal
    initializeCharts() {
        // Aylıq davamiyyət chart-ı
        const attendanceCtx = document.getElementById('monthlyAttendanceChart');
        if (attendanceCtx) {
            this.charts.monthlyAttendance = new Chart(attendanceCtx, {
                type: 'line',
                data: {
                    labels: ['Həftə 1', 'Həftə 2', 'Həftə 3', 'Həftə 4'],
                    datasets: [{
                        label: 'Davamiyyət %',
                        data: [92, 94, 93, 94],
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
        }

        // Disciplina növləri chart-ı
        const disciplineCtx = document.getElementById('disciplineTypesChart');
        if (disciplineCtx) {
            this.charts.disciplineTypes = new Chart(disciplineCtx, {
                type: 'pie',
                data: {
                    labels: ['Müsbət', 'Xəbərdarlıq', 'Mənfi'],
                    datasets: [{
                        data: [15, 3, 2],
                        backgroundColor: ['#2ecc71', '#f39c12', '#e74c3c'],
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
            case 'my-class':
                this.loadClassData();
                break;
            case 'attendance':
                this.loadAttendanceData();
                break;
            case 'discipline':
                this.loadDisciplineData();
                break;
            case 'parent-meetings':
                this.loadMeetingsData();
                break;
            case 'events':
                this.loadEventsData();
                break;
            case 'reports':
                this.loadReportsData();
                break;
        }
    }

    // Dashboard məlumatlarını yüklə
    loadDashboardData() {
        // Statistik məlumatları yenilə
        const totalStudents = this.data.students.length;
        const girls = this.data.students.filter(s => s.gender === 'qız').length;
        const boys = totalStudents - girls;
        
        document.getElementById('classMembers').textContent = totalStudents;
        document.getElementById('todayAttendance').textContent = '94%';
        document.getElementById('disciplineScore').textContent = '8.7';
        
        // Tapşırıqları yenilə
        this.updateTodaysTasks();
        
        // Tədbirləri yenilə
        this.updateUpcomingEvents();
    }

    // Sinif məlumatlarını yüklə
    loadClassData() {
        this.updateClassStudentsTable();
        this.updateClassStructure();
    }

    // Davamiyyət məlumatlarını yüklə
    loadAttendanceData() {
        this.updateAttendanceCalendar();
        this.updateDetailedAttendanceTable();
    }

    // Disciplina məlumatlarını yüklə
    loadDisciplineData() {
        this.updateDisciplineRecords();
        this.updateDisciplineStats();
    }

    // Görüş məlumatlarını yüklə
    loadMeetingsData() {
        this.updateUpcomingMeetings();
        this.updateMeetingHistory();
    }

    // Tədbir məlumatlarını yüklə
    loadEventsData() {
        this.updateEventsTable();
    }

    // Hesabat məlumatlarını yüklə
    loadReportsData() {
        this.updateReportTemplates();
    }

    // Şagird cədvəlini yenilə
    updateClassStudentsTable() {
        const tableBody = document.getElementById('classStudentsTable');
        if (!tableBody) return;

        if (this.data.students.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" class="empty-state">Şagird məlumatı yoxdur</td></tr>';
            return;
        }

        tableBody.innerHTML = this.data.students.map((student, index) => {
            // Status rəngi
            let statusClass = '';
            if (student.status.includes('əla')) statusClass = 'status-excellent';
            else if (student.status.includes('yaxşı')) statusClass = 'status-good';
            else if (student.status.includes('orta')) statusClass = 'status-average';
            else statusClass = 'status-concern';

            return `
                <tr>
                    <td>${index + 1}</td>
                    <td>
                        <div class="student-info-small">
                            <div class="student-avatar">${student.name.split(' ').map(n => n[0]).join('')}</div>
                            <div>
                                <div><strong>${student.name}</strong></div>
                                <div class="student-details">
                                    ${student.gender === 'qız' ? '<i class="fas fa-female"></i>' : '<i class="fas fa-male"></i>'} 
                                    ${student.parent}
                                </div>
                            </div>
                        </div>
                    </td>
                    <td><span class="grade-badge">${student.avgGrade}</span></td>
                    <td>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${student.attendance}%"></div>
                        </div>
                        <span class="attendance-percent">${student.attendance}%</span>
                    </td>
                    <td><span class="discipline-score">${student.discipline}/10</span></td>
                    <td><span class="status-badge ${statusClass}">${student.status}</span></td>
                    <td>
                        <button class="btn-sm" onclick="mentorPanel.viewStudentDetails(${student.id})" title="Detallar">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-sm" onclick="mentorPanel.addDisciplineNoteForStudent(${student.id})" title="Disciplina qeydi">
                            <i class="fas fa-gavel"></i>
                        </button>
                        <button class="btn-sm" onclick="mentorPanel.scheduleMeetingForStudent(${student.id})" title="Valideyn görüşü">
                            <i class="fas fa-handshake"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Şagird seçimlərini doldur
    populateStudentSelects() {
        const selectors = ['disciplineStudent', 'meetingStudent'];
        
        selectors.forEach(selector => {
            const element = document.getElementById(selector);
            if (element) {
                element.innerHTML = '<option value="">Seçin</option>' +
                    this.data.students.map(student => 
                        `<option value="${student.id}">${student.name}</option>`
                    ).join('');
            }
        });

        // Valideyn seçimi
        const parentSelect = document.getElementById('meetingParent');
        if (parentSelect) {
            const uniqueParents = [...new Set(this.data.students.map(s => s.parent))];
            parentSelect.innerHTML = '<option value="">Seçin</option>' +
                uniqueParents.map(parent => 
                    `<option value="${parent}">${parent}</option>`
                ).join('');
        }
    }

    // Sinif quruluşunu yenilə
    updateClassStructure() {
        // Sinif rəisi
        const president = this.data.students.find(s => s.role && s.role.includes('rəisi'));
        const presidentElement = document.getElementById('classPresident');
        if (presidentElement && president) {
            presidentElement.innerHTML = `
                <div class="student-card">
                    <div class="student-avatar">${president.name.split(' ').map(n => n[0]).join('')}</div>
                    <div class="student-details">
                        <h4>${president.name}</h4>
                        <p>Orta qiymət: ${president.avgGrade}</p>
                        <p>${president.role}</p>
                    </div>
                </div>
            `;
        }

        // Komitələr
        const committeesElement = document.getElementById('classCommittees');
        if (committeesElement) {
            const committees = [
                { name: 'İdman Komitəsi', head: 'Kəmal Hüseynov', members: 5 },
                { name: 'Mədəniyyət Komitəsi', head: 'Sevinc Qasımova', members: 6 },
                { name: 'Sosial Komitə', head: 'Aygün Əliyeva', members: 4 }
            ];
            
            committeesElement.innerHTML = committees.map(committee => `
                <div class="committee-card">
                    <h5>${committee.name}</h5>
                    <p><i class="fas fa-user"></i> Rəhbər: ${committee.head}</p>
                    <p><i class="fas fa-users"></i> Üzvlər: ${committee.members}</p>
                </div>
            `).join('');
        }

        // Klublar
        const clubsElement = document.getElementById('classClubs');
        if (clubsElement) {
            const allClubs = this.data.students.flatMap(s => s.clubs);
            const uniqueClubs = [...new Set(allClubs)];
            
            clubsElement.innerHTML = uniqueClubs.map(club => {
                const members = this.data.students.filter(s => s.clubs.includes(club)).length;
                return `
                    <div class="club-card">
                        <h5>${club}</h5>
                        <p><i class="fas fa-users"></i> ${members} üzv</p>
                    </div>
                `;
            }).join('');
        }
    }

    // Davamiyyət təqvimini yenilə
    updateAttendanceCalendar() {
        const calendar = document.getElementById('attendanceCalendar');
        if (!calendar) return;

        const month = this.currentMonth.getMonth();
        const year = this.currentMonth.getFullYear();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        let calendarHTML = '<div class="calendar-header">';
        const days = ['B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş'];
        days.forEach(day => {
            calendarHTML += `<div class="day-header">${day}</div>`;
        });
        calendarHTML += '</div><div class="calendar-days">';

        // Ayın ilk gününü tap
        const firstDay = new Date(year, month, 1).getDay();
        // Bazar ertəsi = 1, ... Şənbə = 6
        const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1;

        // Boş günlər
        for (let i = 0; i < adjustedFirstDay; i++) {
            calendarHTML += '<div class="calendar-day empty"></div>';
        }

        // Ayın günləri
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateStr = date.toISOString().split('T')[0];
            
            // Bu gün üçün davamiyyət statistikası
            const dayAttendance = this.data.attendance.filter(a => a.date === dateStr);
            const absentCount = dayAttendance.filter(a => a.status === 'absent').length;
            const lateCount = dayAttendance.filter(a => a.status === 'late').length;
            
            let dayClass = 'calendar-day';
            let dayInfo = '';
            
            if (absentCount > 0) {
                dayClass += ' has-absence';
                dayInfo = `<span class="absence-count">${absentCount} qaib</span>`;
            }
            if (lateCount > 0) {
                dayClass += ' has-late';
                if (!dayInfo) {
                    dayInfo = `<span class="late-count">${lateCount} gecikmə</span>`;
                }
            }

            calendarHTML += `
                <div class="${dayClass}">
                    <span class="day-number">${day}</span>
                    ${dayInfo}
                </div>
            `;
        }

        calendarHTML += '</div>';
        calendar.innerHTML = calendarHTML;
    }

    // Detallı davamiyyət cədvəlini yenilə
    updateDetailedAttendanceTable() {
        const tableBody = document.getElementById('detailedAttendanceTable');
        if (!tableBody) return;

        tableBody.innerHTML = this.data.students.map(student => {
            // Şagirdin davamiyyət statistikası
            const studentAttendance = this.data.attendance.filter(a => a.studentId === student.id);
            const totalDays = 20; // Nümunə üçün
            const absentDays = studentAttendance.filter(a => a.status === 'absent').length;
            const lateDays = studentAttendance.filter(a => a.status === 'late').length;
            const excusedDays = studentAttendance.filter(a => a.reason && a.reason.includes('səbəb')).length;
            const presentDays = totalDays - absentDays - lateDays;
            const attendancePercent = Math.round((presentDays / totalDays) * 100);

            // Trend
            let trend = 'stable';
            let trendIcon = 'fa-minus';
            if (attendancePercent > student.attendance) {
                trend = 'improving';
                trendIcon = 'fa-arrow-up';
            } else if (attendancePercent < student.attendance) {
                trend = 'declining';
                trendIcon = 'fa-arrow-down';
            }

            return `
                <tr>
                    <td>${student.name}</td>
                    <td>${presentDays}</td>
                    <td>${absentDays}</td>
                    <td>${lateDays}</td>
                    <td>${excusedDays}</td>
                    <td>${attendancePercent}%</td>
                    <td><i class="fas ${trendIcon} ${trend}"></i></td>
                </tr>
            `;
        }).join('');
    }

    // Disciplina qeydlərini yenilə
    updateDisciplineRecords() {
        const recordsList = document.getElementById('disciplineRecords');
        if (!recordsList) return;

        if (this.data.discipline.length === 0) {
            recordsList.innerHTML = '<div class="empty-state">Disciplina qeydi yoxdur</div>';
            return;
        }

        recordsList.innerHTML = this.data.discipline.map(record => {
            let typeClass = '';
            let typeIcon = '';
            
            switch (record.type) {
                case 'positive':
                    typeClass = 'positive';
                    typeIcon = 'fa-trophy';
                    break;
                case 'warning':
                    typeClass = 'warning';
                    typeIcon = 'fa-exclamation-triangle';
                    break;
                case 'negative':
                    typeClass = 'negative';
                    typeIcon = 'fa-times-circle';
                    break;
            }

            return `
                <div class="discipline-record ${typeClass}">
                    <div class="record-header">
                        <div class="record-type">
                            <i class="fas ${typeIcon}"></i>
                            <span>${this.getDisciplineTypeLabel(record.type)}</span>
                        </div>
                        <div class="record-date">${this.formatDate(record.date)}</div>
                    </div>
                    <div class="record-content">
                        <h4>${record.title}</h4>
                        <p>Şagird: ${record.studentName}</p>
                        <p>${record.description}</p>
                        ${record.result ? `<p class="record-result"><strong>Nəticə:</strong> ${record.result}</p>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    // Disciplina statistikalarını yenilə
    updateDisciplineStats() {
        const positiveNotes = this.data.discipline.filter(d => d.type === 'positive').length;
        const warnings = this.data.discipline.filter(d => d.type === 'warning').length;
        const negativeNotes = this.data.discipline.filter(d => d.type === 'negative').length;
        
        document.getElementById('positiveNotes').textContent = positiveNotes;
        document.getElementById('warnings').textContent = warnings;
        document.getElementById('underObservation').textContent = negativeNotes;
        
        // Orta disciplina balı
        const avgDiscipline = this.data.students.reduce((sum, student) => sum + student.discipline, 0) / this.data.students.length;
        document.getElementById('avgDisciplineScore').textContent = avgDiscipline.toFixed(1);
    }

    // Yaxınlaşan görüşləri yenilə
    updateUpcomingMeetings() {
        const meetingsGrid = document.getElementById('upcomingMeetings');
        if (!meetingsGrid) return;

        const upcoming = this.data.meetings.filter(m => m.status === 'scheduled');
        
        if (upcoming.length === 0) {
            meetingsGrid.innerHTML = '<div class="empty-state">Yaxınlaşan görüş yoxdur</div>';
            return;
        }

        meetingsGrid.innerHTML = upcoming.map(meeting => `
            <div class="meeting-card ${meeting.important ? 'important' : ''}">
                <div class="meeting-header">
                    <h4>${meeting.topic}</h4>
                    <div class="meeting-date">${this.formatDateTime(meeting.date)}</div>
                </div>
                <div class="meeting-content">
                    <p><strong>Şagird:</strong> ${meeting.studentName}</p>
                    <p><strong>Valideyn:</strong> ${meeting.parentName}</p>
                    ${meeting.notes ? `<p><strong>Qeyd:</strong> ${meeting.notes}</p>` : ''}
                </div>
                <div class="meeting-actions">
                    <button class="btn-sm" onclick="mentorPanel.completeMeeting(${meeting.id})">
                        <i class="fas fa-check"></i> Tamamlandı
                    </button>
                    <button class="btn-sm" onclick="mentorPanel.cancelMeeting(${meeting.id})">
                        <i class="fas fa-times"></i> Ləğv et
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Görüş tarixçəsini yenilə
    updateMeetingHistory() {
        const tableBody = document.getElementById('meetingHistoryTable');
        if (!tableBody) return;

        const completed = this.data.meetings.filter(m => m.status === 'completed');
        
        if (completed.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" class="empty-state">Tamamlanmış görüş yoxdur</td></tr>';
            return;
        }

        tableBody.innerHTML = completed.map(meeting => `
            <tr>
                <td>${this.formatDateTime(meeting.date)}</td>
                <td>${meeting.parentName}</td>
                <td>${meeting.studentName}</td>
                <td>${meeting.topic}</td>
                <td>${meeting.notes || '-'}</td>
                <td>
                    <button class="btn-sm" onclick="mentorPanel.followUpMeeting(${meeting.id})">
                        <i class="fas fa-redo"></i> Təkrarla
                    </button>
                </td>
            </tr>
        `).join('');
    }

    // Yaxınlaşan tədbirləri yenilə
    updateUpcomingEvents() {
        const eventsList = document.getElementById('upcomingEvents');
        if (!eventsList) return;

        const upcoming = this.data.events.filter(e => e.status === 'upcoming');
        
        if (upcoming.length === 0) {
            eventsList.innerHTML = '<div class="empty-state">Yaxınlaşan tədbir yoxdur</div>';
            return;
        }

        eventsList.innerHTML = upcoming.map(event => `
            <div class="event-card">
                <div class="event-icon">
                    <i class="fas fa-calendar-alt"></i>
                </div>
                <div class="event-details">
                    <h4>${event.name}</h4>
                    <p>${this.formatDateTime(event.date)} | ${event.location}</p>
                    <p>${event.description}</p>
                </div>
                <div class="event-participants">
                    <i class="fas fa-users"></i> ${event.participants}
                </div>
            </div>
        `).join('');
    }

    // Tədbirlər cədvəlini yenilə
    updateEventsTable() {
        const tableBody = document.getElementById('eventsTable');
        if (!tableBody) return;

        if (this.data.events.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" class="empty-state">Tədbir yoxdur</td></tr>';
            return;
        }

        tableBody.innerHTML = this.data.events.map(event => {
            let statusClass = '';
            switch (event.status) {
                case 'upcoming': statusClass = 'status-upcoming'; break;
                case 'completed': statusClass = 'status-completed'; break;
                case 'cancelled': statusClass = 'status-cancelled'; break;
            }

            let typeIcon = '';
            switch (event.type) {
                case 'academic': typeIcon = 'fa-graduation-cap'; break;
                case 'cultural': typeIcon = 'fa-music'; break;
                case 'sports': typeIcon = 'fa-running'; break;
                case 'social': typeIcon = 'fa-users'; break;
                default: typeIcon = 'fa-calendar';
            }

            return `
                <tr>
                    <td>${this.formatDate(event.date.split(' ')[0])}</td>
                    <td>${event.name}</td>
                    <td><i class="fas ${typeIcon}"></i> ${this.getEventTypeLabel(event.type)}</td>
                    <td><span class="status-badge ${statusClass}">${this.getEventStatusLabel(event.status)}</span></td>
                    <td>${event.participants} şagird</td>
                    <td>
                        <button class="btn-sm" onclick="mentorPanel.viewEventDetails(${event.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-sm" onclick="mentorPanel.editEvent(${event.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Bugünkü tapşırıqları yenilə
    updateTodaysTasks() {
        const tasksList = document.getElementById('todaysTasks');
        if (!tasksList) return;

        const today = new Date().toISOString().split('T')[0];
        const todaysTasks = this.data.tasks.filter(task => task.deadline === today || task.status === 'pending');
        
        if (todaysTasks.length === 0) {
            tasksList.innerHTML = '<div class="empty-state">Bugünkü tapşırıq yoxdur</div>';
            return;
        }

        tasksList.innerHTML = todaysTasks.map(task => {
            let priorityClass = '';
            switch (task.priority) {
                case 'high': priorityClass = 'priority-high'; break;
                case 'medium': priorityClass = 'priority-medium'; break;
                case 'low': priorityClass = 'priority-low'; break;
            }

            let statusIcon = '';
            switch (task.status) {
                case 'pending': statusIcon = 'fa-clock'; break;
                case 'in-progress': statusIcon = 'fa-spinner'; break;
                case 'completed': statusIcon = 'fa-check'; break;
            }

            return `
                <div class="task-item ${priorityClass}">
                    <div class="task-checkbox">
                        <input type="checkbox" ${task.status === 'completed' ? 'checked' : ''} 
                               onchange="mentorPanel.toggleTaskStatus(${task.id})">
                    </div>
                    <div class="task-details">
                        <h4>${task.name}</h4>
                        <p>${task.description}</p>
                        <div class="task-meta">
                            <span><i class="fas fa-calendar"></i> ${this.formatDate(task.deadline)}</span>
                            <span><i class="fas ${statusIcon}"></i> ${this.getTaskStatusLabel(task.status)}</span>
                            <span><i class="fas fa-tag"></i> ${this.getTaskCategoryLabel(task.category)}</span>
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="btn-sm" onclick="mentorPanel.editTask(${task.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Sosial aktivlikləri yenilə
    updateSocialActivities() {
        const activitiesGrid = document.getElementById('socialActivities');
        if (!activitiesGrid) return;

        if (this.data.socialActivities.length === 0) {
            activitiesGrid.innerHTML = '<div class="empty-state">Sosial aktivlik yoxdur</div>';
            return;
        }

        activitiesGrid.innerHTML = this.data.socialActivities.map(activity => {
            let typeIcon = '';
            switch (activity.type) {
                case 'volunteer': typeIcon = 'fa-hands-helping'; break;
                case 'environmental': typeIcon = 'fa-leaf'; break;
                case 'charity': typeIcon = 'fa-gift'; break;
            }

            return `
                <div class="activity-card">
                    <div class="activity-header">
                        <div class="activity-icon">
                            <i class="fas ${typeIcon}"></i>
                        </div>
                        <div class="activity-date">${this.formatDate(activity.date)}</div>
                    </div>
                    <div class="activity-content">
                        <h4>${activity.name}</h4>
                        <p>${activity.description}</p>
                        <div class="activity-stats">
                            <span><i class="fas fa-users"></i> ${activity.participants} şagird</span>
                            <span><i class="fas fa-clock"></i> ${activity.hours} saat</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Psixoloji qeydləri yenilə
    updatePsychologicalNotes() {
        const attentionList = document.getElementById('attentionList');
        if (!attentionList) return;

        const concerns = this.data.psychologicalNotes.filter(n => n.type === 'concern');
        
        if (concerns.length === 0) {
            attentionList.innerHTML = '<div class="empty-state">Diqqət tələb edən hal yoxdur</div>';
            return;
        }

        attentionList.innerHTML = concerns.map(note => `
            <div class="attention-item">
                <div class="student-info">
                    <div class="student-avatar">${note.studentName.split(' ').map(n => n[0]).join('')}</div>
                    <div>
                        <h5>${note.studentName}</h5>
                        <p>${note.description}</p>
                    </div>
                </div>
                <div class="attention-action">
                    <span>${note.action}</span>
                    <button class="btn-sm" onclick="mentorPanel.followUpPsychologicalNote(${note.id})">
                        <i class="fas fa-redo"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Hesabat şablonlarını yenilə
    updateReportTemplates() {
        const templatesGrid = document.getElementById('reportTemplates');
        if (!templatesGrid) return;

        const templates = [
            { name: 'Aylıq Davamiyyət Hesabatı', icon: 'fa-calendar-check', type: 'attendance' },
            { name: 'Disciplina Statistikası', icon: 'fa-gavel', type: 'discipline' },
            { name: 'Valideyn Görüşləri', icon: 'fa-handshake', type: 'meetings' },
            { name: 'Sosial Aktivliklər', icon: 'fa-heart', type: 'social' },
            { name: 'Psixoloji Monitorinq', icon: 'fa-brain', type: 'psychology' },
            { name: 'Sinif Ümumi Hesabatı', icon: 'fa-file-alt', type: 'full' }
        ];

        templatesGrid.innerHTML = templates.map(template => `
            <div class="template-card" onclick="mentorPanel.generateReport('${template.type}')">
                <div class="template-icon">
                    <i class="fas ${template.icon}"></i>
                </div>
                <h4>${template.name}</h4>
                <p>Avtomatik generasiya</p>
                <button class="btn-sm">
                    <i class="fas fa-download"></i> Generasiya et
                </button>
            </div>
        `).join('');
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
            case 'addDisciplineNoteModal':
                if (data && data.studentId) {
                    document.getElementById('disciplineStudent').value = data.studentId;
                }
                break;
            case 'scheduleMeetingModal':
                if (data && data.studentId) {
                    const student = this.data.students.find(s => s.id === data.studentId);
                    if (student) {
                        document.getElementById('meetingStudent').value = data.studentId;
                        document.getElementById('meetingParent').value = student.parent;
                    }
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

    // Tarixi formatlaşdır
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('az-AZ', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }

    // Tarix və saatı formatlaşdır
    formatDateTime(dateTimeString) {
        const date = new Date(dateTimeString.replace(' ', 'T'));
        return date.toLocaleDateString('az-AZ', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Disciplina növü üçün label qaytar
    getDisciplineTypeLabel(type) {
        const labels = {
            'positive': 'Müsbət',
            'warning': 'Xəbərdarlıq',
            'negative': 'Mənfi'
        };
        return labels[type] || type;
    }

    // Tədbir növü üçün label qaytar
    getEventTypeLabel(type) {
        const labels = {
            'academic': 'Akademik',
            'cultural': 'Mədəni',
            'sports': 'İdman',
            'social': 'Sosial',
            'other': 'Digər'
        };
        return labels[type] || type;
    }

    // Tədbir statusu üçün label qaytar
    getEventStatusLabel(status) {
        const labels = {
            'upcoming': 'Gözləyir',
            'completed': 'Tamamlandı',
            'cancelled': 'Ləğv edildi'
        };
        return labels[status] || status;
    }

    // Tapşırıq statusu üçün label qaytar
    getTaskStatusLabel(status) {
        const labels = {
            'pending': 'Gözləyir',
            'in-progress': 'Davam edir',
            'completed': 'Tamamlandı'
        };
        return labels[status] || status;
    }

    // Tapşırıq kateqoriyası üçün label qaytar
    getTaskCategoryLabel(category) {
        const labels = {
            'attendance': 'Davamiyyət',
            'discipline': 'Disciplina',
            'meeting': 'Görüş',
            'event': 'Tədbir',
            'report': 'Hesabat',
            'other': 'Digər'
        };
        return labels[category] || category;
    }

    // Ay başlığını yenilə
    updateMonthHeader() {
        const header = document.getElementById('currentMonth');
        if (header) {
            const options = { month: 'long', year: 'numeric' };
            header.textContent = this.currentMonth.toLocaleDateString('az-AZ', options);
        }
    }

    // Əvvəlki ay
    prevMonth() {
        this.currentMonth.setMonth(this.currentMonth.getMonth() - 1);
        this.updateAttendanceCalendar();
        this.updateMonthHeader();
    }

    // Növbəti ay
    nextMonth() {
        this.currentMonth.setMonth(this.currentMonth.getMonth() + 1);
        this.updateAttendanceCalendar();
        this.updateMonthHeader();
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

    // Tənzimləmələri yüklə
    loadSettings() {
        const settings = localStorage.getItem('mentorSettings');
        if (settings) {
            const parsed = JSON.parse(settings);
            if (document.getElementById('classHour')) {
                document.getElementById('classHour').value = parsed.classHour || 'Cümə 14:00';
                document.getElementById('classRoom').value = parsed.classRoom || '302';
                document.getElementById('meetingDays').value = parsed.meetingDays || 'Çərşənbə, Cümə';
                document.getElementById('autoAttendance').checked = parsed.autoAttendance !== false;
                document.getElementById('behaviorAlerts').checked = parsed.behaviorAlerts !== false;
                document.getElementById('eventReminders').checked = parsed.eventReminders !== false;
            }
        }
    }

    // Dashboard-ı göstər
    showDashboard() {
        this.openSection('dashboard');
    }

    // Yardımcı funksiyalar

    // Şagird detallarını göstər
    viewStudentDetails(studentId) {
        const student = this.data.students.find(s => s.id === studentId);
        if (student) {
            this.showToast(`${student.name} haqqında məlumat yüklənir...`, 'info');
            // Real tətbiqdə burada detallı şagird səhifəsi açılacaq
        }
    }

    // Şagird üçün disciplina qeydi əlavə et
    addDisciplineNoteForStudent(studentId) {
        this.showModal('addDisciplineNoteModal', { studentId });
    }

    // Şagird üçün valideyn görüşü təyin et
    scheduleMeetingForStudent(studentId) {
        this.showModal('scheduleMeetingModal', { studentId });
    }

    // Görüşü tamamlandı olaraq qeyd et
    completeMeeting(meetingId) {
        const meeting = this.data.meetings.find(m => m.id === meetingId);
        if (meeting) {
            meeting.status = 'completed';
            this.updateUpcomingMeetings();
            this.updateMeetingHistory();
            this.showToast('Görüş tamamlandı olaraq qeyd edildi', 'success');
        }
    }

    // Görüşü ləğv et
    cancelMeeting(meetingId) {
        const meeting = this.data.meetings.find(m => m.id === meetingId);
        if (meeting) {
            meeting.status = 'cancelled';
            this.updateUpcomingMeetings();
            this.showToast('Görüş ləğv edildi', 'warning');
        }
    }

    // Görüşü təkrarla
    followUpMeeting(meetingId) {
        const meeting = this.data.meetings.find(m => m.id === meetingId);
        if (meeting) {
            this.showModal('scheduleMeetingModal', { studentId: meeting.studentId });
            this.showToast('Yeni görüş təyin edin', 'info');
        }
    }

    // Tədbir detallarını göstər
    viewEventDetails(eventId) {
        const event = this.data.events.find(e => e.id === eventId);
        if (event) {
            this.showToast(`${event.name} tədbiri haqqında məlumat yüklənir...`, 'info');
        }
    }

    // Tədbiri redaktə et
    editEvent(eventId) {
        const event = this.data.events.find(e => e.id === eventId);
        if (event) {
            this.showModal('addEventModal');
            this.showToast('Tədbir redaktəsi hazırlanır...', 'info');
        }
    }

    // Tapşırıq statusunu dəyiş
    toggleTaskStatus(taskId) {
        const task = this.data.tasks.find(t => t.id === taskId);
        if (task) {
            task.status = task.status === 'completed' ? 'pending' : 'completed';
            this.updateTodaysTasks();
            this.showToast('Tapşırıq statusu yeniləndi', 'success');
        }
    }

    // Tapşırığı redaktə et
    editTask(taskId) {
        const task = this.data.tasks.find(t => t.id === taskId);
        if (task) {
            this.showModal('addTaskModal');
            this.showToast('Tapşırıq redaktəsi hazırlanır...', 'info');
        }
    }

    // Psixoloji qeydi təqib et
    followUpPsychologicalNote(noteId) {
        const note = this.data.psychologicalNotes.find(n => n.id === noteId);
        if (note) {
            this.showModal('addPsychologicalNoteModal');
            this.showToast('Yeni psixoloji qeyd əlavə edin', 'info');
        }
    }

    // Hesabat generasiya et
    generateReport(type) {
        this.showToast(`${type} hesabatı generasiya olunur...`, 'info');
        setTimeout(() => {
            this.showToast('Hesabat uğurla yaradıldı və endirildi', 'success');
        }, 2000);
    }

    // Davamiyyəti yadda saxla
    saveAttendance() {
        this.showToast('Davamiyyət qeydləri yadda saxlandı', 'success');
        this.closeModal('markAttendanceModal');
        this.loadAttendance();
    }

    // Disciplina qeydini yadda saxla
    saveDisciplineNote() {
        this.showToast('Disciplina qeydi yadda saxlandı', 'success');
        this.closeModal('addDisciplineNoteModal');
        this.loadDiscipline();
    }

    // Görüşü yadda saxla
    saveMeeting() {
        this.showToast('Valideyn görüşü təyin edildi', 'success');
        this.closeModal('scheduleMeetingModal');
        this.loadMeetings();
    }

    // Tədbiri yadda saxla
    saveEvent() {
        this.showToast('Tədbir yadda saxlandı', 'success');
        this.closeModal('addEventModal');
        this.loadEvents();
    }

    // Tapşırığı yadda saxla
    saveTask() {
        this.showToast('Tapşırıq yadda saxlandı', 'success');
        this.closeModal('addTaskModal');
        this.loadTasks();
    }

    // Profil tənzimləmələrini saxla
    saveProfileSettings() {
        const formData = {
            name: document.getElementById('mentorFullName').value,
            email: document.getElementById('mentorEmail').value,
            phone: document.getElementById('mentorPhone').value,
            class: document.getElementById('mentorClassInput').value
        };

        // Sinif rəhbəri məlumatlarını yenilə
        this.currentMentor = { ...this.currentMentor, ...formData };
        localStorage.setItem('currentMentor', JSON.stringify(this.currentMentor));

        // UI-da yenilə
        this.updateMentorUI();

        this.showToast('Profil məlumatları yadda saxlandı', 'success');
    }

    // Sinif tənzimləmələrini saxla
    saveClassSettings() {
        const settings = {
            classHour: document.getElementById('classHour').value,
            classRoom: document.getElementById('classRoom').value,
            meetingDays: document.getElementById('meetingDays').value,
            autoAttendance: document.getElementById('autoAttendance').checked,
            behaviorAlerts: document.getElementById('behaviorAlerts').checked,
            eventReminders: document.getElementById('eventReminders').checked
        };

        localStorage.setItem('mentorSettings', JSON.stringify(settings));
        this.showToast('Sinif tənzimləmələri yadda saxlandı', 'success');
    }

    // Export funksiyaları
    exportStudentList() {
        this.showToast('Şagird siyahısı export olunur...', 'info');
        setTimeout(() => {
            this.showToast('Şagird siyahısı uğurla export olundu', 'success');
        }, 1500);
    }

    exportAttendance() {
        this.showToast('Davamiyyət məlumatları export olunur...', 'info');
        setTimeout(() => {
            this.showToast('Davamiyyət məlumatları uğurla export olundu', 'success');
        }, 1500);
    }

    // Çıxış
    logout() {
        if (confirm('Hesabdan çıxmaq istədiyinizə əminsiniz?')) {
            localStorage.removeItem('currentMentor');
            window.location.href = '../index.html';
        }
    }
}

// Global funksiyalar
window.openSection = function(sectionId) {
    if (window.mentorPanel) {
        window.mentorPanel.openSection(sectionId);
    }
};

window.showModal = function(modalId, data) {
    if (window.mentorPanel) {
        window.mentorPanel.showModal(modalId, data);
    }
};

window.closeModal = function(modalId) {
    if (window.mentorPanel) {
        window.mentorPanel.closeModal(modalId);
    }
};

window.logout = function() {
    if (window.mentorPanel) {
        window.mentorPanel.logout();
    }
};

window.prevMonth = function() {
    if (window.mentorPanel) {
        window.mentorPanel.prevMonth();
    }
};

window.nextMonth = function() {
    if (window.mentorPanel) {
        window.mentorPanel.nextMonth();
    }
};

window.saveAttendance = function() {
    if (window.mentorPanel) {
        window.mentorPanel.saveAttendance();
    }
};

window.saveDisciplineNote = function() {
    if (window.mentorPanel) {
        window.mentorPanel.saveDisciplineNote();
    }
};

window.saveMeeting = function() {
    if (window.mentorPanel) {
        window.mentorPanel.saveMeeting();
    }
};

window.saveEvent = function() {
    if (window.mentorPanel) {
        window.mentorPanel.saveEvent();
    }
};

window.saveTask = function() {
    if (window.mentorPanel) {
        window.mentorPanel.saveTask();
    }
};

window.saveProfileSettings = function() {
    if (window.mentorPanel) {
        window.mentorPanel.saveProfileSettings();
    }
};

window.saveClassSettings = function() {
    if (window.mentorPanel) {
        window.mentorPanel.saveClassSettings();
    }
};

window.exportStudentList = function() {
    if (window.mentorPanel) {
        window.mentorPanel.exportStudentList();
    }
};

window.exportAttendance = function() {
    if (window.mentorPanel) {
        window.mentorPanel.exportAttendance();
    }
};

window.generateMonthlyReport = function() {
    if (window.mentorPanel) {
        window.mentorPanel.generateReport('monthly');
    }
};

window.filterDisciplineRecords = function() {
    if (window.mentorPanel) {
        window.mentorPanel.showToast('Disciplina qeydləri filtr olunur...', 'info');
    }
};

// Sənəd yükləndikdə MentorPanel-i işə sal
document.addEventListener('DOMContentLoaded', () => {
    window.mentorPanel = new MentorPanel();
});