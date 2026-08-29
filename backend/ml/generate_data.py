import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random

# =====================================================
# FUELFLOW AI — REALISTIC TRAINING DATA GENERATOR
# =====================================================

random.seed(42)
np.random.seed(42)

NUM_RECORDS = 10000

# =====================================================
# STATIONS
# =====================================================

stations = [
    {
        "station_id": 1,
        "latitude": 26.4499,
        "longitude": 80.3319
    },
    {
        "station_id": 2,
        "latitude": 26.4550,
        "longitude": 80.3400
    },
    {
        "station_id": 3,
        "latitude": 26.4420,
        "longitude": 80.3250
    },
    {
        "station_id": 4,
        "latitude": 26.4700,
        "longitude": 80.3500
    },
    {
        "station_id": 5,
        "latitude": 26.4300,
        "longitude": 80.3100
    }
]

fuel_types = [
    "petrol",
    "diesel",
    "cng",
    "ev"
]

# =====================================================
# FESTIVAL PERIODS
# =====================================================
#
# These are APPROXIMATE synthetic periods for ML training.
# For a real production system we would later connect
# an actual Indian holiday/festival calendar/API.
#
# Each festival has:
# (month, start_day, end_day)
# =====================================================

festival_periods = {

    "New Year": [
        (1, 1, 3)
    ],

    "Holi": [
        (3, 13, 16)
    ],

    "Eid": [
        (4, 8, 12)
    ],

    "Dussehra": [
        (10, 8, 13)
    ],

    "Diwali": [
        (10, 18, 24)
    ],

    "Christmas": [
        (12, 23, 26)
    ]
}


# =====================================================
# FESTIVAL DETECTION
# =====================================================

def detect_festival(date):

    for festival, periods in festival_periods.items():

        for month, start_day, end_day in periods:

            if (
                date.month == month
                and
                start_day <= date.day <= end_day
            ):

                # Not every day in the period has equal
                # demand impact.

                probability = 0.75

                if random.random() < probability:
                    return True, festival

    return False, "None"


# =====================================================
# FESTIVAL INTENSITY
# =====================================================

def get_festival_intensity():

    return random.choices(
        [
            "Low",
            "Medium",
            "High"
        ],
        weights=[
            30,
            45,
            25
        ],
        k=1
    )[0]


# =====================================================
# DEMAND CALCULATION
# =====================================================

def calculate_demand(
    hour,
    is_weekend,
    is_rush_hour,
    is_night,
    is_festival,
    festival_intensity,
    station_id,
    fuel_type
):

    demand = 35

    # -------------------------------------------------
    # MORNING TRAFFIC
    # -------------------------------------------------

    if 7 <= hour <= 10:
        demand += 18

    # -------------------------------------------------
    # EVENING TRAFFIC
    # -------------------------------------------------

    if 17 <= hour <= 21:
        demand += 28

    # -------------------------------------------------
    # RUSH HOUR
    # -------------------------------------------------

    if is_rush_hour:
        demand += 12

    # -------------------------------------------------
    # WEEKEND
    # -------------------------------------------------

    if is_weekend:
        demand += 5

    # -------------------------------------------------
    # NIGHT
    # -------------------------------------------------

    if is_night:
        demand -= 12

    # -------------------------------------------------
    # FESTIVAL
    # -------------------------------------------------

    if is_festival:

        if festival_intensity == "High":
            demand += 25

        elif festival_intensity == "Medium":
            demand += 15

        elif festival_intensity == "Low":
            demand += 7

    # -------------------------------------------------
    # FUEL-SPECIFIC BEHAVIOR
    # -------------------------------------------------

    if fuel_type == "cng":

        # CNG demand is usually affected strongly by
        # commuter traffic.
        if is_rush_hour:
            demand += 6

    elif fuel_type == "diesel":

        # Slightly higher long-distance/commercial demand.
        demand += 3

    elif fuel_type == "ev":

        # EV charging demand is somewhat lower in this
        # synthetic dataset.
        demand -= 4

    # -------------------------------------------------
    # STATION EFFECT
    # -------------------------------------------------

    station_effect = {
        1: 5,
        2: 8,
        3: 2,
        4: -3,
        5: -1
    }

    demand += station_effect.get(
        station_id,
        0
    )

    # -------------------------------------------------
    # RANDOM REAL-WORLD VARIATION
    # -------------------------------------------------

    demand += np.random.normal(
        0,
        8
    )

    # -------------------------------------------------
    # LIMIT
    # -------------------------------------------------

    demand = max(
        5,
        min(
            100,
            demand
        )
    )

    return round(
        demand,
        2
    )


# =====================================================
# AVAILABILITY
# =====================================================

def determine_availability(
    demand,
    previous_availability,
    fuel_type,
    is_festival,
    festival_intensity,
    is_rush_hour
):

    score = demand

    # -------------------------------------------------
    # PREVIOUS STATE EFFECT
    # -------------------------------------------------

    if previous_availability == "Low":
        score += 7

    elif previous_availability == "Unavailable":
        score += 12

    # -------------------------------------------------
    # FESTIVAL EFFECT
    # -------------------------------------------------

    if is_festival:

        if festival_intensity == "High":
            score += 12

        elif festival_intensity == "Medium":
            score += 8

        elif festival_intensity == "Low":
            score += 4

    # -------------------------------------------------
    # RUSH HOUR
    # -------------------------------------------------

    if is_rush_hour:
        score += 5

    # -------------------------------------------------
    # FUEL EFFECT
    # -------------------------------------------------

    if fuel_type == "cng":
        score += 3

    elif fuel_type == "ev":
        score -= 5

    # -------------------------------------------------
    # RANDOM VARIATION
    # -------------------------------------------------

    score += np.random.normal(
        0,
        10
    )

    # -------------------------------------------------
    # CLASSIFICATION
    # -------------------------------------------------

    if score >= 82:

        return "Unavailable"

    elif score >= 60:

        return "Low"

    else:

        return "Available"


# =====================================================
# GENERATE DATA
# =====================================================

data = []

start_date = datetime(
    2025,
    1,
    1
)

# IMPORTANT:
# This represents the previous observation.
previous_availability = "Available"


for i in range(NUM_RECORDS):

    # -------------------------------------------------
    # STATION
    # -------------------------------------------------

    station = random.choice(
        stations
    )

    station_id = station["station_id"]

    # -------------------------------------------------
    # FUEL
    # -------------------------------------------------

    fuel_type = random.choice(
        fuel_types
    )

    # -------------------------------------------------
    # DATE
    # -------------------------------------------------

    random_days = random.randint(
        0,
        730
    )

    date = (
        start_date
        +
        timedelta(
            days=random_days
        )
    )

    # -------------------------------------------------
    # TIME
    # -------------------------------------------------

    hour = random.randint(
        0,
        23
    )

    # -------------------------------------------------
    # CALENDAR FEATURES
    # -------------------------------------------------

    day_of_week = date.weekday()

    is_weekend = int(
        day_of_week >= 5
    )

    is_rush_hour = int(
        (
            7 <= hour <= 10
        )
        or
        (
            17 <= hour <= 21
        )
    )

    is_night = int(
        (
            hour >= 22
        )
        or
        (
            hour <= 5
        )
    )

    # -------------------------------------------------
    # FESTIVAL
    # -------------------------------------------------

    is_festival, festival_name = detect_festival(
        date
    )

    # ALWAYS STRING — NEVER NaN
    festival_intensity = "None"

    if is_festival:

        festival_intensity = get_festival_intensity()

    # -------------------------------------------------
    # DEMAND
    # -------------------------------------------------

    historical_demand = calculate_demand(

        hour=hour,

        is_weekend=is_weekend,

        is_rush_hour=is_rush_hour,

        is_night=is_night,

        is_festival=is_festival,

        festival_intensity=festival_intensity,

        station_id=station_id,

        fuel_type=fuel_type
    )

    # -------------------------------------------------
    # SAVE THE PREVIOUS STATE BEFORE CHANGING IT
    # -------------------------------------------------

    previous_state = previous_availability

    # -------------------------------------------------
    # CURRENT AVAILABILITY
    # -------------------------------------------------

    current_availability = determine_availability(

        demand=historical_demand,

        previous_availability=previous_state,

        fuel_type=fuel_type,

        is_festival=is_festival,

        festival_intensity=festival_intensity,

        is_rush_hour=is_rush_hour
    )

    # -------------------------------------------------
    # STORE RECORD
    # -------------------------------------------------

    data.append({

        "station_id":
            station_id,

        "latitude":
            station["latitude"],

        "longitude":
            station["longitude"],

        "fuel_type":
            fuel_type,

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
            int(is_festival),

        "festival_name":
            festival_name,

        "festival_intensity":
            festival_intensity,

        "historical_demand":
            historical_demand,

        # IMPORTANT:
        # This is the PREVIOUS state.
        "previous_availability":
            previous_state,

        # This is the actual current target.
        "availability":
            current_availability
    })

    # -------------------------------------------------
    # UPDATE STATE FOR NEXT RECORD
    # -------------------------------------------------

    previous_availability = current_availability


# =====================================================
# DATAFRAME
# =====================================================

df = pd.DataFrame(
    data
)


# =====================================================
# VALIDATION
# =====================================================

print()
print("=" * 60)
print("🔍 DATASET VALIDATION")
print("=" * 60)

print()

print(
    "Festival intensity distribution:"
)

print(
    df[
        "festival_intensity"
    ].value_counts()
)

print()

print(
    "Festival name distribution:"
)

print(
    df[
        "festival_name"
    ].value_counts()
)

print()

print(
    "Missing values:"
)

print(
    df.isnull().sum()
)

print()

print(
    "Previous vs Current Availability:"
)

print(
    pd.crosstab(
        df[
            "previous_availability"
        ],
        df[
            "availability"
        ]
    )
)


# =====================================================
# SAVE
# =====================================================

output_file = (
    "fuelflow_training_data.csv"
)

df.to_csv(
    output_file,
    index=False
)


# =====================================================
# SUMMARY
# =====================================================

print()
print("=" * 60)
print(
    "🚗 FUELFLOW AI — TRAINING DATA GENERATED"
)
print("=" * 60)

print()

print(
    f"Total records: {len(df)}"
)

print()

print(
    "Fuel distribution:"
)

print(
    df[
        "fuel_type"
    ].value_counts()
)

print()

print(
    "Availability distribution:"
)

print(
    df[
        "availability"
    ].value_counts()
)

print()

print(
    "Festival records:",
    df[
        "is_festival"
    ].sum()
)

print()

print(
    "No-festival records:",
    (
        df[
            "is_festival"
        ] == 0
    ).sum()
)

print()

print(
    "Rush-hour records:",
    df[
        "is_rush_hour"
    ].sum()
)

print()

print(
    f"Dataset saved as: {output_file}"
)

print()

print("=" * 60)