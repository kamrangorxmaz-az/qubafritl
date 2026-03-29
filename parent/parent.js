// Valideyn Paneli JavaScript

// İstifadəçi yoxlaması
function checkUser() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser || currentUser.role !== 'parent') {
        alert('Valideyn panelinə giriş hüququnuz yoxdur!');
        window.location.href = '../index.html';
        return false;
    }
    
    // İstifadəçi məlumatlarını göstər
    document.getElementById('parentName').textContent = currentUser.fullName || currentUser.name;
    document.getElementById('parentEmail').textContent = currentUser.email || `${currentUser.username}@qubafritl.edu.az`;
    document.getElementById('sidebarParentName').textContent = currentUser.fullName || currentUser.name;
    
    // Şagird məlumatlarını yüklə
    loadStudentInfo(currentUser);
    
    return true;
}

// Şagird məlumatlarını yüklə
function loadStudentInfo(user) {
    const students = JSON.parse(localStorage.getItem('qubafritl_students')) || [];
    const parentStudents = students.filter(s => 
        s.parent === user.fullName || s.parentPhone === user.phone || s.email === user.email
    );
    
    if (parentStudents.length > 0) {
        const student = parentStudents[0];
        document.getElementById('studentName').textContent = student.name;
        document.getElementById('studentClass').textContent = student.class;
        document.getElementById('studentId').textContent = student.id || '2024001';
        
        // Settings bölməsində də göstər
        document.getElementById('settingsStudentName').textContent = student.name;
        document.getElementById('settingsStudentClass').textContent = student.class;
        document.getElementById('settingsStudentId').textContent = student.id || '2024001';
        
        // LocalStorage-də seçilmiş şagirdi saxla
        localStorage.setItem('selectedStudent', JSON.stringify(student));
    } else {
        // Demo məlumatlar
        document.getElementById('studentName').textContent = 'Əli Hüseynov';
        document.getElementById('studentClass').textContent = '5A';
        document.getElementById('studentId').textContent = '2024001';
    }
}

// Çıxış
function logout() {
    if (confirm('Valideyn panelindən çıxmaq istədiyinizə əminsiniz?')) {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser) {
            addLog(currentUser.username, 'Sistemdən çıxış etdi', 'Çıxış');
        }
        localStorage.removeItem('currentUser');
        localStorage.removeItem('selectedStudent');
        window.location.href = '../index.html';
    }
}

// Saatı yenilə
function updateTime() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('az-AZ', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    const timeStr = now.toLocaleTimeString('az-AZ');
    document.getElementById('currentTime').textContent = `${dateStr} ${timeStr}`;
}

// Menu idarəetməsi
function setupMenu() {
    const menuItems = document.querySelectorAll('.menu-item');
    const contentSections = document.querySelectorAll('.content-section');
    
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            // Aktiv menu dəyiş
            menuItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            // Aktiv bölmə dəyiş
            const target = this.getAttribute('data-target');
            contentSections.forEach(section => {
                section.classList.remove('active');
                if (section.id === target) {
                    section.classList.add('active');
                    loadSectionData(target);
                }
            });
        });
    });
}

// Bölmə məlumatlarını yüklə
function loadSectionData(section) {
    switch(section) {
        case 'overview':
            loadOverview();
            break;
        case 'academic':
            loadAcademicProgress();
            break;
        case 'grades':
            loadGrades();
            break;
        case 'attendance':
            loadAttendance();
            break;
        case 'behavior':
            loadBehavior();
            break;
        case 'assignments':
            loadAssignments();
            break;
        case 'messages':
            loadMessages();
            break;
        case 'calendar':
            loadCalendar();
            break;
        case 'documents':
            loadDocuments();
            break;
        case 'settings':
            loadSettings();
            break;
    }
}

// Ümumi baxış yüklə
function loadOverview() {
    // Orta qiymət hesabla
    const grades = JSON.parse(localStorage.getItem('qubafritl_grades')) || [];
    const student = JSON.parse(localStorage.getItem('selectedStudent'));
    
    if (student && grades.length > 0) {
        const studentGrades = grades.filter(g => g.studentId === student.id);
        const average = calculateAverageGrade(studentGrades);
        document.getElementById('averageGrade').textContent = average.toFixed(1);
    }
    
    // Son fəaliyyətləri yüklə
    loadRecentActivities();
    
    // Yaxınlaşan tədbirləri yüklə
    loadUpcomingEvents();
    
    // Progres qrafikini yarat
    createProgressChart();
}

// Orta qiyməti hesabla
function calculateAverageGrade(grades) {
    if (grades.length === 0) return 0;
    
    const total = grades.reduce((sum, grade) => sum + (parseFloat(grade.value) || 0), 0);
    return total / grades.length;
}

// Son fəaliyyətlər
function loadRecentActivities() {
    const logs = JSON.parse(localStorage.getItem('qubafritl_logs')) || [];
    const container = document.getElementById('recentActivities');
    container.innerHTML = '';
    
    // Valideynlə bağlı logları filtrlə
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const student = JSON.parse(localStorage.getItem('selectedStudent'));
    
    const relevantLogs = logs.filter(log => 
        log.user === currentUser?.username || 
        log.details.includes(student?.name || 'Əli Hüseynov')
    ).slice(0, 5); // Son 5 fəaliyyət
    
    if (relevantLogs.length === 0) {
        // Demo fəaliyyətlər
        const demoActivities = [
            { action: 'Yeni qiymət əlavə edildi', date: 'bugün 10:30', icon: 'fas fa-star' },
            { action: 'Davamiyyət yeniləndi', date: 'dünən 14:45', icon: 'fas fa-calendar-check' },
            { action: 'Ev tapşırığı tamamlandı', date: '2 gün əvvəl', icon: 'fas fa-check-circle' },
            { action: 'Müəllimdən mesaj gəldi', date: '3 gün əvvəl', icon: 'fas fa-comment' },
            { action: 'Davranış qeydi əlavə edildi', date: '1 həftə əvvəl', icon: 'fas fa-heart' }
        ];
        
        demoActivities.forEach(activity => {
            const activityDiv = document.createElement('div');
            activityDiv.className = 'activity-item';
            activityDiv.innerHTML = `
                <div class="activity-icon">
                    <i class="${activity.icon}"></i>
                </div>
                <div class="activity-details">
                    <h4>${activity.action}</h4>
                    <p>${activity.date}</p>
                </div>
            `;
            container.appendChild(activityDiv);
        });
    } else {
        relevantLogs.forEach(log => {
            const activityDiv = document.createElement('div');
            activityDiv.className = 'activity-item';
            activityDiv.innerHTML = `
                <div class="activity-icon">
                    <i class="fas fa-history"></i>
                </div>
                <div class="activity-details">
                    <h4>${log.action}</h4>
                    <p>${log.details}</p>
                    <div class="activity-time">${log.date}</div>
                </div>
            `;
            container.appendChild(activityDiv);
        });
    }
}

// Yaxınlaşan tədbirlər
function loadUpcomingEvents() {
    const container = document.getElementById('upcomingEvents');
    container.innerHTML = '';
    
    // Demo tədbirlər
    const demoEvents = [
        {
            title: 'Valideynlər görüşü',
            date: '25 Mart 2025',
            description: 'I dövr nəticələrinin müzakirəsi',
            category: 'Görüş'
        },
        {
            title: 'Riyaziyyat olimpiadası',
            date: '28 Mart 2025',
            description: 'Məktəb olimpiadası',
            category: 'Yarış'
        },
        {
            title: 'Yaz tətili',
            date: '1 Aprel 2025',
            description: 'Yaz tətili başlayır',
            category: 'Tətil'
        }
    ];
    
    demoEvents.forEach(event => {
        const eventDiv = document.createElement('div');
        eventDiv.className = 'event-card';
        eventDiv.innerHTML = `
            <div class="event-date">
                <i class="fas fa-calendar-alt"></i>
                <span>${event.date}</span>
            </div>
            <div class="event-title">${event.title}</div>
            <div class="event-description">${event.description}</div>
            <span class="event-category">${event.category}</span>
        `;
        container.appendChild(eventDiv);
    });
}

// Progres qrafiki yarat
function createProgressChart() {
    const ctx = document.getElementById('progressChart').getContext('2d');
    
    // Demo məlumatlar
    const data = {
        labels: ['Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr', 'Yanvar', 'Fevral', 'Mart'],
        datasets: [{
            label: 'Orta Qiymət',
            data: [7.8, 8.2, 8.5, 8.7, 8.6, 8.8, 8.7],
            borderColor: '#3498db',
            backgroundColor: 'rgba(52, 152, 219, 0.1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4
        }]
    };
    
    const config = {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: 5,
                    max: 10,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    };
    
    if (window.progressChart) {
        window.progressChart.destroy();
    }
    
    window.progressChart = new Chart(ctx, config);
}

// Qiymət filteri
function filterGrades() {
    const subjectFilter = document.getElementById('subjectFilter').value;
    
    // Chart-i yenidən yarat
    if (subjectFilter) {
        // Fənnə görə filterlə
        // Burada real məlumatlar ilə işləmək lazımdır
        alert(`${subjectFilter} fənni üzrə qiymətlər filtirləndi`);
    } else {
        createProgressChart();
    }
}

// Akademik gedişat yüklə
function loadAcademicProgress() {
    loadSubjectPerformance();
    loadTermGrades();
    loadRecommendations();
}

// Fənn performansı
function loadSubjectPerformance() {
    const container = document.getElementById('subjectPerformance');
    container.innerHTML = '';
    
    // Demo məlumatlar
    const subjects = [
        { name: 'Riyaziyyat', grade: 8.5, trend: 'positive' },
        { name: 'Fizika', grade: 9.2, trend: 'positive' },
        { name: 'İnformatika', grade: 9.5, trend: 'positive' },
        { name: 'Azərbaycan dili', grade: 8.8, trend: 'stable' },
        { name: 'İngilis dili', grade: 8.3, trend: 'negative' },
        { name: 'Tarix', grade: 8.0, trend: 'stable' }
    ];
    
    subjects.forEach(subject => {
        const card = document.createElement('div');
        card.className = 'performance-card';
        card.innerHTML = `
            <div class="subject-name">${subject.name}</div>
            <div class="subject-grade">${subject.grade}</div>
            <div class="grade-trend ${subject.trend}">
                ${subject.trend === 'positive' ? 'Yüksəliş' : 
                  subject.trend === 'negative' ? 'Eniş' : 'Stabil'}
            </div>
        `;
        container.appendChild(card);
    });
}

// Dövr qiymətləri
function loadTermGrades() {
    const container = document.getElementById('termGradesTable');
    container.innerHTML = '';
    
    // Demo məlumatlar
    const termGrades = [
        { subject: 'Riyaziyyat', teacher: 'N. Məmmədova', formative: 8.5, summative: 8.5, result: 8.5, trend: 'positive' },
        { subject: 'Fizika', teacher: 'R. Hüseynov', formative: 9.0, summative: 9.3, result: 9.2, trend: 'positive' },
        { subject: 'İnformatika', teacher: 'A. Əliyev', formative: 9.5, summative: 9.5, result: 9.5, trend: 'positive' },
        { subject: 'Azərbaycan dili', teacher: 'S. Quliyeva', formative: 8.5, summative: 9.0, result: 8.8, trend: 'stable' },
        { subject: 'İngilis dili', teacher: 'L. Smith', formative: 8.0, summative: 8.5, result: 8.3, trend: 'negative' }
    ];
    
    termGrades.forEach(grade => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${grade.subject}</td>
            <td>${grade.teacher}</td>
            <td>${grade.formative}</td>
            <td>${grade.summative}</td>
            <td><span class="grade-value ${getGradeClass(grade.result)}">${grade.result}</span></td>
            <td>
                <span class="grade-trend ${grade.trend}">
                    ${grade.trend === 'positive' ? '↑' : 
                      grade.trend === 'negative' ? '↓' : '→'}
                </span>
            </td>
        `;
        container.appendChild(row);
    });
    
    // Term düymələrinə klik hadisəsi
    document.querySelectorAll('.term-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.term-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            // Burada həqiqi dövr məlumatlarını yükləmək lazımdır
        });
    });
}

// Qiymət sinifini təyin et
function getGradeClass(grade) {
    if (grade >= 9) return 'excellent';
    if (grade >= 7) return 'good';
    if (grade >= 5) return 'average';
    return 'poor';
}

// Tövsiyələr
function loadRecommendations() {
    const container = document.getElementById('recommendationsList');
    container.innerHTML = '';
    
    const recommendations = [
        {
            title: 'Riyaziyyat dərsləri',
            content: 'Həftədə 2 dəfə əlavə riyaziyyat dərsləri tövsiyə olunur.',
            icon: 'fas fa-calculator'
        },
        {
            title: 'İngilis dilində inkişaf',
            content: 'Gündə 30 dəqiqə ingilis dilində mətn oxumaq faydalı olar.',
            icon: 'fas fa-language'
        },
        {
            title: 'Fizika praktiki işləri',
            content: 'Laboratoriya işlərinə daha çox vaxt ayırmaq tövsiyə olunur.',
            icon: 'fas fa-flask'
        }
    ];
    
    recommendations.forEach(rec => {
        const card = document.createElement('div');
        card.className = 'recommendation-card';
        card.innerHTML = `
            <h4><i class="${rec.icon}"></i> ${rec.title}</h4>
            <p>${rec.content}</p>
        `;
        container.appendChild(card);
    });
}

// Qiymətlər bölməsini yüklə
function loadGrades() {
    loadDetailedGrades();
    createGradeDistributionChart();
}

// Ətraflı qiymətlər
function loadDetailedGrades() {
    const container = document.getElementById('detailedGradesTable');
    container.innerHTML = '';
    
    // Demo qiymətlər
    const detailedGrades = [
        { date: '15.03.2025', subject: 'Riyaziyyat', topic: 'Kəsrlər', type: 'Yazılı iş', grade: 9, teacher: 'N. Məmmədova', comment: 'Əla iş!' },
        { date: '14.03.2025', subject: 'Fizika', topic: 'İşıq', type: 'Loboratoriya', grade: 10, teacher: 'R. Hüseynov', comment: 'Təcrübə uğurlu' },
        { date: '12.03.2025', subject: 'İnformatika', topic: 'HTML/CSS', type: 'Layihə', grade: 9, teacher: 'A. Əliyev', comment: 'Yaxşı iş' },
        { date: '10.03.2025', subject: 'Azərbaycan dili', topic: 'Şeir təhlili', type: 'Şifahi', grade: 8, teacher: 'S. Quliyeva', comment: 'Düzgün ifadə' },
        { date: '08.03.2025', subject: 'İngilis dili', topic: 'Present Perfect', type: 'Test', grade: 7, teacher: 'L. Smith', comment: 'Daha çox məşq lazımdır' },
        { date: '05.03.2025', subject: 'Tarix', topic: 'Orta əsrlər', type: 'Sual-cavab', grade: 8, teacher: 'F. Məmmədov', comment: 'Yaxşı bilik' }
    ];
    
    detailedGrades.forEach(grade => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${grade.date}</td>
            <td>${grade.subject}</td>
            <td>${grade.topic}</td>
            <td>${grade.type}</td>
            <td><span class="grade-value ${getGradeClass(grade.grade)}">${grade.grade}</span></td>
            <td>${grade.teacher}</td>
            <td>${grade.comment}</td>
        `;
        container.appendChild(row);
    });
    
    // Filter düymələri
    const subjectFilter = document.getElementById('gradeSubjectFilter');
    const monthFilter = document.getElementById('gradeMonthFilter');
    
    // Fənn filterini doldur
    const subjects = [...new Set(detailedGrades.map(g => g.subject))];
    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject;
        option.textContent = subject;
        subjectFilter.appendChild(option);
    });
}

// Qiymət paylanması qrafiki
function createGradeDistributionChart() {
    const ctx = document.getElementById('gradeDistributionChart').getContext('2d');
    
    const data = {
        labels: ['Əla (9-10)', 'Yaxşı (7-8)', 'Kafi (5-6)', 'Zəif (2-4)'],
        datasets: [{
            data: [45, 35, 15, 5],
            backgroundColor: [
                '#2ecc71',
                '#3498db',
                '#f39c12',
                '#e74c3c'
            ],
            borderWidth: 2,
            borderColor: '#fff'
        }]
    };
    
    const config = {
        type: 'doughnut',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20
                    }
                }
            }
        }
    };
    
    if (window.gradeDistributionChart) {
        window.gradeDistributionChart.destroy();
    }
    
    window.gradeDistributionChart = new Chart(ctx, config);
}

// Davamiyyət yüklə
function loadAttendance() {
    updateAttendanceStats();
    generateAttendanceCalendar();
    loadAttendanceDetails();
}

let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

// Davamiyyət statistikalarını yenilə
function updateAttendanceStats() {
    // Demo məlumatlar
    document.getElementById('presentDays').textContent = '22';
    document.getElementById('absentDays').textContent = '1';
    document.getElementById('lateDays').textContent = '3';
    document.getElementById('attendancePercentage').textContent = '95.7%';
    
    // Ay və ili göstər
    const monthNames = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun', 
                       'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'];
    document.getElementById('currentMonthYear').textContent = 
        `${monthNames[currentMonth]} ${currentYear}`;
}

// Davamiyyət təqvimi generasiya et
function generateAttendanceCalendar() {
    const container = document.getElementById('attendanceCalendar');
    container.innerHTML = '';
    
    // Gün başlıqları
    const dayHeaders = ['B', 'Ç', 'Ç', 'C', 'C', 'Ş', 'B'];
    const headerRow = document.createElement('div');
    headerRow.className = 'calendar-header';
    
    dayHeaders.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        headerRow.appendChild(dayHeader);
    });
    
    container.appendChild(headerRow);
    
    // Təqvim gridi
    const grid = document.createElement('div');
    grid.className = 'calendar-grid';
    
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Boş günlər
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day empty';
        grid.appendChild(emptyDay);
    }
    
    // Günlər
    for (let day = 1; day <= daysInMonth; day++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day';
        
        // Demo davamiyyət statusu
        let status = 'present';
        if (day === 10 || day === 20) status = 'absent';
        if (day === 5 || day === 15 || day === 25) status = 'late';
        
        dayDiv.innerHTML = `
            <div class="calendar-day-number">${day}</div>
            <div class="calendar-day-status status-${status}"></div>
        `;
        
        grid.appendChild(dayDiv);
    }
    
    container.appendChild(grid);
}

// Ay dəyişdir
function changeMonth(direction) {
    currentMonth += direction;
    
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    } else if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    
    updateAttendanceStats();
    generateAttendanceCalendar();
}

// Davamiyyət detalları
function loadAttendanceDetails() {
    const container = document.getElementById('attendanceDetailsTable');
    container.innerHTML = '';
    
    // Demo məlumatlar
    const attendanceDetails = [
        { date: '15.03.2025', day: 'Şənbə', status: 'İştirak', d1: '✓', d2: '✓', d3: '✓', d4: '✓', d5: '✓', d6: '✓', reason: '-' },
        { date: '14.03.2025', day: 'Cümə', status: 'Gecikmə', d1: '✓', d2: '✓', d3: '15 dəq', d4: '✓', d5: '✓', d6: '✓', reason: 'Nəqliyyat problemi' },
        { date: '13.03.2025', day: 'Cümə axşamı', status: 'İştirak', d1: '✓', d2: '✓', d3: '✓', d4: '✓', d5: '✓', d6: '✓', reason: '-' },
        { date: '12.03.2025', day: 'Çərşənbə', status: 'İştirak', d1: '✓', d2: '✓', d3: '✓', d4: '✓', d5: '✓', d6: '✓', reason: '-' },
        { date: '11.03.2025', day: 'Çərşənbə axşamı', status: 'İştirak etməyib', d1: '-', d2: '-', d3: '-', d4: '-', d5: '-', d6: '-', reason: 'Xəstəlik' }
    ];
    
    attendanceDetails.forEach(detail => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${detail.date}</td>
            <td>${detail.day}</td>
            <td>${detail.status}</td>
            <td>${detail.d1}</td>
            <td>${detail.d2}</td>
            <td>${detail.d3}</td>
            <td>${detail.d4}</td>
            <td>${detail.d5}</td>
            <td>${detail.d6}</td>
            <td>${detail.reason}</td>
        `;
        container.appendChild(row);
    });
}

// Davranış qeydləri yüklə
function loadBehavior() {
    updateBehaviorSummary();
    loadBehaviorNotes();
    loadRewards();
}

// Davranış statistikaları
function updateBehaviorSummary() {
    // Demo məlumatlar
    document.getElementById('positiveNotes').textContent = '12';
    document.getElementById('negativeNotes').textContent = '3';
    document.getElementById('warningNotes').textContent = '2';
}

// Davranış qeydləri
function loadBehaviorNotes() {
    const container = document.getElementById('behaviorNotes');
    container.innerHTML = '';
    
    const behaviorNotes = [
        { 
            type: 'positive',
            title: 'Fəal iştirak',
            content: 'Dərsdə fəal iştirak edir, suallara düzgün cavab verir. Əla iş!',
            teacher: 'N. Məmmədova',
            date: '14.03.2025'
        },
        { 
            type: 'positive',
            title: 'Komanda işi',
            content: 'Qrup işində yaxşı əməkdaşlıq göstərdi, komanda yoldaşlarına kömək etdi.',
            teacher: 'A. Əliyev',
            date: '10.03.2025'
        },
        { 
            type: 'warning',
            title: 'Ev tapşırığı',
            content: 'Ev tapşırığını vaxtında təqdim etməyib. Diqqətli olmalıdır.',
            teacher: 'R. Hüseynov',
            date: '05.03.2025'
        },
        { 
            type: 'positive',
            title: 'Yaradıcılıq',
            content: 'İnformatika layihəsində yaradıcı yanaşma göstərdi.',
            teacher: 'A. Əliyev',
            date: '01.03.2025'
        }
    ];
    
    behaviorNotes.forEach(note => {
        const card = document.createElement('div');
        card.className = `note-card ${note.type}`;
        card.innerHTML = `
            <div class="note-header">
                <div class="note-title">
                    <i class="fas fa-sticky-note"></i>
                    ${note.title}
                </div>
                <div class="note-date">${note.date}</div>
            </div>
            <div class="note-content">${note.content}</div>
            <div class="note-teacher">Müəllim: ${note.teacher}</div>
        `;
        container.appendChild(card);
    });
}

// Mükafatlar
function loadRewards() {
    const container = document.getElementById('rewardsList');
    container.innerHTML = '';
    
    const rewards = [
        {
            title: 'Ayın Ən Fəal Şagirdi',
            description: 'Mart ayının ən fəal şagirdi seçilib.',
            date: 'Mart 2025'
        },
        {
            title: 'Riyaziyyat Olimpiadası',
            description: 'Məktəb olimpiadasında 2-ci yer.',
            date: 'Fevral 2025'
        },
        {
            title: 'İdman Yarışları',
            description: 'İdman yarışlarında iştirak sertifikatı.',
            date: 'Yanvar 2025'
        }
    ];
    
    rewards.forEach(reward => {
        const card = document.createElement('div');
        card.className = 'reward-card';
        card.innerHTML = `
            <div class="reward-icon">
                <i class="fas fa-award"></i>
            </div>
            <div class="reward-title">${reward.title}</div>
            <div class="reward-description">${reward.description}</div>
            <div class="reward-date">${reward.date}</div>
        `;
        container.appendChild(card);
    });
}

// Ev tapşırıqları yüklə
function loadAssignments() {
    updateAssignmentStats();
    loadAssignmentsList();
    loadSubjectPerformanceTable();
}

// Tapşırıq statistikaları
function updateAssignmentStats() {
    // Demo məlumatlar
    document.getElementById('totalAssignments').textContent = '48';
    document.getElementById('completedAssignmentsCount').textContent = '45';
    document.getElementById('overdueAssignments').textContent = '2';
    document.getElementById('avgCompletionTime').textContent = '1.5';
    
    // Status düymələrinə klik hadisəsi
    document.querySelectorAll('.status-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.status-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const status = this.getAttribute('data-status');
            filterAssignments(status);
        });
    });
}

// Tapşırıqlar siyahısı
function loadAssignmentsList() {
    const container = document.getElementById('assignmentsContainer');
    container.innerHTML = '';
    
    const assignments = [
        {
            subject: 'Riyaziyyat',
            title: 'Kəsrlər üzrə məsələlər',
            description: 'Səhifə 45-46, 1-20-ci məsələlər',
            dueDate: '20.03.2025',
            status: 'completed',
            grade: 9
        },
        {
            subject: 'Fizika',
            title: 'İşığın əks olunması',
            description: 'Laboratoriya işi, təcrübə protokolu',
            dueDate: '18.03.2025',
            status: 'completed',
            grade: 10
        },
        {
            subject: 'İnformatika',
            title: 'Veb səhifə dizaynı',
            description: 'HTML/CSS istifadə edərək veb səhifə yaradın',
            dueDate: '22.03.2025',
            status: 'pending',
            grade: null
        },
        {
            subject: 'İngilis dili',
            title: 'Essay yazmaq',
            description: '"My favorite season" mövzusunda 200 sözlük essay',
            dueDate: '15.03.2025',
            status: 'overdue',
            grade: null
        }
    ];
    
    assignments.forEach(assignment => {
        const card = document.createElement('div');
        card.className = `assignment-card ${assignment.status}`;
        card.innerHTML = `
            <div class="assignment-header">
                <span class="assignment-subject" style="background: ${getSubjectColor(assignment.subject)}">
                    ${assignment.subject}
                </span>
                <span class="assignment-date">Son tarix: ${assignment.dueDate}</span>
            </div>
            <div class="assignment-title">${assignment.title}</div>
            <div class="assignment-description">${assignment.description}</div>
            <div class="assignment-footer">
                <span class="assignment-status status-${assignment.status}">
                    ${getStatusText(assignment.status)}
                </span>
                ${assignment.grade ? `<span class="assignment-grade">Qiymət: ${assignment.grade}</span>` : ''}
            </div>
        `;
        container.appendChild(card);
    });
}

// Fənn rəngi
function getSubjectColor(subject) {
    const colors = {
        'Riyaziyyat': '#e74c3c',
        'Fizika': '#3498db',
        'İnformatika': '#9b59b6',
        'Azərbaycan dili': '#2ecc71',
        'İngilis dili': '#f39c12',
        'Tarix': '#1abc9c'
    };
    return colors[subject] || '#95a5a6';
}

// Status mətnini al
function getStatusText(status) {
    const texts = {
        'pending': 'Gözləyir',
        'completed': 'Tamamlandı',
        'overdue': 'Gecikmiş'
    };
    return texts[status] || status;
}

// Tapşırıqları filterlə
function filterAssignments(status) {
    const assignments = document.querySelectorAll('.assignment-card');
    
    assignments.forEach(card => {
        if (status === 'all' || card.classList.contains(status)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Fənn üzrə performans cədvəli
function loadSubjectPerformanceTable() {
    const container = document.getElementById('subjectAssignmentPerformance');
    container.innerHTML = '';
    
    const performanceData = [
        { subject: 'Riyaziyyat', total: 12, completed: 11, percentage: 92, avgGrade: 8.5, performance: 'Yaxşı' },
        { subject: 'Fizika', total: 10, completed: 10, percentage: 100, avgGrade: 9.2, performance: 'Əla' },
        { subject: 'İnformatika', total: 8, completed: 8, percentage: 100, avgGrade: 9.5, performance: 'Əla' },
        { subject: 'Azərbaycan dili', total: 9, completed: 8, percentage: 89, avgGrade: 8.8, performance: 'Yaxşı' },
        { subject: 'İngilis dili', total: 9, completed: 8, percentage: 89, avgGrade: 8.3, performance: 'Orta' }
    ];
    
    performanceData.forEach(data => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${data.subject}</td>
            <td>${data.total}</td>
            <td>${data.completed}</td>
            <td>${data.percentage}%</td>
            <td>${data.avgGrade}</td>
            <td><span class="grade-trend positive">${data.performance}</span></td>
        `;
        container.appendChild(row);
    });
}

// Mesajlar yüklə
function loadMessages() {
    loadMessagesList();
}

// Mesajlar siyahısı
function loadMessagesList() {
    const container = document.getElementById('messagesList');
    container.innerHTML = '';
    
    const messages = [
        {
            sender: 'Nərmin Məmmədova',
            subject: 'Riyaziyyat dərsi haqqında',
            preview: 'Valideynlər görüşündə görüşmək istəyirəm...',
            time: 'bugün 10:30',
            unread: true
        },
        {
            sender: 'Rəşad Hüseynov',
            subject: 'Fizika laboratoriya işi',
            preview: 'Övladınızın laboratoriya işi çox yaxşı alınıb...',
            time: 'dünən 14:45',
            unread: false
        },
        {
            sender: 'A. Əliyev',
            subject: 'İnformatika layihəsi',
            preview: 'Veb səhifə layihəsi üçün təkliflərim var...',
            time: '3 gün əvvəl',
            unread: false
        },
        {
            sender: 'S. Quliyeva',
            subject: 'Azərbaycan dili imtahanı',
            preview: 'Növbəti həftə yazılı imtahan keçiriləcək...',
            time: '1 həftə əvvəl',
            unread: false
        }
    ];
    
    messages.forEach((msg, index) => {
        const msgItem = document.createElement('div');
        msgItem.className = `message-item ${msg.unread ? 'unread' : ''}`;
        msgItem.dataset.index = index;
        msgItem.onclick = () => showMessage(index);
        
        msgItem.innerHTML = `
            <div class="message-header">
                <div class="message-sender">${msg.sender}</div>
                <div class="message-time">${msg.time}</div>
            </div>
            <div class="message-subject">${msg.subject}</div>
            <div class="message-preview">${msg.preview}</div>
        `;
        
        container.appendChild(msgItem);
    });
    
    // Müəllim seçimini doldur
    const teacherSelect = document.getElementById('messageTeacher');
    const teachers = [...new Set(messages.map(m => m.sender))];
    teachers.forEach(teacher => {
        const option = document.createElement('option');
        option.value = teacher;
        option.textContent = teacher;
        teacherSelect.appendChild(option);
    });
}

// Mesaj göstər
function showMessage(index) {
    const messages = [
        {
            sender: 'Nərmin Məmmədova',
            subject: 'Riyaziyyat dərsi haqqında',
            time: 'bugün 10:30',
            content: `Hörmətli valideyn,

Övladınız Əli son dərslərdə riyaziyyat dərslərində çox fəal iştirak edir. Xüsusilə kəsrlər mövzusunda yaxşı anlayışa malikdir.

Növbəti həftə keçiriləcək valideynlər görüşündə ətraflı danışmaq istəyirəm.

Hörmətlə,
Nərmin Məmmədova
Riyaziyyat müəllimi`
        },
        {
            sender: 'Rəşad Hüseynov',
            subject: 'Fizika laboratoriya işi',
            time: 'dünən 14:45',
            content: `Əziz valideyn,

Övladınızın "İşığın əks olunması" mövzusundakı laboratoriya işi çox yaxşı alınıb. Təcrübəni düzgün aparıb, nəticələri dəqiq qeyd edib.

Bu iş üçün 10 qiymətini alıb.

Təbrik edirəm,
Rəşad Hüseynov
Fizika müəllimi`
        }
    ];
    
    const message = messages[index] || messages[0];
    
    document.getElementById('messageHeader').innerHTML = `
        <h3>${message.subject}</h3>
        <p><strong>Göndərən:</strong> ${message.sender} | <strong>Tarix:</strong> ${message.time}</p>
    `;
    
    document.getElementById('messageBody').innerHTML = `
        <div style="white-space: pre-line;">${message.content}</div>
    `;
    
    // Seçilmiş mesajı göstər
    document.querySelectorAll('.message-item').forEach((item, i) => {
        item.classList.toggle('selected', i === index);
        if (item.classList.contains('unread') && i === index) {
            item.classList.remove('unread');
            updateUnreadCount();
        }
    });
}

// Oxunmamış mesaj sayını yenilə
function updateUnreadCount() {
    const unreadCount = document.querySelectorAll('.message-item.unread').length;
    document.getElementById('unreadMessages').textContent = unreadCount;
}

// Yeni mesaj yaz
function composeMessage() {
    showModal('messageComposeModal');
}

// Mesaj göndər
function sendMessage() {
    const teacher = document.getElementById('messageTeacher').value;
    const subject = document.getElementById('messageSubject').value;
    const content = document.getElementById('messageContent').value;
    
    if (!teacher || !subject || !content) {
        alert('Zəhmət olmasa bütün sahələri doldurun!');
        return;
    }
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Log əlavə et
    addLog(currentUser.username, 'Müəllimə mesaj göndərdi', `${teacher} müəllimə mesaj göndərildi`);
    
    alert('Mesaj uğurla göndərildi!');
    closeModal('messageComposeModal');
    document.getElementById('messageForm').reset();
}

// Təqvim yüklə
function loadCalendar() {
    generateCalendarGrid();
    loadCalendarEvents();
}

// Təqvim gridi generasiya et
function generateCalendarGrid() {
    const container = document.getElementById('calendarGrid');
    container.innerHTML = '';
    
    const monthNames = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun', 
                       'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'];
    
    document.getElementById('calendarMonthYear').textContent = 
        `${monthNames[currentMonth]} ${currentYear}`;
    
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Gün başlıqları
    const dayHeaders = ['B', 'Ç', 'Ç', 'C', 'C', 'Ş', 'B'];
    const headerRow = document.createElement('div');
    headerRow.className = 'calendar-header';
    
    dayHeaders.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        headerRow.appendChild(dayHeader);
    });
    
    container.appendChild(headerRow);
    
    // Təqvim gridi
    const grid = document.createElement('div');
    grid.className = 'calendar-grid';
    
    // Boş günlər
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day empty';
        grid.appendChild(emptyDay);
    }
    
    // Günlər
    for (let day = 1; day <= daysInMonth; day++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day';
        dayDiv.innerHTML = `<div class="calendar-day-number">${day}</div>`;
        
        // Demo tədbirlər
        if (day === 25) {
            const eventDot = document.createElement('div');
            eventDot.className = 'calendar-event-dot';
            eventDot.style.background = '#e74c3c';
            eventDot.title = 'Valideynlər görüşü';
            dayDiv.appendChild(eventDot);
        } else if (day === 28) {
            const eventDot = document.createElement('div');
            eventDot.className = 'calendar-event-dot';
            eventDot.style.background = '#2ecc71';
            eventDot.title = 'Riyaziyyat olimpiadası';
            dayDiv.appendChild(eventDot);
        }
        
        grid.appendChild(dayDiv);
    }
    
    container.appendChild(grid);
}

// Təqvim tədbirləri
function loadCalendarEvents() {
    const container = document.getElementById('calendarEvents');
    container.innerHTML = '';
    
    const events = [
        {
            date: '25 Mart 2025',
            title: 'Valideynlər görüşü',
            time: '15:00 - 17:00',
            location: 'Məktəb konfrans zalı'
        },
        {
            date: '28 Mart 2025',
            title: 'Riyaziyyat olimpiadası',
            time: '10:00 - 12:00',
            location: 'Riyaziyyat kabineti'
        },
        {
            date: '1 Aprel 2025',
            title: 'Yaz tətili',
            time: 'Bütün gün',
            location: '-'
        }
    ];
    
    events.forEach(event => {
        const eventDiv = document.createElement('div');
        eventDiv.className = 'event-card';
        eventDiv.innerHTML = `
            <div class="event-date">
                <i class="fas fa-calendar-alt"></i>
                <span>${event.date}</span>
            </div>
            <div class="event-title">${event.title}</div>
            <div class="event-description">
                <div><i class="fas fa-clock"></i> ${event.time}</div>
                <div><i class="fas fa-map-marker-alt"></i> ${event.location}</div>
            </div>
        `;
        container.appendChild(eventDiv);
    });
}

// Bu günü göstər
function showToday() {
    currentMonth = new Date().getMonth();
    currentYear = new Date().getFullYear();
    generateCalendarGrid();
}

// Tədbir əlavə et
function addEvent() {
    showModal('eventModal');
}

// Tədbiri saxla
function saveEvent() {
    const title = document.getElementById('eventTitle').value;
    const startDate = document.getElementById('eventStartDate').value;
    
    if (!title || !startDate) {
        alert('Zəhmət olmasa əsas sahələri doldurun!');
        return;
    }
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    addLog(currentUser.username, 'Təqvimə tədbir əlavə etdi', title);
    
    alert('Tədbir uğurla əlavə edildi!');
    closeModal('eventModal');
    document.getElementById('eventForm').reset();
    loadCalendarEvents();
}

// Sənədlər yüklə
function loadDocuments() {
    const container = document.getElementById('documentsGrid');
    container.innerHTML = '';
    
    const documents = [
        {
            title: 'I Dövr Hesabatı',
            type: 'PDF',
            size: '2.4 MB',
            date: '15.01.2025',
            category: 'reports'
        },
        {
            title: 'Davranış Sertifikatı',
            type: 'PDF',
            size: '1.8 MB',
            date: '10.02.2025',
            category: 'certificates'
        },
        {
            title: 'Tədris Planı',
            type: 'DOC',
            size: '3.2 MB',
            date: '05.03.2025',
            category: 'academic'
        },
        {
            title: 'Valideynlər görüşü qeydləri',
            type: 'PDF',
            size: '1.5 MB',
            date: '20.02.2025',
            category: 'reports'
        }
    ];
    
    documents.forEach(doc => {
        const card = document.createElement('div');
        card.className = 'document-card';
        card.dataset.category = doc.category;
        
        card.innerHTML = `
            <div class="document-icon">
                <i class="fas fa-file-pdf"></i>
            </div>
            <div class="document-title">${doc.title}</div>
            <div class="document-info">
                <div><i class="fas fa-file"></i> ${doc.type}</div>
                <div><i class="fas fa-weight"></i> ${doc.size}</div>
                <div><i class="fas fa-calendar"></i> ${doc.date}</div>
            </div>
            <div class="document-actions">
                <button class="btn-sm" onclick="downloadDocument('${doc.title}')">
                    <i class="fas fa-download"></i> Endir
                </button>
                <button class="btn-sm" onclick="viewDocument('${doc.title}')">
                    <i class="fas fa-eye"></i> Bax
                </button>
            </div>
        `;
        
        container.appendChild(card);
    });
    
    // Kateqoriya düymələrinə klik hadisəsi
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const category = this.getAttribute('data-category');
            filterDocuments(category);
        });
    });
}

// Sənədləri filterlə
function filterDocuments(category) {
    const documents = document.querySelectorAll('.document-card');
    
    documents.forEach(doc => {
        if (category === 'all' || doc.dataset.category === category) {
            doc.style.display = 'block';
        } else {
            doc.style.display = 'none';
        }
    });
}

// Sənəd yüklə
function uploadDocument() {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.pdf,.doc,.docx,.jpg,.png';
    
    fileInput.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            addLog(currentUser.username, 'Sənəd yüklədi', file.name);
            alert(`${file.name} sənədi uğurla yükləndi!`);
            loadDocuments();
        }
    };
    
    fileInput.click();
}

// Sənəd endir
function downloadDocument(title) {
    alert(`${title} endirilir...`);
}

// Sənədə bax
function viewDocument(title) {
    alert(`${title} sənədinə baxılır...`);
}

// Ayarlar yüklə
function loadSettings() {
    // Profil məlumatlarını doldur
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        document.getElementById('parentFullName').value = currentUser.fullName || currentUser.name;
        document.getElementById('parentEmailInput').value = currentUser.email || '';
        document.getElementById('parentPhone').value = currentUser.phone || '';
    }
    
    // Son girişləri yüklə
    loadLoginHistory();
}

// Settings tab idarəetməsi
function showSettingsTab(tabId) {
    document.querySelectorAll('.settings-tabs .tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    document.querySelectorAll('.settings-content').forEach(content => content.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
}

// Son girişlər
function loadLoginHistory() {
    const container = document.getElementById('loginHistory');
    container.innerHTML = '';
    
    const history = [
        { date: 'bugün 10:30', device: 'Chrome, Windows', ip: '192.168.1.100' },
        { date: 'dünən 14:20', device: 'Safari, iPhone', ip: '192.168.1.101' },
        { date: '2 gün əvvəl 09:15', device: 'Chrome, Windows', ip: '192.168.1.100' }
    ];
    
    history.forEach(item => {
        const div = document.createElement('div');
        div.className = 'login-item';
        div.innerHTML = `
            <div>
                <strong>${item.date}</strong>
                <div style="font-size: 0.85rem; color: var(--gray-color);">
                    ${item.device} | ${item.ip}
                </div>
            </div>
            <div style="color: var(--success-color);">
                <i class="fas fa-check-circle"></i> Uğurlu
            </div>
        `;
        container.appendChild(item);
    });
}

// Ayarları saxla
function saveSettings() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (currentUser) {
        currentUser.fullName = document.getElementById('parentFullName').value;
        currentUser.email = document.getElementById('parentEmailInput').value;
        currentUser.phone = document.getElementById('parentPhone').value;
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Görünən məlumatları yenilə
        document.getElementById('parentName').textContent = currentUser.fullName;
        document.getElementById('parentEmail').textContent = currentUser.email;
        document.getElementById('sidebarParentName').textContent = currentUser.fullName;
        
        addLog(currentUser.username, 'Profil məlumatlarını yenilədi', 'Ayarlar');
        alert('Ayarlar uğurla yadda saxlandı!');
    }
}

// Şifrə dəyiş
function changePassword() {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (!currentPassword || !newPassword || !confirmPassword) {
        alert('Zəhmət olmasa bütün sahələri doldurun!');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        alert('Yeni şifrələr eyni deyil!');
        return;
    }
    
    if (newPassword.length < 6) {
        alert('Şifrə ən azı 6 simvol olmalıdır!');
        return;
    }
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    addLog(currentUser.username, 'Şifrə dəyişdi', 'Təhlükəsizlik');
    
    alert('Şifrə uğurla dəyişdirildi!');
    
    // Sahələri təmizlə
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';
}

// Məlumatları export et
function exportData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const student = JSON.parse(localStorage.getItem('selectedStudent'));
    
    const data = {
        user: currentUser,
        student: student,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qubafritl_valideyn_məlumatları_${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    
    addLog(currentUser.username, 'Məlumatları export etdi', 'Məxfilik');
}

// Hesabı sil
function deleteAccount() {
    if (confirm('Hesabınızı silmək istədiyinizə əminsiniz? Bu əməliyyat geri qaytarıla bilməz!')) {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        addLog(currentUser.username, 'Hesabı sildi', 'Təhlükəli əməliyyat');
        
        setTimeout(() => {
            localStorage.removeItem('currentUser');
            localStorage.removeItem('selectedStudent');
            window.location.href = '../index.html';
        }, 2000);
    }
}

// Şagird məlumatlarını redaktə et
function editStudentInfo() {
    alert('Şagird məlumatlarını dəyişmək üçün məktəb inzibatçılığı ilə əlaqə saxlayın.');
}

// Kömək göstər
function showHelp() {
    showModal('helpModal');
}

// Bölmə göstər
function showSection(sectionId) {
    const menuItems = document.querySelectorAll('.menu-item');
    const contentSections = document.querySelectorAll('.content-section');
    
    menuItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-target') === sectionId) {
            item.classList.add('active');
        }
    });
    
    contentSections.forEach(section => {
        section.classList.remove('active');
        if (section.id === sectionId) {
            section.classList.add('active');
            loadSectionData(sectionId);
        }
    });
}

// Modal idarəetməsi
function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Log əlavə et
function addLog(username, action, details) {
    const logs = JSON.parse(localStorage.getItem('qubafritl_logs')) || [];
    const now = new Date();
    const dateStr = now.toLocaleDateString('az-AZ') + ' ' + now.toLocaleTimeString('az-AZ');
    
    const newLog = {
        id: logs.length + 1,
        date: dateStr,
        user: username,
        action,
        ip: '192.168.1.100',
        details
    };
    
    logs.unshift(newLog);
    if (logs.length > 1000) logs.length = 1000;
    
    localStorage.setItem('qubafritl_logs', JSON.stringify(logs));
}

// Səhifə yükləndikdə
window.onload = function() {
    if (checkUser()) {
        // Saatı yenilə
        updateTime();
        setInterval(updateTime, 1000);
        
        // Menu quraşdır
        setupMenu();
        
        // Ümumi baxışı yüklə
        loadOverview();
        
        // Oxunmamış mesaj sayını yenilə
        updateUnreadCount();
        
        // Son giriş zamanını göstər
        const now = new Date();
        document.getElementById('lastLoginTime').textContent = 
            `bugün ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        addLog(currentUser.username, 'Valideyn panelinə giriş etdi', 'Giriş');
    }
};
// İstifadəçi yoxlaması - DÜZƏLİŞLİ VERSİYA
function checkUser() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Əgər localStorage-da currentUser yoxdursa
    if (!currentUser) {
        // Demo valideyn hesabı yarat və daxil ol
        createDemoParent();
        return true;
    }
    
    // Əgər rol valideyn deyilsə
    if (currentUser.role !== 'parent') {
        alert('Valideyn panelinə giriş hüququnuz yoxdur!');
        window.location.href = '../index.html';
        return false;
    }
    
    // İstifadəçi məlumatlarını göstər
    document.getElementById('parentName').textContent = currentUser.fullName || currentUser.name;
    document.getElementById('parentEmail').textContent = currentUser.email || `${currentUser.username}@qubafritl.edu.az`;
    document.getElementById('sidebarParentName').textContent = currentUser.fullName || currentUser.name;
    
    // Şagird məlumatlarını yüklə
    loadStudentInfo(currentUser);
    
    return true;
}

// Demo valideyn hesabı yarat
function createDemoParent() {
    const demoParent = {
        id: 5,
        username: 'valideyn1',
        role: 'parent',
        name: 'Əliyevlər',
        fullName: 'Əliyevlər',
        email: 'aliyev@example.com',
        phone: '+994501234567'
    };
    
    localStorage.setItem('currentUser', JSON.stringify(demoParent));
    
    // Demo şagird yarat
    const demoStudent = {
        id: 1,
        name: 'Əli Hüseynov',
        class: '5A',
        parent: 'Əliyevlər',
        parentPhone: '+994501234567',
        email: 'ali@example.com',
        birthDate: '2015-03-15'
    };
    
    localStorage.setItem('selectedStudent', JSON.stringify(demoStudent));
    
    // İstifadəçi məlumatlarını göstər
    document.getElementById('parentName').textContent = demoParent.fullName;
    document.getElementById('parentEmail').textContent = demoParent.email;
    document.getElementById('sidebarParentName').textContent = demoParent.fullName;
    
    // Şagird məlumatlarını göstər
    document.getElementById('studentName').textContent = demoStudent.name;
    document.getElementById('studentClass').textContent = demoStudent.class;
    document.getElementById('studentId').textContent = demoStudent.id;
    
    // Settings bölməsində də göstər
    document.getElementById('settingsStudentName').textContent = demoStudent.name;
    document.getElementById('settingsStudentClass').textContent = demoStudent.class;
    document.getElementById('settingsStudentId').textContent = demoStudent.id;
    
    // Giriş logu əlavə et
    addLog(demoParent.username, 'Demo valideyn hesabı ilə giriş etdi', 'Valideyn paneli');
    
    console.log('Demo valideyn hesabı ilə giriş edildi');
    return true;
}