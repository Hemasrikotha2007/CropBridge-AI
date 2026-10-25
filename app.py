
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import math
from pathlib import Path

app = Flask(__name__)
CORS(app)

# Load the trained model only once when the server starts
MODEL_PATH = Path(__file__).resolve().parent / "crop_price_model.joblib"
saved = joblib.load(MODEL_PATH)
model = saved["model"]

FEATURES = [
    "previous_price",
    "price_two_days_ago",
    "previous_arrival",
    "msp",
]


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "CropBridge AI prediction API is running",
        "status": "success"
    })


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "error": "Please provide valid JSON input."
            }), 400

        values = {}

        for feature in FEATURES:
            if feature not in data:
                return jsonify({
                    "error": f"Missing required field: {feature}"
                }), 400

            try:
                value = float(data[feature])
            except (TypeError, ValueError):
                return jsonify({
                    "error": f"{feature} must be a number."
                }), 400

            if not math.isfinite(value):
                return jsonify({
                    "error": f"{feature} must be a finite number."
                }), 400

            if value < 0:
                return jsonify({
                    "error": f"{feature} cannot be negative."
                }), 400

            values[feature] = value

        # Create input in the same feature order used during training
        input_data = pd.DataFrame(
            [values],
            columns=FEATURES
        )

        # Run prediction without reloading the model
        prediction = float(model.predict(input_data)[0])

        if not math.isfinite(prediction):
            return jsonify({
                "error": "The model returned an invalid prediction."
            }), 500

        return jsonify({
            "predicted_price": round(prediction, 2),
            "unit": "rupees per quintal",
            "note": "Experimental estimate, not a guaranteed market price."
        })

    except Exception:
        app.logger.exception("Crop price prediction failed")
        return jsonify({
            "error": "Prediction failed. Please try again."
        }), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
