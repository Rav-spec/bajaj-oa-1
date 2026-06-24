# Chitkara Full Stack Engineering Challenge - Forest Graph Engine

A production-ready full-stack application built for parsing list of directed edges, processing duplicate edges, applying parent-selection rules, detecting cycles, and displaying connected tree hierarchies in a beautiful interactive UI.

## Technology Stack

* **Backend**: Node.js, Express, JavaScript, CORS enabled
* **Frontend**: React + Vite, Custom HSL and glassmorphism styling
* **Testing**: Jest, Supertest
* **Deployment Targets**: Backend on Render (Web Service), Frontend on Vercel

---

## Repository Structure

```
root/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Route controllers (bfhlController)
│   │   ├── middlewares/      # Global error handling
│   │   ├── services/         # Graph & Tree parsing logic (treeService)
│   │   └── utils/            # Edge validators
│   ├── tests/                # Automated Jest tests
│   ├── .env                  # Backend environments
│   ├── package.json          # Node configuration
│   └── server.js             # Express entry point
├── frontend/
│   ├── src/
│   │   ├── App.css           # Premium vanilla CSS styling
│   │   ├── App.jsx           # Main React UI component
│   │   └── main.jsx          # React 18 entry
│   ├── .env                  # Frontend environments
│   ├── index.html            # Vite HTML template
│   ├── package.json          # React configuration
│   └── vite.config.js        # Vite config
├── .gitignore                # Root Gitignore
├── package.json              # Monorepo NPM workspace configuration
├── render.yaml               # Blueprint for Render deployment
└── README.md                 # Project documentation
```

---

## Setup & Running Locally

### 1. Install Dependencies
Run the following command at the **root directory** to install dependencies for the root package, backend, and frontend workspaces concurrently:
```bash
npm install
```

### 2. Configure Environment Variables
* **Backend**: Create/edit `backend/.env` file:
  ```env
  PORT=5000
  EMAIL_ID=rk0000@chitkara.edu.in
  ROLL_NUMBER=2110990000
  ```
* **Frontend**: Create/edit `frontend/.env` file:
  ```env
  VITE_API_URL=http://localhost:5000
  ```

### 3. Run Development Servers
Start both backend and frontend development servers concurrently using:
```bash
npm run dev
```
* The backend will run at [http://localhost:5000](http://localhost:5000)
* The frontend will run at [http://localhost:3000](http://localhost:3000)

### 4. Running Tests
Run automated unit and edge case tests on the backend service:
```bash
npm test
```

---

## API Documentation

### POST `/bfhl`
Processes an array of directed graph edge strings and returns parsed forest structures, duplicate edges, invalid entries, and a summary.

* **Content-Type**: `application/json`
* **Request Body**:
  ```json
  {
    "data": ["A->B", "A->C", "B->D"]
  }
  ```
* **Response Body (200 OK)**:
  ```json
  {
    "user_id": "ravjotkaur_ddmmyyyy",
    "email_id": "rk0000@chitkara.edu.in",
    "college_roll_number": "2110990000",
    "hierarchies": [
      {
        "root": "A",
        "tree": {
          "A": {
            "B": {
              "D": {}
            },
            "C": {}
          }
        },
        "depth": 3
      }
    ],
    "invalid_entries": [],
    "duplicate_edges": [],
    "summary": {
      "total_trees": 1,
      "total_cycles": 0,
      "largest_tree_root": "A"
    }
  }
  ```

---

## Deployment Instructions

### Backend (Render)
1. Log in to [Render](https://render.com).
2. Click **New +** > **Blueprint**.
3. Connect your repository.
4. Render will automatically detect `render.yaml` and configure the service under `backend/`.
5. Enter the appropriate values for `EMAIL_ID` and `ROLL_NUMBER` under the environment variables setting.

### Frontend (Vercel)
1. Log in to [Vercel](https://vercel.com).
2. Click **Add New** > **Project** and select your repository.
3. Configure the settings:
   * **Framework Preset**: `Vite`
   * **Root Directory**: `frontend`
4. Set the environment variable:
   * `VITE_API_URL` = Your Render Backend URL (e.g. `https://your-backend.onrender.com`).
5. Click **Deploy**.

---

## Screenshots Section
*(Deploy your project and add screenshot links below to demonstrate the live functionality)*
![Forest Graph Engine Dashboard UI](https://via.placeholder.com/1200x600/1e1b4b/ffffff?text=Forest+Graph+Engine+Interface)
