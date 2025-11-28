# WorkPulse - Employee Feedback System

A modern web-based employee feedback and analytics platform built with PHP, MySQL, and Chart.js. Collect workplace satisfaction data, analyze trends, and manage employee information with an intuitive dashboard.

## 🚀 Features

### Employee Features
- **Feedback Submission**: Easy-to-use form with multiple rating scales
- **Anonymous Submissions**: Option to submit feedback anonymously
- **Comprehensive Ratings**:
  - Overall satisfaction (1-5 stars)
  - Work environment satisfaction
  - Gender equality assessment
  - Team communication effectiveness
  - Management and leadership support
  - Career growth opportunities
  - Company recommendation likelihood
- **Comments & Suggestions**: Free-text field for detailed feedback
- **Department Selection**: Categorize feedback by department

### Admin Features
- **Dashboard Analytics**: Real-time visualization with interactive charts
- **Interactive Charts**:
  - Feedback trends over time (line chart)
  - Department ratings comparison (bar chart)
  - Satisfaction trends (line chart)
  - Work environment vs management (radar chart)
  - Gender equality by department (doughnut chart)
  - Team communication & growth (polar chart)
- **Feedback Management**: View, filter, delete, and mark as resolved
- **Employee Directory**: Add, edit, delete employees with performance ratings
- **Data Export**: Export to PDF with embedded charts
- **Sentiment Analysis**: Automatic sentiment classification
- **Search & Filters**: Search by name, department, date, and status

---

## 📋 Prerequisites

- **PHP 7.4+** with PDO support
- **MySQL 5.7+**
- **Apache Web Server** (XAMPP recommended)
- **Modern Web Browser** (Chrome, Firefox, Edge)

---

## 🔧 Installation & Setup

### 1. Extract Project
```bash
# Windows: Extract to XAMPP htdocs
C:\xampp\htdocs\empfeedback\
```

### 2. Start XAMPP
- Open XAMPP Control Panel
- Start **Apache** and **MySQL**

### 3. Database Setup (Automatic)
- Database: `workpulse` (auto-created)
- Tables: `feedback`, `users` (auto-created)
- Created automatically on first access

### 4. Access Application
```
http://localhost/empfeedback
```

---

## 📁 Project Structure

```
empfeedback/
├── index.html                 # Login/Signup page
├── feedback.html              # Employee feedback form
├── dashboard.html             # Admin dashboard & analytics
├── README.md                  # Documentation
│
├── css/
│   └── style.css              # Styling & theming
│
├── js/
│   └── script.js              # Main JavaScript (2100+ lines)
│                              # - Form validation
│                              # - Chart rendering
│                              # - PDF export
│                              # - Employee management
│
├── api/
│   ├── db.php                 # MySQL connection & setup
│   ├── login.php              # Authentication
│   ├── signup.php             # Registration
│   ├── addFeedback.php        # Submit feedback
│   ├── getFeedback.php        # Retrieve feedback
│   ├── deleteFeedback.php     # Delete feedback
│   └── debug.log              # Debug logging (auto-generated)
│
└── data/
    ├── employees.json         # Sample data
    ├── feedback.json          # Sample data
    └── users.json             # Sample data
```

---

## 👥 User Workflows

### Employee Workflow
1. **Sign Up / Login** → `http://localhost/empfeedback`
2. **Select "Employee"** type
3. **Submit Feedback** with all required ratings
4. **Optionally Anonymous** submission
5. **See confirmation modal**
6. Data automatically saved to MySQL

### Admin Workflow
1. **Login as Admin** (or signup as admin type)
2. **View Dashboard** with real-time analytics
3. **Manage Feedback** - search, filter, resolve, delete
4. **Manage Employees** - add, edit, delete with performance ratings
5. **Export Data** - PDF with charts included

---

## 🗄️ Database Schema

### Feedback Table
```sql
CREATE TABLE feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name TEXT,
    department TEXT,
    message TEXT,
    rating INT,
    date TEXT
);
```

### Users Table
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) UNIQUE,
    password VARCHAR(255),
    userType VARCHAR(50)  -- 'employee' or 'admin'
);
```

---

## 📊 API Endpoints

### Authentication
- **POST** `/api/login.php` - User login
- **POST** `/api/signup.php` - User registration

### Feedback Management
- **POST** `/api/addFeedback.php` - Submit feedback
- **GET** `/api/getFeedback.php` - Retrieve all feedback
- **GET** `/api/deleteFeedback.php?id=X` - Delete feedback

### Expected Payload (Submit Feedback)
```json
{
  "name": "John Doe",
  "department": "Tech",
  "message": "Great workplace",
  "rating": 4,
  "date": "2025-11-27T10:30:00Z"
}
```

### Success Response
```json
{ "success": true }
```

### Error Response
```json
{ "success": false, "error": "Invalid payload: department required" }
```

---

## 🎨 Customization

### Theme/Colors
Edit `css/style.css` root variables:
```css
:root {
  --primary-color: #4e73df;
  --secondary-color: #1cc88a;
}
```

### Add Feedback Questions
Edit `feedback.html`:
- Add new radio button groups
- Update question text
- Adjust rating scales (currently 1-5)

### Create New Charts
Edit `js/script.js` `renderCharts()`:
- Add new canvas element in dashboard
- Create render function using Chart.js
- Reference in analytics

---

## 🐛 Troubleshooting

### "Submit failed" Error
- Ensure **all form fields** are filled
- Check browser console (F12) for details
- Verify MySQL running in XAMPP
- Check `api/debug.log` for server errors

### Database Connection Failed
- Verify MySQL started
- Check `api/db.php` credentials (default: user=`root`, password=``)
- Verify `workpulse` database exists (auto-created)

### Charts Not Displaying
- Refresh page (Ctrl+Shift+R)
- Ensure Chart.js loaded from CDN
- Check browser console for JS errors

### PDF Export Issues
- Charts must be rendered before export
- Ensure jsPDF library loaded
- Check browser console for errors

---

## 📝 Test Credentials

Create on first signup:
- **Admin**: username=`admin`, password=`admin123`, type=Admin
- **Employee**: username=`emp1`, password=`pass123`, type=Employee

---

## 🔄 Quick Start

1. ✅ Start XAMPP (Apache + MySQL)
2. ✅ Navigate to `http://localhost/empfeedback`
3. ✅ Signup as Admin
4. ✅ View dashboard
5. ✅ Logout & login as Employee
6. ✅ Submit feedback
7. ✅ Back to Admin → View feedback in charts
8. ✅ Export to PDF with charts

---

## 📦 Dependencies

### Frontend
- **HTML5 / CSS3 / JavaScript** - Core
- **Chart.js** - Interactive charts (CDN)
- **jsPDF** - PDF generation (CDN)
- **Font Awesome 6** - Icons (CDN)

### Backend
- **PHP 7.4+** - Server logic
- **MySQL 5.7+** - Data persistence
- **PDO** - Database abstraction

*(No npm/composer required - all CDN-based)*

---

## 📧 Support

- Check `api/debug.log` for server errors
- Use browser DevTools (F12) for frontend debugging
- Verify all form fields filled before submission
- Ensure MySQL running and accessible

---

## 📄 Version & Info

**Version**: 1.0  
**Database**: MySQL (auto-configured)  
**Last Updated**: November 2025  
**Status**: Fully Functional ✅
