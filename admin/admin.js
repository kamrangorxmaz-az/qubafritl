// İstifadəçi yoxlaması
function checkUser() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser || currentUser.role !== 'admin') {
        alert('Admin panelinə giriş hüququnuz yoxdur!');
        window.location.href = '../index.html';
        return false;
    }
    
    // İstifadəçi məlumatlarını göstər
    document.getElementById('adminName').textContent = currentUser.fullName || currentUser.name;
    document.getElementById('adminEmail').textContent = currentUser.email || `${currentUser.username}@qubafritl.edu.az`;
    
    return true;
}

// Demo admin yoxsa yarat
function checkAndCreateDemoAdmin() {
    const users = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
    const adminUser = users.find(u => u.username === 'admin_fril' && u.role === 'admin');
    
    if (!adminUser) {
        const demoAdmin = {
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
        };
        
        users.push(demoAdmin);
        localStorage.setItem('qubafritl_users', JSON.stringify(users));
    }
}

// Çıxış
function logout() {
    if (confirm('Admin panelindən çıxmaq istədiyinizə əminsiniz?')) {
        addLog('admin', 'Sistemdən çıxış etdi', 'Çıxış');
        localStorage.removeItem('currentUser');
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
        case 'dashboard':
            loadDashboard();
            break;
        case 'user-management':
            loadUsers();
            break;
        case 'roles-permissions':
            loadRoles();
            break;
        case 'class-structure':
            loadClassStructure();
            break;
        case 'students':
            loadStudents();
            break;
        case 'academic-year':
            loadAcademicYear();
            break;
        case 'system-logs':
            loadSystemLogs();
            break;
        case 'settings':
            loadSettings();
            break;
    }
}

// Dashboard yüklə
function loadDashboard() {
    // Statistikaları hesabla
    const users = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
    const classes = JSON.parse(localStorage.getItem('qubafritl_classes')) || [];
    const students = JSON.parse(localStorage.getItem('qubafritl_students')) || [];
    
    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('activeTeachers').textContent = users.filter(u => u.role === 'teacher' && u.status === 'active').length;
    document.getElementById('activeClasses').textContent = classes.length;
    document.getElementById('formativeNotes').textContent = students.length;
    
    // Son fəaliyyətləri yüklə
    loadRecentActivities();
}

// Son fəaliyyətlər
function loadRecentActivities() {
    const logs = JSON.parse(localStorage.getItem('qubafritl_logs')) || [];
    const container = document.getElementById('activitiesList');
    container.innerHTML = '';
    
    const recentLogs = logs.slice(0, 5);
    
    recentLogs.forEach(log => {
        const activity = document.createElement('div');
        activity.className = 'activity-item';
        activity.innerHTML = `
            <div class="activity-icon">
                <i class="fas fa-user-circle"></i>
            </div>
            <div class="activity-details">
                <p>${log.user} - ${log.action}</p>
                <div class="activity-time">${log.date}</div>
            </div>
        `;
        container.appendChild(activity);
    });
}

// Yenilə düyməsi
function refreshActivities() {
    loadRecentActivities();
    alert('Fəaliyyətlər yeniləndi!');
}

// İstifadəçiləri yüklə
function loadUsers() {
    const users = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
    const container = document.getElementById('usersTable');
    container.innerHTML = '';
    
    // Filter selectləri doldur
    const userSelect = document.getElementById('logUser');
    const classTeacherSelect = document.getElementById('classTeacher');
    
    if (userSelect) {
        userSelect.innerHTML = '<option value="">Hamısı</option>';
        users.forEach(user => {
            const option = document.createElement('option');
            option.value = user.username;
            option.textContent = user.name;
            userSelect.appendChild(option);
        });
    }
    
    if (classTeacherSelect) {
        classTeacherSelect.innerHTML = '<option value="">Seçin</option>';
        const teachers = users.filter(u => u.role === 'teacher' && u.status === 'active');
        teachers.forEach(teacher => {
            const option = document.createElement('option');
            option.value = teacher.username;
            option.textContent = teacher.name;
            classTeacherSelect.appendChild(option);
        });
    }
    
    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.username}</td>
            <td>${user.name}</td>
            <td><span class="role-badge ${user.role}">${getRoleName(user.role)}</span></td>
            <td>${user.email || '-'}</td>
            <td><span class="status-badge ${user.status}">${user.status === 'active' ? 'Aktiv' : 'Deaktiv'}</span></td>
            <td>${user.lastLogin || 'Heç vaxt'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-sm" onclick="editUser('${user.username}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-sm btn-danger" onclick="deleteUser('${user.username}')">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn-sm btn-success" onclick="resetPassword('${user.username}')">
                        <i class="fas fa-key"></i>
                    </button>
                </div>
            </td>
        `;
        container.appendChild(row);
    });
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

// İstifadəçi axtarışı
function searchUsers() {
    const searchTerm = document.getElementById('userSearch').value.toLowerCase();
    const rows = document.querySelectorAll('#usersTable tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

// İstifadəçi filteri
function filterUsers() {
    const roleFilter = document.getElementById('userRoleFilter').value;
    const statusFilter = document.getElementById('userStatusFilter').value;
    const rows = document.querySelectorAll('#usersTable tr');
    
    rows.forEach(row => {
        const roleCell = row.querySelector('.role-badge');
        const statusCell = row.querySelector('.status-badge');
        
        const roleMatch = !roleFilter || (roleCell && roleCell.className.includes(roleFilter));
        const statusMatch = !statusFilter || (statusCell && statusCell.className.includes(statusFilter));
        
        row.style.display = (roleMatch && statusMatch) ? '' : 'none';
    });
}

// Yeni istifadəçi əlavə et
function addNewUser() {
    const username = document.getElementById('newUsername').value.trim();
    const password = document.getElementById('newPassword').value;
    const fullName = document.getElementById('fullName').value.trim();
    const role = document.getElementById('userRole').value;
    const email = document.getElementById('userEmail').value.trim();
    const phone = document.getElementById('userPhone').value.trim();
    const status = document.getElementById('userStatus').value;
    
    if (!username || !password || !fullName || !role) {
        alert('Zəhmət olmasa bütün tələb olunan sahələri doldurun!');
        return;
    }
    
    if (password.length < 6) {
        alert('Şifrə ən azı 6 simvol olmalıdır!');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
    
    // İstifadəçi adının unikallığını yoxla
    if (users.find(u => u.username === username)) {
        alert('Bu istifadəçi adı artıq mövcuddur!');
        return;
    }
    
    const newUser = {
        id: users.length + 1,
        username,
        password,
        name: fullName,
        role,
        email: email || null,
        phone: phone || null,
        status,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('qubafritl_users', JSON.stringify(users));
    
    addLog('admin', `Yeni istifadəçi əlavə etdi: ${username}`, 'İstifadəçi idarəetməsi');
    
    alert('İstifadəçi uğurla əlavə edildi!');
    closeModal('addUserModal');
    document.getElementById('addUserForm').reset();
    loadUsers();
    loadDashboard();
}

// CSV ilə istifadəçi import et
function importUsersCSV() {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.csv,.txt';
    
    fileInput.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                const csvData = event.target.result;
                const importedUsers = parseUsersCSV(csvData);
                
                if (importedUsers.length > 0) {
                    const existingUsers = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
                    const updatedUsers = [...existingUsers];
                    
                    let addedCount = 0;
                    let skippedCount = 0;
                    
                    importedUsers.forEach(newUser => {
                        // İstifadəçi adının unikallığını yoxla
                        const existingUser = existingUsers.find(u => u.username === newUser.username);
                        if (!existingUser) {
                            newUser.id = existingUsers.length + addedCount + 1;
                            newUser.createdAt = new Date().toISOString();
                            updatedUsers.push(newUser);
                            addedCount++;
                        } else {
                            skippedCount++;
                        }
                    });
                    
                    localStorage.setItem('qubafritl_users', JSON.stringify(updatedUsers));
                    
                    addLog('admin', `${addedCount} istifadəçi CSV import etdi`, 'İstifadəçi idarəetməsi');
                    alert(`${addedCount} istifadəçi uğurla import edildi! ${skippedCount} istifadəçi artıq mövcud olduğu üçün əlavə edilmədi.`);
                    loadUsers();
                    loadDashboard();
                } else {
                    alert('Import ediləcək istifadəçi tapılmadı!');
                }
            } catch (error) {
                alert('Fayl oxunarkən xəta baş verdi: ' + error.message);
            }
        };
        
        reader.readAsText(file, 'UTF-8');
    };
    
    fileInput.click();
}

// İstifadəçi CSV parser
function parseUsersCSV(csvText) {
    const lines = csvText.split('\n').filter(line => line.trim() !== '');
    if (lines.length < 2) return [];
    
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const users = [];
    
    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        const user = {};
        
        headers.forEach((header, index) => {
            if (values[index]) {
                user[header] = values[index];
            }
        });
        
        if (user.username && user.password && user.name && user.role) {
            // Rolun düzgün olub olmadığını yoxla
            const validRoles = ['admin', 'management', 'teacher', 'mentor', 'parent'];
            if (validRoles.includes(user.role.toLowerCase())) {
                user.role = user.role.toLowerCase();
                user.status = user.status || 'active';
                user.email = user.email || null;
                user.phone = user.phone || null;
                users.push(user);
            }
        }
    }
    
    return users;
}

// İstifadəçi şablonu yüklə
function downloadUserTemplate() {
    const headers = ['username', 'password', 'name', 'role', 'email', 'phone', 'status'];
    const exampleRows = [
        ['muellim_ahmed', 'Sifre123', 'Əhməd Əliyev', 'teacher', 'a.aliyev@qubafritl.edu.az', '+994501234567', 'active'],
        ['terbiyeci_aysel', 'Sifre456', 'Aysəl Məmmədova', 'mentor', 'a.mammadova@qubafritl.edu.az', '+994502345678', 'active'],
        ['valideyn_rasim', 'Sifre789', 'Rəsim Hüseynov', 'parent', 'r.huseynov@gmail.com', '+994503456789', 'active']
    ];
    
    const csvRows = [];
    csvRows.push(headers.join(','));
    exampleRows.forEach(row => csvRows.push(row.join(',')));
    
    const csvString = csvRows.join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qubafritl_istifadeci_sablonu.csv';
    a.click();
    
    alert('İstifadəçi şablonu endirildi!');
}

// İstifadəçi redaktəsi
function editUser(username) {
    const users = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
    const user = users.find(u => u.username === username);
    
    if (user) {
        // Modalı doldur
        document.getElementById('newUsername').value = user.username;
        document.getElementById('newUsername').readOnly = true;
        document.getElementById('newPassword').value = user.password;
        document.getElementById('fullName').value = user.name;
        document.getElementById('userRole').value = user.role;
        document.getElementById('userEmail').value = user.email || '';
        document.getElementById('userPhone').value = user.phone || '';
        document.getElementById('userStatus').value = user.status;
        
        // Modalı göstər
        showModal('addUserModal');
        
        // Save düyməsini dəyiş
        const saveBtn = document.querySelector('#addUserModal .btn-success');
        saveBtn.textContent = 'Yenilə';
        saveBtn.onclick = function() { updateUser(username); };
    }
}

// İstifadəçi yenilə
function updateUser(username) {
    const password = document.getElementById('newPassword').value;
    const fullName = document.getElementById('fullName').value.trim();
    const role = document.getElementById('userRole').value;
    const email = document.getElementById('userEmail').value.trim();
    const phone = document.getElementById('userPhone').value.trim();
    const status = document.getElementById('userStatus').value;
    
    if (!fullName || !role) {
        alert('Zəhmət olmasa bütün tələb olunan sahələri doldurun!');
        return;
    }
    
    if (password.length < 6) {
        alert('Şifrə ən azı 6 simvol olmalıdır!');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
    const userIndex = users.findIndex(u => u.username === username);
    
    if (userIndex !== -1) {
        users[userIndex].name = fullName;
        users[userIndex].password = password;
        users[userIndex].role = role;
        users[userIndex].email = email || null;
        users[userIndex].phone = phone || null;
        users[userIndex].status = status;
        users[userIndex].updatedAt = new Date().toISOString();
        
        localStorage.setItem('qubafritl_users', JSON.stringify(users));
        
        addLog('admin', `İstifadəçi redaktə etdi: ${username}`, 'İstifadəçi idarəetməsi');
        
        alert('İstifadəçi uğurla yeniləndi!');
        closeModal('addUserModal');
        loadUsers();
        loadDashboard();
    }
}

// İstifadəçi silmə
function deleteUser(username) {
    if (username === 'admin_fril') {
        alert('Admin istifadəçisi silinə bilməz!');
        return;
    }
    
    if (confirm(`${username} istifadəçisini silmək istədiyinizə əminsiniz?`)) {
        const users = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
        const filteredUsers = users.filter(u => u.username !== username);
        
        localStorage.setItem('qubafritl_users', JSON.stringify(filteredUsers));
        
        addLog('admin', `İstifadəçi silindi: ${username}`, 'İstifadəçi idarəetməsi');
        
        alert('İstifadəçi silindi!');
        loadUsers();
        loadDashboard();
    }
}

// Şifrə sıfırlama
function resetPassword(username) {
    const newPassword = prompt(`${username} üçün yeni şifrə təyin edin:`);
    if (newPassword && newPassword.length >= 6) {
        const users = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
        const userIndex = users.findIndex(u => u.username === username);
        
        if (userIndex !== -1) {
            users[userIndex].password = newPassword;
            users[userIndex].passwordChangedAt = new Date().toISOString();
            
            localStorage.setItem('qubafritl_users', JSON.stringify(users));
            
            addLog('admin', `${username} üçün şifrə sıfırlandı`, 'İstifadəçi idarəetməsi');
            
            alert('Şifrə uğurla yeniləndi!');
        }
    } else if (newPassword) {
        alert('Şifrə ən azı 6 simvol olmalıdır!');
    }
}

// Export istifadəçilər
function exportUsers() {
    const users = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
    
    const headers = [
        'İstifadəçi adı',
        'Ad Soyad', 
        'Rol',
        'Email',
        'Telefon',
        'Status',
        'Son giriş',
        'Qeydiyyat tarixi'
    ];
    
    const csvRows = [];
    
    // Başlıq sətiri
    csvRows.push(headers.join(','));
    
    // Məlumat sətirləri
    users.forEach(user => {
        const row = [
            `"${user.username || ''}"`,
            `"${user.name || ''}"`,
            `"${getRoleName(user.role)}"`,
            `"${user.email || ''}"`,
            `"${user.phone || ''}"`,
            `"${user.status === 'active' ? 'Aktiv' : 'Deaktiv'}"`,
            `"${user.lastLogin || 'Heç vaxt'}"`,
            `"${user.createdAt ? new Date(user.createdAt).toLocaleDateString('az-AZ') : ''}"`
        ];
        csvRows.push(row.join(','));
    });
    
    const csvString = csvRows.join('\n');
    
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qubafritl_istifadeciler_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    
    addLog('admin', 'İstifadəçiləri export etdi', 'Export');
}

// Rolları yüklə
function loadRoles() {
    const roles = JSON.parse(localStorage.getItem('qubafritl_roles')) || [
        { code: 'admin', name: 'Admin', permissions: ['all'] },
        { code: 'management', name: 'Rəhbərlik', permissions: ['reports', 'monitoring'] },
        { code: 'teacher', name: 'Müəllim', permissions: ['grades', 'attendance'] },
        { code: 'mentor', name: 'Tərbiyəçi', permissions: ['behavior', 'attendance'] },
        { code: 'parent', name: 'Valideyn', permissions: ['view'] }
    ];
    
    const container = document.getElementById('rolesGrid');
    container.innerHTML = '';
    
    roles.forEach(role => {
        const roleCard = document.createElement('div');
        roleCard.className = 'role-card';
        roleCard.setAttribute('data-role', role.code);
        
        const borderColors = {
            'admin': 'var(--admin-color)',
            'management': 'var(--management-color)',
            'teacher': 'var(--teacher-color)',
            'mentor': 'var(--mentor-color)',
            'parent': 'var(--parent-color)'
        };
        
        roleCard.style.borderTop = `4px solid ${borderColors[role.code] || 'var(--admin-color)'}`;
        
        const iconClasses = {
            'admin': 'fas fa-user-shield',
            'management': 'fas fa-chart-line',
            'teacher': 'fas fa-chalkboard-teacher',
            'mentor': 'fas fa-hands-helping',
            'parent': 'fas fa-users'
        };
        
        roleCard.innerHTML = `
            <div class="role-header">
                <div class="role-icon" style="background: ${borderColors[role.code] || 'var(--admin-color)'}">
                    <i class="${iconClasses[role.code] || 'fas fa-user'}"></i>
                </div>
                <h3>${role.name}</h3>
            </div>
            <div class="role-permissions">
                ${role.permissions.map(perm => `<p><i class="fas fa-check"></i> ${getPermissionName(perm)}</p>`).join('')}
            </div>
            <div class="role-actions">
                <button class="btn-sm" onclick="editRole('${role.code}')">
                    <i class="fas fa-edit"></i> Redaktə
                </button>
                ${role.code !== 'admin' && role.code !== 'management' && role.code !== 'teacher' && role.code !== 'mentor' && role.code !== 'parent' ? 
                `<button class="btn-sm btn-danger" onclick="deleteRole('${role.code}')">
                    <i class="fas fa-trash"></i> Sil
                </button>` : 
                `<button class="btn-sm btn-danger" onclick="deleteRole('${role.code}')" disabled>
                    <i class="fas fa-trash"></i> Sil
                </button>`}
            </div>
        `;
        container.appendChild(roleCard);
    });
}

// İcazə adı
function getPermissionName(permission) {
    const permissions = {
        'all': 'Tam sistem kontrolu',
        'users': 'İstifadəçi idarəetməsi',
        'students': 'Şagird idarəetməsi',
        'classes': 'Sinif idarəetməsi',
        'grades': 'Qiymətləndirmə',
        'attendance': 'Davamiyyət',
        'behavior': 'Davranış qeydləri',
        'reports': 'Hesabatlar',
        'monitoring': 'Nəzarət',
        'view': 'Yalnız baxış'
    };
    return permissions[permission] || permission;
}

// Yeni rol əlavə et
function saveNewRole() {
    const name = document.getElementById('roleName').value.trim();
    const code = document.getElementById('roleCode').value.trim().toLowerCase();
    
    if (!name || !code) {
        alert('Zəhmət olmasa bütün sahələri doldurun!');
        return;
    }
    
    const roles = JSON.parse(localStorage.getItem('qubafritl_roles')) || [];
    
    // Rolun unikallığını yoxla
    if (roles.find(r => r.code === code)) {
        alert('Bu rol kodu artıq mövcuddur!');
        return;
    }
    
    const permissions = [];
    if (document.getElementById('permUsers').checked) permissions.push('users');
    if (document.getElementById('permStudents').checked) permissions.push('students');
    if (document.getElementById('permClasses').checked) permissions.push('classes');
    if (document.getElementById('permGrades').checked) permissions.push('grades');
    if (document.getElementById('permReports').checked) permissions.push('reports');
    
    const newRole = {
        code,
        name,
        permissions,
        createdAt: new Date().toISOString()
    };
    
    roles.push(newRole);
    localStorage.setItem('qubafritl_roles', JSON.stringify(roles));
    
    addLog('admin', `Yeni rol əlavə etdi: ${name}`, 'Rol idarəetməsi');
    alert('Rol uğurla əlavə edildi!');
    closeModal('addRoleModal');
    document.getElementById('addRoleForm').reset();
    loadRoles();
}

// Rol redaktəsi
function editRole(roleCode) {
    const roles = JSON.parse(localStorage.getItem('qubafritl_roles')) || [];
    const role = roles.find(r => r.code === roleCode);
    
    if (role) {
        // Əsas rolları redaktə etmə
        if (['admin', 'management', 'teacher', 'mentor', 'parent'].includes(roleCode)) {
            alert('Əsas rolların adını və kodunu dəyişmək olmur. Yalnız icazələri redaktə edə bilərsiniz.');
        }
        
        document.getElementById('roleName').value = role.name;
        document.getElementById('roleCode').value = role.code;
        document.getElementById('roleCode').readOnly = ['admin', 'management', 'teacher', 'mentor', 'parent'].includes(roleCode);
        
        // İcazələri doldur
        document.getElementById('permUsers').checked = role.permissions.includes('users') || role.permissions.includes('all');
        document.getElementById('permStudents').checked = role.permissions.includes('students') || role.permissions.includes('all');
        document.getElementById('permClasses').checked = role.permissions.includes('classes') || role.permissions.includes('all');
        document.getElementById('permGrades').checked = role.permissions.includes('grades') || role.permissions.includes('all');
        document.getElementById('permReports').checked = role.permissions.includes('reports') || role.permissions.includes('all');
        
        showModal('addRoleModal');
        
        const saveBtn = document.querySelector('#addRoleModal .btn-success');
        saveBtn.textContent = 'Yenilə';
        saveBtn.onclick = function() { updateRole(roleCode); };
    }
}

// Rol yeniləmə
function updateRole(roleCode) {
    const name = document.getElementById('roleName').value.trim();
    
    if (!name) {
        alert('Rol adı daxil edilməlidir!');
        return;
    }
    
    const roles = JSON.parse(localStorage.getItem('qubafritl_roles')) || [];
    const roleIndex = roles.findIndex(r => r.code === roleCode);
    
    if (roleIndex !== -1) {
        const permissions = [];
        if (document.getElementById('permUsers').checked) permissions.push('users');
        if (document.getElementById('permStudents').checked) permissions.push('students');
        if (document.getElementById('permClasses').checked) permissions.push('classes');
        if (document.getElementById('permGrades').checked) permissions.push('grades');
        if (document.getElementById('permReports').checked) permissions.push('reports');
        
        // Əsas rolların kodunu dəyişmə
        if (!['admin', 'management', 'teacher', 'mentor', 'parent'].includes(roleCode)) {
            const newCode = document.getElementById('roleCode').value.trim().toLowerCase();
            if (newCode && newCode !== roleCode) {
                // Yeni kodun unikallığını yoxla
                if (roles.find(r => r.code === newCode && r.code !== roleCode)) {
                    alert('Bu rol kodu artıq mövcuddur!');
                    return;
                }
                roles[roleIndex].code = newCode;
            }
        }
        
        roles[roleIndex].name = name;
        roles[roleIndex].permissions = permissions;
        roles[roleIndex].updatedAt = new Date().toISOString();
        
        localStorage.setItem('qubafritl_roles', JSON.stringify(roles));
        
        addLog('admin', `Rol yeniləndi: ${name}`, 'Rol idarəetməsi');
        alert('Rol uğurla yeniləndi!');
        closeModal('addRoleModal');
        loadRoles();
    }
}

// Rol silmə
function deleteRole(roleCode) {
    if (['admin', 'management', 'teacher', 'mentor', 'parent'].includes(roleCode)) {
        alert('Əsas rollar silinə bilməz!');
        return;
    }
    
    if (confirm('Bu rolu silmək istədiyinizə əminsiniz?')) {
        const roles = JSON.parse(localStorage.getItem('qubafritl_roles')) || [];
        const filteredRoles = roles.filter(r => r.code !== roleCode);
        
        localStorage.setItem('qubafritl_roles', JSON.stringify(filteredRoles));
        
        addLog('admin', `Rol silindi: ${roleCode}`, 'Rol idarəetməsi');
        alert('Rol silindi!');
        loadRoles();
    }
}

// Sinif strukturu yüklə
function loadClassStructure() {
    loadClasses();
    loadSubjects();
    loadAssignments();
}

// Sinifləri yüklə
function loadClasses() {
    const classes = JSON.parse(localStorage.getItem('qubafritl_classes')) || [];
    const container = document.getElementById('classesTable');
    container.innerHTML = '';
    
    // Class filter selectini doldur
    const classFilter = document.getElementById('classFilter');
    const classSelect = document.getElementById('classSelect');
    const studentClassSelect = document.getElementById('studentClass');
    
    if (classFilter) {
        classFilter.innerHTML = '<option value="">Bütün Siniflər</option>';
    }
    
    if (studentClassSelect) {
        studentClassSelect.innerHTML = '<option value="">Seçin</option>';
    }
    
    classes.forEach(cls => {
        // Classes table
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${cls.name}</td>
            <td>${cls.level}-cı sinif</td>
            <td>${cls.currentStudents || 0}/${cls.maxStudents || 30}</td>
            <td>${cls.teacherName || cls.teacher || '-'}</td>
            <td>${getClassSubjects(cls.name)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-sm" onclick="editClass('${cls.name}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-sm btn-danger" onclick="deleteClass('${cls.name}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        container.appendChild(row);
        
        // Class filter
        if (classFilter) {
            const option = document.createElement('option');
            option.value = cls.name;
            option.textContent = cls.name;
            classFilter.appendChild(option);
        }
        
        // Class select (for assignments)
        if (classSelect) {
            const option = document.createElement('option');
            option.value = cls.name;
            option.textContent = cls.name;
            classSelect.appendChild(option);
        }
        
        // Student class select
        if (studentClassSelect) {
            const option = document.createElement('option');
            option.value = cls.name;
            option.textContent = cls.name;
            studentClassSelect.appendChild(option);
        }
    });
}

// Sinif fənnləri
function getClassSubjects(className) {
    const assignments = JSON.parse(localStorage.getItem('qubafritl_assignments')) || [];
    const classAssignments = assignments.filter(a => a.class === className);
    const subjects = classAssignments.map(a => a.subjectName || a.subject);
    const uniqueSubjects = [...new Set(subjects)];
    return uniqueSubjects.join(', ') || '-';
}

// Yeni sinif əlavə et
function saveNewClass() {
    const name = document.getElementById('className').value.trim();
    const level = document.getElementById('classLevel').value;
    const teacher = document.getElementById('classTeacher').value;
    const maxStudents = parseInt(document.getElementById('maxStudents').value) || 30;
    
    if (!name || !level) {
        alert('Zəhmət olmasa sinif adı və səviyyəsini daxil edin!');
        return;
    }
    
    const classes = JSON.parse(localStorage.getItem('qubafritl_classes')) || [];
    
    // Sinifin unikallığını yoxla
    if (classes.find(c => c.name === name)) {
        alert('Bu sinif adı artıq mövcuddur!');
        return;
    }
    
    const newClass = {
        id: classes.length + 1,
        name,
        level: parseInt(level),
        teacher: teacher || '',
        maxStudents,
        currentStudents: 0,
        createdAt: new Date().toISOString()
    };
    
    classes.push(newClass);
    localStorage.setItem('qubafritl_classes', JSON.stringify(classes));
    
    addLog('admin', `Yeni sinif əlavə etdi: ${name}`, 'Sinif idarəetməsi');
    alert('Sinif uğurla əlavə edildi!');
    closeModal('addClassModal');
    document.getElementById('addClassForm').reset();
    loadClasses();
}

// Sinif redaktəsi
function editClass(className) {
    const classes = JSON.parse(localStorage.getItem('qubafritl_classes')) || [];
    const cls = classes.find(c => c.name === className);
    
    if (cls) {
        // Teacher selectini doldur
        const teacherSelect = document.getElementById('classTeacher');
        if (teacherSelect) {
            const users = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
            const teachers = users.filter(u => u.role === 'teacher' && u.status === 'active');
            teacherSelect.innerHTML = '<option value="">Seçin</option>';
            teachers.forEach(teacher => {
                const option = document.createElement('option');
                option.value = teacher.username;
                option.textContent = teacher.name;
                if (teacher.username === cls.teacher) {
                    option.selected = true;
                }
                teacherSelect.appendChild(option);
            });
        }
        
        document.getElementById('className').value = cls.name;
        document.getElementById('className').readOnly = true;
        document.getElementById('classLevel').value = cls.level;
        document.getElementById('maxStudents').value = cls.maxStudents || 30;
        
        showModal('addClassModal');
        
        const saveBtn = document.querySelector('#addClassModal .btn-success');
        saveBtn.textContent = 'Yenilə';
        saveBtn.onclick = function() { updateClass(className); };
    }
}

// Sinif yeniləmə
function updateClass(className) {
    const level = document.getElementById('classLevel').value;
    const teacher = document.getElementById('classTeacher').value;
    const maxStudents = parseInt(document.getElementById('maxStudents').value) || 30;
    
    if (!level) {
        alert('Zəhmət olmasa sinif səviyyəsini daxil edin!');
        return;
    }
    
    const classes = JSON.parse(localStorage.getItem('qubafritl_classes')) || [];
    const classIndex = classes.findIndex(c => c.name === className);
    
    if (classIndex !== -1) {
        classes[classIndex].level = parseInt(level);
        classes[classIndex].teacher = teacher || '';
        classes[classIndex].maxStudents = maxStudents;
        classes[classIndex].updatedAt = new Date().toISOString();
        
        localStorage.setItem('qubafritl_classes', JSON.stringify(classes));
        
        addLog('admin', `Sinif redaktə etdi: ${className}`, 'Sinif idarəetməsi');
        alert('Sinif uğurla yeniləndi!');
        closeModal('addClassModal');
        loadClasses();
        loadAssignments();
    }
}

// Sinif silmə
function deleteClass(className) {
    if (confirm(`${className} sinfini silmək istədiyinizə əminsiniz? Bu sinfə aid bütün şagirdlər və təyinatlar da silinəcək.`)) {
        const classes = JSON.parse(localStorage.getItem('qubafritl_classes')) || [];
        const filteredClasses = classes.filter(c => c.name !== className);
        
        // Bu sinfə aid şagirdləri sil
        const students = JSON.parse(localStorage.getItem('qubafritl_students')) || [];
        const filteredStudents = students.filter(s => s.class !== className);
        
        // Bu sinfə aid təyinatları sil
        const assignments = JSON.parse(localStorage.getItem('qubafritl_assignments')) || [];
        const filteredAssignments = assignments.filter(a => a.class !== className);
        
        localStorage.setItem('qubafritl_classes', JSON.stringify(filteredClasses));
        localStorage.setItem('qubafritl_students', JSON.stringify(filteredStudents));
        localStorage.setItem('qubafritl_assignments', JSON.stringify(filteredAssignments));
        
        addLog('admin', `Sinif silindi: ${className}`, 'Sinif idarəetməsi');
        alert('Sinif və ona aid bütün məlumatlar silindi!');
        loadClasses();
        loadStudents();
        loadAssignments();
    }
}

// Fənnləri yüklə
function loadSubjects() {
    const subjects = JSON.parse(localStorage.getItem('qubafritl_subjects')) || [];
    const container = document.getElementById('subjectsTable');
    container.innerHTML = '';
    
    // Subject selectini doldur
    const subjectSelect = document.getElementById('subjectSelect');
    
    subjects.forEach(subject => {
        // Subjects table
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${subject.name}</td>
            <td>${subject.code}</td>
            <td>${getCategoryName(subject.category)}</td>
            <td>${subject.hours || 4}</td>
            <td>${getSubjectClasses(subject.code)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-sm" onclick="editSubject('${subject.code}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-sm btn-danger" onclick="deleteSubject('${subject.code}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        container.appendChild(row);
        
        // Subject select (for assignments)
        if (subjectSelect) {
            const option = document.createElement('option');
            option.value = subject.code;
            option.textContent = `${subject.name} (${subject.code})`;
            subjectSelect.appendChild(option);
        }
    });
}

// Kateqoriya adı
function getCategoryName(category) {
    const categories = {
        'science': 'Elm',
        'humanities': 'Humanitar',
        'language': 'Dil',
        'art': 'İncəsənət',
        'sport': 'İdman'
    };
    return categories[category] || category;
}

// Fənn sinifləri
function getSubjectClasses(subjectCode) {
    const assignments = JSON.parse(localStorage.getItem('qubafritl_assignments')) || [];
    const subjectAssignments = assignments.filter(a => a.subject === subjectCode);
    const classes = subjectAssignments.map(a => a.class);
    const uniqueClasses = [...new Set(classes)];
    return uniqueClasses.join(', ') || '-';
}

// Fənn redaktəsi üçün sinif saatlarını yüklə
function loadSubjectHoursForEdit(subjectCode, className) {
    const assignments = JSON.parse(localStorage.getItem('qubafritl_assignments')) || [];
    const classAssignment = assignments.find(a => a.subject === subjectCode && a.class === className);
    return classAssignment ? classAssignment.hoursPerWeek || 0 : 0;
}

// Yeni fənn əlavə et
function saveNewSubject() {
    const name = document.getElementById('subjectName').value.trim();
    const code = document.getElementById('subjectCode').value.trim().toUpperCase();
    const category = document.getElementById('subjectCategory').value;
    const defaultHours = parseInt(document.getElementById('subjectDefaultHours').value) || 4;
    
    if (!name || !code) {
        alert('Zəhmət olmasa fənn adı və kodunu daxil edin!');
        return;
    }
    
    const subjects = JSON.parse(localStorage.getItem('qubafritl_subjects')) || [];
    
    // Fənnin unikallığını yoxla
    if (subjects.find(s => s.code === code)) {
        alert('Bu fənn kodu artıq mövcuddur!');
        return;
    }
    
    const newSubject = {
        id: subjects.length + 1,
        name,
        code,
        category,
        defaultHours,
        createdAt: new Date().toISOString()
    };
    
    subjects.push(newSubject);
    localStorage.setItem('qubafritl_subjects', JSON.stringify(subjects));
    
    addLog('admin', `Yeni fənn əlavə etdi: ${name} (${code})`, 'Fənn idarəetməsi');
    alert('Fənn uğurla əlavə edildi!');
    closeModal('addSubjectModal');
    document.getElementById('addSubjectForm').reset();
    loadSubjects();
}

// Fənn redaktəsi
function editSubject(subjectCode) {
    const subjects = JSON.parse(localStorage.getItem('qubafritl_subjects')) || [];
    const subject = subjects.find(s => s.code === subjectCode);
    
    if (subject) {
        document.getElementById('subjectName').value = subject.name;
        document.getElementById('subjectCode').value = subject.code;
        document.getElementById('subjectCode').readOnly = true;
        document.getElementById('subjectCategory').value = subject.category;
        document.getElementById('subjectDefaultHours').value = subject.defaultHours || 4;
        
        showModal('addSubjectModal');
        
        const saveBtn = document.querySelector('#addSubjectModal .btn-success');
        saveBtn.textContent = 'Yenilə';
        saveBtn.onclick = function() { updateSubject(subjectCode); };
    }
}

// Fənn yeniləmə
function updateSubject(subjectCode) {
    const name = document.getElementById('subjectName').value.trim();
    const category = document.getElementById('subjectCategory').value;
    const defaultHours = parseInt(document.getElementById('subjectDefaultHours').value) || 4;
    
    if (!name) {
        alert('Fənn adı daxil edilməlidir!');
        return;
    }
    
    const subjects = JSON.parse(localStorage.getItem('qubafritl_subjects')) || [];
    const subjectIndex = subjects.findIndex(s => s.code === subjectCode);
    
    if (subjectIndex !== -1) {
        subjects[subjectIndex].name = name;
        subjects[subjectIndex].category = category;
        subjects[subjectIndex].defaultHours = defaultHours;
        subjects[subjectIndex].updatedAt = new Date().toISOString();
        
        localStorage.setItem('qubafritl_subjects', JSON.stringify(subjects));
        
        addLog('admin', `Fənn redaktə etdi: ${subjectCode}`, 'Fənn idarəetməsi');
        alert('Fənn uğurla yeniləndi!');
        closeModal('addSubjectModal');
        loadSubjects();
    }
}

// Fənn silmə
function deleteSubject(subjectCode) {
    if (confirm(`${subjectCode} fənnini silmək istədiyinizə əminsiniz? Bu fənnə aid bütün təyinatlar da silinəcək.`)) {
        const subjects = JSON.parse(localStorage.getItem('qubafritl_subjects')) || [];
        const filteredSubjects = subjects.filter(s => s.code !== subjectCode);
        
        // Bu fənnə aid təyinatları sil
        const assignments = JSON.parse(localStorage.getItem('qubafritl_assignments')) || [];
        const filteredAssignments = assignments.filter(a => a.subject !== subjectCode);
        
        localStorage.setItem('qubafritl_subjects', JSON.stringify(filteredSubjects));
        localStorage.setItem('qubafritl_assignments', JSON.stringify(filteredAssignments));
        
        addLog('admin', `Fənn silindi: ${subjectCode}`, 'Fənn idarəetməsi');
        alert('Fənn və ona aid təyinatlar silindi!');
        loadSubjects();
        loadAssignments();
    }
}

// Təyinatları yüklə
function loadAssignments() {
    const assignments = JSON.parse(localStorage.getItem('qubafritl_assignments')) || [];
    const container = document.getElementById('assignmentsTable');
    container.innerHTML = '';
    
    assignments.forEach(assignment => {
        const subgroupInfo = assignment.subgroup ? ` (${assignment.subgroup} qrupu)` : '';
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${assignment.teacherName || assignment.teacher}</td>
            <td>${assignment.class}${subgroupInfo}</td>
            <td>${assignment.subjectName || assignment.subject}</td>
            <td>${assignment.hoursPerWeek || '4'} saat/həftə</td>
            <td>${assignment.assignedDate || '-'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-sm" onclick="editAssignment('${assignment.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-sm btn-danger" onclick="deleteAssignment('${assignment.id}')">
                        <i class="fas fa-unlink"></i>
                    </button>
                </div>
            </td>
        `;
        container.appendChild(row);
    });
}

// Müəllim təyin et
function assignTeacher() {
    const teacher = document.getElementById('teacherSelect').value;
    const className = document.getElementById('classSelect').value;
    const subject = document.getElementById('subjectSelect').value;
    const subgroup = document.getElementById('subgroupSelect')?.value || null;
    const hoursPerWeek = document.getElementById('hoursPerWeek')?.value || 4;
    
    if (!teacher || !className || !subject) {
        alert('Zəhmət olmasa bütün sahələri doldurun!');
        return;
    }
    
    const assignments = JSON.parse(localStorage.getItem('qubafritl_assignments')) || [];
    const users = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
    const subjects = JSON.parse(localStorage.getItem('qubafritl_subjects')) || [];
    
    // Bu təyinatın artıq mövcud olub olmadığını yoxla
    const existingAssignment = assignments.find(a => 
        a.teacher === teacher && a.class === className && a.subject === subject && a.subgroup === subgroup
    );
    
    if (existingAssignment) {
        alert('Bu təyinat artıq mövcuddur!');
        return;
    }
    
    const teacherUser = users.find(u => u.username === teacher);
    const subjectObj = subjects.find(s => s.code === subject);
    
    const newAssignment = {
        id: assignments.length + 1,
        teacher: teacher,
        teacherName: teacherUser?.name || teacher,
        class: className,
        subject: subject,
        subjectName: subjectObj?.name || subject,
        subgroup: subgroup,
        hoursPerWeek: parseInt(hoursPerWeek),
        assignedDate: new Date().toISOString().split('T')[0]
    };
    
    assignments.push(newAssignment);
    localStorage.setItem('qubafritl_assignments', JSON.stringify(assignments));
    
    addLog('admin', `Müəllim təyin etdi: ${teacherUser?.name} → ${className} (${subjectObj?.name})`, 'Təyinatlar');
    
    alert('Müəllim uğurla təyin edildi!');
    loadAssignments();
    loadClasses();
    loadSubjects();
}

// Təyinat redaktəsi
function editAssignment(assignmentId) {
    const assignments = JSON.parse(localStorage.getItem('qubafritl_assignments')) || [];
    const assignment = assignments.find(a => a.id == assignmentId);
    
    if (assignment) {
        // Yarımqruplar üçün select yarad
        const subgroupHTML = `
            <div class="form-group">
                <label>Qrup (yarımqruplar üçün)</label>
                <select id="subgroupSelect">
                    <option value="">Ümumi sinif</option>
                    <option value="A" ${assignment.subgroup === 'A' ? 'selected' : ''}>A qrupu</option>
                    <option value="B" ${assignment.subgroup === 'B' ? 'selected' : ''}>B qrupu</option>
                </select>
            </div>
            <div class="form-group">
                <label>Həftəlik saat</label>
                <input type="number" id="hoursPerWeek" value="${assignment.hoursPerWeek || 4}" min="1" max="10">
            </div>
        `;
        
        // Modal yarad
        const modalContent = `
            <div class="modal active" id="editAssignmentModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3><i class="fas fa-edit"></i> Təyinatı Redaktə et</h3>
                        <button class="close-btn" onclick="closeModal('editAssignmentModal')">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="form-row">
                            <div class="form-group">
                                <label>Müəllim</label>
                                <input type="text" value="${assignment.teacherName || assignment.teacher}" readonly>
                            </div>
                            <div class="form-group">
                                <label>Sinif</label>
                                <input type="text" value="${assignment.class}" readonly>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>Fənn</label>
                                <input type="text" value="${assignment.subjectName || assignment.subject}" readonly>
                            </div>
                            ${subgroupHTML}
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn-success" onclick="updateAssignment(${assignmentId})">Yadda saxla</button>
                        <button class="btn-danger" onclick="closeModal('editAssignmentModal')">Ləğv et</button>
                    </div>
                </div>
            </div>
        `;
        
        const modalContainer = document.createElement('div');
        modalContainer.innerHTML = modalContent;
        document.body.appendChild(modalContainer);
    }
}

// Təyinat yeniləmə
function updateAssignment(assignmentId) {
    const subgroup = document.getElementById('subgroupSelect')?.value || null;
    const hoursPerWeek = document.getElementById('hoursPerWeek')?.value || 4;
    
    const assignments = JSON.parse(localStorage.getItem('qubafritl_assignments')) || [];
    const assignmentIndex = assignments.findIndex(a => a.id == assignmentId);
    
    if (assignmentIndex !== -1) {
        assignments[assignmentIndex].subgroup = subgroup;
        assignments[assignmentIndex].hoursPerWeek = parseInt(hoursPerWeek);
        assignments[assignmentIndex].updatedAt = new Date().toISOString();
        
        localStorage.setItem('qubafritl_assignments', JSON.stringify(assignments));
        
        addLog('admin', `Təyinat redaktə etdi: ID ${assignmentId}`, 'Təyinatlar');
        alert('Təyinat uğurla yeniləndi!');
        closeModal('editAssignmentModal');
        loadAssignments();
    }
}

// Təyinat silmə
function deleteAssignment(assignmentId) {
    if (confirm('Bu təyinatı silmək istədiyinizə əminsiniz?')) {
        const assignments = JSON.parse(localStorage.getItem('qubafritl_assignments')) || [];
        const assignment = assignments.find(a => a.id == assignmentId);
        const filteredAssignments = assignments.filter(a => a.id != assignmentId);
        
        localStorage.setItem('qubafritl_assignments', JSON.stringify(filteredAssignments));
        
        if (assignment) {
            addLog('admin', `Təyinat silindi: ${assignment.teacherName} → ${assignment.class} (${assignment.subjectName})`, 'Təyinatlar');
        }
        
        alert('Təyinat silindi!');
        loadAssignments();
    }
}

// Şagirdləri yüklə
function loadStudents() {
    const students = JSON.parse(localStorage.getItem('qubafritl_students')) || [];
    const container = document.getElementById('studentsTable');
    container.innerHTML = '';
    
    students.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.class}</td>
            <td>${student.birthDate || '-'}</td>
            <td>${student.parent || '-'}</td>
            <td>${student.parentPhone || '-'}</td>
            <td>${student.email || '-'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-sm" onclick="editStudent(${student.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-sm btn-danger" onclick="deleteStudent(${student.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        container.appendChild(row);
    });
}

// Yeni şagird əlavə et
function saveNewStudent() {
    const name = document.getElementById('studentName').value.trim();
    const className = document.getElementById('studentClass').value;
    const birthDate = document.getElementById('studentBirthDate').value;
    const parentName = document.getElementById('studentParent').value.trim();
    const parentPhone = document.getElementById('studentParentPhone').value.trim();
    const email = document.getElementById('studentEmail').value.trim();
    
    if (!name || !className) {
        alert('Ad və sinif mütləq doldurulmalıdır!');
        return;
    }
    
    const students = JSON.parse(localStorage.getItem('qubafritl_students')) || [];
    
    // Sinifin maksimum sayını yoxla
    const classes = JSON.parse(localStorage.getItem('qubafritl_classes')) || [];
    const cls = classes.find(c => c.name === className);
    const classStudents = students.filter(s => s.class === className).length;
    
    if (cls && classStudents >= cls.maxStudents) {
        alert(`Bu sinifdə maksimum şagird sayı (${cls.maxStudents}) çatıb!`);
        return;
    }
    
    const newStudent = {
        id: students.length + 1,
        name,
        class: className,
        birthDate: birthDate || null,
        parent: parentName || null,
        parentPhone: parentPhone || null,
        email: email || null,
        createdAt: new Date().toISOString()
    };
    
    students.push(newStudent);
    localStorage.setItem('qubafritl_students', JSON.stringify(students));
    
    // Sinif sayını yenilə
    if (cls) {
        cls.currentStudents = classStudents + 1;
        localStorage.setItem('qubafritl_classes', JSON.stringify(classes));
    }
    
    addLog('admin', `Şagird əlavə etdi: ${name} (${className})`, 'Şagird idarəetməsi');
    alert('Şagird uğurla əlavə edildi!');
    closeModal('addStudentModal');
    document.getElementById('addStudentForm').reset();
    loadStudents();
    loadClasses();
}

// Şagird redaktəsi
function editStudent(studentId) {
    const students = JSON.parse(localStorage.getItem('qubafritl_students')) || [];
    const student = students.find(s => s.id == studentId);
    
    if (student) {
        // Sinif selectini doldur
        const classSelect = document.getElementById('studentClass');
        if (classSelect) {
            const classes = JSON.parse(localStorage.getItem('qubafritl_classes')) || [];
            classSelect.innerHTML = '<option value="">Seçin</option>';
            classes.forEach(cls => {
                const option = document.createElement('option');
                option.value = cls.name;
                option.textContent = cls.name;
                if (cls.name === student.class) {
                    option.selected = true;
                }
                classSelect.appendChild(option);
            });
        }
        
        document.getElementById('studentName').value = student.name;
        document.getElementById('studentBirthDate').value = student.birthDate || '';
        document.getElementById('studentParent').value = student.parent || '';
        document.getElementById('studentParentPhone').value = student.parentPhone || '';
        document.getElementById('studentEmail').value = student.email || '';
        
        showModal('addStudentModal');
        
        const saveBtn = document.querySelector('#addStudentModal .btn-success');
        saveBtn.textContent = 'Yenilə';
        saveBtn.onclick = function() { updateStudent(studentId); };
    }
}

// Şagird yeniləmə
function updateStudent(studentId) {
    const name = document.getElementById('studentName').value.trim();
    const className = document.getElementById('studentClass').value;
    const birthDate = document.getElementById('studentBirthDate').value;
    const parentName = document.getElementById('studentParent').value.trim();
    const parentPhone = document.getElementById('studentParentPhone').value.trim();
    const email = document.getElementById('studentEmail').value.trim();
    
    if (!name || !className) {
        alert('Ad və sinif mütləq doldurulmalıdır!');
        return;
    }
    
    const students = JSON.parse(localStorage.getItem('qubafritl_students')) || [];
    const studentIndex = students.findIndex(s => s.id == studentId);
    
    if (studentIndex !== -1) {
        const oldClass = students[studentIndex].class;
        
        students[studentIndex].name = name;
        students[studentIndex].class = className;
        students[studentIndex].birthDate = birthDate || null;
        students[studentIndex].parent = parentName || null;
        students[studentIndex].parentPhone = parentPhone || null;
        students[studentIndex].email = email || null;
        students[studentIndex].updatedAt = new Date().toISOString();
        
        localStorage.setItem('qubafritl_students', JSON.stringify(students));
        
        // Sinif saylarını yenilə
        updateClassCounts();
        
        addLog('admin', `Şagird yeniləndi: ${name} (${oldClass} → ${className})`, 'Şagird idarəetməsi');
        alert('Şagird uğurla yeniləndi!');
        closeModal('addStudentModal');
        loadStudents();
        loadClasses();
    }
}

// Sinif saylarını yenilə
function updateClassCounts() {
    const students = JSON.parse(localStorage.getItem('qubafritl_students')) || [];
    const classes = JSON.parse(localStorage.getItem('qubafritl_classes')) || [];
    
    classes.forEach(cls => {
        cls.currentStudents = students.filter(s => s.class === cls.name).length;
    });
    
    localStorage.setItem('qubafritl_classes', JSON.stringify(classes));
}

// Şagird silmə
function deleteStudent(studentId) {
    if (confirm('Bu şagirdi silmək istədiyinizə əminsiniz?')) {
        const students = JSON.parse(localStorage.getItem('qubafritl_students')) || [];
        const student = students.find(s => s.id == studentId);
        const filteredStudents = students.filter(s => s.id != studentId);
        
        localStorage.setItem('qubafritl_students', JSON.stringify(filteredStudents));
        
        // Sinif saylarını yenilə
        updateClassCounts();
        
        if (student) {
            addLog('admin', `Şagird silindi: ${student.name} (${student.class})`, 'Şagird idarəetməsi');
        }
        
        alert('Şagird silindi!');
        loadStudents();
        loadClasses();
    }
}

// Şagird axtarışı
function searchStudents() {
    const searchTerm = document.getElementById('studentSearch').value.toLowerCase();
    const rows = document.querySelectorAll('#studentsTable tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

// Şagird filteri
function filterStudents() {
    const classFilter = document.getElementById('classFilter').value;
    const rows = document.querySelectorAll('#studentsTable tr');
    
    rows.forEach(row => {
        const classCell = row.querySelector('td:nth-child(2)');
        if (classCell) {
            const className = classCell.textContent.trim();
            const showRow = !classFilter || className === classFilter;
            row.style.display = showRow ? '' : 'none';
        }
    });
}

// Şagird CSV import
function importStudentsCSV() {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.csv,.txt';
    
    fileInput.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                const csvData = event.target.result;
                const importedStudents = parseStudentCSV(csvData);
                
                if (importedStudents.length > 0) {
                    const existingStudents = JSON.parse(localStorage.getItem('qubafritl_students')) || [];
                    
                    let addedCount = 0;
                    let updatedCount = 0;
                    let skippedCount = 0;
                    
                    importedStudents.forEach(newStudent => {
                        // ID-ni yoxla
                        const existingStudentIndex = existingStudents.findIndex(s => 
                            s.id == newStudent.id || (s.name === newStudent.name && s.class === newStudent.class)
                        );
                        
                        if (existingStudentIndex !== -1) {
                            // Yenilə
                            existingStudents[existingStudentIndex] = {
                                ...existingStudents[existingStudentIndex],
                                ...newStudent,
                                updatedAt: new Date().toISOString()
                            };
                            updatedCount++;
                        } else {
                            // Yeni əlavə et
                            newStudent.id = existingStudents.length + addedCount + 1;
                            newStudent.createdAt = new Date().toISOString();
                            existingStudents.push(newStudent);
                            addedCount++;
                        }
                    });
                    
                    localStorage.setItem('qubafritl_students', JSON.stringify(existingStudents));
                    
                    // Sinif saylarını yenilə
                    updateClassCounts();
                    
                    addLog('admin', `${addedCount} şagird CSV import etdi`, 'Şagird idarəetməsi');
                    alert(`${addedCount} yeni şagird əlavə edildi, ${updatedCount} şagird yeniləndi!`);
                    loadStudents();
                    loadClasses();
                } else {
                    alert('Import ediləcək şagird tapılmadı!');
                }
            } catch (error) {
                alert('Fayl oxunarkən xəta baş verdi: ' + error.message);
            }
        };
        
        reader.readAsText(file, 'UTF-8');
    };
    
    fileInput.click();
}

// Şagird CSV parser
function parseStudentCSV(csvText) {
    const lines = csvText.split('\n').filter(line => line.trim() !== '');
    if (lines.length < 2) return [];
    
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const students = [];
    
    for (let i = 1; i < lines.length; i++) {
        // CSV parsing with quotes handling
        const values = [];
        let currentValue = '';
        let insideQuotes = false;
        
        for (let char of lines[i]) {
            if (char === '"') {
                insideQuotes = !insideQuotes;
            } else if (char === ',' && !insideQuotes) {
                values.push(currentValue.trim());
                currentValue = '';
            } else {
                currentValue += char;
            }
        }
        values.push(currentValue.trim());
        
        const student = {};
        
        headers.forEach((header, index) => {
            if (values[index] && values[index] !== '""') {
                student[header] = values[index].replace(/^"|"$/g, '');
            }
        });
        
        if (student.name && student.class) {
            // Convert id to number if exists
            if (student.id) student.id = parseInt(student.id);
            
            // Ensure required fields
            student.birthDate = student.birthdate || student.birthDate || null;
            student.parent = student.parent || student.valideyn || null;
            student.parentPhone = student.parentphone || student.telefon || null;
            student.email = student.email || null;
            
            students.push(student);
        }
    }
    
    return students;
}

// Şagird export (düzəldilmiş versiya)
function exportStudents() {
    const students = JSON.parse(localStorage.getItem('qubafritl_students')) || [];
    
    const headers = [
        'ID',
        'Ad Soyad',
        'Sinif',
        'Doğum tarixi',
        'Valideyn',
        'Valideyn telefonu',
        'Email',
        'Qeydiyyat tarixi'
    ];
    
    const csvRows = [];
    csvRows.push(headers.join(','));
    
    students.forEach(student => {
        const row = [
            student.id || '',
            `"${student.name || ''}"`,
            `"${student.class || ''}"`,
            `"${student.birthDate || ''}"`,
            `"${student.parent || ''}"`,
            `"${student.parentPhone || ''}"`,
            `"${student.email || ''}"`,
            `"${student.createdAt ? new Date(student.createdAt).toLocaleDateString('az-AZ') : ''}"`
        ];
        csvRows.push(row.join(','));
    });
    
    const csvString = csvRows.join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qubafritl_shagirdler_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    
    addLog('admin', 'Şagirdləri export etdi', 'Export');
}

// Şagird şablonu yüklə
function downloadStudentTemplate() {
    const headers = ['name', 'class', 'birthDate', 'parent', 'parentPhone', 'email'];
    const exampleRows = [
        ['Əli Hüseynov', '5A', '2015-03-15', 'Rəşad Hüseynov', '+994501234567', 'ali@example.com'],
        ['Aysel Məmmədova', '5A', '2015-06-20', 'Nərmin Məmmədova', '+994502345678', 'aysel@example.com'],
        ['Kənan Əliyev', '5B', '2015-02-10', 'Kamran Əliyev', '+994503456789', 'kenan@example.com']
    ];
    
    const csvRows = [];
    csvRows.push(headers.join(','));
    exampleRows.forEach(row => csvRows.push(row.join(',')));
    
    const csvString = csvRows.join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qubafritl_shagird_sablonu.csv';
    a.click();
    
    alert('Şagird şablonu endirildi!');
}

// Tədris ili yüklə
function loadAcademicYear() {
    const academicYears = JSON.parse(localStorage.getItem('qubafritl_academic_years')) || [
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
    
    localStorage.setItem('qubafritl_academic_years', JSON.stringify(academicYears));
    
    // Aktiv tədris ili tap
    const activeYear = academicYears.find(year => year.status === 'active') || academicYears[0];
    
    // Select seçimlərini doldur
    const yearSelect = document.getElementById('academicYearSelect');
    if (yearSelect) {
        yearSelect.innerHTML = '';
        academicYears.forEach(year => {
            const option = document.createElement('option');
            option.value = year.id;
            option.textContent = year.name;
            if (year.status === 'active') {
                option.selected = true;
            }
            yearSelect.appendChild(option);
        });
    }
    
    if (activeYear) {
        document.getElementById('currentAcademicYearName').textContent = activeYear.name;
        document.getElementById('academicYearName').value = activeYear.name;
        document.getElementById('academicYearStatus').value = activeYear.status;
        document.getElementById('startDate').value = activeYear.startDate;
        document.getElementById('endDate').value = activeYear.endDate;
        
        // Həftələri yüklə
        loadWeeks(activeYear.id);
    }
}

// Yeni tədris ili
function saveNewAcademicYear() {
    const yearName = document.getElementById('newAcademicYearName').value.trim();
    const startDate = document.getElementById('newStartDate').value;
    const endDate = document.getElementById('newEndDate').value;
    const status = document.getElementById('newAcademicYearStatus').value;
    
    if (!yearName || !startDate || !endDate) {
        alert('Zəhmət olmasa bütün sahələri doldurun!');
        return;
    }
    
    if (new Date(startDate) >= new Date(endDate)) {
        alert('Başlama tarixi bitmə tarixindən əvvəl olmalıdır!');
        return;
    }
    
    const academicYears = JSON.parse(localStorage.getItem('qubafritl_academic_years')) || [];
    
    // Aktiv tədris ili varsa, onu deaktiv et
    if (status === 'active') {
        academicYears.forEach(year => {
            if (year.status === 'active') {
                year.status = 'completed';
            }
        });
    }
    
    const newAcademicYear = {
        id: academicYears.length + 1,
        name: yearName,
        status,
        startDate,
        endDate,
        createdAt: new Date().toISOString()
    };
    
    academicYears.push(newAcademicYear);
    localStorage.setItem('qubafritl_academic_years', JSON.stringify(academicYears));
    
    addLog('admin', `Yeni tədris ili əlavə etdi: ${yearName}`, 'Tədris ili');
    alert('Tədris ili uğurla əlavə edildi!');
    closeModal('addAcademicYearModal');
    document.getElementById('addAcademicYearForm').reset();
    loadAcademicYear();
}

// Həftələri generasiya et
function generateWeeks() {
    const startDate = new Date(document.getElementById('startDate').value);
    const endDate = new Date(document.getElementById('endDate').value);
    const yearId = parseInt(document.getElementById('academicYearSelect').value);
    
    if (!startDate || !endDate || startDate >= endDate) {
        alert('Zəhmət olmasa düzgün tarix aralığı daxil edin!');
        return;
    }
    
    const weeks = [];
    let currentDate = new Date(startDate);
    let weekNumber = 1;
    
    while (currentDate <= endDate) {
        const weekStart = new Date(currentDate);
        const weekEnd = new Date(currentDate);
        weekEnd.setDate(weekEnd.getDate() + 6);
        
        if (weekEnd > endDate) weekEnd = new Date(endDate);
        
        weeks.push({
            id: weeks.length + 1,
            academicYearId: yearId,
            week: weekNumber,
            start: weekStart.toISOString().split('T')[0],
            end: weekEnd.toISOString().split('T')[0],
            status: 'planlı',
            notes: ''
        });
        
        currentDate.setDate(currentDate.getDate() + 7);
        weekNumber++;
    }
    
    // Köhnə həftələri saxla
    const allWeeks = JSON.parse(localStorage.getItem('qubafritl_weeks')) || [];
    const filteredWeeks = allWeeks.filter(w => w.academicYearId !== yearId);
    const updatedWeeks = [...filteredWeeks, ...weeks];
    
    localStorage.setItem('qubafritl_weeks', JSON.stringify(updatedWeeks));
    loadWeeks(yearId);
    
    alert(`${weeks.length} həftə generasiya edildi!`);
}

// Həftələri yüklə
function loadWeeks(yearId) {
    const allWeeks = JSON.parse(localStorage.getItem('qubafritl_weeks')) || [];
    const weeks = allWeeks.filter(w => w.academicYearId === yearId);
    const container = document.getElementById('weeksTable');
    container.innerHTML = '';
    
    weeks.forEach(week => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${week.week}</td>
            <td>${week.start}</td>
            <td>${week.end}</td>
            <td><span class="status-badge ${week.status}">${week.status}</span></td>
            <td>${week.notes || '-'}</td>
        `;
        container.appendChild(row);
    });
}

// Tədris ili saxla
function saveAcademicYear() {
    const yearId = parseInt(document.getElementById('academicYearSelect').value);
    const name = document.getElementById('academicYearName').value;
    const status = document.getElementById('academicYearStatus').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    const academicYears = JSON.parse(localStorage.getItem('qubafritl_academic_years')) || [];
    const yearIndex = academicYears.findIndex(y => y.id === yearId);
    
    if (yearIndex !== -1) {
        // Aktiv tədris ili varsa, onu deaktiv et
        if (status === 'active') {
            academicYears.forEach(year => {
                if (year.status === 'active' && year.id !== yearId) {
                    year.status = 'completed';
                }
            });
        }
        
        academicYears[yearIndex].name = name;
        academicYears[yearIndex].status = status;
        academicYears[yearIndex].startDate = startDate;
        academicYears[yearIndex].endDate = endDate;
        academicYears[yearIndex].updatedAt = new Date().toISOString();
        
        localStorage.setItem('qubafritl_academic_years', JSON.stringify(academicYears));
        
        addLog('admin', 'Tədris ili məlumatlarını yenilədi', 'Tədris ili ayarları');
        alert('Tədris ili məlumatları yadda saxlandı!');
        loadAcademicYear();
    }
}

// Sistem logları yüklə
function loadSystemLogs() {
    const logs = JSON.parse(localStorage.getItem('qubafritl_logs')) || [];
    const container = document.getElementById('logsTable');
    container.innerHTML = '';
    
    logs.forEach(log => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${log.date}</td>
            <td>${log.user}</td>
            <td>${log.action}</td>
            <td>${log.ip || '-'}</td>
            <td>${log.details}</td>
        `;
        container.appendChild(row);
    });
}

// Log filteri
function filterLogs() {
    const startDate = document.getElementById('logStartDate').value;
    const endDate = document.getElementById('logEndDate').value;
    const user = document.getElementById('logUser').value;
    const action = document.getElementById('logAction').value;
    
    const logs = JSON.parse(localStorage.getItem('qubafritl_logs')) || [];
    const container = document.getElementById('logsTable');
    container.innerHTML = '';
    
    const filteredLogs = logs.filter(log => {
        const logDate = new Date(log.date.split(' ')[0]);
        
        // Tarix filteri
        if (startDate) {
            const start = new Date(startDate);
            if (logDate < start) return false;
        }
        
        if (endDate) {
            const end = new Date(endDate);
            if (logDate > end) return false;
        }
        
        // İstifadəçi filteri
        if (user && log.user !== user) return false;
        
        // Fəaliyyət filteri
        if (action) {
            if (action === 'login' && !log.action.toLowerCase().includes('giriş')) return false;
            if (action === 'add' && !log.action.toLowerCase().includes('əlavə')) return false;
            if (action === 'edit' && !log.action.toLowerCase().includes('redaktə')) return false;
            if (action === 'delete' && !log.action.toLowerCase().includes('sil')) return false;
            if (action === 'system' && !log.details.toLowerCase().includes('sistem')) return false;
        }
        
        return true;
    });
    
    filteredLogs.forEach(log => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${log.date}</td>
            <td>${log.user}</td>
            <td>${log.action}</td>
            <td>${log.ip || '-'}</td>
            <td>${log.details}</td>
        `;
        container.appendChild(row);
    });
}

// Logları export et
function exportLogs() {
    const logs = JSON.parse(localStorage.getItem('qubafritl_logs')) || [];
    
    const headers = [
        'Tarix/Saat',
        'İstifadəçi',
        'Fəaliyyət',
        'IP Ünvanı',
        'Detallar'
    ];
    
    const csvRows = [];
    csvRows.push(headers.join(','));
    
    logs.forEach(log => {
        const row = [
            `"${log.date || ''}"`,
            `"${log.user || ''}"`,
            `"${log.action || ''}"`,
            `"${log.ip || ''}"`,
            `"${log.details || ''}"`
        ];
        csvRows.push(row.join(','));
    });
    
    const csvString = csvRows.join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qubafritl_loglar_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    
    addLog('admin', 'Sistem loglarını export etdi', 'Export');
}

// Köhnə logları sil
function clearOldLogs() {
    if (confirm('30 gündən köhnə logları silmək istədiyinizə əminsiniz?')) {
        const logs = JSON.parse(localStorage.getItem('qubafritl_logs')) || [];
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
        
        const filteredLogs = logs.filter(log => {
            const logDate = new Date(log.date);
            return logDate >= oneMonthAgo;
        });
        
        localStorage.setItem('qubafritl_logs', JSON.stringify(filteredLogs));
        
        addLog('admin', 'Köhnə logları sildi', 'Sistem logları');
        alert('Köhnə loglar silindi!');
        loadSystemLogs();
    }
}

// Sistem ayarları yüklə
function loadSettings() {
    const settings = JSON.parse(localStorage.getItem('qubafritl_settings')) || {};
    
    // Ümumi ayarlar
    if (settings.schoolName) document.getElementById('schoolName').value = settings.schoolName;
    if (settings.schoolAddress) document.getElementById('schoolAddress').value = settings.schoolAddress;
    if (settings.schoolPhone) document.getElementById('schoolPhone').value = settings.schoolPhone;
    if (settings.schoolEmail) document.getElementById('schoolEmail').value = settings.schoolEmail;
    if (settings.timezone) document.getElementById('timezone').value = settings.timezone;
    if (settings.dateFormat) document.getElementById('dateFormat').value = settings.dateFormat;
    
    // Təhlükəsizlik ayarları
    if (settings.minPasswordLength) document.getElementById('minPasswordLength').value = settings.minPasswordLength;
    if (settings.maxLoginAttempts) document.getElementById('maxLoginAttempts').value = settings.maxLoginAttempts;
    if (settings.sessionTimeout) document.getElementById('sessionTimeout').value = settings.sessionTimeout;
    if (settings.requireTwoFactor !== undefined) document.getElementById('requireTwoFactor').checked = settings.requireTwoFactor;
    
    // Backup ayarları
    if (settings.backupFrequency) document.getElementById('backupFrequency').value = settings.backupFrequency;
    if (settings.backupRetention) document.getElementById('backupRetention').value = settings.backupRetention;
    
    // Email və bildiriş ayarlarını yüklə
    loadEmailSettings();
}

// Email və bildiriş ayarlarını yüklə
function loadEmailSettings() {
    const emailSettings = JSON.parse(localStorage.getItem('qubafritl_email_settings')) || {};
    const notifySettings = JSON.parse(localStorage.getItem('qubafritl_notification_settings')) || {};
    
    // Email server ayarları
    if (emailSettings.smtpServer) document.getElementById('smtpServer').value = emailSettings.smtpServer;
    if (emailSettings.smtpPort) document.getElementById('smtpPort').value = emailSettings.smtpPort;
    if (emailSettings.smtpEmail) document.getElementById('smtpEmail').value = emailSettings.smtpEmail;
    if (emailSettings.smtpSSL !== undefined) document.getElementById('smtpSSL').checked = emailSettings.smtpSSL;
    
    // Email göndərmə ayarları
    if (emailSettings.emailGrades !== undefined) document.getElementById('emailGrades').checked = emailSettings.emailGrades;
    if (emailSettings.emailAttendance !== undefined) document.getElementById('emailAttendance').checked = emailSettings.emailAttendance;
    if (emailSettings.emailBehavior !== undefined) document.getElementById('emailBehavior').checked = emailSettings.emailBehavior;
    if (emailSettings.emailEvents !== undefined) document.getElementById('emailEvents').checked = emailSettings.emailEvents;
    
    // Bildiriş ayarları
    if (notifySettings.notifyEmail !== undefined) document.getElementById('notifyEmail').checked = notifySettings.notifyEmail;
    if (notifySettings.notifySMS !== undefined) document.getElementById('notifySMS').checked = notifySettings.notifySMS;
    if (notifySettings.notifyPush !== undefined) document.getElementById('notifyPush').checked = notifySettings.notifyPush;
    if (notifySettings.notificationFrequency) document.getElementById('notificationFrequency').value = notifySettings.notificationFrequency;
    if (notifySettings.notificationTime) document.getElementById('notificationTime').value = notifySettings.notificationTime;
    if (notifySettings.notifyWeekends !== undefined) document.getElementById('notifyWeekends').checked = notifySettings.notifyWeekends;
    
    // Şablonlar
    if (notifySettings.parentTemplate) document.getElementById('parentTemplate').value = notifySettings.parentTemplate;
    if (notifySettings.teacherTemplate) document.getElementById('teacherTemplate').value = notifySettings.teacherTemplate;
}

// Sistem ayarları saxla
function saveSettings() {
    const settings = {
        // Ümumi ayarlar
        schoolName: document.getElementById('schoolName').value,
        schoolAddress: document.getElementById('schoolAddress').value,
        schoolPhone: document.getElementById('schoolPhone').value,
        schoolEmail: document.getElementById('schoolEmail').value,
        timezone: document.getElementById('timezone').value,
        dateFormat: document.getElementById('dateFormat').value,
        
        // Təhlükəsizlik ayarları
        minPasswordLength: parseInt(document.getElementById('minPasswordLength').value),
        maxLoginAttempts: parseInt(document.getElementById('maxLoginAttempts').value),
        sessionTimeout: parseInt(document.getElementById('sessionTimeout').value),
        requireTwoFactor: document.getElementById('requireTwoFactor').checked,
        
        // Backup ayarları
        backupFrequency: document.getElementById('backupFrequency').value,
        backupRetention: parseInt(document.getElementById('backupRetention').value),
        
        updatedAt: new Date().toISOString()
    };
    
    const emailSettings = {
        smtpServer: document.getElementById('smtpServer').value,
        smtpPort: parseInt(document.getElementById('smtpPort').value),
        smtpEmail: document.getElementById('smtpEmail').value,
        smtpSSL: document.getElementById('smtpSSL').checked,
        emailGrades: document.getElementById('emailGrades').checked,
        emailAttendance: document.getElementById('emailAttendance').checked,
        emailBehavior: document.getElementById('emailBehavior').checked,
        emailEvents: document.getElementById('emailEvents').checked,
        updatedAt: new Date().toISOString()
    };
    
    const notifySettings = {
        notifyEmail: document.getElementById('notifyEmail').checked,
        notifySMS: document.getElementById('notifySMS').checked,
        notifyPush: document.getElementById('notifyPush').checked,
        notificationFrequency: document.getElementById('notificationFrequency').value,
        notificationTime: document.getElementById('notificationTime').value,
        notifyWeekends: document.getElementById('notifyWeekends').checked,
        parentTemplate: document.getElementById('parentTemplate').value,
        teacherTemplate: document.getElementById('teacherTemplate').value,
        updatedAt: new Date().toISOString()
    };
    
    localStorage.setItem('qubafritl_settings', JSON.stringify(settings));
    localStorage.setItem('qubafritl_email_settings', JSON.stringify(emailSettings));
    localStorage.setItem('qubafritl_notification_settings', JSON.stringify(notifySettings));
    
    addLog('admin', 'Sistem ayarlarını yenilədi', 'Sistem ayarları');
    alert('Sistem ayarları yadda saxlandı!');
}

// Backup yarat
function createBackup() {
    const backup = {
        users: JSON.parse(localStorage.getItem('qubafritl_users')) || [],
        classes: JSON.parse(localStorage.getItem('qubafritl_classes')) || [],
        subjects: JSON.parse(localStorage.getItem('qubafritl_subjects')) || [],
        students: JSON.parse(localStorage.getItem('qubafritl_students')) || [],
        assignments: JSON.parse(localStorage.getItem('qubafritl_assignments')) || [],
        academicYears: JSON.parse(localStorage.getItem('qubafritl_academic_years')) || [],
        weeks: JSON.parse(localStorage.getItem('qubafritl_weeks')) || [],
        settings: JSON.parse(localStorage.getItem('qubafritl_settings')) || {},
        emailSettings: JSON.parse(localStorage.getItem('qubafritl_email_settings')) || {},
        notificationSettings: JSON.parse(localStorage.getItem('qubafritl_notification_settings')) || {},
        roles: JSON.parse(localStorage.getItem('qubafritl_roles')) || [],
        logs: JSON.parse(localStorage.getItem('qubafritl_logs')) || [],
        createdAt: new Date().toISOString()
    };
    
    const backupData = JSON.stringify(backup, null, 2);
    const blob = new Blob([backupData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qubafritl_backup_${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    
    addLog('admin', 'Sistem backup-u yaratdı', 'Backup');
    alert('Backup uğurla yaradıldı və yükləndi!');
}

// Backup-dan bərpa et
function restoreBackup() {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json';
    
    fileInput.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                const backup = JSON.parse(event.target.result);
                
                if (confirm('Bu backup faylını yükləmək bütün mövcud məlumatları siləcək. Davam etmək istədiyinizə əminsiniz?')) {
                    if (backup.users) localStorage.setItem('qubafritl_users', JSON.stringify(backup.users));
                    if (backup.classes) localStorage.setItem('qubafritl_classes', JSON.stringify(backup.classes));
                    if (backup.subjects) localStorage.setItem('qubafritl_subjects', JSON.stringify(backup.subjects));
                    if (backup.students) localStorage.setItem('qubafritl_students', JSON.stringify(backup.students));
                    if (backup.assignments) localStorage.setItem('qubafritl_assignments', JSON.stringify(backup.assignments));
                    if (backup.academicYears) localStorage.setItem('qubafritl_academic_years', JSON.stringify(backup.academicYears));
                    if (backup.weeks) localStorage.setItem('qubafritl_weeks', JSON.stringify(backup.weeks));
                    if (backup.settings) localStorage.setItem('qubafritl_settings', JSON.stringify(backup.settings));
                    if (backup.emailSettings) localStorage.setItem('qubafritl_email_settings', JSON.stringify(backup.emailSettings));
                    if (backup.notificationSettings) localStorage.setItem('qubafritl_notification_settings', JSON.stringify(backup.notificationSettings));
                    if (backup.roles) localStorage.setItem('qubafritl_roles', JSON.stringify(backup.roles));
                    if (backup.logs) localStorage.setItem('qubafritl_logs', JSON.stringify(backup.logs));
                    
                    addLog('admin', 'Sistem backup-dan bərpa etdi', 'Backup');
                    alert('Backup uğurla bərpa edildi! Sayt yenidən yüklənəcək.');
                    setTimeout(() => {
                        location.reload();
                    }, 2000);
                }
            } catch (error) {
                alert('Backup faylı oxunarkən xəta baş verdi: ' + error.message);
            }
        };
        
        reader.readAsText(file);
    };
    
    fileInput.click();
}

// Hesabat yarat
function generateReport() {
    // Report options modal yarat
    const reportOptionsHTML = `
        <div class="modal active" id="reportOptionsModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3><i class="fas fa-file-pdf"></i> Hesabat Seçimləri</h3>
                    <button class="close-btn" onclick="closeModal('reportOptionsModal')">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="report-options">
                        <div class="report-option" onclick="generateUserReport()">
                            <i class="fas fa-users"></i>
                            <h4>İstifadəçi Hesabatı</h4>
                            <p>Bütün istifadəçilər haqqında məlumat</p>
                        </div>
                        <div class="report-option" onclick="generateStudentReport()">
                            <i class="fas fa-user-graduate"></i>
                            <h4>Şagird Hesabatı</h4>
                            <p>Şagirdlərin siyahısı və məlumatları</p>
                        </div>
                        <div class="report-option" onclick="generateClassReport()">
                            <i class="fas fa-school"></i>
                            <h4>Sinif Hesabatı</h4>
                            <p>Siniflər və müəllim təyinatları</p>
                        </div>
                        <div class="report-option" onclick="generateSubjectReport()">
                            <i class="fas fa-book-open"></i>
                            <h4>Fənn Hesabatı</h4>
                            <p>Fənlər və saat cədvəli</p>
                        </div>
                        <div class="report-option" onclick="generateAssignmentReport()">
                            <i class="fas fa-link"></i>
                            <h4>Təyinat Hesabatı</h4>
                            <p>Müəllim-fənn-sinif əlaqələri</p>
                        </div>
                        <div class="report-option" onclick="generateAcademicReport()">
                            <i class="fas fa-calendar-alt"></i>
                            <h4>Tədris İli Hesabatı</h4>
                            <p>Tədris ili və həftə cədvəli</p>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-danger" onclick="closeModal('reportOptionsModal')">Bağla</button>
                </div>
            </div>
        </div>
    `;
    
    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = reportOptionsHTML;
    document.body.appendChild(modalContainer);
}

// İstifadəçi hesabatı
function generateUserReport() {
    const users = JSON.parse(localStorage.getItem('qubafritl_users')) || [];
    
    const headers = ['İstifadəçi adı', 'Ad Soyad', 'Rol', 'Email', 'Telefon', 'Status', 'Son giriş', 'Qeydiyyat tarixi'];
    const csvRows = [];
    csvRows.push(headers.join(','));
    
    users.forEach(user => {
        const row = [
            `"${user.username || ''}"`,
            `"${user.name || ''}"`,
            `"${getRoleName(user.role)}"`,
            `"${user.email || ''}"`,
            `"${user.phone || ''}"`,
            `"${user.status === 'active' ? 'Aktiv' : 'Deaktiv'}"`,
            `"${user.lastLogin || 'Heç vaxt'}"`,
            `"${user.createdAt ? new Date(user.createdAt).toLocaleDateString('az-AZ') : ''}"`
        ];
        csvRows.push(row.join(','));
    });
    
    const csvString = csvRows.join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qubafritl_istifadeci_hesabati_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    
    addLog('admin', 'İstifadəçi hesabatı yaratdı', 'Hesabat');
    alert('İstifadəçi hesabatı uğurla yaradıldı və endirildi!');
    closeModal('reportOptionsModal');
}

// Şagird hesabatı
function generateStudentReport() {
    const students = JSON.parse(localStorage.getItem('qubafritl_students')) || [];
    
    const headers = ['ID', 'Ad Soyad', 'Sinif', 'Doğum tarixi', 'Valideyn', 'Valideyn telefonu', 'Email', 'Qeydiyyat tarixi'];
    const csvRows = [];
    csvRows.push(headers.join(','));
    
    students.forEach(student => {
        const row = [
            student.id || '',
            `"${student.name || ''}"`,
            `"${student.class || ''}"`,
            `"${student.birthDate || ''}"`,
            `"${student.parent || ''}"`,
            `"${student.parentPhone || ''}"`,
            `"${student.email || ''}"`,
            `"${student.createdAt ? new Date(student.createdAt).toLocaleDateString('az-AZ') : ''}"`
        ];
        csvRows.push(row.join(','));
    });
    
    const csvString = csvRows.join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qubafritl_shagird_hesabati_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    
    addLog('admin', 'Şagird hesabatı yaratdı', 'Hesabat');
    alert('Şagird hesabatı uğurla yaradıldı və endirildi!');
    closeModal('reportOptionsModal');
}

// Digər hesabat funksiyaları da eyni şəkildə...

// Tab idarəetməsi
function showTab(tabId) {
    // Tab düymələri
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Tab məzmunu
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
}

// Settings tab idarəetməsi
function showSettingsTab(tabId) {
    document.querySelectorAll('.settings-tabs .tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    document.querySelectorAll('.settings-content').forEach(content => content.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
}

// Modal idarəetməsi
function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
    
    // Özəl modalları sil
    const customModals = ['editAssignmentModal', 'reportOptionsModal'];
    if (customModals.includes(modalId)) {
        const modalElement = document.getElementById(modalId);
        if (modalElement) {
            modalElement.remove();
        }
    }
    
    // Formları təmizlə
    if (modalId === 'addUserModal') {
        document.getElementById('addUserForm').reset();
        document.getElementById('newUsername').readOnly = false;
        const saveBtn = document.querySelector('#addUserModal .btn-success');
        saveBtn.textContent = 'Yadda saxla';
        saveBtn.onclick = addNewUser;
    } else if (modalId === 'addRoleModal') {
        document.getElementById('addRoleForm').reset();
        document.getElementById('roleCode').readOnly = false;
        const saveBtn = document.querySelector('#addRoleModal .btn-success');
        saveBtn.textContent = 'Yadda saxla';
        saveBtn.onclick = saveNewRole;
    } else if (modalId === 'addClassModal') {
        document.getElementById('addClassForm').reset();
        const saveBtn = document.querySelector('#addClassModal .btn-success');
        saveBtn.textContent = 'Yadda saxla';
        saveBtn.onclick = saveNewClass;
    } else if (modalId === 'addSubjectModal') {
        document.getElementById('addSubjectForm').reset();
        document.getElementById('subjectCode').readOnly = false;
        const saveBtn = document.querySelector('#addSubjectModal .btn-success');
        saveBtn.textContent = 'Yadda saxla';
        saveBtn.onclick = saveNewSubject;
    } else if (modalId === 'addStudentModal') {
        document.getElementById('addStudentForm').reset();
        const saveBtn = document.querySelector('#addStudentModal .btn-success');
        saveBtn.textContent = 'Yadda saxla';
        saveBtn.onclick = saveNewStudent;
    } else if (modalId === 'addAcademicYearModal') {
        document.getElementById('addAcademicYearForm').reset();
        const saveBtn = document.querySelector('#addAcademicYearModal .btn-success');
        saveBtn.textContent = 'Yadda saxla';
        saveBtn.onclick = saveNewAcademicYear;
    }
}

// Log əlavə et
function addLog(user, action, details) {
    const logs = JSON.parse(localStorage.getItem('qubafritl_logs')) || [];
    const now = new Date();
    const dateStr = now.toLocaleDateString('az-AZ') + ' ' + now.toLocaleTimeString('az-AZ');
    
    const newLog = {
        id: logs.length + 1,
        date: dateStr,
        user,
        action,
        ip: '192.168.1.' + Math.floor(Math.random() * 255),
        details
    };
    
    logs.unshift(newLog);
    if (logs.length > 1000) logs.length = 1000;
    
    localStorage.setItem('qubafritl_logs', JSON.stringify(logs));
    
    // Dashboard-u yenilə
    if (document.getElementById('dashboard').classList.contains('active')) {
        loadRecentActivities();
    }
}

// Səhifə yükləndikdə
window.onload = function() {
    // Demo admin hesabını yoxla/yarat
    checkAndCreateDemoAdmin();
    
    if (checkUser()) {
        // Saatı yenilə
        updateTime();
        setInterval(updateTime, 1000);
        
        // Menu quraşdır
        setupMenu();
        
        // Dashboard-u yüklə
        loadDashboard();
        
        // İlkin məlumatları yüklə
        loadUsers();
        loadRoles();
        loadClassStructure();
        loadStudents();
        loadAcademicYear();
        loadSystemLogs();
        loadSettings();
        
        // Giriş logu əlavə et
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser) {
            addLog(currentUser.username, 'Admin panelinə giriş etdi', 'Giriş');
        }
    }
};