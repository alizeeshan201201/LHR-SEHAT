from flask import Blueprint, request, jsonify, render_template
from werkzeug.exceptions import BadRequest
from app.predictor import predict_disease, get_supported_symptoms, get_metadata

main = Blueprint("main", __name__)


@main.route("/", methods=["GET"])
def index():
    if request.accept_mimetypes.accept_html:
        return render_template("index.html")
    return jsonify({
        "name": "Disease Prediction API",
        "status": "active",
        "endpoints": {
            "health_check": "/health",
            "supported_symptoms": "/symptoms",
            "metadata": "/metadata",
            "predict": "/predict [POST]"
        },
        "disclaimer": "This is not a medical diagnosis. Please consult a qualified doctor."
    }), 200


@main.route("/favicon.ico", methods=["GET"])
def favicon():
    return "", 204


@main.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "message": "Disease prediction API is running."
    }), 200


@main.route("/symptoms", methods=["GET"])
def symptoms():
    return jsonify({
        "count": len(get_supported_symptoms()),
        "symptoms": get_supported_symptoms()
    }), 200


@main.route("/metadata", methods=["GET"])
def metadata():
    try:
        return jsonify(get_metadata()), 200
    except Exception:
        return jsonify({
            "error": "Something went wrong while retrieving metadata."
        }), 500


@main.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()

        if data is None:
            return jsonify({
                "error": "Invalid JSON body."
            }), 400

        symptoms = data.get("symptoms")
        top_k = data.get("top_k", 3)

        if symptoms is None:
            return jsonify({
                "error": "Missing required field: symptoms."
            }), 400

        if not isinstance(symptoms, list):
            return jsonify({
                "error": "Symptoms must be a list."
            }), 400

        if len(symptoms) == 0:
            return jsonify({
                "error": "Symptoms list cannot be empty."
            }), 400

        result = predict_disease(symptoms=symptoms, top_k=top_k)

        return jsonify(result), 200

    except BadRequest:
        return jsonify({
            "error": "Invalid JSON body."
        }), 400
    except Exception:
        return jsonify({
            "error": "Something went wrong while processing prediction."
        }), 500
