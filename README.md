# IdeaSpark — Live Classroom Innovation Wall

A real-time, interactive classroom platform designed for lecturers and students to brainstorm, categorize, vote on, and evaluate innovative business improvement ideas.

---

## 🌟 Overview

**IdeaSpark** turns business case studies, guest lectures, and entrepreneur presentations into high-engagement interactive workshops. Students join instantly via QR code (no registration required), submit categorized ideas, vote on peer concepts, and participate in an automated **Gemini AI debrief** that balances creativity against feasibility.

---

## 🚀 Key Features

### 1. 📽️ Large-Format Projector Wall (Auditorium / Classroom Display)
- **Live Visual Grid**: Displays idea cards in real-time categorized into 6 core business dimensions.
- **Dynamic Leaderboard**: Highlights the top 3 highest-voted submissions dynamically with gold, silver, and bronze trophies.
- **Embedded QR Code Station**: Instant join instructions with session PIN and QR code directly visible on the projector.
- **Category Filtering**: Filter cards by *Product & Service*, *Customer Experience*, *Marketing & Sales*, *Operations & Process*, *Technology & Digital*, and *Business Model*.

### 2. 📱 Student Mobile Workspace (Frictionless Participation)
- **Zero Signup Friction**: Join by scanning the QR code and entering a first name or choosing "Anonymous".
- **Category Selection**: Step-by-step guidance with real-world examples for each category.
- **Voting Budget**: Configurable voting allowance (e.g. 3 votes per participant) with interactive upvoting.
- **Live Feed Tab**: View peers' ideas and cast votes as soon as ideas are revealed.

### 3. 🧑‍🏫 Instructor / Lecturer Controls
- **4 Session Phases**:
  1. `Ideation` — Open for idea submissions.
  2. `Voting` — Open for peer voting.
  3. `Results & Debrief` — Showcase winners and launch discussion.
  4. `Closed` — Activity locked.
- **Blind Brainstorming Mode**: Keeps submissions hidden until the lecturer clicks **"Reveal Ideas to Room"**, eliminating peer anchoring bias and conformity.
- **Case Study Presets**: 1-click startup scenarios (Bumblebee Hotel, UrbanBrew Coffee, EcoRide Logistics, CampusFit gym, etc.).
- **Quick Demo Seeder**: Generates 6 realistic student submissions for instant classroom testing and rehearsals.
- **Data Export**: Export student submissions and vote tallies as a CSV file.

### 4. 🧠 Gemini AI Innovation Synthesis & Debrief
- **Tri-Award Evaluation**:
  - 🏆 **Highest-Voted Idea** (Classroom Favorite / Peer Consensus).
  - 💡 **Most Creative Idea** (Novelty, imagination, outside-the-box thinking).
  - ⚙️ **Most Practical Idea** (Highest feasibility, low friction, immediate ROI).
- **Executive Synthesis**: AI-generated summary evaluating class insights.
- **Discussion Prompts**: 4 curated debrief questions for the lecturer to challenge students on trade-offs, implementation hurdles, and prototypes.

---

## 📂 Innovation Categories

| Category | Emoji | Focus Area |
|---|:---:|---|
| **Product / Service** | 📦 | Core offering, new features, quality, packaging |
| **Customer Experience** | ✨ | Service design, ambiance, onboarding, support, loyalty |
| **Marketing & Sales** | 📢 | Channels, social campaigns, positioning, promotions |
| **Operations & Process** | ⚙️ | Efficiency, speed, cost reduction, supply chain |
| **Technology & Digital** | 💻 | App, automation, AI, IoT, digital integration |
| **Business Model** | 💼 | Pricing models, revenue streams, strategic partnerships |

---

## 🛠️ Architecture & Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide React icons, Motion (Framer Motion animations), Canvas Confetti, QRCode.react.
- **Backend Server**: Node.js, Express 4.x with Vite middleware integration.
- **AI Engine**: Google GenAI SDK (`@google/genai`) powered by Gemini 2.5.
- **State & Data**: In-memory synchronized multi-user session state with RESTful API endpoints for instant real-time synchronization.

---

## 📡 API Endpoints

- `GET /api/session` — Retrieve the current active session state (ideas, voting, status, settings).
- `POST /api/session/create` — Create a new business session with custom prompts and voting limits.
- `POST /api/ideas/submit` — Submit a new student idea.
- `POST /api/ideas/vote` — Cast or toggle a vote on an idea.
- `POST /api/session/status` — Update session phase (`ideation` | `voting` | `results` | `closed`).
- `POST /api/session/reveal` — Toggle blind-mode visibility of ideas.
- `POST /api/session/seed` — Populate realistic student ideas for testing.
- `POST /api/session/ai-evaluate` — Trigger Gemini AI analysis for debrief awards and discussion prompts.
- `POST /api/session/reset` — Clear current ideas while preserving session configuration.

---

## 🚦 Getting Started

1. **Start the Development Server**:
   ```bash
   npm run dev
   ```
2. **Build for Production**:
   ```bash
   npm run build
   ```
3. **Run Production Server**:
   ```bash
   npm start
   ```

---

## 🎓 Classroom Workflow Guide

1. **Setup**: The lecturer opens the **Projector Wall** on the main screen and shows the QR code.
2. **Brainstorm (5-10 mins)**: Students scan with phones, select a category, and submit ideas (blind mode hides peer submissions).
3. **Reveal & Vote (3-5 mins)**: Lecturer reveals all cards; students spend their 3 votes on their favorite concepts.
4. **Debrief (10-15 mins)**: Switch to the **Results** screen. Review the **Most Creative**, **Most Practical**, and **Top Voted** ideas with Gemini AI discussion prompts!
