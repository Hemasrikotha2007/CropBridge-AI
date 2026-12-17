# CropBridge AI 🌱
### AI-Powered Crop Market Price Prediction and Harvest Revenue Estimation

CropBridge AI is an AI-powered agricultural decision-support web application designed to help farmers understand crop market prices, estimate potential harvest revenue, and make more informed selling decisions.

The platform combines agricultural market data, machine learning-based price prediction, interactive data visualizations, and revenue estimation tools in a single web application.

---

## 1. Project Overview

Agricultural market prices fluctuate due to several factors, including supply, demand, seasonal conditions, market arrivals, and regional variations.

Farmers may find it difficult to access relevant market-price information and estimate the potential income from their harvested crops before selling them.

CropBridge AI aims to address this challenge by providing an accessible platform that integrates crop market information with AI-based price estimation and harvest revenue calculation.

### Key Objectives

- Provide accessible crop market-price information.
- Enable comparison of available crop prices.
- Apply machine learning techniques to estimate potential crop prices.
- Calculate estimated harvest revenue based on crop quantity and price.
- Provide location input and current-location detection.
- Present agricultural data through interactive visualizations.
- Support informed, data-driven agricultural selling decisions.

---

## 2. Problem Statement

Farmers often face difficulties in understanding available crop market prices and estimating their potential income before selling their harvest.

Limited access to organized market information and the difficulty of analyzing price variations can make selling decisions challenging.

There is a need for an accessible, data-driven platform that combines agricultural market information, price estimation, and revenue calculation to support farmers in making informed decisions.

### Proposed Solution

CropBridge AI provides a web-based platform that integrates agricultural market data, machine learning-based crop price prediction, and harvest revenue estimation.

It helps farmers explore recorded crop prices, obtain estimated prices through an ML model, and calculate the potential gross revenue of their harvest.

---

## 3. Key Features

### 3.1 Farmer Dashboard

Provides a centralized dashboard containing important agricultural market information.

Dashboard metrics include:

- Total Crops: Number of distinct crops available in the dataset.
- Average Recorded Price: Average of available recorded crop prices.
- Market Arrivals: Aggregated available market-arrival information.
- MSP Coverage: Number of crops with available Minimum Support Price information.

### 3.2 Crop Market Price Information

Displays crop-related market information using the available agricultural dataset.

Features include:

- Crop-wise price information.
- Crop selection.
- Recorded price visualization.
- Market-price comparison.
- Crop price table.
- Interactive graphical representation.

### 3.3 AI-Based Crop Price Prediction

Uses a trained machine learning model to estimate crop prices based on the input features supported by the model.

The prediction workflow involves:

1. Collecting the required crop and market-related inputs.
2. Sending the input data to the Flask backend.
3. Processing the inputs using the trained machine learning model.
4. Generating an estimated crop price.
5. Returning the prediction to the frontend.
6. Displaying the result through the dashboard.

The prediction is an estimate and should not be treated as a guaranteed future market price.

### 3.4 Harvest Revenue Calculator

Allows users to estimate the potential gross revenue from their harvested crops.

**Calculation:**

Estimated Gross Revenue = Crop Quantity × Price per Unit

When the price is expressed in rupees per quintal:

Estimated Gross Revenue = (Quantity in kg ÷ 100) × Price per Quintal

The calculator provides an estimated harvest value based on the selected crop price and entered quantity.

### 3.5 Location Support

Provides location-related functionality through:

- Manual location entry.
- Browser-based GPS location detection.
- Location lookup using geolocation and Nominatim where supported by the implementation.

Location information helps users identify the geographical context of their agricultural market information.

Actual market-specific filtering depends on the availability of corresponding location information in the dataset.

### 3.6 Interactive Data Visualization

Uses Recharts to display agricultural market information.

Visualizations include:

- Crop price comparison charts.
- Crop-wise price representation.
- Dashboard statistics.

These visualizations make agricultural market information easier to understand.

---

## 4. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface development |
| Build Tool | Vite | Frontend development and build |
| Programming Language | JavaScript | Frontend functionality |
| Styling | CSS | Layout and visual design |
| Data Visualization | Recharts | Interactive charts |
| Backend | Python | Backend development |
| API Framework | Flask | Prediction API |
| Data Processing | Pandas | Dataset loading and processing |
| Numerical Computing | NumPy | Numerical operations |
| Machine Learning | Scikit-learn | Model training and prediction |
| Model Serialization | Joblib | Saving and loading the trained model |
| Dataset | Agmarknet-based CSV | Agricultural market-price information |
| Version Control | Git and GitHub | Source-code management |

---

## 5. System Architecture

CropBridge AI follows a frontend-backend architecture in which the React application communicates with a Python Flask API for machine learning predictions.

### Architecture Overview

```text
                 FARMER / USER
                       |
                       v
             REACT FRONTEND (VITE)
                       |
          +------------+-------------+
          |            |             |
          v            v             v
      Dashboard    Market Prices   Revenue
          |            |          Calculator
          |            |
          v            v
       CSV DATASET AND DATA PROCESSING
                       |
                       |
              AI PRICE PREDICTION
                       |
                       v
                FLASK BACKEND
                       |
                       v
              MACHINE LEARNING MODEL
                       |
                       v
                PREDICTION RESULT
                       |
                       v
                REACT FRONTEND
                       |
                       v
                  USER DISPLAY
```

### Architecture Components

**Frontend Layer**

Responsible for:

- Rendering the dashboard.
- Displaying crop information.
- Processing user inputs.
- Showing charts and statistics.
- Communicating with the Flask API.

**Data Processing Layer**

Responsible for:

- Reading the agricultural CSV dataset.
- Parsing and normalizing data.
- Identifying relevant columns.
- Calculating crop-price statistics.
- Preparing information for visualizations.

**Backend Layer**

Responsible for:

- Receiving prediction requests.
- Processing model inputs.
- Loading the trained model.
- Generating price estimates.
- Returning prediction results.

**Machine Learning Layer**

Responsible for:

- Training the prediction model.
- Processing supported input features.
- Generating crop-price estimates.
- Saving the trained model for future inference.

---

## 6. Project Directory Structure

The following represents the main project structure. Verify the actual directory names against your current repository.

```text
cropbridge-ai/
│
├── public/
│   ├── data/
│   │   └── cropbridge_agmarknet_prices_cleaned.csv
│   │
│   └── images/
│       └── cropbridge-farmer.png
│
├── src/
│   ├── App.jsx
│   ├── App.css
│   └── dashboard.css
│
├── app.py
├── train_model.py
├── crop_price_model.joblib
│
├── package.json
├── package-lock.json
├── requirements.txt
├── .gitignore
└── README.md
```

### Important Files

| File | Description |
|---|---|
| `src/App.jsx` | Main React application and dashboard functionality |
| `src/App.css` | Main application styling |
| `src/dashboard.css` | Dashboard-specific styling |
| `app.py` | Flask backend and prediction API |
| `train_model.py` | Machine learning model training script |
| `crop_price_model.joblib` | Serialized trained ML model |
| `cropbridge_agmarknet_prices_cleaned.csv` | Agricultural market dataset |
| `package.json` | Frontend dependencies and scripts |
| `requirements.txt` | Python dependencies, if maintained |

---

## 7. Dataset Description

CropBridge AI uses an agricultural market-price dataset based on Agmarknet data.

**Dataset file:**

`cropbridge_agmarknet_prices_cleaned.csv`

**Dataset location:**

`public/data/cropbridge_agmarknet_prices_cleaned.csv`

### Data Utilization

The dataset is used for:

- Displaying crop-wise market prices.
- Calculating dashboard statistics.
- Generating crop-price comparisons.
- Providing available MSP information.
- Supplying relevant historical or market-related inputs where available.

### Data Processing

The application processes the CSV dataset to:

1. Load the available records.
2. Parse the CSV content.
3. Normalize and identify column names.
4. Convert relevant numerical values.
5. Handle missing or unavailable values.
6. Calculate the required dashboard metrics.
7. Prepare data for charts and tables.

**Data Integrity:** Missing market prices, MSP values, arrivals, and historical observations should not be replaced with fabricated values.

### Dataset Limitation

The current dataset does not provide sufficient market-identification information to reliably distinguish every individual mandi.

Therefore, market-specific comparisons should only be presented when the underlying records support them.

---

## 8. Machine Learning Model

CropBridge AI incorporates a machine learning model for crop-price estimation.

### Model Development Workflow

```text
Agricultural Dataset
        |
        v
Data Preprocessing
        |
        v
Feature Selection
        |
        v
Model Training
        |
        v
Model Evaluation
        |
        v
Model Serialization
        |
        v
crop_price_model.joblib
        |
        v
Flask Prediction API
```

### Training Script

The model is trained using:

`train_model.py`

The script handles the model-training workflow and saves the trained model for use by the Flask backend.

### Model Evaluation

Previously recorded experimental evaluation results:

| Evaluation Metric | Reported Value |
|---|---:|
| Mean Absolute Error (MAE) | ₹588.37/quintal |
| Root Mean Squared Error (RMSE) | ₹758.88/quintal |
| R² Score | 0.896 |

The earlier evaluation used a small dataset of 12 records and leave-one-out validation.

**Important:** These results are preliminary. They do not establish reliable future-price forecasting performance. The model should be evaluated with a larger dataset and time-based validation before being used for real-world selling decisions.

### Model File

`crop_price_model.joblib`

The serialized model is loaded by the Flask backend to generate predictions without retraining every time the application starts.

---

## 9. Backend API

The backend is implemented using Python Flask.

### Backend Base URL

```text
http://127.0.0.1:5000
```

### Available Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend status or health response |
| POST | `/predict` | Generate crop-price prediction |

### Backend Health Check

Open the following URL in a browser:

```text
http://127.0.0.1:5000
```

Expected response from the previously implemented backend:

```json
{
  "message": "CropBridge AI prediction API is running",
  "status": "success"
}
```

### Prediction API

**Endpoint:**

```text
POST /predict
```

The React frontend sends prediction inputs to the Flask backend.

Previously used model input fields include:

- `previous_price`
- `price_two_days_ago`
- `previous_arrival`
- `msp`

The exact request schema, crop identifier requirements, response structure, and validation rules must be checked in the current `app.py` implementation.

The API returns the prediction result for display in the frontend.

---

## 10. Installation and Setup

### Prerequisites

Install the following software:

- Node.js and npm.
- Python 3.10 or later.
- pip.
- Visual Studio Code.
- Git.

### Step 1: Clone the Repository

```bash
git clone https://github.com/Hemasrikotha2007/CropBridge-AI.git
```

Navigate into the project directory:

```bash
cd cropbridge-ai
```

If the cloned repository directory has a different name, use that actual directory name.

### Step 2: Install Frontend Dependencies

```bash
npm install
```

If Recharts is missing:

```bash
npm install recharts
```

### Step 3: Set Up the Python Environment

Create a virtual environment:

```bash
py -m venv venv
```

Activate it in Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the required backend packages:

```bash
py -m pip install flask flask-cors pandas numpy scikit-learn joblib
```

If a maintained `requirements.txt` exists, install the dependencies from it instead:

```bash
py -m pip install -r requirements.txt
```

---

## 11. Running the Application

CropBridge AI requires the React frontend and Flask backend to run separately.

### Terminal 1: Start the Flask Backend

Navigate to the project folder:

```powershell
cd C:\Users\KOTHAS\cropbridge-ai
```

Activate the environment if it has not already been activated:

```powershell
.\venv\Scripts\Activate.ps1
```

Start Flask:

```powershell
py app.py
```

Backend address:

```text
http://127.0.0.1:5000
```

### Terminal 2: Start the React Frontend

Open another terminal in VS Code:

```powershell
cd C:\Users\KOTHAS\cropbridge-ai
```

Start the development server:

```bash
npm run dev
```

Frontend address:

```text
http://localhost:5173
```

Keep both terminals running while using AI prediction functionality.

---

## 12. Training the Machine Learning Model

Model training is not required every time the application is started.

To retrain the model after updating the training dataset or training logic:

```powershell
cd C:\Users\KOTHAS\cropbridge-ai
py train_model.py
```

The training script generates or updates the serialized model file:

```text
crop_price_model.joblib
```

Ensure that the backend loads the updated model successfully after retraining.

---

## 13. Application Workflow

The main application workflow is:

1. The user opens the CropBridge AI website.
2. The React dashboard loads the available agricultural dataset.
3. Dashboard statistics are calculated and displayed.
4. The user selects a crop.
5. The application displays the corresponding available market-price information.
6. The user can explore crop-price comparisons.
7. The user enters harvest quantity and other required information.
8. The revenue calculator estimates potential gross revenue.
9. The user can request an AI-based crop-price prediction.
10. The frontend sends the prediction inputs to the Flask backend.
11. The backend loads the trained ML model and generates an estimate.
12. The result is returned to the frontend and displayed to the user.

---

## 14. Error Handling and Validation

The application should handle the following conditions:

- CSV loading failures.
- Missing or invalid numerical values.
- Unsupported crop selections.
- Missing model input features.
- Invalid quantity values.
- Browser location permission denial.
- GPS detection failures.
- Flask backend connection errors.
- Prediction API failures.
- Missing trained model files.

The interface should display appropriate loading, success, and error messages.

Missing data must be handled explicitly rather than silently replaced with invented values.

---

## 15. Future Enhancements

The following features can extend CropBridge AI into a more comprehensive agricultural decision-support platform:

### 15.1 Smart Mandi Comparison

Compare available market prices across locations and incorporate transportation expenses to estimate the net selling return.

### 15.2 Net Profit Calculator

Extend the existing revenue calculator by including:

- Labour costs.
- Transportation costs.
- Packaging expenses.
- Other cultivation and selling expenses.

### 15.3 Price Alert System

Allow farmers to select crops and target prices and receive alerts when monitored prices reach their selected thresholds.

### 15.4 AI Farmer Assistant

Introduce a conversational assistant that answers crop-price and revenue-related questions in simple Telugu and English.

### 15.5 Historical Price Trend Analysis

Display weekly and monthly crop-price movements using additional historical market data.

### 15.6 Weather-Based Insights

Integrate weather information to help farmers consider rainfall and temperature when planning harvesting and transportation.

### 15.7 Multilingual Support

Introduce regional-language support, particularly Telugu, to make the platform more accessible to local farmers.

### 15.8 Improved Machine Learning

Train and evaluate the model using larger historical datasets, additional relevant features, and time-based validation.

---

## 16. Limitations

The current implementation has certain limitations:

- Model performance is experimental because of the small training sample.
- Predicted prices are estimates and are not guaranteed market prices.
- Live market-data integration is not confirmed in the current implementation.
- Market-specific filtering depends on the available dataset fields.
- Some crops have missing MSP or historical market observations.
- Revenue estimation represents gross revenue and does not automatically account for all farming and selling expenses.
- Location detection does not by itself guarantee market-specific price information.

These limitations should be considered before using the platform for actual financial or selling decisions.

---

## 17. Repository

**GitHub Repository:**

https://github.com/Hemasrikotha2007/CropBridge-AI

---

## 18. Project Impact

CropBridge AI aims to bridge the gap between agricultural market information and practical farmer decision-making.

By combining market-price information, machine learning-based estimation, interactive visualizations, and harvest revenue calculation, the platform provides farmers with an additional source of information when planning their selling decisions.

The project focuses on making agricultural data more accessible, understandable, and useful through technology.

---

## 19. License

Add the project's applicable license information here before distributing or publishing the repository.

---

**CropBridge AI – Grow Smarter, Harvest Better.**
