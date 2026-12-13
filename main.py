import traceback
from fastapi import HTTPException

from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

BASE = Path(__file__).resolve().parent
MODEL_PATH = BASE / "models" / "random_forest.pkl"

# Load the trained pipeline once at startup
model = joblib.load(MODEL_PATH)
# Restore compatibility attributes for the older saved pipeline
if not hasattr(model, "transform_input"):
    model.transform_input = None

imputer = model.named_steps["imp"]

if not hasattr(imputer, "_fill_dtype"):
    imputer._fill_dtype = imputer.statistics_.dtype

print("Pipeline compatibility adjustments applied.")
# Compatibility with scikit-learn 1.8
if not hasattr(model, "transform_input"):
    model.transform_input = None
from sklearn.impute import SimpleImputer


print("Model compatibility check completed.")

app = FastAPI(title="Water Potability Predictor")


class Water(BaseModel):
    # Names must match the CSV column names exactly
    ph: float = Field(ge=0, le=14)
    Hardness: float = Field(ge=0)
    Solids: float = Field(ge=0)
    Chloramines: float = Field(ge=0)
    Sulfate: float = Field(ge=0)
    Conductivity: float = Field(ge=0)
    Organic_carbon: float = Field(ge=0)
    Trihalomethanes: float = Field(ge=0)
    Turbidity: float = Field(ge=0)


@app.post("/predict")
def predict(w: Water):
    try:
        X = pd.DataFrame([w.model_dump()])

        cols = getattr(model, "feature_names_in_", None)

        if cols is not None:
            X = X[list(cols)]

        print("Input columns:", X.columns.tolist())
        print("Input shape:", X.shape)

        prob = float(model.predict_proba(X)[0][1])

        return {
            "potable": prob >= 0.5,
            "probability": round(prob, 3)
        }

    except Exception as e:
        print("\n--- PREDICTION ERROR ---")
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/")
def home():
    return FileResponse(BASE / "static" / "index.html")


app.mount("/static", StaticFiles(directory=BASE / "static"), name="static")