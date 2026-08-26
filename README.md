# Student / Teacher Portal

This website is a school portal demo with separate areas for students and teachers.

## What is included

- Student and teacher sign-in.
- New account registration.
- Separate student and teacher dashboards.
- Student and teacher profile information.
- Course lists with day, time, venue, and instructor details.
- Downloadable sample PDF materials.
- Teacher controls for adding a course and selecting a PDF.
- Dark mode.
- Remember-me login option.
- Responsive design for desktop and mobile screens.
- Animated background and professional styling.

## How to open it

You need Node.js installed on your computer.

1. Open a terminal in this project folder.
1. Install the project packages:

```bash
npm install
```

1. Start the website:

```bash
npm start
```

1. Open [http://localhost:3000](http://localhost:3000) in your browser.

If port 3000 is busy, run this in Windows PowerShell:

```powershell
$env:PORT = "3001"
npm start
```

Then open [http://localhost:3001](http://localhost:3001).

Do not open `index.html` directly. The website needs the server for login and registration.

## Demo login details

Student:

- Email: `student@school.edu`
- Password: `User26S`

Teacher:

- Email: `teacher@school.edu`
- Password: `User26T`

## Where information is stored

- Registered users are stored in `server_data/users.json`.
- Passwords in that file are encrypted hashes, not plain passwords.
- Course additions and the dark mode preference are saved in the browser.
- The teacher upload feature is only a demo. It does not permanently upload files to the server.

This is a learning and demonstration project. For a real school system, add a database, secure production sessions, HTTPS, stronger security checks, and permanent file storage.
