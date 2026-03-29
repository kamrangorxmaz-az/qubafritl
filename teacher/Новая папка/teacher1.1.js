// teacher.js (yenilənmiş versiya)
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
        
        // Modal funksiyaları
        this.modals = {
            'addFormativeModal': this.fillAddFormativeModal.bind(this),
            'markFormativeModal': this.fillMarkFormativeModal.bind(this),
            'addNoteModal': this.fillAddNoteModal.bind(this),
            'addObservationModal': this.fillAddObservationModal.bind(this)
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
        this.updateWeekHeader(); // Yeni əlavə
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

    // Event listener-ləri quraşdır (YENİLƏNİB)
    setupEventListeners() {
        // Menyu klikləri
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const target = item.dataset.target;
                this.openSection(target);
            });
        });

        // Modal bağlama - bağlama işləri üçün ümumi handler
        document.addEventListener('click', (e) => {
            // Modal bağlama düymələri
            if (e.target.classList.contains('modal-close')) {
                const modal = e.target.closest('.modal');
                if (modal) this.closeModal(modal.id);
            }
            
            // Modal xaricində klikləmə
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

        // Ulduz reytinq
        document.querySelectorAll('.rating-stars').forEach(starsContainer => {
            starsContainer.addEventListener('click', (e) => {
                if (e.target.tagName === 'I') {
                    const value = e.target.dataset.value;
                    this.setStarRating(starsContainer, value);
                }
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
        const selectedClassSelect = document.getElementById('selectedClass');
        if (selectedClassSelect) {
            selectedClassSelect.addEventListener('change', (e) => {
                this.currentClass = e.target.value;
                this.loadClassStudents();
            });
        }

        // Formativ tarixi üçün flatpickr
        this.initializeDatePickers();
    }

    // Tarix seçiciləri üçün flatpickr işə sal
    initializeDatePickers() {
        // Formativ tarixi
        const formativeDate = document.getElementById('formativeDate');
        if (formativeDate) {
            flatpickr(formativeDate, {
                dateFormat: "Y-m-d",
                locale: "az",
                defaultDate: "today"
            });
        }

        // Müşahidə tarixi
        const observationDateTime = document.getElementById('observationDateTime');
        if (observationDateTime) {
            flatpickr(observationDateTime, {
                enableTime: true,
                dateFormat: "Y-m-d H:i",
                locale: "az",
                defaultDate: "today"
            });
        }

        // Statistik tarix aralığı
        const startDate = document.getElementById('startDate');
        const endDate = document.getElementById('endDate');
        if (startDate && endDate) {
            flatpickr(startDate, {
                dateFormat: "Y-m-d",
                locale: "az"
            });
            flatpickr(endDate, {
                dateFormat: "Y-m-d",
                locale: "az"
            });
        }
    }

    // Bütün məlumatları yüklə (YENİLƏNİB)
    async loadAllData() {
        try {
            this.showLoading(true);
            
            await Promise.all([
                this.loadClasses(),
                this.loadStudents(),
                this.loadFormatives(),
                this.loadNotes(),
                this.loadObservations(),
                this.loadResources(),
                this.loadMessages(),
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

    // Sinifləri yüklə (YENİLƏNİB)
    async loadClasses() {
        try {
            // Real tətbiqdə burada API çağırışı olacaq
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
        } catch (error) {
            console.error('Siniflər yüklənərkən xəta:', error);
            throw error;
        }
    }

    // Şagirdləri yüklə (YENİLƏNİB - daha çox nümunə məlumat)
    async loadStudents() {
        try {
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
                    email: 'nermin.a@qubafritl.edu.az'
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
                    email: 'kemal.h@qubafritl.edu.az'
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
                    email: 'sevinc.q@qubafritl.edu.az'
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
                    email: 'leyla.m@qubafritl.edu.az'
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
                    email: 'reshad.q@qubafritl.edu.az'
                },
                {
                    id: 6,
                    name: 'Aygün Əliyeva',
                    class: '11A',
                    avgFormative: 4.0,
                    lastFormative: 4,
                    attendance: 90,
                    notes: 2,
                    avatar: 'AƏ',
                    parentPhone: '+994 50 666 66 66',
                    email: 'aygun.a@qubafritl.edu.az'
                }
            ];

            // Şagird siyahısını yenilə
            this.updateStudentList();

            // Şagird cədvəlini yenilə
            if (this.currentClass) {
                this.loadClassStudents();
            }

            return this.data.students;
        } catch (error) {
            console.error('Şagirdlər yüklənərkən xəta:', error);
            throw error;
        }
    }

    // Sinif şagirdlərini yüklə (TAMAMLANDI)
    loadClassStudents() {
        const classId = document.getElementById('selectedClass')?.value || this.currentClass;
        if (!classId) {
            document.getElementById('classStudentsTable').innerHTML = 
                '<tr><td colspan="7" class="empty-state">Zəhmət olmasa sinif seçin</td></tr>';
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

    // Modal funksiyaları (YENİ ƏLAVƏ)
    fillAddFormativeModal(data) {
        // Formativ modalını doldurmaq üçün
        if (data && data.class) {
            document.getElementById('formativeClass').value = data.class;
        }
        
        // Bugünkü tarixi təyin et
        const today = new Date().toISOString().split('T')[0];
        const dateInput = document.getElementById('formativeDate');
        if (dateInput) {
            dateInput.value = today;
        }
    }

    fillMarkFormativeModal(data) {
        // Qiymətləndirmə modalını doldurmaq üçün
    }

    fillAddNoteModal(data) {
        // Qeyd modalını doldurmaq üçün
        if (data && data.studentId) {
            document.getElementById('noteType').value = 'student';
            this.toggleNoteFields('student');
            document.getElementById('noteStudent').value = data.studentId;
        }
    }

    fillAddObservationModal(data) {
        // Müşahidə modalını doldurmaq üçün
        if (data && data.class) {
            document.getElementById('observationClass').value = data.class;
        }
        
        // Cari tarix və saat
        const now = new Date();
        const dateTimeInput = document.getElementById('observationDateTime');
        if (dateTimeInput) {
            const formattedDate = now.toISOString().slice(0, 16);
            dateTimeInput.value = formattedDate;
        }
    }

    // Qeyd növünə görə sahələri göstər/gizlət (YAXŞILAŞDIRILDI)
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
        
        // Tələb olunan sahələri təyin et
        const studentSelect = document.getElementById('noteStudent');
        const classSelect = document.getElementById('noteClass');
        
        if (studentSelect) {
            studentSelect.required = noteType === 'student';
        }
        
        if (classSelect) {
            classSelect.required = noteType === 'class' || noteType === 'lesson';
        }
    }

    // Resource növünə görə sahələri göstər/gizlət (YAXŞILAŞDIRILDI)
    toggleResourceFields(resourceType) {
        const fileGroup = document.getElementById('resourceFileGroup');
        const linkGroup = document.getElementById('resourceLinkGroup');
        
        if (fileGroup) {
            fileGroup.style.display = resourceType !== 'link' ? 'block' : 'none';
        }
        
        if (linkGroup) {
            linkGroup.style.display = resourceType === 'link' ? 'block' : 'none';
        }
        
        // Tələb olunan sahələri təyin et
        const fileInput = document.getElementById('resourceFile');
        const linkInput = document.getElementById('resourceLink');
        
        if (fileInput) {
            fileInput.required = resourceType !== 'link' && resourceType !== '';
        }
        
        if (linkInput) {
            linkInput.required = resourceType === 'link';
        }
    }

    // Mesaj alıcısına görə sahələri göstər/gizlət (YAXŞILAŞDIRILDI)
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
        
        // Tələb olunan sahələri təyin et
        const classSelect = document.getElementById('messageClass');
        const studentSelect = document.getElementById('messageStudent');
        
        if (classSelect) {
            classSelect.required = recipientType === 'specific_class';
        }
        
        if (studentSelect) {
            studentSelect.required = recipientType === 'specific_student';
        }
    }

    // Xüsusi tarix aralığını göstər/gizlət (YAXŞILAŞDIRILDI)
    toggleCustomDateRange(period) {
        const customRange = document.getElementById('customDateRange');
        if (customRange) {
            customRange.style.display = period === 'custom' ? 'flex' : 'none';
            
            // Tələb olunan sahələri təyin et
            const startDate = document.getElementById('startDate');
            const endDate = document.getElementById('endDate');
            
            if (startDate && endDate) {
                startDate.required = period === 'custom';
                endDate.required = period === 'custom';
            }
        }
    }

    // Şagird profili göstər (TAMAMLANDI)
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
        
        // İnkişaf qrafiklərini yenilə
        this.updateProgressCharts(student);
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
                                    <span class="stat-value">8</span>
                                </div>
                                <div class="stat-row">
                                    <span>Ən yüksək bal:</span>
                                    <span class="stat-value">5.0</span>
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
            if (btn.textContent.includes(this.getTabName(tabId))) {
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
        
        const formatives = this.data.formatives.filter(f => {
            // Burada şagirdin formativləri filtrlənməlidir
            return true; // Nümunə üçün
        });
        
        if (formatives.length === 0) {
            container.innerHTML = '<div class="empty-state">Formativ tarixçəsi yoxdur</div>';
            return;
        }
        
        container.innerHTML = `
            <div class="formative-timeline">
                ${formatives.map((formative, index) => `
                    <div class="timeline-item ${index % 2 === 0 ? 'left' : 'right'}">
                        <div class="timeline-date">${formative.date}</div>
                        <div class="timeline-content">
                            <h4>${formative.topic}</h4>
                            <p>${formative.type} | ${formative.class}</p>
                            <div class="timeline-score">${formative.avgScore || 'Qiymətləndirilməyib'}</div>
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
                        <span>${item.date}</span>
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

    // Yeni funksiyalar əlavə edin
    viewStudentNotes(studentId) {
        const student = this.data.students.find(s => s.id === studentId);
        if (student) {
            this.selectStudent(studentId);
            this.openSection('student-profile');
            this.showProfileTab('notesTab');
            this.showToast(`${student.name} üçün qeydlər yüklənir...`, 'info');
        }
    }

    addFormativeForStudent(studentId) {
        const student = this.data.students.find(s => s.id === studentId);
        if (student) {
            document.getElementById('formativeClass').value = student.class;
            this.showModal('addFormativeModal');
            this.showToast(`${student.name} üçün formativ əlavə olunacaq`, 'info');
        }
    }

    sendMessageToStudent(studentId) {
        const student = this.data.students.find(s => s.id === studentId);
        if (student) {
            document.getElementById('messageRecipient').value = 'specific_student';
            this.toggleMessageFields('specific_student');
            document.getElementById('messageStudent').value = studentId;
            this.showModal('sendMessageModal');
        }
    }

    // Dashboard məlumatlarını yüklə (YENİLƏNİB)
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
        
        // Bugünkü dərsləri yüklə
        this.loadTodaySchedule();
    }

    // Həftə başlığını yenilə (DÜZƏLDİ)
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

    // Yüklənmə animasiyasını göstər/gizlət
    showLoading(show) {
        const loadingEl = document.getElementById('loadingSpinner');
        if (show) {
            if (!loadingEl) {
                const spinner = document.createElement('div');
                spinner.id = 'loadingSpinner';
                spinner.className = 'loading-overlay';
                spinner.innerHTML = `
                    <div class="loading-content">
                        <div class="loading-spinner"></div>
                        <p>Yüklənir...</p>
                    </div>
                `;
                document.body.appendChild(spinner);
            }
        } else {
            if (loadingEl) {
                loadingEl.remove();
            }
        }
    }
}

// Global funksiyaları yenilə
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
        window.teacherPanel.showToast('Davamiyyət qeyd edilməsi funksiyası hazırlanır...', 'info');
    }
};

window.loadRecentAssessments = function() {
    if (window.teacherPanel) {
        window.teacherPanel.loadFormatives();
        window.teacherPanel.showToast('Son formativlər yeniləndi', 'success');
    }
};

// Sənəd yükləndikdə TeacherPanel-i işə sal
document.addEventListener('DOMContentLoaded', () => {
    window.teacherPanel = new TeacherPanel();
});