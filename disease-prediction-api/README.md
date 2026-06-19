# Disease Prediction API

This is a Flask-based REST API that wraps a pre-trained XGBoost disease prediction model. It allows clients (such as Android apps or web frontends) to submit a list of symptoms, maps them to normalized features using synonyms, and returns the top-5 predicted conditions along with confidence percentages.

## Project Structure

```text
disease-prediction-api/
│
├── app/
│   ├── __init__.py      # App factory, CORS setup, blueprint registration
│   ├── routes.py        # API routing definitions & input validation
│   └── predictor.py     # Symptom cleaning, emergency matching, prediction logic
│
├── model/
│   ├── xgboost_disease_model.joblib
│   ├── label_encoder.joblib
│   ├── symptom_features.json
│   ├── disease_classes.json
│   ├── symptom_synonyms.json
│   ├── red_flag_symptoms.json
│   └── metadata.json
│
├── run.py               # Application entrypoint
├── requirements.txt     # Python package requirements
└── README.md            # Project documentation
```

## Setup & Installation

1. Navigate to the project directory:
   ```bash
   cd disease-prediction-api
   ```

2. Create a Python virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   - **Windows (Command Prompt / PowerShell)**:
     ```cmd
     venv\Scripts\activate
     ```
   - **Linux / Mac**:
     ```bash
     source venv/bin/activate
     ```

4. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Running the API

To run the API locally in development mode:

```bash
python run.py
```

The Flask app will start on port `5000` (accessible at `http://localhost:5000` or `http://127.0.0.1:5000`).

---

## API Endpoints

### 1. Health Check
* **Endpoint:** `/health`
* **Method:** `GET`
* **Response:**
  ```json
  {
    "status": "ok",
    "message": "Disease prediction API is running."
  }
  ```

### 2. Get Supported Symptoms
* **Endpoint:** `/symptoms`
* **Method:** `GET`
* **Response:** Returns the count and full list of symptom features supported by the model.
  ```json
  {
    "count": 133,
    "symptoms": ["itching", "skin_rash", "nodal_skin_eruptions", ...]
  }
  ```

### 3. Get Model Metadata
* **Endpoint:** `/metadata`
* **Method:** `GET`
* **Response:** Returns the metadata details of the trained model (version, train date, etc.).

### 4. Predict Disease
* **Endpoint:** `/predict`
* **Method:** `POST`
* **Headers:** `Content-Type: application/json`
* **Body:**
  ```json
  {
    "symptoms": ["fever", "cough", "headache"],
    "top_k": 5
  }
  ```

#### Example Output: Standard Prediction
```json
{
  "emergency": false,
  "predictions": [
    {
      "condition": "Common Cold",
      "confidence_percent": 45.20
    },
    {
      "condition": "Fungal infection",
      "confidence_percent": 12.10
    },
    ...
  ],
  "matched_symptoms": ["cough", "headache"],
  "unknown_symptoms": ["fever"],
  "warning": "This result is only a possible condition suggestion, not a diagnosis.",
  "disclaimer": "This is not a medical diagnosis. Please consult a qualified doctor."
}
```

#### Example Output: Emergency/Red Flag Triggered
```json
{
  "emergency": true,
  "matched_red_flags": ["chest_pain"],
  "message": "Your symptoms may require urgent medical attention. Please visit the nearest hospital or contact emergency services.",
  "disclaimer": "This is not a medical diagnosis. Please consult a qualified doctor."
}
```

---

## Production Deployment

For production deployments, use Gunicorn as the WSGI server:

```bash
gunicorn -w 2 -b 0.0.0.0:5000 run:app
```
