# =====================================================
# FUELFLOW AI — MODEL TRAINING
# =====================================================

import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report


# =====================================================
# LOAD DATASET
# =====================================================

print()
print("=" * 60)
print("🚗 FUELFLOW AI — MODEL TRAINING")
print("=" * 60)
print()

DATA_FILE = "fuelflow_training_data.csv"

df = pd.read_csv(DATA_FILE)

print(f"✅ Dataset loaded: {len(df)} records")
print()


# =====================================================
# SHOW DATASET
# =====================================================

print("📊 Dataset columns:")
print(df.columns.tolist())
print()


# =====================================================
# ENCODE CATEGORICAL FEATURES
# =====================================================

fuel_encoder = LabelEncoder()

df["fuel_type_encoded"] = fuel_encoder.fit_transform(
    df["fuel_type"]
)


previous_encoder = LabelEncoder()

df["previous_availability_encoded"] = (
    previous_encoder.fit_transform(
        df["previous_availability"]
    )
)


festival_encoder = LabelEncoder()

df["festival_intensity_encoded"] = (
    festival_encoder.fit_transform(
        df["festival_intensity"]
    )
)


# =====================================================
# FEATURES
# =====================================================

features = [

    "station_id",

    "latitude",

    "longitude",

    "fuel_type_encoded",

    "hour",

    "day_of_week",

    "is_weekend",

    "is_rush_hour",

    "is_night",

    "is_festival",

    "festival_intensity_encoded",

    "historical_demand",

    "previous_availability_encoded"

]


X = df[features]

y = df["availability"]


# =====================================================
# TRAIN / TEST SPLIT
# =====================================================

X_train, X_test, y_train, y_test = train_test_split(

    X,
    y,

    test_size=0.20,

    random_state=42,

    stratify=y

)


print(
    f"Training records: {len(X_train)}"
)

print(
    f"Testing records: {len(X_test)}"
)

print()


# =====================================================
# CREATE MODEL
# =====================================================

print("🧠 Training Random Forest...")
print()


model = RandomForestClassifier(

    n_estimators=250,

    max_depth=18,

    min_samples_split=5,

    min_samples_leaf=2,

    random_state=42,

    n_jobs=-1

)


# =====================================================
# TRAIN
# =====================================================

model.fit(
    X_train,
    y_train
)


print("✅ Model training completed.")
print()


# =====================================================
# PREDICTION
# =====================================================

y_pred = model.predict(
    X_test
)


# =====================================================
# ACCURACY
# =====================================================

accuracy = accuracy_score(
    y_test,
    y_pred
)


print("=" * 60)

print(
    f"🎯 MODEL ACCURACY: {accuracy * 100:.2f}%"
)

print("=" * 60)

print()


# =====================================================
# CLASSIFICATION REPORT
# =====================================================

print("📋 Classification Report:")
print()

print(
    classification_report(
        y_test,
        y_pred
    )
)


# =====================================================
# FEATURE IMPORTANCE
# =====================================================

print()
print("=" * 60)
print("🔍 FEATURE IMPORTANCE")
print("=" * 60)
print()


importance = pd.DataFrame({

    "feature":
        features,

    "importance":
        model.feature_importances_

})


importance = importance.sort_values(

    by="importance",

    ascending=False

)


print(
    importance.to_string(
        index=False
    )
)


# =====================================================
# SAVE MODEL
# =====================================================

MODEL_FILE = "fuelflow_model.pkl"

joblib.dump(

    {
        "model":
            model,

        "fuel_encoder":
            fuel_encoder,

        "previous_encoder":
            previous_encoder,

        "festival_encoder":
            festival_encoder,

        "features":
            features

    },

    MODEL_FILE

)


print()
print("=" * 60)

print(
    f"💾 Model saved as: {MODEL_FILE}"
)

print("=" * 60)

print()
print("🚀 FuelFlow AI model is ready!")
print()