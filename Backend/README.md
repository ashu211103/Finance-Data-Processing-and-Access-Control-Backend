# Finance Backend API

A secure backend system for finance dashboard with role-based access control, transaction management, and analytics.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **User Management**: Create, update, delete users with roles (Admin, Analyst, Viewer)
- **Transaction Management**: Full CRUD operations for financial transactions
- **Dashboard Analytics**: Aggregated summaries, category breakdowns, monthly trends
- **Data Validation**: Input validation and proper error handling
- **Security**: Password hashing, JWT tokens, SQL injection prevention

## Roles & Permissions

| Action | Viewer | Analyst | Admin |
|--------|--------|---------|-------|
| View transactions | ✅ | ✅ | ✅ |
| View dashboard | ✅ | ✅ | ✅ |
| Create/Edit transactions | ❌ | ✅ | ✅ |
| Delete transactions | ❌ | ✅ | ✅ |
| Manage users | ❌ | ❌ | ✅ |

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **Authentication**: JWT + bcrypt
- **Validation**: express-validator

## Setup Instructions

### Prerequisites

- Node.js (v18+)
- PostgreSQL (v14+)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd finance-backend