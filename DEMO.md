# StudentPulse walkthrough

Run `python start.py` from the studentpulse folder with Python 3.11 or later. Open http://127.0.0.1:3000 after setup. The first launch needs internet for Python packages. The frontend build is included.

Use Sign In with admin@example.com and password `AdminPulse123` in local demo mode only. From the backend directory, run `python -m pip install -r requirements.txt` then `python serve.py --demo`.

Student and mentor demo accounts use `Pulse1234`. Portraits are sample images from randomuser.me.

| Role | Name | Login |
|---|---|---|
| Student | Kabir Shah | kabir@example.com |
| Student | Ananya Verma | ananya@example.com |
| Student | Rohan Gupta | rohan@example.com |
| Student | Priya Singh | priya@example.com |
| Student | Aman Joshi | aman@example.com |
| Admin | Demo Admin | admin@example.com |
| Mentor | Arjun Mehta | arjun@example.com |
| Mentor | Nisha Rao | nisha@example.com |

Open Classroom and select Python Foundations. All five demo students are already enrolled. To try joining from scratch, register another student and enter PY2026. Joining also connects the student with the class mentor. Existing pending students can re-enter their code.

## Classroom materials and tests

Log in as Arjun and open Classrooms → Python Foundations → Study material. Use Add study material to share notes, an unlocked PDF (5 MB, 150 pages maximum), an HTTPS resource and a YouTube link. Joined students can download materials.

Open Tests → Create test. Upload the question paper, enter a title, choose the local start time and duration in hours and minutes, then publish. A blank start means now. Everyone has the same deadline. The original pages appear inside the test, including diagrams and scans. Students number their answers in a single answer sheet. No question extraction or answer key is required. The alternate Short question format uses one exact answer, ignoring capitalization and surrounding spaces.

Use a desktop browser supporting fullscreen on localhost or HTTPS. The test hides when fullscreen ends. The timer continues during exits, reloads and connection loss. Check the Saved indicator before leaving. At the deadline only the last server-saved answer counts. Tests cannot block operating-system shortcuts or switching tabs. The browser reports a hidden page (including minimizing) and fullscreen exits separately. Counts may be incomplete if disconnected and do not establish misconduct.

Mentors can open Tests for a report refreshed every five seconds. Expand View answer after completion to grade PDF work out of 100. Short answers earn one point automatically. Ranking adds the marks across tests. Existing unscheduled practice questions have a 60-minute limit from the first start.

Use Mentor Details to request a connection with Nisha. After acceptance, use Messages. Mentors have Messages & News. Open conversations refresh every five seconds.

Demo data resets on restart. Use `python start.py --mongo` with a configured MongoDB for persistent data. Demo accounts are only created in memory.

## Interview and chat

Open Messages or Messages & News and select a contact by name. All contacts returns to the list.

Students can choose AI Interview, save a career goal and start a ten-question voice interview. After four foundation questions, six advanced scenarios follow. Gemini uses the current answer and earlier questions to propose a harder follow-up. Gemini generates the opening question too. The app retries repeated questions once and reports failure if it cannot get a fresh question. Without a Gemini key, practice questions may repeat. Open Completed interview to review answers and feedback. Starting again keeps one Last interview per student and career goal. Demo records reset when the server stops. Use MongoDB for persistence. Guided practice works without a model and gives basic writing tips. Run `python start.py --gemini` to configure Gemini, or `python start.py --ai` for the optional local model. A configured cloud provider receives the goal, question, answer and next topic for feedback. Avoid sensitive information.

Open Google Chrome on localhost or HTTPS and turn up the speaker volume. Questions appear in writing. Toggle Read questions and feedback aloud for automatic voice playback. Replay question works on demand. Choose Hindi or English for recognition and click Speak answer. Allow microphone access, speak, then click Stop recording. Check the optional transcript, record again or submit. Feedback and the next question play automatically. Use Replay question when resuming. Browser speech services may need internet and may process audio online. StudentPulse stores transcripts only. Audio review uses synthesized speech.

## Mentor photos and Skills Assessment

Open Mentor Profile and choose a JPG or PNG up to 5 MB. The square profile picture saves immediately and appears in Mentor Details, chats and classroom information.

Select a goal and open Skills Assessment. With Gemini configured, each start requests four questions using the role, skill, topics, previous score and previous question text. Gemini sets are checked against saved questions and retried once for invalid or repeated questions. Without a Gemini key, Practice bank reuses built-in questions in shuffled order. After submitting, choose Take another assessment or select another skill. Assessment history lists attempts made from this version onwards. Expand a score to see selected and correct answers. The latest score per skill counts toward readiness. Use MongoDB for records that survive server restarts.

## Administration

Use Sign In with just the account email and password. The server selects the dashboard. To create a permanent admin on Windows, configure MONGODB_URI and a private SECRET_KEY in backend/.env. From the backend folder, run `python SetupAdmin.py` once and enter a unique email and password locally. Run `python serve.py` in that configured Python environment or run `python start.py --mongo` from the project root. Use the same MongoDB database for setup and login. Demo credentials work only with the temporary demo database.

1. Dashboard shows account, classroom, assessment and support totals, readiness distribution, pending applications and an announcement form.
2. Students includes academic and skill details, search and account controls.
3. Mentors includes verification documents, approval and rejection.
4. User Accounts can disable or restore access. Changing status invalidates existing sessions. Administrators cannot deactivate themselves.
5. Career Categories supports creating, editing, hiding and restoring paths. Each path uses four distinct skills with weights totalling 100%. Existing students can continue hidden paths. Changes to weights affect readiness. Names stay fixed to preserve saved records.
6. Question Bank supports 4–100 questions per skill. Mark the correct answer and save changes. Removing a question requires keeping at least four. Practice quizzes sample four items. Gemini uses selected topics for fresh questions.
7. Classrooms shows all rooms with mentor, roster, code and resource counts.
8. Assessment Reports shows student quiz attempts, answers, corrections and scores.
9. Interview Reports shows the latest and previous sessions for each goal, with status, questions and feedback. Original recordings are not collected.
10. Platform Activity refreshes every 15 seconds. It lists the latest 250 logged successful actions starting with this version. It excludes page views, autosaves and the classroom focus events reported under Tests.
11. Feedback & Complaints accepts submissions from student and approved mentor dashboards. Admin replies and status changes appear to the sender after refresh.
12. Profile & Settings changes the admin name, phone and password. Changing the password requires the current password and signs out other sessions.
