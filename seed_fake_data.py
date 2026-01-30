import os
import random
import string
import argparse
import uuid
from datetime import datetime, timedelta
from math import sin, cos, sqrt, atan2, radians

from dotenv import load_dotenv
from pymongo import MongoClient, ASCENDING
from faker import Faker
import bcrypt

# ============================
# CONFIG
# ============================
load_dotenv()

# ✅ FORCE DATABASE NAME
MONGO_URI = "mongodb://localhost:27017/esarathi20"
DB_NAME_DEFAULT = "esarathi20"

fake = Faker()

VEHICLE_TYPES = ["car", "bike", "suv"]

STATUS_WEIGHTS = [
    ("completed", 0.6),
    ("pending",   0.15),
    ("accepted",  0.1),
    ("ongoing",   0.1),
    ("cancelled", 0.05),
]

TOTAL_DAYS = 60  # last 2 months

# ============================
# INDIAN NAMES 🇮🇳
# ============================
FIRST_NAMES = [
    "Aarav","Vivaan","Aditya","Arjun","Rohan","Rahul","Karthik","Suresh","Mahesh","Vikram",
    "Ananya","Priya","Sneha","Kavya","Divya","Pooja","Meera","Neha","Amit","Ravi","Nikhil","Keerthi"
]

LAST_NAMES = [
    "Sharma","Reddy","Shetty","Patel","Iyer","Nair","Naik","Rao","Gupta","Singh",
    "Kumar","Das","Verma","Mehta","Bhat","Hegde","Joshi","Kulkarni"
]

def indian_name():
    return random.choice(FIRST_NAMES), random.choice(LAST_NAMES)

# ============================
# LOCATIONS (MANGALURU / UDUPI)
# ============================
LOCATIONS = [
    ("Pumpwell, Mangaluru", 12.8539, 74.8543),
    ("Kadri, Mangaluru", 12.8968, 74.8580),
    ("Bejai, Mangaluru", 12.8922, 74.8429),
    ("Surathkal, Mangaluru", 12.9803, 74.8001),
    ("Ullal, Mangaluru", 12.8182, 74.8655),
    ("Manipal, Udupi", 13.3520, 74.7910),
    ("Udupi Bus Stand", 13.3392, 74.7424),
    ("Malpe, Udupi", 13.3635, 74.7034),
]

def get_location():
    return random.choice(LOCATIONS)

# ============================
# HELPERS
# ============================
def pick_status():
    x = random.random()
    cum = 0
    for s, w in STATUS_WEIGHTS:
        cum += w
        if x <= cum:
            return s
    return "completed"

def random_plate():
    return f"KA{random.randint(10,99)}{random.choice(string.ascii_uppercase)}{random.randint(1000,9999)}"

def hash_password(pw):
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt(rounds=4))

def haversine(lat1, lon1, lat2, lon2):
    R = 6371
    dlat = radians(lat2 - lat1)
    dlon = radians(lon2 - lon1)
    a = sin(dlat/2)**2 + cos(radians(lat1))*cos(radians(lat2))*sin(dlon/2)**2
    c = 2 * atan2(sqrt(a), sqrt(1-a))
    return R * c

# ✅ 100% UNIQUE EMAILS
def unique_email(existing):
    while True:
        fn, ln = indian_name()
        uid = uuid.uuid4().hex[:6]
        email = f"{fn}.{ln}.{uid}@gmail.com".lower()
        if email not in existing:
            existing.add(email)
            return email

# ============================
# 🔥 DYNAMIC RIDES PER DAY LOGIC
# ============================
def rides_for_day(day_start):
    """
    Weekdays: 120–200 rides
    Weekends: 180–260 rides
    """
    weekday = day_start.weekday()  # 0=Mon ... 6=Sun
    if weekday in [5, 6]:  # Saturday, Sunday
        return random.randint(180, 260)
    else:
        return random.randint(120, 200)

# ============================
# SEEDER
# ============================
def seed(db, users=300, captains=120, drop=False):
    users_col = db["users"]
    captains_col = db["captains"]
    rides_col = db["rides"]

    if drop:
        print("🗑 Dropping old collections...")
        users_col.drop()
        captains_col.drop()
        rides_col.drop()

    users_col.create_index([("email", ASCENDING)], unique=True)
    captains_col.create_index([("email", ASCENDING)], unique=True)

    # -------- USERS --------
    print("👤 Creating users...")
    email_set = set()
    user_docs = []

    for _ in range(users):
        fn, ln = indian_name()
        user_docs.append({
            "fullname": {"firstname": fn, "lastname": ln},
            "email": unique_email(email_set),
            "password": hash_password("password123").decode(),
        })

    user_ids = users_col.insert_many(user_docs).inserted_ids
    print(f"✅ Users created: {len(user_ids)}")

    # -------- CAPTAINS --------
    print("🚕 Creating captains...")
    email_set_c = set()
    captain_docs = []

    for _ in range(captains):
        fn, ln = indian_name()
        loc, lat, lng = get_location()
        vehicle_type = random.choice(VEHICLE_TYPES)

        captain_docs.append({
            "fullname": {"firstname": fn, "lastname": ln},
            "email": unique_email(email_set_c),
            "password": hash_password("driver123").decode(),
            "status": "active",
            "vehicle": {
                "type": vehicle_type,
                "plate": random_plate(),
                "capacity": 2 if vehicle_type == "bike" else random.randint(4, 7),
                "color": fake.color_name(),
            },
            "location": {"lat": lat, "lng": lng},
        })

    captain_ids = captains_col.insert_many(captain_docs).inserted_ids
    print(f"✅ Captains created: {len(captain_ids)}")

    # -------- RIDES (PERFECT DATE LOGIC + DYNAMIC COUNTS) --------
    print("📊 Creating rides with dynamic daily counts...")

    now = datetime.now()
    today_midnight = datetime(now.year, now.month, now.day)

    for d in range(TOTAL_DAYS - 1, -1, -1):
        day_start = today_midnight - timedelta(days=d)

        daily_rides_count = rides_for_day(day_start)
        rides = []

        for _ in range(daily_rides_count):
            uid = random.choice(user_ids)
            status = pick_status()
            cid = None if status in ["pending", "cancelled"] else random.choice(captain_ids)

            p_name, p_lat, p_lng = get_location()
            d_name, d_lat, d_lng = get_location()

            distance_km = haversine(p_lat, p_lng, d_lat, d_lng)
            distance_m = int(distance_km * 1000)

            speed = random.uniform(20, 45)
            duration_s = int((distance_km / speed) * 3600)

            base_fare = 40
            per_km = random.uniform(12, 25)
            fare = round(base_fare + distance_km * per_km, 2)

            createdAt = day_start + timedelta(seconds=random.randint(0, 86399))

            ride = {
                "user": uid,
                **({"captain": cid} if cid else {}),
                "pickup": p_name,
                "destination": d_name,
                "pickup_location": {"lat": p_lat, "lng": p_lng},
                "destination_location": {"lat": d_lat, "lng": d_lng},
                "distance": distance_m,
                "duration": duration_s,
                "fare": fare,
                "status": status,
                "vehicleType": random.choice(VEHICLE_TYPES),
                "createdAt": createdAt,
                "otp": str(random.randint(1000, 9999)),
            }

            rides.append(ride)

        rides_col.insert_many(rides)
        print(f"✅ {day_start.date()} → {daily_rides_count} rides")

    print("\n🎉 SEEDING COMPLETED!")
    print("Users:", users_col.count_documents({}))
    print("Captains:", captains_col.count_documents({}))
    print("Rides:", rides_col.count_documents({}))

# ============================
# MAIN
# ============================
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--drop", action="store_true")
    args = parser.parse_args()

    client = MongoClient(MONGO_URI)
    db = client[DB_NAME_DEFAULT]

    print("Connected to MongoDB:", DB_NAME_DEFAULT)

    seed(db, drop=args.drop)

if __name__ == "__main__":
    main()