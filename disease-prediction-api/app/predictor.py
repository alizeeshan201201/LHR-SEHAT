import os
import json
import re
import joblib
import numpy as np
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, "model")

MODEL_PATH = os.path.join(MODEL_DIR, "xgboost_disease_model.joblib")
ENCODER_PATH = os.path.join(MODEL_DIR, "label_encoder.joblib")
FEATURES_PATH = os.path.join(MODEL_DIR, "symptom_features.json")
SYNONYMS_PATH = os.path.join(MODEL_DIR, "symptom_synonyms.json")
RED_FLAGS_PATH = os.path.join(MODEL_DIR, "red_flag_symptoms.json")
METADATA_PATH = os.path.join(MODEL_DIR, "metadata.json")

model = joblib.load(MODEL_PATH)
label_encoder = joblib.load(ENCODER_PATH)

with open(FEATURES_PATH, "r", encoding="utf-8") as f:
    symptom_features = json.load(f)

with open(SYNONYMS_PATH, "r", encoding="utf-8") as f:
    symptom_synonyms = json.load(f)

with open(RED_FLAGS_PATH, "r", encoding="utf-8") as f:
    red_flag_symptoms = json.load(f)

with open(METADATA_PATH, "r", encoding="utf-8") as f:
    metadata_info = json.load(f)


def clean_text(value):
    if value is None:
        return ""

    value = str(value).strip().lower()
    value = re.sub(r"[^a-z0-9_\s]", "", value)
    value = value.replace(" ", "_")
    value = re.sub(r"_+", "_", value)
    return value.strip("_")


def normalize_symptom(symptom):
    cleaned = clean_text(symptom)

    mapped = symptom_synonyms.get(cleaned)

    if mapped is None:
        return [cleaned]

    if isinstance(mapped, list):
        return [clean_text(item) for item in mapped]

    return [clean_text(mapped)]


def check_emergency(symptoms):
    cleaned_input = []

    for symptom in symptoms:
        cleaned_input.extend(normalize_symptom(symptom))

    matched = []

    for symptom in cleaned_input:
        if symptom in red_flag_symptoms:
            matched.append(symptom)

    if matched:
        return {
            "emergency": True,
            "matched_red_flags": matched,
            "message": "Your symptoms may require urgent medical attention. Please visit the nearest hospital or contact emergency services.",
            "disclaimer": "This is not a medical diagnosis. Please consult a qualified doctor."
        }

    return {
        "emergency": False,
        "matched_red_flags": []
    }


def predict_disease(symptoms, top_k=3):
    emergency_result = check_emergency(symptoms)

    if emergency_result["emergency"]:
        return emergency_result

    top_k = int(top_k)
    top_k = max(1, min(top_k, 10))

    input_df = pd.DataFrame(
        0,
        index=[0],
        columns=symptom_features
    )

    unknown_symptoms = []
    matched_symptoms = []

    for symptom in symptoms:
        mapped_symptoms = normalize_symptom(symptom)

        for mapped_symptom in mapped_symptoms:
            if mapped_symptom in input_df.columns:
                input_df.loc[0, mapped_symptom] = 1
                matched_symptoms.append(mapped_symptom)
            else:
                unknown_symptoms.append(mapped_symptom)

    if len(matched_symptoms) == 0:
        return {
            "emergency": False,
            "predictions": [],
            "matched_symptoms": [],
            "unknown_symptoms": list(set(unknown_symptoms)),
            "warning": "No supported symptoms were detected. Please enter more specific symptoms.",
            "disclaimer": "This is not a medical diagnosis. Please consult a qualified doctor."
        }

    probabilities = model.predict_proba(input_df)[0]
    top_indices = np.argsort(probabilities)[-top_k:][::-1]

    predictions = []

    for idx in top_indices:
        condition = label_encoder.inverse_transform([idx])[0]
        confidence = float(probabilities[idx]) * 100

        predictions.append({
            "condition": condition,
            "confidence_percent": round(confidence, 2)
        })

    top_confidence = predictions[0]["confidence_percent"]

    if top_confidence < 35:
        warning = "Low confidence result. Add more symptoms or consult a qualified doctor."
    else:
        warning = "This result is only a possible condition suggestion, not a diagnosis."

    return {
        "emergency": False,
        "predictions": predictions,
        "matched_symptoms": sorted(list(set(matched_symptoms))),
        "unknown_symptoms": sorted(list(set(unknown_symptoms))),
        "warning": warning,
        "disclaimer": "This is not a medical diagnosis. Please consult a qualified doctor."
    }


def get_supported_symptoms():
    return symptom_features


def get_metadata():
    return metadata_info
