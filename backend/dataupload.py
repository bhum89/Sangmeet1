import pandas as pd
from pymongo import MongoClient

# Connect to MongoDB
client = MongoClient("mongodb://localhost:27017/")
db = client["Project"]  # Your database name

# Full paths to CSV files
users_csv = r"C:\Users\Bhumika Tekam\OneDrive\Desktop\Sangmeet\backend\users.csv"
profiles_csv = r"C:\Users\Bhumika Tekam\OneDrive\Desktop\Sangmeet\backend\profiles.csv"
preferences_csv = r"C:\Users\Bhumika Tekam\OneDrive\Desktop\Sangmeet\backend\partnerpreferences.csv"

# Read CSVs
users_df = pd.read_csv(users_csv)
profiles_df = pd.read_csv(profiles_csv)
preferences_df = pd.read_csv(preferences_csv)

# Clear existing collections (optional during testing)
db.users.delete_many({})
db.profiles.delete_many({})
db.partnerpreferences.delete_many({})

# Insert data into collections
db.users.insert_many(users_df.to_dict(orient="records"))
db.profiles.insert_many(profiles_df.to_dict(orient="records"))
db.partnerpreferences.insert_many(preferences_df.to_dict(orient="records"))

print("✅ Data imported successfully into MongoDB!")
