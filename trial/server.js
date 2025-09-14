const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static('.'));

// Database connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hostel_management'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
    process.exit(1);
  }
  console.log('Connected to MySQL database');
});

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Home route
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

// Authentication routes
app.post('/api/auth/student/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Check if student exists
    const [students] = await db.promise().query(
      'SELECT * FROM students WHERE email = ?',
      [email]
    );

    if (students.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const student = students[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, student.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: student.student_id, 
        email: student.email, 
        role: 'student' 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: student.student_id,
        name: student.name,
        email: student.email,
        course: student.course
      }
    });
  } catch (error) {
    console.error('Student login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Check if admin exists
    const [admins] = await db.promise().query(
      'SELECT * FROM admins WHERE email = ?',
      [email]
    );

    if (admins.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const admin = admins[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, admin.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: admin.admin_id, 
        email: admin.email, 
        role: 'admin' 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: admin.admin_id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/student/register', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, course, studentId, password, confirmPassword } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !phone || !course || !studentId || !password || !confirmPassword) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Check if student already exists
    const [existingStudents] = await db.promise().query(
      'SELECT * FROM students WHERE email = ? OR student_id = ?',
      [email, studentId]
    );

    if (existingStudents.length > 0) {
      return res.status(400).json({ error: 'Student with this email or ID already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert new student
    const [result] = await db.promise().query(
      'INSERT INTO students (name, email, phone, course, student_id, password) VALUES (?, ?, ?, ?, ?, ?)',
      [`${firstName} ${lastName}`, email, phone, course, studentId, hashedPassword]
    );

    res.status(201).json({
      message: 'Student registered successfully',
      studentId: result.insertId
    });
  } catch (error) {
    console.error('Student registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Room booking routes
app.get('/api/rooms/available', async (req, res) => {
  try {
    const { type } = req.query;
    
    let query = 'SELECT * FROM rooms WHERE status = "available"';
    const params = [];
    
    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }
    
    const [rooms] = await db.promise().query(query, params);
    res.json(rooms);
  } catch (error) {
    console.error('Get available rooms error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const { roomId, specialRequests } = req.body;
    const studentId = req.user.id;

    if (!roomId) {
      return res.status(400).json({ error: 'Room ID is required' });
    }

    // Check if room is available
    const [rooms] = await db.promise().query(
      'SELECT * FROM rooms WHERE room_id = ? AND status = "available"',
      [roomId]
    );

    if (rooms.length === 0) {
      return res.status(400).json({ error: 'Room is not available' });
    }

    // Create booking
    const [result] = await db.promise().query(
      'INSERT INTO bookings (student_id, room_id, special_requests, status) VALUES (?, ?, ?, "pending")',
      [studentId, roomId, specialRequests || '']
    );

    res.status(201).json({
      message: 'Booking request submitted successfully',
      bookingId: result.insertId
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/bookings/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const studentId = req.params.studentId;
    
    // Verify student can only access their own bookings
    if (req.user.role === 'student' && req.user.id != studentId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const [bookings] = await db.promise().query(`
      SELECT b.*, r.room_number, r.type, r.floor
      FROM bookings b
      JOIN rooms r ON b.room_id = r.room_id
      WHERE b.student_id = ?
      ORDER BY b.created_at DESC
    `, [studentId]);

    res.json(bookings);
  } catch (error) {
    console.error('Get student bookings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin booking management
app.get('/api/admin/bookings', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const [bookings] = await db.promise().query(`
      SELECT b.*, s.name as student_name, s.email as student_email, s.student_id as student_number,
             r.room_number, r.type, r.floor
      FROM bookings b
      JOIN students s ON b.student_id = s.student_id
      JOIN rooms r ON b.room_id = r.room_id
      ORDER BY b.created_at DESC
    `);

    res.json(bookings);
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/admin/bookings/:bookingId/approve', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { bookingId } = req.params;

    // Update booking status
    await db.promise().query(
      'UPDATE bookings SET status = "approved" WHERE booking_id = ?',
      [bookingId]
    );

    // Update room status
    await db.promise().query(`
      UPDATE rooms r
      JOIN bookings b ON r.room_id = b.room_id
      SET r.status = "occupied"
      WHERE b.booking_id = ?
    `, [bookingId]);

    res.json({ message: 'Booking approved successfully' });
  } catch (error) {
    console.error('Approve booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/admin/bookings/:bookingId/reject', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { bookingId } = req.params;

    await db.promise().query(
      'UPDATE bookings SET status = "rejected" WHERE booking_id = ?',
      [bookingId]
    );

    res.json({ message: 'Booking rejected' });
  } catch (error) {
    console.error('Reject booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Complaint routes
app.post('/api/complaints', authenticateToken, async (req, res) => {
  try {
    const { type, subject, description, priority } = req.body;
    const studentId = req.user.id;

    if (!type || !subject || !description) {
      return res.status(400).json({ error: 'Type, subject, and description are required' });
    }

    const [result] = await db.promise().query(
      'INSERT INTO complaints (student_id, type, subject, description, priority, status) VALUES (?, ?, ?, ?, ?, "open")',
      [studentId, type, subject, description, priority || 'medium']
    );

    res.status(201).json({
      message: 'Complaint submitted successfully',
      complaintId: result.insertId
    });
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/complaints/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const studentId = req.params.studentId;
    
    if (req.user.role === 'student' && req.user.id != studentId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const [complaints] = await db.promise().query(
      'SELECT * FROM complaints WHERE student_id = ? ORDER BY created_at DESC',
      [studentId]
    );

    res.json(complaints);
  } catch (error) {
    console.error('Get student complaints error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Fee management routes
app.get('/api/fees/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const studentId = req.params.studentId;
    
    if (req.user.role === 'student' && req.user.id != studentId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const [fees] = await db.promise().query(
      'SELECT * FROM fees WHERE student_id = ? ORDER BY due_date DESC',
      [studentId]
    );

    res.json(fees);
  } catch (error) {
    console.error('Get student fees error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/fees/payment', authenticateToken, async (req, res) => {
  try {
    const { feeId, amount, paymentMethod } = req.body;
    const studentId = req.user.id;

    if (!feeId || !amount) {
      return res.status(400).json({ error: 'Fee ID and amount are required' });
    }

    // Update fee status
    await db.promise().query(
      'UPDATE fees SET status = "paid", payment_method = ?, paid_at = NOW() WHERE fee_id = ? AND student_id = ?',
      [paymentMethod, feeId, studentId]
    );

    res.json({ message: 'Payment recorded successfully' });
  } catch (error) {
    console.error('Process payment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin dashboard stats
app.get('/api/admin/stats', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get various statistics
    const [totalStudents] = await db.promise().query('SELECT COUNT(*) as count FROM students');
    const [roomOccupancy] = await db.promise().query(`
      SELECT 
        (SELECT COUNT(*) FROM rooms WHERE status = 'occupied') as occupied,
        (SELECT COUNT(*) FROM rooms) as total
    `);
    const [totalRevenue] = await db.promise().query(`
      SELECT SUM(amount) as total FROM fees WHERE status = 'paid'
    `);
    const [openComplaints] = await db.promise().query(`
      SELECT COUNT(*) as count FROM complaints WHERE status = 'open'
    `);

    res.json({
      totalStudents: totalStudents[0].count,
      roomOccupancy: Math.round((roomOccupancy[0].occupied / roomOccupancy[0].total) * 100),
      totalRevenue: totalRevenue[0].total || 0,
      openComplaints: openComplaints[0].count
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to view the application`);
});

module.exports = app;
