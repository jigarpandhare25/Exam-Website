ExamPro — Demo Exam Platform

This is a small, single-page demo of a smart, secure, web-based and mobile-responsive exam platform.

Features included (client-side demo):
- Exam simulation and practice environment
- Automatic question selection (by difficulty / random) and instant analytics
- Role-based dashboards for Admin, Students, Teachers, and Parents
- Admin question bank editor (stored in localStorage for demo)
- Basic exam security: right-click/print/copy prevention and focus detection (client-side only)

How to run
1. Open `index.html` in a modern browser (Chrome/Edge/Firefox). No server required for demo functionality.
2. Use the role selector in the header to switch dashboards.
3. Admin can edit the question bank (saved to localStorage). Students can run a demo exam.

Notes and limitations
- This is a front-end demo only. For production use you need a backend, authenticated APIs, secure proctoring integration, and server-side exam enforcement.
- Security measures here are client-side and easily bypassable; treat them as UI demo only.

Next steps you might want me to implement:
- Build an express/Flask backend with persistent DB for question banks and results
- Add JWT-based authentication and role-based API access
- Integrate real proctoring (video, audio, screen recording) and tamper-resistant exam environment

