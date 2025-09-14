-- Hostel Management System Database Schema
-- Create database
CREATE DATABASE IF NOT EXISTS hostel_management;
USE hostel_management;

-- Students table
CREATE TABLE students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    course VARCHAR(50) NOT NULL,
    student_id_number VARCHAR(20) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Admins table
CREATE TABLE admins (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'admin', 'manager') DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Rooms table
CREATE TABLE rooms (
    room_id INT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(10) UNIQUE NOT NULL,
    type ENUM('single', 'double', 'triple') NOT NULL,
    floor INT NOT NULL,
    capacity INT NOT NULL,
    status ENUM('available', 'occupied', 'maintenance') DEFAULT 'available',
    monthly_rent DECIMAL(10,2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bookings table
CREATE TABLE bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    room_id INT NOT NULL,
    status ENUM('pending', 'approved', 'rejected', 'cancelled') DEFAULT 'pending',
    special_requests TEXT,
    requested_from DATE,
    requested_to DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(room_id) ON DELETE CASCADE
);

-- Fees table
CREATE TABLE fees (
    fee_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    fee_type ENUM('monthly_rent', 'security_deposit', 'maintenance', 'other') DEFAULT 'monthly_rent',
    due_date DATE NOT NULL,
    status ENUM('pending', 'paid', 'overdue') DEFAULT 'pending',
    payment_method VARCHAR(50),
    paid_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);

-- Complaints table
CREATE TABLE complaints (
    complaint_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    type ENUM('maintenance', 'noise', 'cleaning', 'security', 'other') NOT NULL,
    subject VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
    status ENUM('open', 'in_progress', 'resolved', 'closed') DEFAULT 'open',
    admin_response TEXT,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);

-- Notifications table
CREATE TABLE notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    user_type ENUM('student', 'admin') NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('info', 'success', 'warning', 'error') DEFAULT 'info',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payments table (for payment history)
CREATE TABLE payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    fee_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    transaction_id VARCHAR(100),
    status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    payment_gateway VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (fee_id) REFERENCES fees(fee_id) ON DELETE CASCADE
);

-- Room allocations table (for tracking current room assignments)
CREATE TABLE room_allocations (
    allocation_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    room_id INT NOT NULL,
    booking_id INT NOT NULL,
    allocated_from DATE NOT NULL,
    allocated_to DATE,
    status ENUM('active', 'terminated') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(room_id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE
);

-- Insert sample data

-- Insert sample rooms
INSERT INTO rooms (room_number, type, floor, capacity, monthly_rent, description) VALUES
('101', 'single', 1, 1, 500.00, 'Single room with private bathroom'),
('102', 'single', 1, 1, 500.00, 'Single room with shared bathroom'),
('103', 'double', 1, 2, 350.00, 'Double room with shared bathroom'),
('104', 'double', 1, 2, 350.00, 'Double room with private bathroom'),
('105', 'triple', 1, 3, 250.00, 'Triple room with shared bathroom'),
('201', 'single', 2, 1, 500.00, 'Single room with private bathroom'),
('202', 'single', 2, 1, 500.00, 'Single room with shared bathroom'),
('203', 'double', 2, 2, 350.00, 'Double room with shared bathroom'),
('204', 'double', 2, 2, 350.00, 'Double room with private bathroom'),
('205', 'triple', 2, 3, 250.00, 'Triple room with shared bathroom'),
('301', 'single', 3, 1, 500.00, 'Single room with private bathroom'),
('302', 'single', 3, 1, 500.00, 'Single room with shared bathroom'),
('303', 'double', 3, 2, 350.00, 'Double room with shared bathroom'),
('304', 'double', 3, 2, 350.00, 'Double room with private bathroom'),
('305', 'triple', 3, 3, 250.00, 'Triple room with shared bathroom');

-- Insert sample admin
INSERT INTO admins (name, email, password, role) VALUES
('Super Admin', 'admin@hostelms.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8KzKqK2', 'super_admin');

-- Insert sample students
INSERT INTO students (name, email, phone, course, student_id_number, password) VALUES
('John Doe', 'john.doe@email.com', '+1-555-123-4567', 'Computer Science', 'CS2024001', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8KzKqK2'),
('Jane Smith', 'jane.smith@email.com', '+1-555-123-4568', 'Engineering', 'EN2024002', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8KzKqK2'),
('Mike Johnson', 'mike.johnson@email.com', '+1-555-123-4569', 'Business Administration', 'BA2024003', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8KzKqK2');

-- Insert sample fees
INSERT INTO fees (student_id, amount, fee_type, due_date, status) VALUES
(1, 500.00, 'monthly_rent', '2024-03-01', 'pending'),
(2, 500.00, 'monthly_rent', '2024-03-01', 'paid'),
(3, 500.00, 'monthly_rent', '2024-03-01', 'paid');

-- Insert sample complaints
INSERT INTO complaints (student_id, type, subject, description, priority, status) VALUES
(1, 'maintenance', 'Broken AC in Room 205', 'The air conditioning unit in my room is not working properly. It makes strange noises and doesn\'t cool the room effectively.', 'high', 'open'),
(2, 'noise', 'Loud music from next room', 'The student in the adjacent room plays loud music late at night, which disturbs my sleep.', 'medium', 'resolved'),
(3, 'cleaning', 'Dirty common area', 'The common area on the 2nd floor needs cleaning. There are food stains and trash.', 'low', 'open');

-- Insert sample bookings
INSERT INTO bookings (student_id, room_id, status, special_requests) VALUES
(1, 1, 'approved', 'Prefer ground floor room'),
(2, 3, 'approved', 'Need room near the exit'),
(3, 5, 'pending', 'Quiet room preferred');

-- Insert sample room allocations
INSERT INTO room_allocations (student_id, room_id, booking_id, allocated_from, status) VALUES
(1, 1, 1, '2024-01-15', 'active'),
(2, 3, 2, '2024-02-01', 'active');

-- Update room status for allocated rooms
UPDATE rooms SET status = 'occupied' WHERE room_id IN (1, 3);

-- Create indexes for better performance
CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_students_student_id ON students(student_id_number);
CREATE INDEX idx_bookings_student_id ON bookings(student_id);
CREATE INDEX idx_bookings_room_id ON bookings(room_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_fees_student_id ON fees(student_id);
CREATE INDEX idx_fees_status ON fees(status);
CREATE INDEX idx_complaints_student_id ON complaints(student_id);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_rooms_status ON rooms(status);
CREATE INDEX idx_rooms_type ON rooms(type);
CREATE INDEX idx_notifications_user ON notifications(user_id, user_type);
CREATE INDEX idx_payments_student_id ON payments(student_id);
CREATE INDEX idx_room_allocations_student_id ON room_allocations(student_id);
CREATE INDEX idx_room_allocations_room_id ON room_allocations(room_id);
