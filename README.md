# HiveManage

HiveManage is an all-in-one Business Management System designed to centralize operations for small to mid-sized businesses. Built with a modular architecture, HiveManage offers tools to streamline core workflows such as employee management, inventory tracking, payroll processing, sales monitoring, and more.

## 🚀 Features

- 🧑‍💼 Employee management
- 🗂️ Department & designation tracking
- 📦 Inventory and item management
- 🛒 Sales tracking (items & services)
- 💰 Payroll processing
- 🧾 Activity logs and audit trails
- 🔐 Role-based access control
- 📊 Dashboard overview

---

## 🛠 Tech Stack

| Layer    | Tech Used                                     |
| -------- | ---------------------------------------------- |
| Frontend | React + Vite, Tailwind CSS, ShadCN UI          |
| Backend  | Express + TypeScript, PostgreSQL, Drizzle ORM |
| Desktop  | Electron                                      |
| Docs/API | Zod, JWT                                      |
| State    | Zustand                                       |

---

## 📦 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/hivemanage.git
cd hivemanage
```

### Install & Run Backend

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/) for the local PostgreSQL container.

```bash
cd backend
npm install
cp .env.sample .env   # fill in DATABASE_URL, POSTGRES_*, JWT_SECRET, etc.
npm run db:start      # start local Postgres via docker-compose
npm run db:migrate
npm run db:seed        # optional: sample data
npm run dev
```

### Install & Run Frontend

```bash
cd frontend
npm install
cp .env.sample .env   # set BASE_URL to point at the backend
npm run dev
```

---

## 📄 License

This project is licensed under the **GNU General Public License v3.0**.  
See the [LICENSE](./LICENSE) file for full terms.

Khesir © 2025
