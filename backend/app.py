from flask import Flask, jsonify, request
from flask_cors import CORS

import razorpay
import os
import hmac
import hashlib
import uuid


# =========================================================
# FLASK APPLICATION
# =========================================================

app = Flask(__name__)
CORS(app)


# =========================================================
# RAZORPAY TEST MODE
# =========================================================

RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")

razorpay_client = None

if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET:
    razorpay_client = razorpay.Client(
        auth=(
            RAZORPAY_KEY_ID,
            RAZORPAY_KEY_SECRET
        )
    )


# =========================================================
# STATION DATA
# =========================================================

stations = [

    {
        "id": 1,
        "name": "IndianOil Fuel Station",
        "location": "Harsh Nagar, Kanpur",
        "latitude": 26.4499,
        "longitude": 80.3319,
        "petrol": "Available",
        "diesel": "Available",
        "cng": "Low",
        "ev": "Available",
        "confidence": 82
    },

    {
        "id": 2,
        "name": "HPCL Fuel Station",
        "location": "Swaroop Nagar, Kanpur",
        "latitude": 26.4550,
        "longitude": 80.3400,
        "petrol": "Available",
        "diesel": "Low",
        "cng": "Available",
        "ev": "Available",
        "confidence": 89
    },

    {
        "id": 3,
        "name": "Bharat Petroleum",
        "location": "Arya Nagar, Kanpur",
        "latitude": 26.4420,
        "longitude": 80.3250,
        "petrol": "Unavailable",
        "diesel": "Available",
        "cng": "Available",
        "ev": "Low",
        "confidence": 76
    },

    {
        "id": 4,
        "name": "Reliance Fuel Station",
        "location": "Kakadeo, Kanpur",
        "latitude": 26.4702,
        "longitude": 80.3205,
        "petrol": "Available",
        "diesel": "Available",
        "cng": "Available",
        "ev": "Available",
        "confidence": 94
    }

]


# =========================================================
# HOME
# =========================================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "message": "FuelFlow AI Backend is Running!",
        "status": "online"
    })


# =========================================================
# GET STATIONS
# =========================================================

@app.route("/stations", methods=["GET"])
def get_stations():

    return jsonify(stations)


# =========================================================
# CREATE RAZORPAY ORDER
# =========================================================

@app.route("/create-order", methods=["POST"])
def create_order():

    # -----------------------------------------------------
    # CHECK RAZORPAY CONFIGURATION
    # -----------------------------------------------------

    if razorpay_client is None:

        return jsonify({
            "success": False,
            "error": "Razorpay Test Mode keys are not configured."
        }), 500


    try:

        # -------------------------------------------------
        # GET REQUEST DATA
        # -------------------------------------------------

        data = request.get_json() or {}

        station_id = data.get("station_id")

        fuel_type = data.get("fuel_type")

        quantity = float(
            data.get("quantity", 0)
        )


        # -------------------------------------------------
        # VALIDATE STATION ID
        # -------------------------------------------------

        if not station_id:

            return jsonify({
                "success": False,
                "error": "Station ID is required."
            }), 400


        # -------------------------------------------------
        # FIND STATION
        # -------------------------------------------------

        station = next(
            (
                item
                for item in stations
                if str(item["id"]) == str(station_id)
            ),
            None
        )


        if station is None:

            return jsonify({
                "success": False,
                "error": "Station not found."
            }), 404


        # -------------------------------------------------
        # VALIDATE FUEL TYPE
        # -------------------------------------------------

        if not fuel_type:

            return jsonify({
                "success": False,
                "error": "Fuel type is required."
            }), 400


        fuel_type = str(
            fuel_type
        ).lower()


        allowed_fuels = [
            "petrol",
            "diesel",
            "cng",
            "ev"
        ]


        if fuel_type not in allowed_fuels:

            return jsonify({
                "success": False,
                "error": "Invalid fuel type."
            }), 400


        # -------------------------------------------------
        # VALIDATE QUANTITY
        # -------------------------------------------------

        if quantity <= 0:

            return jsonify({
                "success": False,
                "error": "Invalid quantity."
            }), 400


        # -------------------------------------------------
        # CHECK AVAILABILITY
        # -------------------------------------------------

        availability = station.get(
            fuel_type,
            "Unavailable"
        )


        if str(availability).lower() == "unavailable":

            return jsonify({
                "success": False,
                "error": (
                    f"{fuel_type.title()} "
                    "is currently unavailable."
                )
            }), 400


        # -------------------------------------------------
        # DEMO PRICING
        # -------------------------------------------------

        prices = {

            "petrol": 95,

            "diesel": 88,

            "cng": 78,

            "ev": 12

        }


        price_per_unit = prices[
            fuel_type
        ]


        # -------------------------------------------------
        # CALCULATE TOTAL
        # -------------------------------------------------

        total_amount = round(
            quantity * price_per_unit,
            2
        )


        # -------------------------------------------------
        # RAZORPAY USES PAISE
        # -------------------------------------------------

        amount_in_paise = int(
            round(
                total_amount * 100
            )
        )


        # -------------------------------------------------
        # UNIQUE RECEIPT
        # -------------------------------------------------

        receipt = (
            "ff_"
            + uuid.uuid4().hex[:16]
        )


        # -------------------------------------------------
        # RAZORPAY ORDER DATA
        # -------------------------------------------------

        order_data = {

            "amount": amount_in_paise,

            "currency": "INR",

            "receipt": receipt,

            "notes": {

                "station_id":
                    str(station_id),

                "station_name":
                    station["name"],

                "fuel_type":
                    fuel_type,

                "quantity":
                    str(quantity),

                "project":
                    "FuelFlow AI"

            }

        }


        # -------------------------------------------------
        # CREATE RAZORPAY ORDER
        # -------------------------------------------------

        order = razorpay_client.order.create(
            data=order_data
        )


        # -------------------------------------------------
        # SEND ORDER TO FRONTEND
        # -------------------------------------------------

        return jsonify({

            "success": True,

            "order_id":
                order["id"],

            "amount":
                amount_in_paise,

            "amount_rupees":
                total_amount,

            "currency":
                "INR",

            "key_id":
                RAZORPAY_KEY_ID,

            "station_id":
                station_id,

            "station_name":
                station["name"],

            "fuel_type":
                fuel_type,

            "quantity":
                quantity

        })


    # -----------------------------------------------------
    # INVALID QUANTITY
    # -----------------------------------------------------

    except ValueError:

        return jsonify({

            "success": False,

            "error":
                "Quantity must be a valid number."

        }), 400


    # -----------------------------------------------------
    # OTHER ERROR
    # -----------------------------------------------------

    except Exception as e:

        print(
            "Razorpay order error:",
            str(e)
        )


        return jsonify({

            "success": False,

            "error":
                str(e)

        }), 500


# =========================================================
# VERIFY PAYMENT
# =========================================================

@app.route(
    "/verify-payment",
    methods=["POST"]
)
def verify_payment():

    try:

        # -------------------------------------------------
        # GET PAYMENT DATA
        # -------------------------------------------------

        data = request.get_json() or {}


        razorpay_order_id = data.get(
            "razorpay_order_id"
        )


        razorpay_payment_id = data.get(
            "razorpay_payment_id"
        )


        razorpay_signature = data.get(
            "razorpay_signature"
        )


        # -------------------------------------------------
        # VALIDATE PAYMENT DATA
        # -------------------------------------------------

        if not all([

            razorpay_order_id,

            razorpay_payment_id,

            razorpay_signature

        ]):

            return jsonify({

                "success":
                    False,

                "error":
                    "Incomplete payment details."

            }), 400


        # -------------------------------------------------
        # CHECK SECRET
        # -------------------------------------------------

        if not RAZORPAY_KEY_SECRET:

            return jsonify({

                "success":
                    False,

                "error":
                    "Razorpay secret is not configured."

            }), 500


        # -------------------------------------------------
        # CREATE HMAC MESSAGE
        # -------------------------------------------------

        message = (
            razorpay_order_id
            + "|"
            + razorpay_payment_id
        )


        # -------------------------------------------------
        # GENERATE SIGNATURE
        # -------------------------------------------------

        generated_signature = hmac.new(

            RAZORPAY_KEY_SECRET.encode(
                "utf-8"
            ),

            message.encode(
                "utf-8"
            ),

            hashlib.sha256

        ).hexdigest()


        # -------------------------------------------------
        # COMPARE SIGNATURES
        # -------------------------------------------------

        is_valid = hmac.compare_digest(

            generated_signature,

            razorpay_signature

        )


        # -------------------------------------------------
        # INVALID SIGNATURE
        # -------------------------------------------------

        if not is_valid:

            return jsonify({

                "success":
                    False,

                "error":
                    "Payment signature verification failed."

            }), 400


        # -------------------------------------------------
        # PAYMENT VERIFIED
        # -------------------------------------------------

        print(
            "=========================================="
        )

        print(
            "PAYMENT VERIFIED"
        )

        print(
            "Order ID:",
            razorpay_order_id
        )

        print(
            "Payment ID:",
            razorpay_payment_id
        )

        print(
            "=========================================="
        )


        return jsonify({

            "success":
                True,

            "message":
                "Payment verified successfully.",

            "payment_id":
                razorpay_payment_id,

            "order_id":
                razorpay_order_id

        })


    # -----------------------------------------------------
    # VERIFICATION ERROR
    # -----------------------------------------------------

    except Exception as e:

        print(
            "Payment verification error:",
            str(e)
        )


        return jsonify({

            "success":
                False,

            "error":
                str(e)

        }), 500


# =========================================================
# RUN SERVER
# =========================================================

if __name__ == "__main__":

    print(
        "=" * 60
    )

    print(
        "FUELFLOW AI BACKEND"
    )

    print(
        "=" * 60
    )


    if razorpay_client:

        print(
            "Razorpay: TEST MODE READY"
        )

    else:

        print(
            "Razorpay: KEYS NOT CONFIGURED"
        )


    print(
        "Server: http://127.0.0.1:5000"
    )

    print(
        "=" * 60
    )


    app.run(

        host="127.0.0.1",

        port=5000,

        debug=True

    )