# Product Requirements Document (PRD)

## Steakz Restaurant Management Information System

**Backend Development – Express.js**

---

## 1. Project Overview

The goal of this project is to develop a backend system for **Steakz**, a restaurant company operating **five branches** located in:

- Borrowdale
- Avondale
- Helensvale
- Daylesford
- Crowhill

The system will support restaurant operations including customer ordering, reservations, staff workflows, branch management, and company-wide reporting.

The platform will provide different access levels depending on user roles while ensuring branch-specific data isolation where required.

---

## 2. Functional Requirements

### 2.1 Customer (Public Access + Registered Access)

Customers should be able to interact with the system without creating an account for ordering.

#### Ordering (No Login Required)

Customers must be able to:

- Select a restaurant branch.
- Browse the menu.
- Place food orders.
- Choose either:
  - Takeaway
  - Delivery
- Receive an order receipt after successful checkout.

#### Reservations (Login Required)

Customers must register and log into the system to:

- Reserve a table.
- Select the number of guests.
- Receive a reservation confirmation.

---

### 2.2 Kitchen and Order Fulfilment

#### Chef

Each chef should:

- View only orders assigned to their branch.
- Prepare customer orders.
- Update order status when food is ready.

#### Waiter

Each waiter should:

- View ready orders within their assigned branch.
- Serve dine-in customers.
- Hand completed orders to delivery personnel for delivery requests.

---

### 2.3 Management Features

#### Headquarters Manager

The Headquarters Manager should have access to **all branch data**, including:

- Inventory levels
- Employee payroll information
- Revenue reports
- Employee counts
- Branch expenses

This role provides a company-wide overview for monitoring and decision-making.

#### Branch Manager

Each Branch Manager should only access information for their assigned branch, including:

- Inventory
- Employee payroll
- Revenue
- Employee count
- Expenses

Branch managers must not access information from other branches.

---

### 2.4 Administration

#### Admin

The Admin acts as the system administrator and should be able to:

- Create new branches.
- Delete users.
- Manage and modify user roles.
- Create additional admin accounts.
- Access all information available across the system.

---

## 3. User Stories

### Customer

- As a customer, I want to order food without registering.
- As a customer, I want to select my preferred branch.
- As a customer, I want to choose takeaway or delivery.
- As a customer, I want to receive a receipt after ordering.
- As a customer, I want to reserve a table after logging in.

### Chef

- As a chef, I want to view only my branch's orders.
- As a chef, I want to mark orders as ready.

### Waiter

- As a waiter, I want to see completed orders from my branch.
- As a waiter, I want to fulfil customer deliveries and collections.

### Headquarters Manager

- As a headquarters manager, I want visibility across all branches.

### Branch Manager

- As a branch manager, I want access only to my branch's operational data.

### Admin

- As an admin, I want full control over branches, users, and roles.

---

## 4. Technology Stack (Backend)

### Dependencies

| Package | Version |
|---|---|
| Express | ^5.2.1 |
| Prisma Client | ^6.19.3 |
| bcryptjs | ^3.0.3 |
| cookie-parser | ^1.4.6 |
| cors | ^2.8.6 |
| dotenv | ^16.6.1 |
| jsonwebtoken | ^9.0.3 |
| nodemailer | ^6.9.4 |

### Development Dependencies

| Package | Version |
|---|---|
| TypeScript | ^6.0.3 |
| Prisma | ^6.19.3 |
| Nodemon | ^3.1.14 |
| TSX | ^4.21.0 |
| @types/express | — |
| @types/node | — |
| @types/jsonwebtoken | — |
| @types/nodemailer | — |
| @types/cors | — |
| @types/cookie-parser | — |
| @types/bcryptjs | — |
