# 🎓 LearnIQ Campus

### One Campus. One Platform. Smarter Learning.

A unified digital campus platform designed to connect students, teachers, and administrators through academic resources, interactive assessments, and campus services.

<p align="center">
  <a href="https://learniq-campus-1gz7ywe0a-team-hackey.vercel.app/">🌐 Live Website</a> •
  <a href="https://github.com/vs53584-hue/learniq-campus">💻 Source Code</a>
</p>

---

## 📌 About the Project

**LearnIQ Campus** is an educational technology project that aims to bring essential academic and campus activities into one digital platform.

It provides dedicated experiences for students, teachers, and administrators. The platform combines learning resources, online assessments, campus announcements, and student services.

The goal is to make academic management simpler and campus communication more accessible.

## ✨ Key Features

### 👨‍🎓 Student Portal
- Student dashboard
- Access to academic resources
- Interactive mock tests
- Academic updates and notices
- Lost and found services

### 👨‍🏫 Teacher Portal
- Teacher application and approval workflow
- Upload and manage learning resources
- Create and publish mock tests
- Manage academic content

### 🛡️ Administration
- Role-based access control
- Teacher application management
- User and academic management
- Department-based permissions

### 📝 Interactive Mock Tests
- Custom test creation
- Multiple-choice and numerical questions
- Test timer and question navigation
- Mark questions for review
- Automatic answer saving
- Results after submission
- Answer review and performance summary

### 🏫 Campus Services
- Notices and announcements
- Lost and found
- Academic resource management
- Department-based organisation

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Supabase | Authentication and backend services |
| PostgreSQL | Database |
| Git & GitHub | Version control |
| Vercel | Website deployment |

## 🏗️ System Architecture

The platform follows a frontend-to-backend architecture.

```text
             LEARNIQ CAMPUS
                    |
             Frontend Layer
             HTML / CSS / JS
                    |
             Supabase Client
                    |
          ---------------------
          |         |         |
       Auth      Database   Storage
          |         |         |
          ---------------------
                    |
             PostgreSQL
             + RLS Policies
```

## 📂 Project Structure

```text
learniq-campus/
│
├── LearnIQ-Campus-v2/
│   └── learniq-campus-v2/
│       ├── index.html
│       ├── css/
│       ├── js/
│       └── assets/
│
├── academic-platform/
│
├── README.md
├── SETUP-GUIDE.md
├── config.js
└── schema.sql
```

*The structure above reflects the repository layout identified during deployment. Update it if the folders change.*

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/vs53584-hue/learniq-campus.git
```

### 2. Open the project

```bash
cd learniq-campus
```

### 3. Configure Supabase

Create a Supabase project and configure the application with:

- Supabase project URL
- Supabase public anon/publishable key

Never expose service-role keys or database passwords in frontend code.

### 4. Configure the database

Review the SQL files and setup guide before running the required database migrations in Supabase.

### 5. Run the application

Open the main application's `index.html` using a local development server, such as the VS Code Live Server extension.

Refer to `SETUP-GUIDE.md` for project-specific setup instructions.

## 🌐 Live Demo

Explore the deployed application:

**[Open LearnIQ Campus](https://learniq-campus-1gz7ywe0a-team-hackey.vercel.app/)**

## 🔐 Security

LearnIQ Campus uses Supabase authentication and Row Level Security to manage access to protected data.

- Role-based access permissions
- Database-level access policies
- Public frontend keys only
- Protected administrative operations

## 🗺️ Future Development

Planned areas for further development include:

- Improved academic analytics
- More advanced assessment tools
- Campus event and club management
- Assignment and submission workflows
- Enhanced student collaboration
- AI-powered academic assistance

## 🤝 Contributions

Suggestions, bug reports, and improvements are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Submit a pull request.

## 👨‍💻 Project Information

**Project:** LearnIQ Campus  
**Category:** Educational Technology / Campus Management  
**Deployment:** Vercel  
**Backend:** Supabase  

---

<p align="center">
  <strong>LearnIQ Campus</strong><br/>
  One Campus. One Platform. Smarter Learning.
</p>
