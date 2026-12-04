# Cleanway Inventory Management System

A web-based inventory management system for **Cleanway**, built to help manage and monitor warehouse inventory: products, suppliers, stock levels, stock-in/stock-out transactions, and reports.

> **Project status:** In development. The database and backend API are built; the frontend UI is built but still runs on sample data and is not yet connected to the API.

---

## Features

- **Dashboard** – total products, low-stock count, stock movement chart, recent transactions
- **Products** – add, edit, archive, search, filter by category, export to CSV
- **Inventory** – current stock on hand, low-stock and out-of-stock alerts
- **Suppliers** – supplier list and contact details
- **Transactions** – stock-in, stock-out, and adjustments with an approval step (Pending → Approved / Rejected)
- **Reports** – inventory, stock movement, low stock, and purchases
- **User roles** – Administrator, Manager, Inventory Staff

---

## Tech Stack

| Layer    | Technology |
| -------- | ---------- |
| Frontend | HTML, CSS, JavaScript, jQuery, Bootstrap 5 |
| Backend  | PHP 8.1+ (REST API, no framework), PDO |
| Database | MySQL / MariaDB (via XAMPP) |
| Tools    | XAMPP, MySQL Workbench, Git, Postman |

---

## Project Structure

```
InventoryManagementSystem/
├── index.html                  # Frontend – main page
├── style.css                   # Frontend – styles
├── app.js                      # Frontend – page logic (currently uses sample data)
│
├── database/
│   ├── schema.sql                    # 1. Creates the cleanway_ims database and tables
│   ├── triggers_and_procedures.sql   # 2. Stock rules (triggers + stored procedures)
│   ├── views_and_reports.sql         # 3. Report views
│   ├── seed_data.sql                 # 4. Sample users, products, suppliers
│   ├── users mobile num.sql          # Migration for older databases only
│   └── cleanway_ERD.mwb              # ERD (open in MySQL Workbench)
│
└── inventory-management-system-backend/
    ├── api/index.php           # API entry point
    ├── config/                 # app.php (base path) and database.php (DB login)
    ├── core/                   # Router, Auth, Database, Request, Response, Validator
    ├── controllers/            # One controller per module
    ├── ENDPOINTS.md            # Full list of API endpoints
    └── README.md               # Backend details
```

---

## Getting Started

### Requirements

- [XAMPP](https://www.apachefriends.org/) (Apache + MySQL, PHP 8.1 or newer)
- [Git](https://git-scm.com/) / Git Bash
- A browser, and optionally [Postman](https://www.postman.com/) for testing the API

### 1. Clone the repository

```bash
git clone https://github.com/Jen327777/InventoryManagementSystem.git
cd InventoryManagementSystem
```

### 2. Set up the database

1. Open the **XAMPP Control Panel** and start **Apache** and **MySQL**.
2. Go to `http://localhost/phpmyadmin`.
3. Click **Import** and run these files from the `database/` folder **in this order**:
   1. `schema.sql`
   2. `triggers_and_procedures.sql`
   3. `views_and_reports.sql`
   4. `seed_data.sql`
4. A database named **`cleanway_ims`** should now appear.

> `users mobile num.sql` is only needed if you created the database **before** the `mobile_number` column was added. New setups can skip it.

### 3. Set up the backend API

1. Create the folder `C:\xampp\htdocs\inventory-management-system`.
2. Copy the **contents** of `inventory-management-system-backend/` (the `api`, `config`, `core` and `controllers` folders) into it.
3. If your MySQL login is not the XAMPP default (`root` with no password), edit `config/database.php`.
4. Test it in your browser:
   `http://localhost/inventory-management-system/api/auth/me`
   You should get a JSON reply like `{"success": false, "message": "...", ...}`. That means the API is running (you just aren't logged in yet).

### 4. Open the frontend

Open `index.html` in your browser (double-click it, or use the VS Code *Live Server* extension).

---

## Sample Accounts

The seed data creates these users (all share the same sample password; ask the database owner for it):

| Username    | Role            | Status   |
| ----------- | --------------- | -------- |
| `admin`     | Administrator   | Active   |
| `jreyes`    | Manager         | Active   |
| `adelacruz` | Inventory Staff | Active   |
| `pgarcia`   | Inventory Staff | Active   |
| `rmendoza`  | Inventory Staff | Inactive |

---

## How Stock Transactions Work

1. A user records a **stock-in** or **stock-out**. It is saved as **Pending**.
2. An **Administrator** or **Manager** reviews it and marks it **Approved** or **Rejected**.
3. Stock levels change **only after approval**. Database triggers block stock from going below zero.

---

