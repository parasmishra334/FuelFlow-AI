# ⛽ FuelFlow AI

### Real-Time Fuel Availability & Smart Reservation Platform

> **Find fuel before you arrive.**

FuelFlow AI is a smart fuel-intelligence platform designed to help users discover nearby fuel stations, check real-time fuel availability, view AI-based confidence information, and reserve the required amount of fuel before reaching the station.

The platform combines **location-based station discovery, fuel availability monitoring, AI-assisted predictions, interactive maps, and digital reservations** into a single modern interface.

---

## 🚀 Project Overview

Finding fuel during long journeys or in unfamiliar areas can be difficult, especially when a station appears on a map but the required fuel is unavailable.

FuelFlow AI addresses this problem by providing users with a centralized platform where they can:

* 📍 Discover nearby fuel stations
* ⛽ Check Petrol, Diesel, CNG and EV availability
* 🗺️ View stations on an interactive live map
* 🤖 View AI confidence for station availability
* 🔎 Filter stations by fuel type
* 📦 Select the required quantity
* 💳 Proceed through a secure reservation/payment flow
* ✅ Receive reservation confirmation

The goal is to reduce unnecessary detours, waiting time and uncertainty while refuelling.

---

## 🎯 Problem Statement

Drivers often face uncertainty about fuel availability when travelling.

A fuel station may be:

* Listed on a map but temporarily out of fuel
* Running low on a particular fuel type
* Crowded or difficult to identify
* Far from the user's current location
* Unable to provide the required quantity

This can result in:

> **Extra travel → wasted time → increased fuel consumption → inconvenience**

FuelFlow AI aims to make fuel availability **more predictable and accessible before the user reaches the station.**

---

## 💡 Our Solution

FuelFlow AI provides a unified platform that connects:

```text
User Location
      ↓
Nearby Fuel Stations
      ↓
Fuel Availability
      ↓
AI Confidence
      ↓
Fuel Selection
      ↓
Quantity Selection
      ↓
Digital Reservation
      ↓
Confirmation
```

This creates a smoother and more informed refuelling experience.

---

## ✨ Key Features


### 📍 Smart Location Detection

Users can allow location access to identify their current position and explore nearby fuel stations.

### 🗺️ Interactive Station Map

FuelFlow AI uses an interactive map to display fuel stations geographically.

Station markers visually represent availability status:

* 🟢 **Available**
* 🟡 **Low**
* 🔴 **Unavailable**
* 🔵 **User Location**

Station names are also displayed directly on the map.

---

### ⛽ Multi-Fuel Support

Users can filter the station network according to their requirements.

Supported fuel categories:

| Fuel Type   | Support |
| ----------- | ------- |
| Petrol      | ✅       |
| Diesel      | ✅       |
| CNG         | ✅       |
| EV Charging | ✅       |

The interface dynamically updates station information according to the selected fuel type.

---

### 🤖 AI Confidence

FuelFlow AI provides an AI confidence indicator associated with station availability.

This helps communicate how reliable the current availability information is.

Example:

```text
AI CONFIDENCE
      82%
```

The project also includes an ML component for training and prediction.

---

### 🔎 Smart Station Search

Users can explore stations through a clean, responsive station-card interface.

Each station provides information such as:

* Station name
* Location
* Fuel availability
* AI confidence
* Selected fuel
* Current status

---

### 📦 Fuel Reservation

Users can select a station and reserve the fuel they need.

The reservation interface allows the user to specify:

```text
Fuel Type
Quantity
Unit
Estimated Total
```

For example:

```text
Petrol
5 Litres
₹475
```

The system dynamically handles different units such as:

* Litres for Petrol/Diesel/CNG
* kWh for EV charging

---

### 💳 Digital Payment / Reservation Flow

FuelFlow AI includes a digital payment/reservation experience designed for the prototype.

The flow is:

```text
Select Station
      ↓
Reserve Fuel
      ↓
Select Quantity
      ↓
Calculate Amount
      ↓
Payment
      ↓
Verification
      ↓
Reservation Confirmed
```

> **Prototype Note:** Payment functionality can be configured for demonstration/testing purposes and should not be considered a production payment implementation unless connected to a verified payment provider.

---

### ✅ Reservation Confirmation

After successful completion, users receive a confirmation screen containing:

* Reserved fuel
* Quantity
* Station
* Payment verification status
* Reservation confirmation
* Payment/reference information

---

## 🎨 UI / Design

FuelFlow AI uses a modern **premium dark interface** designed to resemble a real-world SaaS/product platform.

Design characteristics include:

* Dark premium theme
* Blue accent system
* Glass-style cards
* Interactive map
* Responsive layouts
* Smooth hover effects
* Modern typography
* Status indicators
* Reservation modals
* Interactive fuel selector

The interface is designed to remain clean while presenting a large amount of real-time information.

---

## 🧠 Artificial Intelligence & Machine Learning

The project includes an ML component designed around fuel availability prediction.

The backend ML directory contains:

```text
backend/
└── ml/
    ├── generate_data.py
    ├── train_model.py
    ├── predict.py
    └── fuelflow_model.pkl
```

### ML Workflow

```text
Training Data
      ↓
Data Generation / Preparation
      ↓
Model Training
      ↓
Trained Model
      ↓
Prediction
      ↓
Fuel Availability Intelligence
```

The model can be further developed using real-world station data, historical availability, demand patterns and additional contextual features.

---
## 📸 Project Screenshots

### FuelFlow AI Dashboard

![FuelFlow Dashboard](screenshots/dashboard.png)

### Fuel Selection

![Fuel Selection](screenshots/fuel-selection.png)

### Live Station Map

![Live Station Map](screenshots/live-map.png)

### Station Availability

![Station Availability](screenshots/stations.png)

### Fuel Reservation

![Fuel Reservation](screenshots/reservation.png)

### Payment

![Payment](screenshots/payment.png)
## 🏗️ Project Architecture

```text
                    ┌─────────────────────┐
                    │      User           │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   FuelFlow Frontend │
                    │ HTML / CSS / JS      │
                    └──────────┬──────────┘
                               │
                 ┌─────────────┼─────────────┐
                 │             │             │
                 ▼             ▼             ▼
              Map API      Flask API      UI Logic
                 │             │
                 │             ▼
                 │       Station Data
                 │             │
                 │             ▼
                 │       ML Prediction
                 │
                 ▼
          Interactive Map
```

---

## 🛠️ Technology Stack

### Frontend

* HTML5
* CSS3
* JavaScript
* Leaflet.js
* OpenStreetMap

### Backend

* Python
* Flask
* Flask-CORS

### Machine Learning

* Python
* Scikit-learn
* Pickle
* CSV-based training data

### Payment / Reservation

* Digital payment/reservation prototype flow
* Razorpay-compatible test architecture

### Development Tools

* Visual Studio Code
* Git
* GitHub

---

## 📁 Project Structure

```text
FuelFlow-AI/
│
├── index.html
├── style.css
├── script.js
├── fuelflow_training_data.csv
│
├── backend/
│   ├── app.py
│   ├── fuelflow_training_data.csv
│   │
│   └── ml/
│       ├── generate_data.py
│       ├── train_model.py
│       ├── predict.py
│       ├── fuelflow_model.pkl
│       └── fuelflow_training_data.csv
│
└── .gitignore
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/parasmishra334/FuelFlow-AI.git
```

### 2. Navigate to the project

```bash
cd FuelFlow-AI
```

### 3. Install Python dependencies

Navigate to the backend directory:

```bash
cd backend
```

If a `requirements.txt` file is available:

```bash
pip install -r requirements.txt
```

Otherwise, install the required packages:

```bash
pip install flask flask-cors pandas scikit-learn
```

### 4. Start the Flask backend

```bash
python app.py
```

The backend should run at:

```text
http://127.0.0.1:5000
```

### 5. Open the frontend

Open:

```text
index.html
```

using a local development server such as VS Code Live Server.

The frontend communicates with the Flask backend through:

```text
http://127.0.0.1:5000
```

---

## 🔌 API

The current backend provides station and reservation-related functionality.

### Station Endpoint

```http
GET /stations
```

Returns station information including:

* Station ID
* Station name
* Location
* Latitude
* Longitude
* Petrol availability
* Diesel availability
* CNG availability
* EV availability
* AI confidence

Example structure:

```json
{
  "id": 1,
  "name": "IndianOil Fuel Station",
  "location": "Harsh Nagar, Kanpur",
  "latitude": 26.4499,
  "longitude": 80.3319,
  "petrol": "Available",
  "diesel": "Available",
  "cng": "Low",
  "ev": "Available",
  "confidence": 82
}
```

---

## 📊 Availability System

Fuel availability is represented using three primary states:

```text
AVAILABLE
    ↓
Fuel can be reserved

LOW
    ↓
Fuel availability is limited

UNAVAILABLE
    ↓
Fuel currently cannot be reserved
```

These states are also represented visually on the map.

---

## 🔐 Security Considerations

FuelFlow AI is currently a prototype.

For a production deployment, additional security measures would be required, including:

* HTTPS
* Secure authentication
* Database-backed reservations
* Server-side validation
* Secure payment gateway integration
* API authentication
* Rate limiting
* Secure secret management
* Production WSGI server
* Database transaction handling
* User privacy controls

**Never expose API secrets, payment secrets, passwords or `.env` credentials in the GitHub repository.**

---

## 🚧 Current Prototype Status

FuelFlow AI is currently being developed as a functional prototype.

### Currently Implemented

* ✅ Premium dark UI
* ✅ Responsive dashboard
* ✅ Interactive Leaflet map
* ✅ Station markers
* ✅ Station names on map
* ✅ User location detection
* ✅ Fuel filtering
* ✅ Petrol availability
* ✅ Diesel availability
* ✅ CNG availability
* ✅ EV charging availability
* ✅ AI confidence display
* ✅ Flask backend
* ✅ ML model component
* ✅ Fuel reservation interface
* ✅ Quantity selection
* ✅ Dynamic pricing
* ✅ Reservation confirmation flow
* ✅ GitHub project repository

---

## 🔮 Future Scope

FuelFlow AI can be expanded into a complete real-world platform.

### 1. Real-Time Station Data

Integrate verified fuel station APIs or direct station/operator data.

### 2. Predictive Fuel Availability

Use historical data and machine learning to predict:

* Future fuel shortages
* Station demand
* Peak refuelling periods
* Expected availability

### 3. Smart Routing

Recommend the best station based on:

```text
Distance
+
Fuel Availability
+
Traffic
+
Price
+
Estimated Waiting Time
```

### 4. Live Station Updates

Allow station operators to update inventory information in real time.

### 5. Advanced AI

Future versions could incorporate:

* Time-series forecasting
* Demand prediction
* Traffic prediction
* Dynamic availability scoring
* Personalized station recommendations

### 6. Production Payment Integration

Connect the reservation system to a verified production payment provider with proper server-side payment verification.

### 7. Mobile Application

Develop Android and iOS applications for easier access while travelling.

---

## 🌍 Potential Impact

FuelFlow AI can help reduce:

* Unnecessary station visits
* Fuel-searching time
* Travel detours
* Driver uncertainty
* Waiting caused by unavailable fuel

It can also provide fuel stations with a digital platform for communicating availability to customers.

---

## 🎥 Prototype Demonstration

The project includes a complete prototype workflow:

```text
Open FuelFlow AI
       ↓
Detect User Location
       ↓
View Nearby Stations
       ↓
Select Fuel Type
       ↓
Check Availability
       ↓
Open Station
       ↓
Reserve Fuel
       ↓
Select Quantity
       ↓
View Estimated Amount
       ↓
Complete Prototype Payment Flow
       ↓
Reservation Confirmed
```

---

## 👨‍💻 Developer

### Paras Mishra

**B.Tech Computer Science & Engineering**

Allen House Group of Institutions

GitHub:

[@parasmishra334 on GitHub](https://github.com/parasmishra334?utm_source=chatgpt.com)

---

## 🏆 Project

**FuelFlow AI**

### Smart Fuel Availability & Reservation Platform

> **Find fuel before you arrive.**

Built as a technology prototype exploring the combination of:

**Artificial Intelligence + Location Intelligence + Maps + Digital Reservations**

---

## 📜 License

This project is currently intended for educational, prototype and demonstration purposes.

A production license can be added when the project is prepared for public deployment.

---

## ⭐ Support

If you find the project interesting, consider giving the repository a ⭐ on GitHub.

---

**FuelFlow AI — Making every refuelling decision smarter. ⛽🤖**
