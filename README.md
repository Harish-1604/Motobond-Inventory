# Motobond Industries – Inventory Management System

A MERN-stack inventory management application designed for Motobond Industries to manage adhesive tape products, vendors, individual stock rolls, tape cutting, and inventory transactions.

## 1. Project Overview

The system provides three main areas:

- **Company Landing Page:** Introduces Motobond Industries, its products, capabilities, and contact information.
- **Employee Portal:** Allows employees to view inventory, receive stock, cut tape, and review stock history.
- **Admin Portal:** Provides inventory dashboards, product and vendor management, purchase history, and low-stock alerts.

The Employee and Admin portals are directly accessible without a login.

## 2. Main Features

### Inventory Management
- View available products and stock.
- Search products by name and SKU.
- Track individual rolls using unique roll IDs.
- View original and remaining roll lengths.
- Monitor total available stock in metres.

### Stock Receiving
- Select a product and vendor.
- Enter the number of rolls and length per roll.
- Record incoming stock and purchase details.
- Automatically create individual roll records.

### Tape Cutting
- Select a product and a specific available roll.
- Enter the required cutting length.
- Validate that the cut does not exceed the roll's remaining length.
- Automatically update the selected roll.
- Record the cutting transaction.

### Damaged Stock
- Mark individual rolls as damaged.
- Exclude damaged rolls from available inventory.
- Record damage transactions.

### Product Management
- Add and edit products.
- Manage product names, SKUs, categories, widths, thicknesses, brands, and prices.
- Set standard roll lengths and minimum stock levels.
- Deactivate products.

### Vendor Management
- Add and edit vendors.
- Store vendor contact details.
- Deactivate vendors.
- View vendor-wise purchase history.

### Dashboard and Reports
- Total active products.
- Available roll count.
- Total remaining stock in metres.
- Inventory value.
- Low-stock alerts.
- Recent stock movements.
- Stock transaction history.

## 3. Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB Atlas
- Mongoose

**Other Tools**
- npm
- Git (optional)

## 4. Project Structure

```text
Motobond-Inventory/
│
├── backend/
│   ├── models/
│   │   ├── Product.js
│   │   ├── Vendor.js
│   │   ├── Roll.js
│   │   └── StockTransaction.js
│   │
│   ├── routes/
│   │   ├── productRoutes.js
│   │   ├── vendorRoutes.js
│   │   ├── rollRoutes.js
│   │   ├── transactionRoutes.js
│   │   └── dashboardRoutes.js
│   │
│   ├── .env
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── api.js
    │   ├── main.jsx
    │   └── index.css
    │
    └── package.json
```

## 5. Installation and Setup

### Requirements
- Node.js and npm
- MongoDB Atlas account
- Internet connection

### Step 1: Install Backend Dependencies

Open a terminal and navigate to the backend folder:

```bash
cd backend
npm install
```

### Step 2: Configure Environment Variables

Create a `.env` file inside the backend folder.

Add your MongoDB Atlas connection string and the environment settings required by `server.js`.

**Important:** Never publish your database password or connection string in a public repository.

### Step 3: Start the Backend

From the backend folder, run:

```bash
node server.js
```

The backend API runs on the configured local port (currently port 5000).

### Step 4: Install Frontend Dependencies

Open a second terminal and navigate to the frontend folder:

```bash
cd frontend
npm install
```

### Step 5: Start the Frontend

Run:

```bash
npm run dev
```

Open the local URL shown in the terminal. The current Vite development URL is:

```text
http://localhost:5173/
```

Keep both the backend and frontend terminals running while using the application.

## 6. Database

The application uses MongoDB Atlas to store:

- Products
- Vendors
- Individual inventory rolls
- Stock transactions

Each roll is tracked separately so that tape cutting updates the correct roll and its remaining length.

## 7. Important Inventory Rules

- Every received roll gets a unique roll ID.
- Cutting is allowed only when sufficient length remains.
- Cutting updates the selected roll's remaining length.
- Damaged rolls are excluded from available inventory.
- Stock receipts, cuts, and damage actions are recorded in transaction history.
- Low-stock alerts use the product's configured minimum stock level.

## 8. Security and Deployment Notes

- The current Employee and Admin portals do not require login, as specified for this project.
- Keep database credentials private.
- The current local API configuration is intended for development.
- Before public deployment, configure production environment variables, hosted frontend/backend URLs, and appropriate database network access.
- Production authentication and access controls can be added if company requirements change.

## 9. Project Name

**Motobond Industries – Inventory Management System**

Built using the MERN stack.