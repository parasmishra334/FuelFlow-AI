import os
import joblib
import pandas as pd

# =====================================================
# FUELFLOW AI — PREDICTION ENGINE
# =====================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_FILE = os.path.join(BASE_DIR, "fuelflow_model.pkl")


# =====================================================
# LOAD MODEL
# =====================================================

print()
print("=" * 60)
print("🚗 FUELFLOW AI — AI PREDICTION ENGINE")
print("=" * 60)

print()
print("🔍 Model location:")
print(MODEL_FILE)

if not os.path.exists(MODEL_FILE):
    print()
    print("❌ Model file not found!")
    print("Expected:")
    print(MODEL_FILE)
    exit()


data = joblib.load(MODEL_FILE)

model = data["model"]

fuel_encoder = data["fuel_encoder"]
previous_encoder = data["previous_encoder"]
festival_encoder = data["festival_encoder"]

features = data["features"]


print()
print("✅ Model loaded successfully!")

print()
print("🧠 Model:")
print(type(model).__name__)

print()
print("📋 Features:")

for feature in features:
    print("   •", feature)


# =====================================================
# ENCODER INFORMATION
# =====================================================

print()
print("=" * 60)
print("🔐 ENCODER INFORMATION")
print("=" * 60)

print()
print("Fuel classes:")
print(fuel_encoder.classes_)

print()
print("Previous availability classes:")
print(previous_encoder.classes_)

print()
print("Festival intensity classes:")
print(festival_encoder.classes_)


# =====================================================
# SAFE FESTIVAL ENCODER
# =====================================================

def encode_festival(value):

    """
    Safely encode festival intensity.

    Expected values:
        None
        Low
        Medium
        High

    Handles both string 'None' and
    possible NaN values from older models.
    """

    # -------------------------------------------------
    # Convert empty / missing values to "None"
    # -------------------------------------------------

    if value is None:
        value = "None"

    if pd.isna(value):
        value = "None"

    value = str(value)

    classes = list(festival_encoder.classes_)

    # -------------------------------------------------
    # Direct match
    # -------------------------------------------------

    if value in classes:

        return festival_encoder.transform(
            [value]
        )[0]

    # -------------------------------------------------
    # Handle NaN class
    # -------------------------------------------------

    if value == "None":

        for cls in classes:

            try:

                if pd.isna(cls):

                    return festival_encoder.transform(
                        [cls]
                    )[0]

            except Exception:
                pass

    # -------------------------------------------------
    # If encoder contains "No_Festival"
    # -------------------------------------------------

    if value == "No_Festival":

        if "No_Festival" in classes:

            return festival_encoder.transform(
                ["No_Festival"]
            )[0]

        for cls in classes:

            try:

                if pd.isna(cls):

                    return festival_encoder.transform(
                        [cls]
                    )[0]

            except Exception:
                pass

    # -------------------------------------------------
    # Unknown value
    # -------------------------------------------------

    raise ValueError(
        f"\n❌ Unknown festival intensity: '{value}'\n"
        f"Available encoder classes: {classes}\n"
    )


# =====================================================
# PREDICTION FUNCTION
# =====================================================

def predict_availability(
    scenario_name,
    station_id,
    latitude,
    longitude,
    fuel_type,
    hour,
    day_of_week,
    is_weekend,
    is_rush_hour,
    is_night,
    is_festival,
    festival_name,
    festival_intensity,
    historical_demand,
    previous_availability
):

    # =================================================
    # ENCODING
    # =================================================

    fuel_encoded = fuel_encoder.transform(
        [fuel_type.lower()]
    )[0]


    previous_encoded = previous_encoder.transform(
        [previous_availability]
    )[0]


    festival_encoded = encode_festival(
        festival_intensity
    )


    # =================================================
    # CREATE INPUT DATA
    # =================================================

    input_data = pd.DataFrame([{

        "station_id":
            station_id,

        "latitude":
            latitude,

        "longitude":
            longitude,

        "fuel_type_encoded":
            fuel_encoded,

        "hour":
            hour,

        "day_of_week":
            day_of_week,

        "is_weekend":
            is_weekend,

        "is_rush_hour":
            is_rush_hour,

        "is_night":
            is_night,

        "is_festival":
            is_festival,

        "festival_intensity_encoded":
            festival_encoded,

        "historical_demand":
            historical_demand,

        "previous_availability_encoded":
            previous_encoded

    }])


    # =================================================
    # MATCH TRAINING FEATURE ORDER
    # =================================================

    input_data = input_data[
        features
    ]


    # =================================================
    # PREDICTION
    # =================================================

    prediction = model.predict(
        input_data
    )[0]


    probabilities = model.predict_proba(
        input_data
    )[0]


    classes = model.classes_


    probability_map = dict(
        zip(
            classes,
            probabilities
        )
    )


    confidence = (
        max(probabilities) * 100
    )


    # =================================================
    # OUTPUT
    # =================================================

    print()
    print("=" * 60)
    print("🧪 SCENARIO")
    print("=" * 60)

    print()
    print("📌", scenario_name)

    print()
    print("📊 INPUT")

    print(
        f"📍 Station: {station_id}"
    )

    print(
        f"⛽ Fuel: {fuel_type.upper()}"
    )

    print(
        f"🕐 Time: {hour:02d}:00"
    )

    print(
        f"📅 Day of week: {day_of_week}"
    )

    print(
        "📆 Weekend:",
        "YES" if is_weekend else "NO"
    )

    print(
        "🚦 Rush Hour:",
        "YES" if is_rush_hour else "NO"
    )

    print(
        "🌙 Night:",
        "YES" if is_night else "NO"
    )

    print(
        "🎉 Festival:",
        festival_name
        if is_festival
        else "NO"
    )

    print(
        "🔥 Festival Intensity:",
        festival_intensity
    )

    print(
        f"🔢 Festival Encoded: "
        f"{festival_encoded}"
    )

    print(
        f"📈 Historical Demand: "
        f"{historical_demand}%"
    )

    print(
        "🔄 Previous Availability:",
        previous_availability
    )


    print()
    print("-" * 60)

    print()
    print("🔮 PREDICTION")

    print(
        f"⛽ Availability: {prediction}"
    )

    print(
        f"🎯 AI Confidence: "
        f"{confidence:.2f}%"
    )


    print()
    print("📊 Prediction probabilities:")

    for class_name in classes:

        probability = (
            probability_map[class_name]
            * 100
        )

        print(
            f"   {class_name:<12}"
            f"{probability:>7.2f}%"
        )


# =====================================================
# TEST SCENARIOS
# =====================================================


# =====================================================
# SCENARIO 1 — NORMAL WEEKDAY MORNING
# =====================================================

predict_availability(

    scenario_name=
        "Normal Weekday Morning",

    station_id=1,

    latitude=26.4499,

    longitude=80.3319,

    fuel_type="petrol",

    hour=10,

    day_of_week=1,

    is_weekend=0,

    is_rush_hour=1,

    is_night=0,

    is_festival=0,

    festival_name="No_Festival",

    festival_intensity="None",

    historical_demand=65,

    previous_availability="Available"
)


# =====================================================
# SCENARIO 2 — EVENING RUSH HOUR
# =====================================================

predict_availability(

    scenario_name=
        "Evening Rush Hour",

    station_id=1,

    latitude=26.4499,

    longitude=80.3319,

    fuel_type="petrol",

    hour=18,

    day_of_week=4,

    is_weekend=0,

    is_rush_hour=1,

    is_night=0,

    is_festival=0,

    festival_name="No_Festival",

    festival_intensity="None",

    historical_demand=75,

    previous_availability="Available"
)


# =====================================================
# SCENARIO 3 — WEEKEND EVENING
# =====================================================

predict_availability(

    scenario_name=
        "Weekend Evening",

    station_id=2,

    latitude=26.4550,

    longitude=80.3400,

    fuel_type="diesel",

    hour=20,

    day_of_week=5,

    is_weekend=1,

    is_rush_hour=1,

    is_night=0,

    is_festival=0,

    festival_name="No_Festival",

    festival_intensity="None",

    historical_demand=82,

    previous_availability="Low"
)


# =====================================================
# SCENARIO 4 — DIWALI HIGH INTENSITY
# =====================================================

predict_availability(

    scenario_name=
        "Diwali Evening — High Demand",

    station_id=1,

    latitude=26.4499,

    longitude=80.3319,

    fuel_type="petrol",

    hour=19,

    day_of_week=5,

    is_weekend=1,

    is_rush_hour=1,

    is_night=0,

    is_festival=1,

    festival_name="Diwali",

    festival_intensity="High",

    historical_demand=92,

    previous_availability="Low"
)


# =====================================================
# SCENARIO 5 — HOLI MEDIUM INTENSITY
# =====================================================

predict_availability(

    scenario_name=
        "Holi Evening — Medium Demand",

    station_id=3,

    latitude=26.4420,

    longitude=80.3250,

    fuel_type="cng",

    hour=18,

    day_of_week=0,

    is_weekend=0,

    is_rush_hour=1,

    is_night=0,

    is_festival=1,

    festival_name="Holi",

    festival_intensity="Medium",

    historical_demand=85,

    previous_availability="Low"
)


# =====================================================
# SCENARIO 6 — LATE NIGHT
# =====================================================

predict_availability(

    scenario_name=
        "Late Night — Low Traffic",

    station_id=4,

    latitude=26.4700,

    longitude=80.3500,

    fuel_type="ev",

    hour=23,

    day_of_week=2,

    is_weekend=0,

    is_rush_hour=0,

    is_night=1,

    is_festival=0,

    festival_name="No_Festival",

    festival_intensity="None",

    historical_demand=35,

    previous_availability="Available"
)


# =====================================================
# DONE
# =====================================================

print()
print("=" * 60)
print("✅ ALL AI SCENARIOS TESTED")
print("=" * 60)
print()