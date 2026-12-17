
import pandas as pd
import joblib

from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.model_selection import LeaveOneOut, cross_val_predict
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

CSV_PATH = "public/data/cropbridge_agmarknet_prices_cleaned.csv"
MODEL_PATH = "crop_price_model.joblib"

df = pd.read_csv(CSV_PATH)
df.columns = df.columns.str.strip().str.replace("*", "", regex=False)

price_cols = [
    "price_rs_per_quintal_2026_10_20",
    "price_rs_per_quintal_2026_10_21",
    "price_rs_per_quintal_2026_10_22",
]

arrival_cols = [
    "arrival_metric_tonnes_2026_10_20",
    "arrival_metric_tonnes_2026_10_21",
    "arrival_metric_tonnes_2026_10_22",
]

required = [
    "commodity",
    "msp_rs_per_quintal_2026_27",
    *price_cols,
    *arrival_cols,
]

missing = [col for col in required if col not in df.columns]
if missing:
    raise ValueError(f"Missing CSV columns: {missing}")

for col in required[1:]:
    df[col] = pd.to_numeric(df[col], errors="coerce")

# Target must be a real observed price.
df = df.dropna(
    subset=[price_cols[2], "msp_rs_per_quintal_2026_27"]
)

X = pd.DataFrame({
    "previous_price": df[price_cols[1]],
    "price_two_days_ago": df[price_cols[0]],
    "previous_arrival": df[arrival_cols[0]],
    "msp": df["msp_rs_per_quintal_2026_27"],
})

y = df[price_cols[2]]

# Keep records with at least one usable feature.
valid = X.notna().any(axis=1)
X = X.loc[valid]
y = y.loc[valid]

if len(X) < 5:
    raise ValueError(
        f"Only {len(X)} usable records. At least 5 are required."
    )

def create_model():
    return Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("random_forest", RandomForestRegressor(
            n_estimators=100,
            random_state=42
        )),
    ])

# Leave-one-out cross-validation: each record is tested once.
predictions = cross_val_predict(
    create_model(),
    X,
    y,
    cv=LeaveOneOut()
)

mae = mean_absolute_error(y, predictions)
rmse = mean_squared_error(y, predictions) ** 0.5
r2 = r2_score(y, predictions)

print("\n--- Preliminary Model Evaluation ---")
print(f"Records evaluated: {len(X)}")
print(f"MAE: Rs. {mae:.2f} per quintal")
print(f"RMSE: Rs. {rmse:.2f} per quintal")
print(f"R2 score: {r2:.3f}")
print("These scores are preliminary and may be unstable.")

# Train the final model on all available records.
model = create_model()
model.fit(X, y)

joblib.dump(
    {
        "model": model,
        "features": list(X.columns),
        "training_rows": len(X),
    },
    MODEL_PATH
)

print(f"\nFinal model trained on {len(X)} records.")
print(f"Saved as {MODEL_PATH}")
