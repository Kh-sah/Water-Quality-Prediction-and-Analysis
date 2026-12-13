import pandas as pd, joblib, os
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.ensemble import RandomForestClassifier

df = pd.read_csv("water_potability.csv").drop_duplicates()
X, y = df.drop("Potability", axis=1), df["Potability"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

model = Pipeline([
    ("imp", SimpleImputer(strategy="median")),
    ("m", RandomForestClassifier(n_estimators=300, random_state=42, class_weight="balanced")),
])
model.fit(X_tr, y_tr)
print("Test accuracy:", round(model.score(X_te, y_te), 3))

os.makedirs("models", exist_ok=True)
joblib.dump(model, "models/random_forest.pkl", compress=3)