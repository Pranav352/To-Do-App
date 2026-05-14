# 🚀 TO DO Application

A modern, full-stack Task Management application built with **FastAPI** and **React (Vite)**. This project features a robust backend API and a responsive, high-performance frontend.

---

## 🛠️ Tech Stack
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-0A0A0A?style=for-the-badge&logo=react&logoColor=00FFFF)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) - High-performance Python web framework.
- **Server**: [Uvicorn](https://www.uvicorn.org/) - Lightning-fast ASGI server implementation.
- **Validation**: [Pydantic](https://docs.pydantic.dev/) - Data validation and settings management.
- **Authentication**: JWT-based authentication system.

### Frontend
- **Framework**: [React 19](https://react.dev/) - A JavaScript library for building user interfaces.
- **Build Tool**: [Vite](https://vitejs.dev/) - Next Generation Frontend Tooling.
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/) - Utility-first CSS framework.
- **Routing**: [React Router 7](https://reactrouter.com/) - Declarative routing for React.

---

## ✨ Features

- **User Authentication**: Secure Login and Registration system.
- **Task Management**: Create, Read, Update, and Delete (CRUD) tasks.
- **Responsive Design**: Optimized for mobile, tablet, and desktop views.
- **Real-time Updates**: Fast development with Vite HMR and FastAPI reload.
- **API Documentation**: Interactive API docs via Swagger UI.

---

## 📁 Project Structure

```text
.
├── Backend/              # FastAPI Backend
│   ├── app/              # Application logic
│   │   ├── routers/      # API Route handlers (auth, tasks)
│   │   └── main.py       # FastAPI app initialization
│   ├── main.py           # Application entry point
│   └── requirements.txt  # Python dependencies
├── Fronted/              # React Frontend (Vite)
│   ├── src/              # Source code
│   ├── public/           # Static assets
│   ├── index.html        # Entry HTML
│   └── package.json      # Node.js dependencies
└── README.md             # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites
- **Python 3.8+**
- **Node.js 18+**
- **npm** or **yarn**

### Backend Setup
1. Navigate to the Backend directory:
   ```bash
   cd Backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the server:
   ```bash
   python main.py
   ```
   *The API will be available at `http://localhost:8000`*

### Frontend Setup
1. Navigate to the Frontend directory:
   ```bash
   cd Fronted
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *The app will be available at `http://localhost:5173`*

---

## 📖 API Documentation

Once the backend is running, you can access the interactive API documentation at:
- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Redoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).
