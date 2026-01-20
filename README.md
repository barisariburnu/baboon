# Baboon - Football Academy Management System 🦁

Baboon is a comprehensive B2B platform designed specifically for football academies to manage their organizations, teams, training sessions, and member performance. Built with a modern tech stack, it provides a seamless experience for academy administrators, coaches, and staff.

## 🚀 Features

- **Organization Management**: Create and manage multiple football academies.
- **Team & Member Management**: Organize players and staff into teams with specific roles.
- **Training Scheduling**: Plan and track training sessions with detailed information.
- **Attendance & Performance Tracking**: Track player attendance and evaluate performance after each session.
- **Role-Based Access Control (RBAC)**: Granular permissions for different user roles.
- **B2B Subscription Model**: Built-in support for organizations and subscription management.
- **Google OAuth Integration**: Secure and easy login with Google.
- **Modern Dashboard**: Intuitive UI for managing all academy activities.

## 🛠 Tech Stack

### Backend
- **Node.js & Express**: Fast and minimalist web framework.
- **MongoDB & Mongoose**: Flexible NoSQL database and ODM.
- **TypeScript**: Static typing for better developer experience and reliability.
- **Passport.js**: Authentication middleware (Local & Google OAuth).
- **Zod**: Robust schema validation.

### Frontend
- **React (Vite)**: Modern frontend library and build tool.
- **Tailwind CSS**: Utility-first CSS framework.
- **Radix UI / Shadcn**: High-quality UI components.
- **TanStack Query**: Powerful data fetching and state management.
- **Zustand**: Lightweight state management.
- **Lucide React**: Beautiful icons.

## 🏁 Getting Started

### Prerequisites

- Node.js (v18+)
- pnpm (highly recommended)
- MongoDB instance

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/barisariburnu/baboon.git
   cd baboon
   ```

2. **Install dependencies**:
   Using the root script:
   ```bash
   pnpm install
   ```

3. **Environment Setup**:
   Create `.env` files in both `backend` and `client` directories based on the `.env.example` files provided.

   **Backend (`/backend/.env`)**:
   ```env
   PORT=8000
   MONGO_URI=your_mongodb_uri
   SESSION_SECRET=your_secret
   GOOGLE_CLIENT_ID=your_id
   GOOGLE_CLIENT_SECRET=your_secret
   # ... other variables
   ```

   **Frontend (`/client/.env`)**:
   ```env
   VITE_API_BASE_URL="http://localhost:8000/api"
   ```

4. **Run the application**:
   From the root directory:
   ```bash
   pnpm dev
   ```
   This will start both the backend (port 8000) and the frontend (port 5173).

## 📂 Project Structure

- `backend/`: Express server, MongoDB models, services, and routes.
- `client/`: React application with Vite, Tailwind, and Radix UI.
- `baboon.postman_collection.json`: API documentation and testing collection.

## 🤝 Contributing

Contributions are welcome! Please read our [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🧑‍💻 Author

**Barış Arıburnu** - [GitHub](https://github.com/barisariburnu)

---

Developed with ❤️ for the football community.
