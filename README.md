# 💰 Fingest — Personal Finance Management App

<p align="center">
  <img src="assets/images/Fingest-Finance-App-Showcase.png" alt="Fingest App Preview" width="100%">
</p>

## 📲 Download

<p align="center">
  <a href="https://expo.dev/accounts/joaquimalencar/projects/fingest/builds/294d2e32-6718-43ec-a135-9529bc038e98">
    <img src="https://img.shields.io/badge/Download-Android_APK-6758FF?style=for-the-badge&logo=android&logoColor=white" />
  </a>
</p>

**Fingest** is a cross-platform mobile application designed to simplify personal finance management and help users gain better control over their financial habits.

Built with **React Native, Expo, and TypeScript**, Fingest allows users to track income and expenses, organize transactions, analyze spending patterns, manage financial goals, and monitor recurring payments through a modern and intuitive interface.

---

## ✨ Features

### 💰 Financial Management
- Income and expense tracking
- Transaction categorization
- Transaction history organized by date and month
- Transaction filtering by type and category
- Transaction management and deletion
- Recurring transactions and payment management

### 📊 Financial Analytics
- Financial dashboard with balance, income, and expense overview
- Interactive charts and financial statistics
- Expense analysis by category and time period
- Financial reports and spending summaries

### 🎯 Financial Goals
- Create and manage financial goals
- Track savings contributions
- Monitor goal progress
- Identify completed financial goals

### 🎨 User Experience
- Modern dark-themed interface
- User profile and preferences
- Intuitive navigation
- Cross-platform mobile experience

### 💾 Data Management
- Local data persistence using AsyncStorage
- Transaction data management
- Financial information stored on the device

---

## 🛠️ Technologies

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo | Development and build environment |
| TypeScript | Type-safe development |
| Expo Router | Application navigation |
| AsyncStorage | Local data persistence |
| React Hooks | State and lifecycle management |
| Ionicons | Interface icons |
| React Native Chart Kit | Financial charts and visualization |
| React Native SVG | Chart rendering and graphics |

---

## 📱 Application Structure

The application is organized into five main areas:

- **Home** — Financial overview, balance, statistics, and recent activity.
- **Transactions** — Transaction history, categorization, and filtering.
- **New Transaction** — Register income and expenses.
- **Goals** — Create, manage, and monitor financial goals.
- **Analytics** — financial activity through charts and statistics.

Additional functionality includes recurring payment management.

---

## 💾 Data Storage

Fingest currently uses **AsyncStorage** to persist financial information locally on the device.

Each transaction contains information such as:

- Transaction ID
- Transaction type (income or expense)
- Amount
- Category
- Description
- Transaction date
- Creation date

Financial goals and recurring transaction information are also managed locally.

---

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Expo Go or an Android/iOS emulator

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

**4. Start the development server**

```bash
npx expo start
```

You can then run the application using Expo Go or an Android/iOS emulator.

---

## 🎯 Project Objectives

Fingest was developed as a personal software engineering project to strengthen practical knowledge of:

- Cross-platform mobile application development
- React Native and Expo
- TypeScript
- React Hooks and state management
- Local data persistence
- Component-based architecture
- Data visualization
- Mobile UI/UX design
- Git and GitHub workflows

---

## 📌 Project Status

<kbd>Version 1.0 — Completed</kbd>

The first version of Fingest includes the core personal finance management features, including transaction tracking, financial analytics, recurring payments, and financial goals.

Future versions may introduce external banking integrations, enhanced financial analytics, and additional capabilities.

---

## 👤 Author

**Joaquim Alencar**

Computer Engineering Student  
Instituto Politécnico de Leiria

---

## 📄 License

This project is licensed under the terms specified in the [LICENSE](LICENSE) file.
