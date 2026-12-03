# 💰 Fingest — Personal Finance Management App

<p align="center">
  <img src="assets/images/Fingest-Finance-App-Showcase.png" alt="Fingest App Preview" width="100%">
</p>

## 📲 Download

<p align="center">
  <a href="https://expo.dev/accounts/joaquimalencar/projects/fingest/builds/38ebe231-d994-4468-9534-4b5fd6981075">
    <img src="https://img.shields.io/badge/Download-Android_APK-6758FF?style=for-the-badge&logo=android&logoColor=white" />
  </a>
</p>

**Fingest** is a cross-platform mobile application designed to simplify personal finance management and help users gain better control over their financial habits.

Built with **React Native, Expo, TypeScript, and Supabase**, Fingest provides a modern and intuitive environment to track income and expenses, organize transactions, analyze spending patterns, manage financial goals, and monitor recurring payments.

Version **2.0** introduces a major architectural improvement: the integration of **Supabase and PostgreSQL**, replacing local financial data storage with a centralized cloud database, enabling secure authentication and synchronized financial information.

---

## ✨ Features

### 💰 Financial Management
- Income and expense tracking
- Transaction categorization
- Transaction history organized by date and month
- Transaction filtering by type and category
- Transaction management and deletion
- Recurring income and expense management
- Automatic processing of scheduled recurring transactions

### 📊 Financial Analytics
- Financial dashboard with balance, income, and expense overview
- Interactive charts and financial statistics
- Expense analysis by category and time period
- Comparison of current spending against historical averages
- Intelligent financial insights and personalized suggestions
- Savings analysis and spending pattern monitoring

### 🎯 Financial Goals
- Create and manage financial goals
- Track savings contributions
- Monitor goal progress
- Identify completed financial goals

### 🔁 Recurring Transactions
- Configure recurring income and expenses
- Daily, weekly, and monthly recurrence intervals
- Automatically generate transactions when they become due
- Server-side processing through Supabase scheduled jobs
- Manage and cancel active recurring transactions

### 🔐 Authentication & Security
- User registration and login
- Individual user accounts
- Persistent authentication sessions
- Secure access to personal financial information
- Row Level Security (RLS) policies to isolate user data

### 🎨 User Experience
- Modern dark-themed interface
- User profile and preferences
- Intuitive navigation
- Cross-platform mobile experience

---

## 🛠️ Technologies

| Technology | Purpose |
|---|---|
| React Native | Cross-platform mobile application development |
| Expo | Development and build environment |
| TypeScript | Type-safe development |
| Expo Router | Application navigation |
| Supabase | Backend infrastructure and authentication |
| PostgreSQL | Relational database for financial information |
| Supabase Row Level Security | User-level data access protection |
| Supabase Cron (pg_cron) | Scheduled processing of recurring transactions |
| AsyncStorage | Persistent authentication session storage |
| React Hooks | State and lifecycle management |
| Ionicons | Interface icons |
| React Native Chart Kit | Financial charts and visualization |
| React Native SVG | Chart rendering and graphics |

---

## 🏗️ Architecture & Data Management

Version 2.0 introduces **Supabase** as the backend infrastructure, using **PostgreSQL** as the relational database.

Unlike the previous version, which stored financial information locally using AsyncStorage, the new architecture centralizes financial data in a cloud database.

### Database Structure

The application uses four main database tables:

- **profiles** — Stores user profile information.
- **transactions** — Stores income and expense records.
- **goals** — Stores financial goals and target amounts.
- **recurring_transactions** — Stores recurring transaction configurations and scheduling information.

### Benefits of the Supabase Integration

- **Cloud-based storage:** Financial information is stored remotely instead of relying exclusively on local device storage.
- **Data persistence:** User information remains available across application sessions and supported devices.
- **Authentication:** Each user has an individual account and authenticated session.
- **Data isolation:** Row Level Security (RLS) ensures users can only access their own financial records.
- **Relational data management:** PostgreSQL provides structured relationships between users, transactions, and financial goals.
- **Automatic recurring transactions:** Scheduled server-side processing generates due transactions without requiring the user to open the application.
- **Scalability:** A backend architecture provides a stronger foundation for future features and integrations.

### Security

Supabase Authentication manages user identity and sessions, while PostgreSQL Row Level Security policies enforce access restrictions at database level.

This ensures that financial records are associated with their respective authenticated users.

---

## 📱 Application Structure

The application is organized into five main areas:

- **Home** — Financial overview, balance, statistics, and recent activity.
- **Transactions** — Transaction history, categorization, and filtering.
- **New Transaction** — Register income and expenses.
- **Goals** — Create, manage, and monitor financial goals.
- **Analytics** — Financial activity through charts, statistics, and intelligent insights.

Additional functionality includes authentication, recurring transaction management, and automatic scheduled processing.

---

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Expo Go or an Android/iOS emulator
- A Supabase project

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Joaquim-Alencar/Personal-Finance-Management-App.git
```

**2. Navigate to the project directory**

```bash
cd Personal-Finance-Management-App
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Create a `.env` file in the project root directory:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Replace the placeholder values with your own Supabase project credentials.

**5. Start the development server**

```bash
npx expo start
```

You can then run the application using Expo Go or an Android/iOS emulator.

> Note: A configured Supabase project with the required database tables, authentication setup, and security policies is necessary for the application to operate correctly.

---

## 🎯 Project Objectives

Fingest was developed as a personal software engineering project to strengthen practical knowledge of:

- Cross-platform mobile application development
- React Native and Expo
- TypeScript
- Backend integration and cloud services
- Supabase and PostgreSQL
- Authentication and authorization
- Database design and relational data modeling
- Row Level Security (RLS)
- Automated background processing and scheduled jobs
- React Hooks and state management
- Data visualization
- Mobile UI/UX design
- Git and GitHub workflows

---

## 📌 Project Status

<kbd>Version 2.0 — Released</kbd>

Version 2.0 represents a major evolution of Fingest, introducing a cloud-based backend powered by Supabase and PostgreSQL.

The application now includes individual user authentication, centralized financial data storage, database-level access control, and automated server-side processing of recurring transactions.

These improvements establish a more robust and scalable foundation for future development.

### Future Improvements

- External banking integrations
- Enhanced financial analytics
- Budget planning and management
- Financial notifications and reminders
- Additional reporting capabilities

---

## 👤 Author

**Joaquim Alencar**

Computer Engineering Student  
Instituto Politécnico de Leiria

---

## 📄 License

This project is licensed under the terms specified in the [LICENSE](LICENSE) file.
