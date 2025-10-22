# TodoMaster - Complete Todo Backend Application

A comprehensive Todo Backend application with JWT authentication, responsive UI, and modern design.

## Features

### Backend Features
- **JWT Authentication** - Secure user registration and login
- **CRUD Operations** - Create, Read, Update, Delete todos
- **Mark as Read** - Track which todos have been viewed
- **Advanced Filtering** - Filter by priority, category, completion status
- **Search Functionality** - Search todos by title and description
- **Statistics Dashboard** - View todo statistics and analytics
- **Data Validation** - Comprehensive input validation
- **Security** - Rate limiting, CORS, Helmet security headers
- **MongoDB Integration** - Robust database with proper indexing

### Frontend Features
- **Responsive Design** - Works on all devices (mobile, tablet, desktop)
- **Modern UI/UX** - Beautiful gradient backgrounds and animations
- **Real-time Updates** - Instant feedback with toast notifications
- **Interactive Dashboard** - Statistics cards with hover effects
- **Advanced Filters** - Multiple filter options for better organization
- **Modal Forms** - Clean, accessible forms for todo management
- **Loading States** - Visual feedback during API calls
- **Empty States** - Helpful messages when no todos exist

### Todo Management
- **Priority Levels** - High, Medium, Low priority tasks
- **Categories** - Personal, Work, Shopping, Health, Other
- **Due Dates** - Set and track due dates for tasks
- **Completion Tracking** - Mark tasks as complete/incomplete
- **Read Status** - Track which tasks have been viewed
- **Bulk Operations** - Toggle completion status quickly

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **cors** - Cross-origin resource sharing
- **helmet** - Security headers
- **express-rate-limit** - Rate limiting

### Frontend
- **Vanilla JavaScript** - No framework dependencies
- **CSS3** - Modern styling with animations
- **Font Awesome** - Icon library
- **Google Fonts** - Inter font family
- **Responsive Grid** - CSS Grid and Flexbox

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd todo-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/todoapp
   JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
   JWT_EXPIRE=7d
   NODE_ENV=development
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system.

5. **Run the application**
   ```bash
   # Development mode with auto-restart
   npm run dev
   
   # Production mode
   npm start
   ```

6. **Access the application**
   Open your browser and navigate to `http://localhost:5000`

## API Endpoints

### Authentication Routes
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update user profile (protected)

### Todo Routes (All Protected)
- `GET /api/todos` - Get all todos with optional filters
- `POST /api/todos` - Create a new todo
- `GET /api/todos/:id` - Get a specific todo
- `PUT /api/todos/:id` - Update a todo
- `PUT /api/todos/:id/read` - Mark todo as read
- `PUT /api/todos/:id/toggle` - Toggle completion status
- `DELETE /api/todos/:id` - Delete a todo
- `GET /api/todos/stats` - Get todo statistics

### Query Parameters for GET /api/todos
- `completed` - Filter by completion status (true/false)
- `priority` - Filter by priority (high/medium/low)
- `category` - Filter by category (personal/work/shopping/health/other)
- `search` - Search in title and description

## Project Structure

```
todo-backend/
├── config/
│   └── database.js          # Database connection
├── controllers/
│   ├── authController.js    # Authentication logic
│   └── todoController.js    # Todo CRUD operations
├── middleware/
│   ├── auth.js             # JWT authentication middleware
│   └── validation.js       # Input validation rules
├── models/
│   ├── User.js             # User schema
│   └── Todo.js             # Todo schema
├── public/
│   ├── index.html          # Frontend HTML
│   ├── styles.css          # Frontend CSS
│   └── script.js           # Frontend JavaScript
├── routes/
│   ├── authRoutes.js       # Authentication routes
│   └── todoRoutes.js       # Todo routes
├── utils/
│   └── generateToken.js    # JWT token generation
├── .env                    # Environment variables
├── package.json            # Dependencies and scripts
├── server.js              # Main server file
└── README.md              # This file
```

## Security Features

- **Password Hashing** - bcryptjs with salt rounds
- **JWT Tokens** - Secure authentication tokens
- **Input Validation** - Comprehensive validation rules
- **Rate Limiting** - Prevent API abuse
- **CORS Configuration** - Secure cross-origin requests
- **Helmet Security** - Security headers
- **Environment Variables** - Secure configuration

## Responsive Design

The application is fully responsive and optimized for:
- **Mobile devices** (320px and up)
- **Tablets** (768px and up)
- **Desktop** (1024px and up)
- **Large screens** (1200px and up)

### Mobile Features
- Touch-friendly interface
- Optimized button sizes
- Collapsible navigation
- Stacked layouts for small screens
- Swipe gestures support

## Color Scheme & Design

### Primary Colors
- **Primary Gradient**: `#667eea` to `#764ba2`
- **Accent Colors**: `#4f46e5` (Indigo), `#10b981` (Green), `#ef4444` (Red)
- **Background**: Dynamic gradient with floating shapes
- **Text**: `#374151` (Dark Gray), `#6b7280` (Medium Gray)

### Design Elements
- **Glass morphism** effects with backdrop blur
- **Smooth animations** and transitions
- **Floating shapes** in background
- **Card-based** layout with shadows
- **Modern typography** with Inter font
- **Consistent spacing** and padding

## Usage Guide

### Getting Started
1. **Register** a new account or **login** with existing credentials
2. **Create your first todo** using the "Add Task" button
3. **Organize tasks** with priorities and categories
4. **Set due dates** for time-sensitive tasks
5. **Track progress** with the statistics dashboard

### Managing Todos
- **Create**: Click "Add Task" and fill in the details
- **Edit**: Click the edit icon on any todo
- **Complete**: Click the check icon to mark as done
- **Delete**: Click the trash icon to remove
- **Mark as Read**: Click the eye icon for unread todos
- **Filter**: Use the dropdown filters to organize your view
- **Search**: Type in the search box to find specific todos

### Best Practices
- Use **descriptive titles** for better organization
- Set **appropriate priorities** for task management
- Utilize **categories** to group related tasks
- Set **due dates** for time-sensitive items
- Regularly **mark tasks as read** to track progress

## Development

### Adding New Features
1. **Backend**: Add routes in `/routes`, controllers in `/controllers`
2. **Frontend**: Update `/public/script.js` for new functionality
3. **Database**: Modify schemas in `/models` if needed
4. **Validation**: Add rules in `/middleware/validation.js`

### Testing
- Test all API endpoints with tools like Postman
- Verify responsive design on different screen sizes
- Check authentication flows and error handling
- Validate input sanitization and security measures

## Troubleshooting

### Common Issues
1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env`

2. **JWT Token Issues**
   - Verify JWT_SECRET in environment variables
   - Check token expiration settings

3. **CORS Errors**
   - Update allowed origins in `server.js`
   - Check frontend URL configuration

4. **Validation Errors**
   - Review input validation rules
   - Check required fields in forms

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

---

**TodoMaster** - Your complete task management solution with modern design and powerful features!
