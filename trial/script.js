// Global variables
let currentUser = null;
let availableRooms = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    checkAuthentication();
});

function initializeApp() {
    // Mobile menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }

    // Form submissions
    setupFormHandlers();
    
    // Initialize charts if on admin dashboard
    if (document.getElementById('occupancyChart')) {
        initializeCharts();
    }
    
    // Load sample data
    loadSampleData();
}

function setupFormHandlers() {
    // Student login form
    const studentLoginForm = document.getElementById('studentLoginForm');
    if (studentLoginForm) {
        studentLoginForm.addEventListener('submit', handleStudentLogin);
    }

    // Admin login form
    const adminLoginForm = document.getElementById('adminLoginForm');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', handleAdminLogin);
    }

    // Student registration form
    const studentRegisterForm = document.getElementById('studentRegisterForm');
    if (studentRegisterForm) {
        studentRegisterForm.addEventListener('submit', handleStudentRegistration);
    }

    // Room booking form
    const roomBookingForm = document.getElementById('roomBookingForm');
    if (roomBookingForm) {
        roomBookingForm.addEventListener('submit', handleRoomBooking);
    }

    // Payment form
    const paymentForm = document.getElementById('paymentForm');
    if (paymentForm) {
        paymentForm.addEventListener('submit', handlePayment);
    }

    // Complaint form
    const complaintForm = document.getElementById('complaintForm');
    if (complaintForm) {
        complaintForm.addEventListener('submit', handleComplaintSubmission);
    }

    // Profile form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }

    // Password form
    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', handlePasswordChange);
    }

    // Add room form
    const addRoomForm = document.getElementById('addRoomForm');
    if (addRoomForm) {
        addRoomForm.addEventListener('submit', handleAddRoom);
    }
}

// Authentication handlers
async function handleStudentLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');

    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    try {
        const response = await fetch('/api/auth/student/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            showNotification('Login successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'student-dashboard.html';
            }, 1500);
        } else {
            showNotification(data.error || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

async function handleAdminLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');

    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    try {
        const response = await fetch('/api/auth/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            showNotification('Admin login successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'admin-dashboard.html';
            }, 1500);
        } else {
            showNotification(data.error || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

async function handleStudentRegistration(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');

    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }

    const registrationData = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        course: formData.get('course'),
        studentId: formData.get('studentId'),
        password: password,
        confirmPassword: confirmPassword
    };

    try {
        const response = await fetch('/api/auth/student/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(registrationData)
        });

        const data = await response.json();

        if (response.ok) {
            showNotification('Registration successful! Please login.', 'success');
            setTimeout(() => {
                window.location.href = 'student-login.html';
            }, 2000);
        } else {
            showNotification(data.error || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

// Room booking functionality
function handleRoomBooking(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const roomType = formData.get('roomType');
    
    if (!roomType) {
        showNotification('Please select a room type', 'error');
        return;
    }

    // Search available rooms
    searchAvailableRooms(roomType);
}

async function searchAvailableRooms(roomType) {
    try {
        const response = await fetch(`/api/rooms/available?type=${roomType}`);
        const rooms = await response.json();

        if (response.ok) {
            displayAvailableRooms(rooms);
            showNotification(`Found ${rooms.length} available rooms`, 'success');
        } else {
            showNotification('Failed to fetch rooms', 'error');
        }
    } catch (error) {
        console.error('Search rooms error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

function generateMockRooms(roomType) {
    const rooms = [];
    const roomTypes = {
        'single': { price: 500, capacity: 1 },
        'double': { price: 350, capacity: 2 },
        'triple': { price: 250, capacity: 3 }
    };

    for (let i = 1; i <= 5; i++) {
        rooms.push({
            id: i,
            number: `Room ${200 + i}`,
            type: roomType,
            floor: Math.floor(Math.random() * 3) + 1,
            price: roomTypes[roomType].price,
            capacity: roomTypes[roomType].capacity,
            available: true
        });
    }

    return rooms;
}

function displayAvailableRooms(rooms) {
    const container = document.getElementById('availableRooms');
    if (!container) return;

    container.innerHTML = rooms.map(room => `
        <div class="room-card available">
            <div class="room-number">${room.room_number}</div>
            <div class="room-type">${room.type.charAt(0).toUpperCase() + room.type.slice(1)} Room</div>
            <div class="room-floor">Floor ${room.floor}</div>
            <div class="room-price">$${room.monthly_rent}/month</div>
            <div class="room-capacity">Capacity: ${room.capacity}</div>
            <button class="btn btn-primary" onclick="bookRoom(${room.room_id})">
                <i class="fas fa-book"></i> Book Room
            </button>
        </div>
    `).join('');
}

async function bookRoom(roomId) {
    if (!confirm('Are you sure you want to book this room?')) {
        return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please login to book a room', 'error');
        return;
    }

    try {
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ roomId })
        });

        const data = await response.json();

        if (response.ok) {
            showNotification('Room booking request submitted! Waiting for admin approval.', 'success');
        } else {
            showNotification(data.error || 'Failed to book room', 'error');
        }
    } catch (error) {
        console.error('Book room error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

// Payment functionality
function handlePayment(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const amount = formData.get('paymentAmount');
    const method = formData.get('paymentMethod');

    if (!method) {
        showNotification('Please select a payment method', 'error');
        return;
    }

    // Simulate payment processing
    showNotification('Processing payment...', 'info');
    
    setTimeout(() => {
        showNotification(`Payment of $${amount} successful!`, 'success');
        // In a real app, this would integrate with a payment gateway
    }, 2000);
}

// Complaint functionality
async function handleComplaintSubmission(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please login to submit a complaint', 'error');
        return;
    }

    const complaintData = {
        type: formData.get('complaintType'),
        subject: formData.get('complaintSubject'),
        description: formData.get('complaintDescription'),
        priority: formData.get('priority')
    };

    try {
        const response = await fetch('/api/complaints', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(complaintData)
        });

        const data = await response.json();

        if (response.ok) {
            showNotification('Complaint submitted successfully! You will receive updates via email.', 'success');
            e.target.reset();
        } else {
            showNotification(data.error || 'Failed to submit complaint', 'error');
        }
    } catch (error) {
        console.error('Submit complaint error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

// Profile management
function handleProfileUpdate(e) {
    e.preventDefault();
    showNotification('Profile updated successfully!', 'success');
}

function handlePasswordChange(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newPassword = formData.get('newPassword');
    const confirmPassword = formData.get('confirmNewPassword');

    if (newPassword !== confirmPassword) {
        showNotification('New passwords do not match', 'error');
        return;
    }

    showNotification('Password changed successfully!', 'success');
    e.target.reset();
}

// Room management
function handleAddRoom(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    showNotification('Room added successfully!', 'success');
    e.target.reset();
}

// Admin functions
async function approveBooking(bookingId) {
    if (!confirm('Are you sure you want to approve this booking?')) {
        return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please login to perform this action', 'error');
        return;
    }

    try {
        const response = await fetch(`/api/admin/bookings/${bookingId}/approve`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            showNotification('Booking approved successfully!', 'success');
            // Reload admin data
            loadAdminData();
        } else {
            showNotification(data.error || 'Failed to approve booking', 'error');
        }
    } catch (error) {
        console.error('Approve booking error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

async function rejectBooking(bookingId) {
    if (!confirm('Are you sure you want to reject this booking?')) {
        return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please login to perform this action', 'error');
        return;
    }

    try {
        const response = await fetch(`/api/admin/bookings/${bookingId}/reject`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            showNotification('Booking rejected', 'info');
            // Reload admin data
            loadAdminData();
        } else {
            showNotification(data.error || 'Failed to reject booking', 'error');
        }
    } catch (error) {
        console.error('Reject booking error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

function filterComplaints(status) {
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // In a real app, this would filter the complaints table
    showNotification(`Filtering complaints by: ${status}`, 'info');
}

// Tab functionality
function openTab(evt, tabName) {
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => content.classList.remove('active'));

    // Remove active class from all tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(button => button.classList.remove('active'));

    // Show the selected tab content
    document.getElementById(tabName).classList.add('active');
    evt.currentTarget.classList.add('active');
}

// Chart initialization
function initializeCharts() {
    // Room Occupancy Chart
    const occupancyCtx = document.getElementById('occupancyChart');
    if (occupancyCtx) {
        new Chart(occupancyCtx, {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Occupancy Rate (%)',
                    data: [75, 82, 78, 85, 87, 90],
                    backgroundColor: 'rgba(52, 152, 219, 0.8)',
                    borderColor: 'rgba(52, 152, 219, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
    }

    // Fee Collection Chart
    const feeCtx = document.getElementById('feeChart');
    if (feeCtx) {
        new Chart(feeCtx, {
            type: 'doughnut',
            data: {
                labels: ['Paid', 'Pending', 'Overdue'],
                datasets: [{
                    data: [70, 25, 5],
                    backgroundColor: [
                        'rgba(39, 174, 96, 0.8)',
                        'rgba(241, 196, 15, 0.8)',
                        'rgba(231, 76, 60, 0.8)'
                    ]
                }]
            },
            options: {
                responsive: true
            }
        });
    }

    // Complaint Trends Chart
    const complaintCtx = document.getElementById('complaintChart');
    if (complaintCtx) {
        new Chart(complaintCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Complaints',
                    data: [12, 19, 15, 25, 22, 18],
                    borderColor: 'rgba(231, 76, 60, 1)',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

// Utility functions
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${getNotificationIcon(type)}"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;

    // Add styles if not already added
    if (!document.getElementById('notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 5px;
                color: white;
                font-weight: 500;
                z-index: 10000;
                display: flex;
                align-items: center;
                gap: 10px;
                min-width: 300px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                animation: slideIn 0.3s ease;
            }
            .notification-success { background: #27ae60; }
            .notification-error { background: #e74c3c; }
            .notification-info { background: #3498db; }
            .notification-warning { background: #f39c12; }
            .notification button {
                background: none;
                border: none;
                color: white;
                font-size: 18px;
                cursor: pointer;
                margin-left: auto;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }

    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'info': 'info-circle',
        'warning': 'exclamation-triangle'
    };
    return icons[type] || 'info-circle';
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear stored authentication data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        currentUser = null;
        
        showNotification('Logged out successfully', 'info');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

// Authentication check
function checkAuthentication() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
        currentUser = JSON.parse(user);
        updateUserInterface();
    }
}

// Update user interface based on authentication
function updateUserInterface() {
    if (currentUser) {
        // Update user name in dashboard
        const userNameElements = document.querySelectorAll('.user-name');
        userNameElements.forEach(element => {
            element.textContent = currentUser.name;
        });
        
        // Load user-specific data
        loadUserData();
    }
}

// Load user-specific data
async function loadUserData() {
    if (!currentUser) return;

    try {
        // Load student bookings if on student dashboard
        if (currentUser.role === 'student' && document.getElementById('roomBooking')) {
            await loadStudentBookings();
        }
        
        // Load admin data if on admin dashboard
        if (currentUser.role === 'admin' && document.getElementById('bookings')) {
            await loadAdminData();
        }
    } catch (error) {
        console.error('Error loading user data:', error);
    }
}

// Load student bookings
async function loadStudentBookings() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const response = await fetch(`/api/bookings/student/${currentUser.id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const bookings = await response.json();
            // Update booking history table
            updateBookingHistory(bookings);
        }
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

// Update booking history table
function updateBookingHistory(bookings) {
    const tbody = document.querySelector('#roomBooking .data-table tbody');
    if (!tbody) return;

    tbody.innerHTML = bookings.map(booking => `
        <tr>
            <td>${booking.room_number}</td>
            <td>${booking.type.charAt(0).toUpperCase() + booking.type.slice(1)}</td>
            <td><span class="status-${booking.status}">${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</span></td>
            <td>${new Date(booking.created_at).toLocaleDateString()}</td>
            <td>
                <button class="btn-small btn-info">View</button>
            </td>
        </tr>
    `).join('');
}

// Load admin data
async function loadAdminData() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        // Load admin stats
        const statsResponse = await fetch('/api/admin/stats', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (statsResponse.ok) {
            const stats = await statsResponse.json();
            updateAdminStats(stats);
        }

        // Load bookings
        const bookingsResponse = await fetch('/api/admin/bookings', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (bookingsResponse.ok) {
            const bookings = await bookingsResponse.json();
            updateAdminBookings(bookings);
        }
    } catch (error) {
        console.error('Error loading admin data:', error);
    }
}

// Update admin statistics
function updateAdminStats(stats) {
    const statElements = {
        totalStudents: document.querySelector('.stat-number'),
        roomOccupancy: document.querySelector('.stat-number'),
        totalRevenue: document.querySelector('.stat-number'),
        openComplaints: document.querySelector('.stat-number')
    };

    // Update stats if elements exist
    const statCards = document.querySelectorAll('.dashboard-card');
    statCards.forEach((card, index) => {
        const statNumber = card.querySelector('.stat-number');
        if (statNumber) {
            switch (index) {
                case 0:
                    statNumber.textContent = stats.totalStudents;
                    break;
                case 1:
                    statNumber.textContent = stats.roomOccupancy + '%';
                    break;
                case 2:
                    statNumber.textContent = '$' + stats.totalRevenue;
                    break;
                case 3:
                    statNumber.textContent = stats.openComplaints;
                    break;
            }
        }
    });
}

// Update admin bookings table
function updateAdminBookings(bookings) {
    const tbody = document.querySelector('#bookings .data-table tbody');
    if (!tbody) return;

    tbody.innerHTML = bookings.map(booking => `
        <tr>
            <td>
                <div class="student-info">
                    <strong>${booking.student_name}</strong><br>
                    <small>${booking.student_number}</small>
                </div>
            </td>
            <td>${booking.type.charAt(0).toUpperCase() + booking.type.slice(1)} Room</td>
            <td>${new Date(booking.created_at).toLocaleDateString()}</td>
            <td><span class="status-${booking.status}">${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</span></td>
            <td>
                ${booking.status === 'pending' ? `
                    <button class="btn-small btn-success" onclick="approveBooking(${booking.booking_id})">Approve</button>
                    <button class="btn-small btn-danger" onclick="rejectBooking(${booking.booking_id})">Reject</button>
                ` : ''}
                <button class="btn-small btn-info">View Details</button>
            </td>
        </tr>
    `).join('');
}

// Load sample data
function loadSampleData() {
    // This function would load data from the backend in a real application
    console.log('Loading sample data...');
}

// Search functionality
function setupSearch() {
    const searchInput = document.getElementById('studentSearch');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            // In a real app, this would filter the student table
            console.log('Searching for:', searchTerm);
        });
    }
}

// Initialize search when DOM is loaded
document.addEventListener('DOMContentLoaded', setupSearch);
