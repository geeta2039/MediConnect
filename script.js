// Application Data Storage
const appData = {
    currentUser: null,
    users: {
        doctors: [
            {
                id: "DOC001",
                name: "Dr. Sarah Johnson",
                email: "doctor@example.com",
                password: "doctor123",
                age: 45,
                phone: "+1-555-0101",
                specialization: "Cardiology",
                patients: ["P001", "P002"]
            }
        ],
        patients: [
            {
                id: "P001",
                name: "John Doe",
                email: "patient@example.com",
                password: "patient123",
                age: 65,
                phone: "+1-555-1001",
                doctorId: "DOC001",
                pillboxId: "PB001",
                address: "123 Main St, Anytown, USA"
            }
        ]
    },
    medications: [
        {
            id: "MED001",
            patientId: "P001",
            name: "Lisinopril",
            dosage: "10mg",
            time: "08:00",
            frequency: "once",
            compartment: 1,
            doctorId: "DOC001"
        },
        {
            id: "MED002",
            patientId: "P001",
            name: "Metformin",
            dosage: "500mg",
            time: "12:00",
            frequency: "twice",
            compartment: 2,
            doctorId: "DOC001"
        }
    ],
    reminders: [
        {
            id: "REM001",
            patientId: "P001",
            medicationId: "MED001",
            time: "08:00",
            status: "pending",
            createdAt: new Date().toISOString().split('T')[0]
        }
    ],
    activities: [
        {
            id: "ACT001",
            type: "medication",
            patientId: "P001",
            message: "John Doe missed his Metformin dose at 12:00",
            time: new Date().toISOString(),
            doctorId: "DOC001"
        },
        {
            id: "ACT002",
            type: "reminder",
            patientId: "P001",
            message: "Medication reminder set for Lisinopril",
            time: new Date().toISOString(),
            doctorId: "DOC001"
        }
    ]
};

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const registerScreen = document.getElementById('registerScreen');
const appScreen = document.getElementById('appScreen');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const authTabs = document.querySelectorAll('.auth-tab');
const showRegisterLink = document.getElementById('showRegister');
const showLoginLink = document.getElementById('showLogin');
const logoutBtn = document.getElementById('logoutBtn');
const dashboardContent = document.getElementById('dashboardContent');

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    console.log('App initialized');
    initializeAuth();
    setupEventListeners();
    setupModalHandlers();
});

// Initialize Authentication System
function initializeAuth() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            appData.currentUser = JSON.parse(savedUser);
            showAppScreen();
        } catch (e) {
            console.error('Error parsing saved user:', e);
            showLoginScreen();
        }
    } else {
        showLoginScreen();
    }
}

// Setup Event Listeners
function setupEventListeners() {
    console.log('Setting up event listeners');
    
    // Auth tab switching
    authTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const authType = this.getAttribute('data-auth-type');
            console.log('Switching to:', authType);
            switchAuthTab(authType);
        });
    });

    // Form submissions
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegistration);

    // Navigation links
    showRegisterLink.addEventListener('click', function(e) {
        e.preventDefault();
        showRegisterScreen();
    });
    
    showLoginLink.addEventListener('click', function(e) {
        e.preventDefault();
        showLoginScreen();
    });

    // Logout
    logoutBtn.addEventListener('click', handleLogout);
}

// Setup Modal Handlers
function setupModalHandlers() {
    const modal = document.getElementById('reminderModal');
    const closeBtn = document.querySelector('.close');
    const snoozeBtn = document.getElementById('snoozeReminder');
    const confirmBtn = document.getElementById('confirmReminder');

    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            modal.style.display = 'none';
        });
    }

    if (snoozeBtn) {
        snoozeBtn.addEventListener('click', function() {
            modal.style.display = 'none';
            showNotification('Reminder snoozed for 10 minutes', 'info');
        });
    }

    if (confirmBtn) {
        confirmBtn.addEventListener('click', function() {
            modal.style.display = 'none';
            showNotification('Medication marked as taken!', 'success');
        });
    }

    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Switch between login/register tabs
function switchAuthTab(authType) {
    authTabs.forEach(tab => {
        tab.classList.remove('active');
        if (tab.getAttribute('data-auth-type') === authType) {
            tab.classList.add('active');
        }
    });

    const doctorIdGroup = document.getElementById('doctorIdGroup');
    if (authType === 'patient') {
        doctorIdGroup.style.display = 'block';
    } else {
        doctorIdGroup.style.display = 'none';
    }
}

// Show Login Screen
function showLoginScreen() {
    console.log('Showing login screen');
    loginScreen.classList.add('active');
    registerScreen.classList.remove('active');
    appScreen.classList.remove('active');
    loginForm.reset();
}

// Show Register Screen
function showRegisterScreen() {
    console.log('Showing register screen');
    loginScreen.classList.remove('active');
    registerScreen.classList.add('active');
    appScreen.classList.remove('active');
    registerForm.reset();
}

// Show Main Application
function showAppScreen() {
    console.log('Showing app screen for user:', appData.currentUser);
    loginScreen.classList.remove('active');
    registerScreen.classList.remove('active');
    appScreen.classList.add('active');
    
    updateUIForUser();
    loadDashboard();
    setupNavigation();
}

// Handle Login
function handleLogin(e) {
    e.preventDefault();
    console.log('Login attempt');
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const authType = document.querySelector('.auth-tab.active').getAttribute('data-auth-type');

    let user = null;

    if (authType === 'doctor') {
        user = appData.users.doctors.find(d => d.email === email && d.password === password);
    } else {
        user = appData.users.patients.find(p => p.email === email && p.password === password);
    }

    if (user) {
        appData.currentUser = {
            ...user,
            type: authType
        };
        
        localStorage.setItem('currentUser', JSON.stringify(appData.currentUser));
        
        showAppScreen();
        showNotification('Login successful!', 'success');
    } else {
        showNotification('Invalid email or password', 'error');
    }
}

// Handle Registration
function handleRegistration(e) {
    e.preventDefault();
    console.log('Registration attempt');
    
    const authType = document.querySelector('.auth-tab.active').getAttribute('data-auth-type');
    const name = document.getElementById('regName').value;
    const age = document.getElementById('regAge').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const phone = document.getElementById('regPhone').value;
    const doctorId = document.getElementById('regDoctorId').value;

    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }

    if (authType === 'patient' && !doctorId) {
        showNotification('Please enter your Doctor ID', 'error');
        return;
    }

    const emailExists = [...appData.users.doctors, ...appData.users.patients].some(user => user.email === email);
    if (emailExists) {
        showNotification('Email already registered', 'error');
        return;
    }

    if (authType === 'doctor') {
        const newDoctor = {
            id: generateId('DOC'),
            name,
            email,
            password,
            age: parseInt(age),
            phone,
            specialization: 'General Medicine',
            patients: []
        };
        appData.users.doctors.push(newDoctor);
        appData.currentUser = { ...newDoctor, type: 'doctor' };
    } else {
        const doctor = appData.users.doctors.find(d => d.id === doctorId);
        if (!doctor) {
            showNotification('Invalid Doctor ID. Please check with your doctor.', 'error');
            return;
        }

        const newPatient = {
            id: generateId('P'),
            name,
            email,
            password,
            age: parseInt(age),
            phone,
            doctorId,
            pillboxId: generateId('PB'),
            address: ''
        };
        appData.users.patients.push(newPatient);
        doctor.patients.push(newPatient.id);
        appData.currentUser = { ...newPatient, type: 'patient' };
    }

    localStorage.setItem('currentUser', JSON.stringify(appData.currentUser));
    showAppScreen();
    showNotification('Registration successful!', 'success');
}

// Handle Logout
function handleLogout() {
    appData.currentUser = null;
    localStorage.removeItem('currentUser');
    showLoginScreen();
    showNotification('Logged out successfully', 'success');
}

// Generate Unique ID
function generateId(prefix) {
    const randomNum = Math.floor(100 + Math.random() * 900);
    return `${prefix}${randomNum}`;
}

// Setup Navigation
function setupNavigation() {
    console.log('Setting up navigation for:', appData.currentUser);
    
    // Main navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            switchSection(section);
        });
    });

    // Submenu navigation
    document.querySelectorAll('.submenu a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const subsection = this.getAttribute('data-subsection');
            switchSubsection(subsection);
        });
    });
}

// Update UI based on user type
function updateUIForUser() {
    const user = appData.currentUser;
    console.log('Updating UI for user:', user);
    
    if (!user) return;
    
    document.getElementById('userName').textContent = user.name;
    document.getElementById('userRole').textContent = user.type;
    document.getElementById('userInitial').textContent = user.name.charAt(0).toUpperCase();

    if (user.type === 'doctor') {
        document.getElementById('doctorNavItem').style.display = 'block';
        document.getElementById('patientNavItem').style.display = 'none';
    } else {
        document.getElementById('doctorNavItem').style.display = 'none';
        document.getElementById('patientNavItem').style.display = 'block';
    }
    
    document.getElementById('pillboxNavItem').style.display = 'block';
    document.getElementById('voiceNavItem').style.display = 'block';
    document.getElementById('settingsNavItem').style.display = 'block';
}

// Load Dashboard
function loadDashboard() {
    const user = appData.currentUser;
    if (!user) return;

    dashboardContent.innerHTML = `
        <div class="welcome-section">
            <div class="welcome-content">
                <h2>Welcome back, ${user.name}!</h2>
                <p>Smart Pill Box Management System</p>
                <div class="welcome-stats">
                    <div class="welcome-stat">
                        <h3>${user.type === 'doctor' ? appData.users.patients.filter(p => p.doctorId === user.id).length : appData.medications.filter(m => m.patientId === user.id).length}</h3>
                        <p>${user.type === 'doctor' ? 'Patients' : 'Medications'}</p>
                    </div>
                    <div class="welcome-stat">
                        <h3>${user.type === 'doctor' ? appData.medications.filter(m => appData.users.patients.some(p => p.doctorId === user.id && p.id === m.patientId)).length : appData.reminders.filter(r => r.patientId === user.id && r.status === 'pending').length}</h3>
                        <p>${user.type === 'doctor' ? 'Active Meds' : 'Pending Reminders'}</p>
                    </div>
                    <div class="welcome-stat">
                        <h3>${new Date().getDate()}</h3>
                        <p>Today</p>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="quick-actions">
            ${user.type === 'doctor' ? `
                <div class="action-card" onclick="switchSubsection('patient-management')">
                    <i class="fas fa-user-injured"></i>
                    <h3>Manage Patients</h3>
                    <p>View and manage your patients</p>
                    <button class="btn btn-outline">View Patients</button>
                </div>
                <div class="action-card" onclick="switchSubsection('reminder-management')">
                    <i class="fas fa-bell"></i>
                    <h3>Set Reminders</h3>
                    <p>Create medication reminders</p>
                    <button class="btn btn-outline">Set Reminder</button>
                </div>
                <div class="action-card" onclick="switchSubsection('reports')">
                    <i class="fas fa-chart-bar"></i>
                    <h3>View Reports</h3>
                    <p>Check patient adherence</p>
                    <button class="btn btn-outline">View Reports</button>
                </div>
            ` : `
                <div class="action-card" onclick="switchSubsection('my-medications')">
                    <i class="fas fa-pills"></i>
                    <h3>My Medications</h3>
                    <p>View your medication schedule</p>
                    <button class="btn btn-outline">View Meds</button>
                </div>
                <div class="action-card" onclick="switchSubsection('pillbox-view')">
                    <i class="fas fa-cube"></i>
                    <h3>My Pill Box</h3>
                    <p>Check pill box status</p>
                    <button class="btn btn-outline">View Pill Box</button>
                </div>
                <div class="action-card" onclick="switchSubsection('profile')">
                    <i class="fas fa-user"></i>
                    <h3>My Profile</h3>
                    <p>Update your information</p>
                    <button class="btn btn-outline">View Profile</button>
                </div>
            `}
        </div>
        
        <div class="dashboard-grid">
            <div class="recent-activity">
                <h3>Recent Activity</h3>
                <div id="recentActivityList">
                    ${getRecentActivity()}
                </div>
            </div>
            <div class="card">
                <div class="card-header">
                    <h3>Quick Stats</h3>
                </div>
                <div class="card-body">
                    <div class="info-item">
                        <label>Account Type:</label>
                        <span>${user.type.charAt(0).toUpperCase() + user.type.slice(1)}</span>
                    </div>
                    <div class="info-item">
                        <label>Member Since:</label>
                        <span>${new Date().toLocaleDateString()}</span>
                    </div>
                    <div class="info-item">
                        <label>Last Login:</label>
                        <span>Just now</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Get Recent Activity
function getRecentActivity() {
    const user = appData.currentUser;
    let activities = [];
    
    if (user.type === 'doctor') {
        activities = appData.activities.filter(a => a.doctorId === user.id);
    } else {
        activities = appData.activities.filter(a => a.patientId === user.id);
    }
    
    if (activities.length === 0) {
        return '<div class="empty-state"><p>No recent activity</p></div>';
    }
    
    return activities.slice(0, 5).map(activity => `
        <div class="activity-item">
            <div class="activity-icon">
                <i class="fas fa-${activity.type === 'medication' ? 'pills' : 'bell'}"></i>
            </div>
            <div class="activity-content">
                <h4>${activity.message}</h4>
                <p>${new Date(activity.time).toLocaleString()}</p>
            </div>
        </div>
    `).join('');
}

// Switch Main Section
function switchSection(section) {
    console.log('Switching to section:', section);
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    const activeLink = document.querySelector(`[data-section="${section}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }

    if (section === 'doctor' || section === 'patient') {
        loadDashboard();
    } else {
        loadGenericSection(section);
    }
}

// Switch Subsection
function switchSubsection(subsection) {
    console.log('Switching to subsection:', subsection);
    
    document.querySelectorAll('.submenu a').forEach(link => {
        link.classList.remove('active');
    });
    
    const activeSubLink = document.querySelector(`[data-subsection="${subsection}"]`);
    if (activeSubLink) {
        activeSubLink.classList.add('active');
    }

    loadSubsectionContent(subsection);
}

// Load Subsection Content
function loadSubsectionContent(subsection) {
    const user = appData.currentUser;
    
    switch(subsection) {
        case 'patient-management':
            loadPatientManagement();
            break;
        case 'my-medications':
            loadPatientMedications();
            break;
        case 'reminder-view':
            loadPatientReminders();
            break;
        case 'profile':
            loadPatientProfile();
            break;
        case 'pillbox-view':
            loadPillBoxView();
            break;
        default:
            loadGenericSubsection(subsection);
    }
}

// Load Patient Management (Doctor)
function loadPatientManagement() {
    const doctor = appData.currentUser;
    const patients = appData.users.patients.filter(p => p.doctorId === doctor.id);
    
    dashboardContent.innerHTML = `
        <div class="section-header">
            <h2>Patient Management</h2>
            <button class="btn btn-primary" onclick="showAddPatientForm()">
                <i class="fas fa-plus"></i> Add New Patient
            </button>
        </div>

        <div class="stats-cards">
            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-user-injured"></i>
                </div>
                <div class="stat-info">
                    <h3>${patients.length}</h3>
                    <p>Total Patients</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-pills"></i>
                </div>
                <div class="stat-info">
                    <h3>${appData.medications.filter(m => patients.some(p => p.id === m.patientId)).length}</h3>
                    <p>Active Medications</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-bell"></i>
                </div>
                <div class="stat-info">
                    <h3>${appData.reminders.filter(r => r.status === 'pending' && patients.some(p => p.id === r.patientId)).length}</h3>
                    <p>Pending Reminders</p>
                </div>
            </div>
        </div>

        <div class="card">
            <div class="card-header">
                <h3>My Patients</h3>
                <div class="search-box">
                    <input type="text" id="patientSearch" placeholder="Search patients...">
                    <i class="fas fa-search"></i>
                </div>
            </div>
            <div class="card-body">
                <div class="table-responsive">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Patient ID</th>
                                <th>Name</th>
                                <th>Age</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Pill Box ID</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="patientsTableBody">
                            ${patients.map(patient => `
                                <tr>
                                    <td>${patient.id}</td>
                                    <td>${patient.name}</td>
                                    <td>${patient.age}</td>
                                    <td>${patient.email}</td>
                                    <td>${patient.phone}</td>
                                    <td>${patient.pillboxId}</td>
                                    <td>
                                        <button class="btn btn-outline btn-sm" onclick="viewPatientDetails('${patient.id}')">View</button>
                                        <button class="btn btn-outline btn-sm" onclick="setReminderForPatient('${patient.id}')">Set Reminder</button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

// Load Patient Medications
function loadPatientMedications() {
    const patient = appData.currentUser;
    const medications = appData.medications.filter(m => m.patientId === patient.id);
    
    dashboardContent.innerHTML = `
        <div class="section-header">
            <h2>My Medications</h2>
        </div>

        <div class="pillbox-visualization">
            <h3>My Pill Box</h3>
            <div class="pillbox-container">
                <div class="pillbox">
                    ${[1, 2, 3, 4].map(comp => {
                        const compMeds = medications.filter(m => m.compartment === comp);
                        return `
                            <div class="compartment" data-compartment="${comp}">
                                <div class="compartment-header">Compartment ${comp}</div>
                                <div class="compartment-content">
                                    ${compMeds.length > 0 ? compMeds.map(med => `
                                        <div class="medicine-item">
                                            <div class="medicine-name">${med.name}</div>
                                            <div class="medicine-dosage">${med.dosage}</div>
                                            <div class="medicine-time">⏰ ${med.time}</div>
                                        </div>
                                    `).join('') : '<p class="empty-compartment">No medication</p>'}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>

        <div class="card">
            <div class="card-header">
                <h3>Medication Schedule</h3>
            </div>
            <div class="card-body">
                ${medications.length > 0 ? medications.map(med => `
                    <div class="medicine-item">
                        <div class="medicine-name">${med.name}</div>
                        <div class="medicine-dosage">${med.dosage}</div>
                        <div class="medicine-time">⏰ ${med.time} • ${med.frequency}</div>
                    </div>
                `).join('') : '<p class="empty-state">No medications scheduled</p>'}
            </div>
        </div>
    `;
}

// Load Patient Profile
function loadPatientProfile() {
    const patient = appData.currentUser;
    const doctor = appData.users.doctors.find(d => d.id === patient.doctorId);
    
    dashboardContent.innerHTML = `
        <div class="section-header">
            <h2>My Profile</h2>
        </div>

        <div class="content-grid">
            <div class="card">
                <div class="card-header">
                    <h3>Personal Information</h3>
                </div>
                <div class="card-body">
                    <div class="info-item">
                        <label>Patient ID:</label>
                        <span>${patient.id}</span>
                    </div>
                    <div class="info-item">
                        <label>Name:</label>
                        <span>${patient.name}</span>
                    </div>
                    <div class="info-item">
                        <label>Age:</label>
                        <span>${patient.age}</span>
                    </div>
                    <div class="info-item">
                        <label>Email:</label>
                        <span>${patient.email}</span>
                    </div>
                    <div class="info-item">
                        <label>Phone:</label>
                        <span>${patient.phone}</span>
                    </div>
                    <div class="info-item">
                        <label>Pill Box ID:</label>
                        <span>${patient.pillboxId}</span>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <h3>Assigned Doctor</h3>
                </div>
                <div class="card-body">
                    ${doctor ? `
                        <div class="info-item">
                            <label>Doctor Name:</label>
                            <span>${doctor.name}</span>
                        </div>
                        <div class="info-item">
                            <label>Doctor ID:</label>
                            <span>${doctor.id}</span>
                        </div>
                        <div class="info-item">
                            <label>Specialization:</label>
                            <span>${doctor.specialization}</span>
                        </div>
                        <div class="info-item">
                            <label>Email:</label>
                            <span>${doctor.email}</span>
                        </div>
                        <div class="info-item">
                            <label>Phone:</label>
                            <span>${doctor.phone}</span>
                        </div>
                    ` : '<p class="empty-state">No doctor assigned</p>'}
                </div>
            </div>
        </div>
    `;
}

// Load Patient Reminders
function loadPatientReminders() {
    const patient = appData.currentUser;
    const reminders = appData.reminders.filter(r => r.patientId === patient.id && r.status === 'pending');
    
    dashboardContent.innerHTML = `
        <div class="section-header">
            <h2>My Reminders</h2>
        </div>

        <div class="card">
            <div class="card-header">
                <h3>Today's Schedule</h3>
            </div>
            <div class="card-body">
                ${reminders.length > 0 ? reminders.map(reminder => {
                    const medication = appData.medications.find(m => m.id === reminder.medicationId);
                    return `
                        <div class="medicine-item">
                            <div class="medicine-name">${medication?.name || 'Unknown Medication'}</div>
                            <div class="medicine-dosage">${medication?.dosage || ''}</div>
                            <div class="medicine-time">⏰ ${reminder.time}</div>
                            <div class="reminder-actions" style="margin-top: 10px;">
                                <button class="btn btn-success btn-sm" onclick="confirmDose('${reminder.id}')">
                                    <i class="fas fa-check"></i> Mark as Taken
                                </button>
                            </div>
                        </div>
                    `;
                }).join('') : '<p class="empty-state">No reminders for today</p>'}
            </div>
        </div>
    `;
}

// Load Pill Box View
function loadPillBoxView() {
    dashboardContent.innerHTML = `
        <div class="section-header">
            <h2>Pill Box Management</h2>
        </div>

        <div class="pillbox-visualization">
            <h3>Smart Pill Box</h3>
            <div class="pillbox-container">
                <div class="pillbox">
                    ${[1, 2, 3, 4].map(comp => `
                        <div class="compartment" data-compartment="${comp}">
                            <div class="compartment-header">Compartment ${comp}</div>
                            <div class="compartment-content">
                                <p class="empty-compartment">Ready for medication</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <div class="content-grid">
            <div class="card">
                <div class="card-header">
                    <h3>Pill Box Status</h3>
                </div>
                <div class="card-body">
                    <div class="info-item">
                        <label>Status:</label>
                        <span class="status-active">Online</span>
                    </div>
                    <div class="info-item">
                        <label>Battery Level:</label>
                        <span>85%</span>
                    </div>
                    <div class="info-item">
                        <label>Last Sync:</label>
                        <span>${new Date().toLocaleString()}</span>
                    </div>
                    <div class="info-item">
                        <label>Compartments:</label>
                        <span>4/4 Active</span>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <h3>Quick Actions</h3>
                </div>
                <div class="card-body">
                    <button class="btn btn-primary btn-block" style="margin-bottom: 10px;">
                        <i class="fas fa-sync"></i> Sync Now
                    </button>
                    <button class="btn btn-outline btn-block" style="margin-bottom: 10px;">
                        <i class="fas fa-bell"></i> Test Reminder
                    </button>
                    <button class="btn btn-outline btn-block">
                        <i class="fas fa-cog"></i> Settings
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Helper Functions
function viewPatientDetails(patientId) {
    const patient = appData.users.patients.find(p => p.id === patientId);
    const medications = appData.medications.filter(m => m.patientId === patientId);
    
    let details = `Patient Details:\n\n`;
    details += `ID: ${patient.id}\n`;
    details += `Name: ${patient.name}\n`;
    details += `Age: ${patient.age}\n`;
    details += `Email: ${patient.email}\n`;
    details += `Phone: ${patient.phone}\n`;
    details += `Pill Box ID: ${patient.pillboxId}\n\n`;
    details += `Current Medications:\n`;
    
    medications.forEach(med => {
        details += `• ${med.name} (${med.dosage}) - ${med.time}\n`;
    });
    
    alert(details);
}

function setReminderForPatient(patientId) {
    switchSubsection('reminder-management');
    // In a real app, this would pre-fill the patient in the reminder form
    showNotification(`Ready to set reminder for patient ${patientId}`, 'info');
}

function showAddPatientForm() {
    alert('Add Patient feature would open a form here');
}

function confirmDose(reminderId) {
    const reminder = appData.reminders.find(r => r.id === reminderId);
    if (reminder) {
        reminder.status = 'taken';
        showNotification('Medication marked as taken!', 'success');
        loadPatientReminders();
    }
}

function loadGenericSection(section) {
    dashboardContent.innerHTML = `
        <div class="section-header">
            <h2>${section.charAt(0).toUpperCase() + section.slice(1)}</h2>
        </div>
        <div class="card">
            <div class="card-body">
                <div class="empty-state">
                    <i class="fas fa-cogs"></i>
                    <h3>Feature Coming Soon</h3>
                    <p>The ${section} section is under development.</p>
                </div>
            </div>
        </div>
    `;
}

function loadGenericSubsection(subsection) {
    dashboardContent.innerHTML = `
        <div class="section-header">
            <h2>${subsection.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}</h2>
        </div>
        <div class="card">
            <div class="card-body">
                <div class="empty-state">
                    <i class="fas fa-cogs"></i>
                    <h3>Feature Coming Soon</h3>
                    <p>The ${subsection} feature is under development.</p>
                </div>
            </div>
        </div>
    `;
}

// Show Notification
function showNotification(message, type = 'info') {
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notif => notif.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation-triangle' : 'info'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 8px;
                color: white;
                z-index: 10000;
                animation: slideInRight 0.3s ease;
                max-width: 300px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }
            .notification-success { background: var(--success); }
            .notification-error { background: var(--danger); }
            .notification-info { background: var(--primary); }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

// Simulate reminder for demo
setTimeout(() => {
    if (appData.currentUser && appData.currentUser.type === 'patient') {
        const modal = document.getElementById('reminderModal');
        const reminderDetails = document.getElementById('reminderDetails');
        if (modal && reminderDetails) {
            const medication = appData.medications.find(m => m.patientId === appData.currentUser.id);
            if (medication) {
                reminderDetails.textContent = `Time to take ${medication.name} (${medication.dosage})`;
                modal.style.display = 'block';
            }
        }
    }
}, 5000);

// Test credentials log
console.log('=== TEST CREDENTIALS ===');
console.log('DOCTOR: email: doctor@example.com, password: doctor123');
console.log('PATIENT: email: patient@example.com, password: patient123');
console.log('=======================');








// update code when integration with Backend
// server.js (Node.js/Express backend)
// const express = require('express');
// const cors = require('cors');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');

// const app = express();
// const PORT = 3000;
// const JWT_SECRET = 'your-secret-key';

// app.use(cors());
// app.use(express.json());

// // Mock database (replace with real database)
// let users = [
//     {
//         id: "DOC001",
//         name: "Dr. Sarah Johnson",
//         email: "doctor@example.com",
//         password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
//         age: 45,
//         phone: "+1-555-0101",
//         specialization: "Cardiology",
//         userType: "doctor"
//     }
// ];

// let patients = [];
// let medications = [];
// let reminders = [];
// let activities = [];

// // Authentication middleware
// const authenticateToken = (req, res, next) => {
//     const authHeader = req.headers['authorization'];
//     const token = authHeader && authHeader.split(' ')[1];

//     if (!token) {
//         return res.status(401).json({ error: 'Access token required' });
//     }

//     jwt.verify(token, JWT_SECRET, (err, user) => {
//         if (err) {
//             return res.status(403).json({ error: 'Invalid token' });
//         }
//         req.user = user;
//         next();
//     });
// };

// // Auth routes
// app.post('/api/auth/login', async (req, res) => {
//     const { email, password, userType } = req.body;
    
//     const user = users.find(u => u.email === email && u.userType === userType);
//     if (!user) {
//         return res.status(401).json({ error: 'Invalid credentials' });
//     }

//     // In real app, compare hashed passwords
//     if (password !== 'password') { // Replace with bcrypt.compare
//         return res.status(401).json({ error: 'Invalid credentials' });
//     }

//     const token = jwt.sign(
//         { id: user.id, email: user.email, userType: user.userType },
//         JWT_SECRET,
//         { expiresIn: '24h' }
//     );

//     res.json({ 
//         token, 
//         user: { 
//             id: user.id, 
//             name: user.name, 
//             email: user.email, 
//             age: user.age, 
//             phone: user.phone,
//             specialization: user.specialization,
//             userType: user.userType
//         } 
//     });
// });

// app.post('/api/auth/register', async (req, res) => {
//     const { name, email, password, age, phone, userType, doctorId } = req.body;
    
//     // Check if user already exists
//     if (users.find(u => u.email === email)) {
//         return res.status(400).json({ error: 'User already exists' });
//     }

//     const hashedPassword = await bcrypt.hash(password, 10);
//     const newUser = {
//         id: userType === 'doctor' ? 'DOC' + Date.now() : 'P' + Date.now(),
//         name,
//         email,
//         password: hashedPassword,
//         age,
//         phone,
//         userType,
//         specialization: userType === 'doctor' ? 'General Medicine' : undefined,
//         doctorId: userType === 'patient' ? doctorId : undefined
//     };

//     users.push(newUser);

//     const token = jwt.sign(
//         { id: newUser.id, email: newUser.email, userType: newUser.userType },
//         JWT_SECRET,
//         { expiresIn: '24h' }
//     );

//     res.status(201).json({ 
//         token, 
//         user: { 
//             id: newUser.id, 
//             name: newUser.name, 
//             email: newUser.email, 
//             age: newUser.age, 
//             phone: newUser.phone,
//             specialization: newUser.specialization,
//             userType: newUser.userType,
//             doctorId: newUser.doctorId
//         } 
//     });
// });

// // Patient routes
// app.get('/api/patients', authenticateToken, (req, res) => {
//     if (req.user.userType === 'doctor') {
//         const doctorPatients = patients.filter(p => p.doctorId === req.user.id);
//         res.json(doctorPatients);
//     } else {
//         res.status(403).json({ error: 'Access denied' });
//     }
// });

// app.post('/api/patients', authenticateToken, (req, res) => {
//     if (req.user.userType !== 'doctor') {
//         return res.status(403).json({ error: 'Only doctors can create patients' });
//     }

//     const newPatient = {
//         id: 'P' + Date.now(),
//         ...req.body,
//         pillboxId: 'PB' + Date.now(),
//         createdAt: new Date().toISOString()
//     };

//     patients.push(newPatient);
//     res.status(201).json(newPatient);
// });

// // Medication routes
// app.get('/api/medications', authenticateToken, (req, res) => {
//     const { patientId } = req.query;
    
//     let userMeds = medications;
//     if (req.user.userType === 'patient') {
//         userMeds = medications.filter(m => m.patientId === req.user.id);
//     } else if (patientId) {
//         userMeds = medications.filter(m => m.patientId === patientId);
//     }

//     res.json(userMeds);
// });

// app.post('/api/medications', authenticateToken, (req, res) => {
//     const newMedication = {
//         id: 'MED' + Date.now(),
//         ...req.body,
//         createdAt: new Date().toISOString()
//     };

//     medications.push(newMedication);
//     res.status(201).json(newMedication);
// });

// // Add other routes similarly...

// app.listen(PORT, () => {
//     console.log(`Backend server running on http://localhost:${PORT}`);
// });