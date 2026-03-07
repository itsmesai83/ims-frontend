# IMS Frontend

React-based frontend for the Investment Management System (IMS). Tracks Equity, Mutual Funds (SIP & Lumpsum), and Fixed Deposits in a clean, professional UI.

---

## Prerequisites

Make sure you have the following installed before getting started:

- [Node.js](https://nodejs.org/) v16 or higher
- npm (comes bundled with Node.js)
- [ims-backend](https://github.com/itsmesai83/ims-backend) running on `http://localhost:5001`

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/itsmesai83/ims-frontend.git
cd ims-frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm start
```

The app will open automatically at **http://localhost:3000**

> ⚠️ Make sure the backend server is running on port 5001 before starting the frontend, otherwise API calls will fail.

---

## Project Structure

```
ims-frontend/
├── public/
│   └── index.html              # HTML entry point
├── src/
│   ├── App.js                  # Root component — sidebar layout and global styles
│   ├── index.js                # React entry point
│   ├── components/
│   │   └── Toast.js            # Auto-dismiss notification component
│   ├── pages/
│   │   ├── Home.js             # Dashboard — portfolio summary and pie chart
│   │   ├── Equity.js           # Equity investments screen
│   │   ├── MutualFunds.js      # Mutual Funds screen (SIP + Lumpsum tabs)
│   │   └── FixedDeposits.js    # Fixed Deposits screen
│   └── services/
│       └── api.js              # Centralised Axios API calls
└── package.json
```

---

## Features

- **Home Dashboard** — total portfolio value, category breakdown cards, holdings pie chart. SIP amounts reflect actual installments paid till today based on frequency.
- **Equity** — add, edit, and delete stock holdings. Total amount auto-calculated from price × quantity.
- **Mutual Funds** — separate tabs for SIP and Lumpsum investments. SIP table shows installments paid and total invested to date.
- **Fixed Deposits** — add, edit, and delete FD entries. Maturity date is auto-populated based on invested date and tenure.
- **Form Validation** — all fields validated before submission with inline error messages.
- **Toast Notifications** — success and error messages auto-dismiss after 3 seconds.

---

## Connecting to the Backend

The frontend connects to the backend API at:

```
http://localhost:5001/api
```

This is configured in `src/services/api.js`. If your backend runs on a different port, update the `BASE_URL` value in that file.

---

## Running Both Servers

Open two separate terminal windows:

**Terminal 1 — Backend:**
```bash
cd ims-backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd ims-frontend
npm start
```

---

## Built With

- [React 18](https://reactjs.org/)
- [Recharts](https://recharts.org/) — pie chart visualisation
- [Axios](https://axios-http.com/) — HTTP client
- [IBM Plex Mono / DM Mono / Plus Jakarta Sans](https://fonts.google.com/) — typography

---

## Related Repository

- **Backend:** [ims-backend](https://github.com/itsmesai83/ims-backend)
