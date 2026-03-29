// Demo istifadəçiləri yarat
function createDemoUsers() {
    const demoUsers = [
        {
            id: 1,
            username: 'admin_fril',
            password: 'Admin2023!',
            name: 'Sistem Admini',
            fullName: 'Sistem Admini',
            role: 'admin',
            email: 'admin@qubafritl.edu.az',
            phone: '+994 50 123 45 67',
            status: 'active',
            createdAt: new Date().toISOString(),
            lastLogin: null
        },
        {
            id: 2,
            username: 'muellim_eli',
            password: 'Muellim123',
            name: 'Eli Veliyev',
            fullName: 'Eli Əli oğlu Veliyev',
            role: 'teacher',
            email: 'e.veliyev@qubafritl.edu.az',
            phone: '+994 55 234 56 78',
            status: 'active',
            createdAt: new Date().toISOString(),
            lastLogin: null,
            subjects: ['MATH', 'FIZIKA'],
            classes: ['5A', '5B', '6A']
        },
        {
            id: 3,
            username: 'rehber_sevinc',
            password: 'Rehber123',
            name: 'Sevinc Qasımova',
            fullName: 'Sevinc Qasım qızı Qasımova',
            role: 'management',
            email: 's.qasimova@qubafritl.edu.az',
            phone: '+994 70 345 67 89',
            status: 'active',
            createdAt: new Date().toISOString(),
            lastLogin: null
        },
        {
            id: 4,
            username: 'terbiyeci_kamran',
            password: 'Terbiyeci123',
            name: 'Kamran Əliyev',
            fullName: 'Kamran Kamran oğlu Əliyev',
            role: 'mentor',
            email: 'k.aliyev@qubafritl.edu.az',
            phone: '+994 51 456 78 90',
            status: 'active',
            createdAt: new Date().toISOString(),
            lastLogin: null,
            classes: ['5A', '5B', '6A']
        },
        {
            id: 5,
            username: 'valideyn_mehemmed',
            password: 'Valideyn123',
            name: 'Məhəmməd Rzayev',
            fullName: 'Məhəmməd Rza oğlu Rzayev',
            role: 'parent',
            email: 'm.rzayev@qubafritl.edu.az',
            phone: '+994 77 567 89 01',
            status: 'active',
            createdAt: new Date().toISOString(),
            lastLogin: null,
            students: ['1001', '1002']
        }
    ];

    // Demo siniflər
    const demoClasses = [
        {
            id: 1,
            name: '5A',
            level: 5,
            teacher: 'muellim_eli',
            maxStudents: 30,
            currentStudents: 28,
            createdAt: new Date().toISOString()
        },
        {
            id: 2,
            name: '5B',
            level: 5,
            teacher: 'muellim_mehriban',
            maxStudents: 30,
            currentStudents: 26,
            createdAt: new Date().toISOString()
        },
        {
            id: 3,
            name: '6A',
            level: 6,
            teacher: 'muellim_sevda',
            maxStudents: 30,
            currentStudents: 29,
            createdAt: new Date().toISOString()
        }
    ];

    // Demo fənlər
    const demoSubjects = [
        {
            id: 1,
            name: 'Riyaziyyat',
            code: 'MATH',
            category: 'science',
            hours: 5,
            createdAt: new Date().toISOString()
        },
        {
            id: 2,
            name: 'Fizika',
            code: 'FIZIKA',
            category: 'science',
            hours: 4,
            createdAt: new Date().toISOString()
        },
        {
            id: 3,
            name: 'İnformatika',
            code: 'INFORMATIKA',
            category: 'science',
            hours: 2,
            createdAt: new Date().toISOString()
        },
        {
            id: 4,
            name: 'İngilis dili',
            code: 'INGILIS',
            category: 'language',
            hours: 3,
            createdAt: new Date().toISOString()
        }
    ];

    // Demo şagirdlər
    const demoStudents = [
        {
            id: 1001,
            name: 'Əli Hüseynov',
            class: '5A',
            birthDate: '2015-03-15',
            parent: 'Rəşad Hüseynov',
            parentPhone: '+994501234567',
            email: 'ali@example.com',
            createdAt: new Date().toISOString()
        },
        {
            id: 1002,
            name: 'Aysel Məmmədova',
            class: '5A',
            birthDate: '2015-06-20',
            parent: 'Nərmin Məmmədova',
            parentPhone: '+994502345678',
            email: 'aysel@example.com',
            createdAt: new Date().toISOString()
        },
        {
            id: 1003,
            name: 'Kənan Əliyev',
            class: '5B',
            birthDate: '2015-02-10',
            parent: 'Kamran Əliyev',
            parentPhone: '+994503456789',
            email: 'kenan@example.com',
            createdAt: new Date().toISOString()
        }
    ];

    // Demo təyinatlar
    const demoAssignments = [
        {
            id: 1,
            teacher: 'muellim_eli',
            teacherName: 'Eli Veliyev',
            class: '5A',
            subject: 'MATH',
            subjectName: 'Riyaziyyat',
            subgroup: null,
            hoursPerWeek: 5,
            assignedDate: '2025-09-01'
        },
        {
            id: 2,
            teacher: 'muellim_eli',
            teacherName: 'Eli Veliyev',
            class: '5A',
            subject: 'FIZIKA',
            subjectName: 'Fizika',
            subgroup: null,
            hoursPerWeek: 4,
            assignedDate: '2025-09-01'
        }
    ];

    // Demo rollar
    const demoRoles = [
        { code: 'admin', name: 'Admin', permissions: ['all'] },
        { code: 'management', name: 'Rəhbərlik', permissions: ['reports', 'monitoring', 'users'] },
        { code: 'teacher', name: 'Müəllim', permissions: ['grades', 'attendance', 'behavior', 'students_view'] },
        { code: 'mentor', name: 'Tərbiyəçi', permissions: ['behavior', 'attendance', 'students_manage'] },
        { code: 'parent', name: 'Valideyn', permissions: ['view_grades', 'view_attendance', 'view_behavior'] }
    ];

    // Demo tədris ili
    const demoAcademicYears = [
        {
            id: 1,
            name: '2024-2025 Tədris ili',
            status: 'completed',
            startDate: '2024-09-15',
            endDate: '2025-06-15',
            createdAt: '2024-09-01'
        },
        {
            id: 2,
            name: '2025-2026 Tədris ili',
            status: 'active',
            startDate: '2025-09-15',
            endDate: '2026-06-15',
            createdAt: '2025-08-20'
        }
    ];

    // Demo həftələr
    const demoWeeks = [
        {
            id: 1,
            academicYearId: 2,
            week: 1,
            start: '2025-09-15',
            end: '2025-09-21',
            status: 'tamamlanıb',
            notes: 'Oryentasiya həftəsi'
        },
        {
            id: 2,
            academicYearId: 2,
            week: 2,
            start: '2025-09-22',
            end: '2025-09-28',
            status: 'tamamlanıb',
            notes: ''
        }
    ];

    // Demo sistem ayarları
    const demoSettings = {
        schoolName: 'Quba rayon fizika, riyaziyyat və informatika təmayüllü lisey',
        schoolAddress: 'Quba rayonu, Azərbaycan prospekti',
        schoolPhone: '+994 77 335 66 60',
        schoolEmail: 'Guba.lisey@edu.gov.az',
        timezone: '+04:00',
        dateFormat: 'DD.MM.YYYY',
        minPasswordLength: 8,
        maxLoginAttempts: 5,
        sessionTimeout: 30,
        requireTwoFactor: false,
        backupFrequency: 'weekly',
        backupRetention: 30,
        updatedAt: new Date().toISOString()
    };

    // Demo loglar
    const demoLogs = [
        {
            id: 1,
            date: '2025-01-15 09:30:15',
            user: 'admin_fril',
            action: 'Sistemə giriş etdi',
            ip: '192.168.1.100',
            details: 'Admin paneli'
        },
        {
            id: 2,
            date: '2025-01-15 10:15:22',
            user: 'admin_fril',
            action: 'Yeni istifadəçi əlavə etdi',
            ip: '192.168.1.100',
            details: 'muellim_eli'
        },
        {
            id: 3,
            date: '2025-01-16 08:45:10',
            user: 'muellim_eli',
            action: 'Sistemə giriş etdi',
            ip: '192.168.1.101',
            details: 'Müəllim paneli'
        }
    ];

    // LocalStorage-a yadda saxla
    if (!localStorage.getItem('qubafritl_users')) {
        localStorage.setItem('qubafritl_users', JSON.stringify(demoUsers));
    }
    if (!localStorage.getItem('qubafritl_classes')) {
        localStorage.setItem('qubafritl_classes', JSON.stringify(demoClasses));
    }
    if (!localStorage.getItem('qubafritl_subjects')) {
        localStorage.setItem('qubafritl_subjects', JSON.stringify(demoSubjects));
    }
    if (!localStorage.getItem('qubafritl_students')) {
        localStorage.setItem('qubafritl_students', JSON.stringify(demoStudents));
    }
    if (!localStorage.getItem('qubafritl_assignments')) {
        localStorage.setItem('qubafritl_assignments', JSON.stringify(demoAssignments));
    }
    if (!localStorage.getItem('qubafritl_roles')) {
        localStorage.setItem('qubafritl_roles', JSON.stringify(demoRoles));
    }
    if (!localStorage.getItem('qubafritl_academic_years')) {
        localStorage.setItem('qubafritl_academic_years', JSON.stringify(demoAcademicYears));
    }
    if (!localStorage.getItem('qubafritl_weeks')) {
        localStorage.setItem('qubafritl_weeks', JSON.stringify(demoWeeks));
    }
    if (!localStorage.getItem('qubafritl_settings')) {
        localStorage.setItem('qubafritl_settings', JSON.stringify(demoSettings));
    }
    if (!localStorage.getItem('qubafritl_logs')) {
        localStorage.setItem('qubafritl_logs', JSON.stringify(demoLogs));
    }
}

// Şifrə göstərmə/gizlətmə
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.querySelector('.toggle-password i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.className = 'fas fa-eye-slash';
    } else {
        passwordInput.type = 'password';
        toggleIcon.className = 'fas fa-eye';
    }
}

// Giriş funksiyası
function login(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    if (!username || !password || !role) {
        alert('Zəhmət olmasa bütün sahələri doldurun!');
        return;
    }
    
    // Demo məlumatları yarat
    createDemoUsers();
    
    const users = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
    const user = users.find(u => u.username === username && u.role === role);
    
    if (user) {
        if (user.password === password) {
            // Giriş tarixini yenilə
            user.lastLogin = new Date().toLocaleString('az-AZ');
            localStorage.setItem('qubafritl_users', JSON.stringify(users));
            
            // CurrentUser yadda saxla
            const currentUser = {
                id: user.id,
                username: user.username,
                name: user.name,
                role: user.role,
                email: user.email
            };
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            // Log əlavə et
            const logs = JSON.parse(localStorage.getItem('qubafritl_logs')) || [];
            const newLog = {
                id: logs.length + 1,
                date: new Date().toLocaleString('az-AZ'),
                user: username,
                action: 'Sistemə giriş etdi',
                ip: '192.168.1.' + Math.floor(Math.random() * 255),
                details: getRoleName(role) + ' paneli'
            };
            logs.unshift(newLog);
            localStorage.setItem('qubafritl_logs', JSON.stringify(logs));
            
            // Roluna uyğun panelə yönləndir
            const panels = {
                'admin': 'admin/admin.html',
                'management': 'management/management.html',
                'teacher': 'teacher/teacher.html',
                'mentor': 'mentor/mentor.html',
                'parent': 'parent/parent.html'
            };
            
            if (panels[role]) {
                window.location.href = panels[role];
            } else {
                alert('Bu rol üçün panel tapılmadı!');
            }
        } else {
            alert('İstifadəçi adı və ya şifrə yanlışdır!');
        }
    } else {
        alert('İstifadəçi tapılmadı və ya rol uyğun gəlmir!');
    }
}

// Rol adı
function getRoleName(role) {
    const roles = {
        'admin': 'Admin',
        'management': 'Rəhbərlik',
        'teacher': 'Müəllim',
        'mentor': 'Tərbiyəçi',
        'parent': 'Valideyn'
    };
    return roles[role] || role;
}

// Cari tarixi göstər
function showCurrentDate() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('az-AZ', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('currentDate').textContent = dateStr;
}

// Səhifə yükləndikdə
window.onload = function() {
    showCurrentDate();
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', login);
    }
    
    // Remember me funksiyası
    const rememberCheckbox = document.getElementById('remember');
    const usernameInput = document.getElementById('username');
    const roleSelect = document.getElementById('role');
    
    if (localStorage.getItem('rememberedUser')) {
        const rememberedUser = JSON.parse(localStorage.getItem('rememberedUser'));
        usernameInput.value = rememberedUser.username || '';
        roleSelect.value = rememberedUser.role || '';
        if (rememberedUser.username && rememberedUser.role) {
            rememberCheckbox.checked = true;
        }
    }
    
    rememberCheckbox.addEventListener('change', function() {
        if (this.checked) {
            const userToRemember = {
                username: usernameInput.value,
                role: roleSelect.value
            };
            localStorage.setItem('rememberedUser', JSON.stringify(userToRemember));
        } else {
            localStorage.removeItem('rememberedUser');
        }
    });
};