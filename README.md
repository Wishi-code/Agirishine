# MavunoLink – Connecting Farmers to Markets

## About the Project

MavunoLink is a web-based agricultural marketplace designed to connect farmers directly with potential buyers. The platform provides farmers with an opportunity to advertise their agricultural produce while enabling buyers to discover available products and place orders conveniently.

The initial target market is Kirinyaga County, Kenya, with the potential to expand to other regions across the country.

## Problem Statement

Many farmers experience challenges accessing reliable markets for their agricultural produce. At the same time, buyers may struggle to find farmers selling fresh produce at reasonable prices.

MavunoLink addresses this gap by providing a digital platform where farmers and buyers can interact directly.

## Project Objectives

- Connect farmers with potential buyers.
- Enable farmers to list and manage their agricultural produce.
- Allow buyers to browse and search available produce.
- Enable buyers to place orders online.
- Provide farmers with tools to manage incoming orders.
- Improve access to agricultural markets through technology.

## Key Features

### Farmers
- Register and log in securely.
- Add agricultural produce with descriptions, prices, quantities, locations and images.
- Edit and delete their produce listings.
- View incoming orders.
- Accept, reject and complete orders.
- Monitor their listed produce and orders through a dashboard.

### Buyers
- Register and log in securely.
- Browse available agricultural produce.
- Search and filter products by category.
- View detailed product information.
- Place orders with their contact and delivery location details.
- Track order statuses through their dashboard.

### Platform
- Role-based access for farmers and buyers.
- JWT authentication.
- Automatic stock deduction after successful orders.
- Backend stock validation to prevent orders exceeding available quantities.
- Responsive user interface.

## Technology Stack

### Frontend
- React
- Vite
- Bootstrap
- JavaScript
- React Router
- React Icons

### Backend
- Python
- Django
- Django REST Framework
- Django REST Framework Simple JWT

### Database
- SQLite

## Project Structure

```text
Project/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── core/
│   ├── manage.py
│   └── requirements.txt
│
└── README.md
```

## Getting Started

### Prerequisites

Ensure you have installed:

- Python
- Node.js
- pnpm
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Project
```

Replace the repository URL with your actual GitHub repository URL.

### 2. Set Up the Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment.

For Git Bash on Windows:

```bash
source venv/Scripts/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Apply migrations:

```bash
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend runs at:

http://127.0.0.1:8000/

### 3. Set Up the Frontend

Open another terminal:

```bash
cd frontend
pnpm install
pnpm dev
```

Frontend runs at:

http://localhost:5173/

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register/` | Register a user |
| GET | `/api/profile/` | Retrieve logged-in user's profile |
| GET | `/api/produce/` | View available produce |
| POST | `/api/produce/` | Add produce |
| GET | `/api/produce/{id}/` | View product details |
| PUT/PATCH | `/api/produce/{id}/` | Update produce |
| DELETE | `/api/produce/{id}/` | Delete produce |
| GET | `/api/orders/` | View user's orders |
| POST | `/api/orders/` | Place an order |
| PATCH | `/api/orders/{id}/status/` | Update order status |

Protected endpoints require authentication.

## Future Improvements

- Integration of M-Pesa Daraja API for payments.
- SMS and email order notifications.
- Delivery and order tracking.
- Expansion to more counties across Kenya.
- Additional analytics for farmers and buyers.

## Project Vision

To create a more accessible agricultural marketplace that empowers farmers, simplifies produce discovery for buyers and strengthens connections within Kenya's agricultural value chain.

---

**MavunoLink – Connecting Farmers to Markets.**