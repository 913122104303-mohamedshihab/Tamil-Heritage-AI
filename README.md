# 🛕 Tamil Heritage AI — Tamil Wisdom Spark

Tamil Heritage AI is an immersive, intelligent web platform dedicated to preserving, exploring, and promoting classical Tamil literature, history, and wisdom using modern AI technologies. 

Through an interactive chat interface and rich, atmospheric styling, the platform guides users on a journey from the "Outer Temple" into the "Inner Sanctum" of classical Tamil thought.

---

## ✨ Key Features

*   **📜 Classical Tamil Wisdom Database**: Search and discover wisdom from historical texts, including the **Thirukkural** (திருக்குறள்) and **Aathichudi** (ஆத்திசூடி).
*   **🧠 Intelligent Intent & Domain Detection**: Client-side semantic analysis (`domainClassifier.ts` and `intentDetector.ts`) that categorizes and processes user inputs to provide context-aware, relevant wisdom.
*   **🎙️ Voice Narration**: In-app speech synthesis that reads out Tamil verses, translation, and explanations.
*   **🛕 Immersive UI/UX Phases**: Transition between interface modes ("Outer Temple" ➔ "Crossing" ➔ "Inner Sanctum") featuring a custom-built temple-soundscape environment.
*   **⚡ Supabase Edge Functions**: Cloud-hosted backend functions to process search queries, match intent, and retrieve literature data securely.
*   **📱 Fully Responsive**: Seamless, beautiful design built using modern Tailwind CSS and optimized for all screen sizes.

---

## 🛠️ Tech Stack

*   **Frontend**: React 18, TypeScript, Vite, Framer Motion (for animations)
*   **Styling**: Tailwind CSS, shadcn/ui components
*   **Backend**: Supabase (Database, Auth, Client, Edge Functions)
*   **Environment**: Deno (for Edge Functions), Node/npm (for client development)

---

## 🚀 Getting Started

### 📋 Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed on your machine.

### 🔧 Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/913122104303-mohamedshihab/Tamil-Heritage-AI.git
   cd Tamil-Heritage-AI
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
   Open the `.env` file and enter your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
   VITE_SUPABASE_PROJECT_ID=your_supabase_project_id
   ```

4. **Run the Development Server:**
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173`.

---

## 📂 Project Structure

```text
├── public/                  # Static assets (favicons, SVGs)
├── src/
│   ├── assets/              # Textures and media files (e.g., palm texture)
│   ├── components/          # React components
│   │   └── ui/              # Tailwind + shadcn UI primitive components
│   ├── data/                # Static data sets (Thirukkural, Aathichudi JSON files)
│   ├── hooks/               # Custom React hooks (voice narration, temple audio)
│   ├── integrations/        # Supabase API clients and types
│   ├── lib/                 # Utility libraries (normalizers, wisdom services)
│   ├── pages/               # Page components (Index, NotFound)
│   └── main.tsx             # Application entry point
├── supabase/
│   ├── config.toml          # Supabase configuration
│   └── functions/           # Deno Edge Functions (tamil-wisdom engine)
├── .env.example             # Template for environment variables
├── .gitignore               # Ignored files (e.g., local .env, node_modules)
├── package.json             # NPM project configuration
└── tailwind.config.ts       # Tailwind CSS configurations
```

---

## 🌟 How the AI Wisdom Engine Works

1. **Input Normalization**: The user's query is normalized (cleaning whitespace and spelling variations) using `tamilNormalizer.ts`.
2. **Intent Classification**: The frontend identifies if the user is looking for a specific verse, a general life query, a story, or historical information.
3. **Edge Function Resolution**: The query is securely sent to the Supabase Edge Function (`supabase/functions/tamil-wisdom/index.ts`). The function processes the request and returns a structured response matching Kurals, Aathichudi verses, or historical narratives.
4. **Immersive Delivery**: Results are rendered using animations, with optional text-to-speech audio narration.

---

## 🤝 Contribution

Contributions are welcome! If you find any bugs or have feature suggestions, please open an issue or submit a pull request.

---

## 👤 Author

*   **Mohamed Shihab** - [GitHub Profile](https://github.com/913122104303-mohamedshihab)

---

## 📄 License

This project is built for educational, cultural preservation, and non-commercial purposes.
