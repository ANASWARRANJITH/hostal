# Hostel Management System

A comprehensive web-based Hostel Management System that simplifies hostel-related operations such as room booking, fee management, complaint handling, and administrative approvals.

## Features

### Student Features
- **Room Booking**: Easy room selection and booking with real-time availability
- **Fee Management**: Track payments, generate receipts, and manage fee collection
- **Complaint System**: Submit and track complaints with real-time status updates
- **Profile Management**: Update personal information and change passwords

### Admin Features
- **Room Management**: Approve/reject student room booking requests
- **Student Management**: View, update, and manage student records
- **Complaint Management**: Handle and resolve student complaints
- **Reports & Analytics**: Generate reports on room occupancy, fee collection, and complaint trends
- **Dashboard**: Comprehensive admin panel for managing all hostel operations

## Technology Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Responsive design with modern UI/UX
- Font Awesome icons
- Chart.js for analytics

### Backend
- Node.js with Express.js
- MySQL database
- JWT authentication
- bcryptjs for password hashing
- CORS and security middleware

### Database
- MySQL with comprehensive schema
- Optimized with proper indexing
- Foreign key relationships

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn package manager

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd hostel-management-system
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Database Setup
1. Create a MySQL database:
```sql
CREATE DATABASE hostel_management;
```

2. Import the database schema:
```bash
mysql -u root -p hostel_management < database.sql
```

### Step 4: Environment Configuration
1. Copy the environment example file:
```bash
cp env.example .env
```

2. Update the `.env` file with your database credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=hostel_management
JWT_SECRET=your-super-secret-jwt-key
PORT=3000
```

### Step 5: Start the Application
```bash
# Development mode
npm run dev

# Production mode
npm start
```

The application will be available at `http://localhost:3000`

## Default Login Credentials

### Admin Login
- **Email**: admin@hostelms.com
- **Password**: admin123

### Student Login
- **Email**: john.doe@email.com
- **Password**: student123

## API Endpoints

### Authentication
- `POST /api/auth/student/login` - Student login
- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/student/register` - Student registration

### Room Management
- `GET /api/rooms/available` - Get available rooms
- `POST /api/bookings` - Create room booking
- `GET /api/bookings/student/:studentId` - Get student bookings

### Admin Operations
- `GET /api/admin/bookings` - Get all bookings
- `PUT /api/admin/bookings/:id/approve` - Approve booking
- `PUT /api/admin/bookings/:id/reject` - Reject booking
- `GET /api/admin/stats` - Get dashboard statistics

### Complaints
- `POST /api/complaints` - Submit complaint
- `GET /api/complaints/student/:studentId` - Get student complaints

### Fee Management
- `GET /api/fees/student/:studentId` - Get student fees
- `POST /api/fees/payment` - Process payment

## Database Schema

### Main Tables
- **students**: Student information and authentication
- **admins**: Admin user management
- **rooms**: Room details and availability
- **bookings**: Room booking requests and status
- **fees**: Fee management and payment tracking
- **complaints**: Student complaint system
- **notifications**: System notifications
- **payments**: Payment history
- **room_allocations**: Current room assignments

## Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Role-based access control
- Rate limiting for API endpoints
- CORS protection
- Helmet.js security headers
- Input validation and sanitization

## File Structure

```
hostel-management-system/
├── index.html                 # Homepage
├── student-login.html         # Student login page
├── admin-login.html          # Admin login page
├── student-register.html     # Student registration
├── student-dashboard.html    # Student dashboard
├── admin-dashboard.html      # Admin dashboard
├── styles.css               # Main stylesheet
├── script.js               # Frontend JavaScript
├── server.js               # Express server
├── package.json            # Dependencies
├── database.sql            # Database schema
├── env.example            # Environment variables template
└── README.md              # This file
```

## Development

### Adding New Features
1. Update the database schema if needed
2. Add API endpoints in `server.js`
3. Update frontend JavaScript in `script.js`
4. Add corresponding HTML/CSS as needed

### Testing
- Test all authentication flows
- Verify room booking functionality
- Check admin approval workflows
- Test complaint submission and resolution
- Validate payment processing

## Deployment

### Production Considerations
1. Use environment variables for sensitive data
2. Set up proper database backups
3. Configure HTTPS
4. Set up monitoring and logging
5. Use a process manager like PM2
6. Configure reverse proxy (nginx)

### Environment Variables for Production
```env
NODE_ENV=production
DB_HOST=your-production-db-host
DB_USER=your-production-db-user
DB_PASSWORD=your-secure-password
JWT_SECRET=your-very-secure-jwt-secret
PORT=3000
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please contact the development team or create an issue in the repository.

## Future Enhancements

- [ ] Mobile app development
- [ ] Email/SMS notifications
- [ ] Advanced reporting and analytics
- [ ] Integration with payment gateways
- [ ] Document management system
- [ ] Visitor management
- [ ] Inventory management
- [ ] Maintenance scheduling
- [ ] Multi-language support
