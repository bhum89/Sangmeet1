import random
import pandas as pd
from faker import Faker

fake = Faker()
Faker.seed(0)
random.seed(0)

#Options
genders = ["Male", "Female", "Other"]
marital_status = ["Never Married", "Divorced", "Widowed"]
religions = ["Hindu", "Muslim", "Christian", "Sikh"]
castes = ["General", "OBC", "SC", "ST"]
mother_tongues = ["Hindi", "English", "Tamil", "Telugu"]
countries = ["India"]
states = ["Delhi", "Maharashtra", "Tamil Nadu", "Karnataka"]
cities = ["New Delhi", "Mumbai", "Chennai", "Bangalore"]
profile_for = ["Self", "Daughter", "Son", "Sister", "Brother"]

#Question Options
my_profile_options = [
     ["Name and Age", "Location", "Education and Profession", "All of the above"],
     ["Joint Family", "Nuclear Family", "Extended Family", "Other"],
     ["High School", "Bachelor's Degree", "Master's Degree", "Doctorate"],
     ["Self Employed", "Private Sector", "Government Job", "Unemployed"],
     ["Vegetarian", "Non-Vegetarian", "Vegan", "Jain"],
     ["Daily", "Weekly", "Rarely", "Never"],
     ["Yes", "No", "Occasionally", "Prefer not to say"],
     ["Vision Impairment", "Hearing Loss", "Physical Disability", "Other"],
     ["Fully independent", "Needs some assistance", "Completely dependent", "No preference"],
     ["Wheelchair", "Hearing Aids", "Prosthetics", "Other"],
     ["Yes, with the same disability", "Open to any disability", "No preference", "Wants an able-bodied partner"],
     ["Very important", "Somewhat important", "Not important", "No preference"],
     ["Yes", "No", "Doesn't matter", "No preference"],
     ["Wheelchair-accessible house", "Sign language communication", "Braille support", "All of the above"],
     ["Fully independent", "Partially dependent on family", "Government support", "No source of income"]
 ]

partner_preference_options = [
     ["18-25", "26-35", "36-50", "50+"],
     ["High School", "Bachelor's Degree", "Master's Degree", "No Preference"],
     ["Very important", "Somewhat important", "Not important", "No preference"],
     ["Yes", "No", "Open to any disability", "No preference"],
     ["Yes", "No", "Depends on the situation", "No preference"],
     ["Yes", "No", "Doesn't matter", "No preference"],
     ["Outgoing", "Reserved", "Balanced", "No preference"],
     ["Very important", "Somewhat important", "Not important", "No preference"],
     ["Yes", "No", "Doesn't matter", "No preference"],
     ["Yes", "No", "Doesn't matter", "No preference"],
     ["Yes", "No", "Doesn't matter", "No preference"],
     ["Fully supportive", "Partially supportive", "Independent partner", "No preference"],
     ["Yes", "No", "Doesn't matter", "No preference"],
     ["Very Comfortable", "Somewhat comfortable", "Uncomfortable", "No preference"],
     ["Yes", "No", "Maybe", "No preference"]
 ]

 # Descriptions
self_descriptions = [
     "I'm a software engineer who loves hiking, reading, and spending time with family.",
     "I'm a creative person who enjoys painting, music, and volunteering in my community.",
     "I'm passionate about technology and entrepreneurship, and I enjoy playing chess and cooking.",
     "I'm a family-oriented individual who loves traveling and exploring new cultures.",
     "I'm a fun-loving person who enjoys outdoor activities, movies, and trying different cuisines.",
 ]

partner_descriptions = [
     "Looking for someone who is kind, understanding, and values family.",
     "Seeking a partner who shares similar interests and has a good sense of humor.",
     "Want someone who is career-oriented but also values personal relationships.",
     "Looking for a life partner who is supportive, respectful, and open-minded.",
     "Seeking someone who is honest, caring, and enjoys the little moments in life.",
 ]

# # Generate user data
def generate_user_data(n=500):
     data = []

     for _ in range(n):
         enable_pv = random.choice(["Yes", "No"])

         user = {
             "FullName": fake.name(),
             "UserName": fake.user_name(),
             "Email": fake.email(),
             "Password": fake.password(),
             "CreateProfileFor": random.choice(profile_for),
             "Gender": random.choice(genders),
             "Height": f"{random.randint(150, 190)} cm",
             "DateOfBirth": fake.date_of_birth(minimum_age=18, maximum_age=40).strftime("%Y-%m-%d"),
             "Religion": random.choice(religions),
             "Caste": random.choice(castes),
             "MaritalStatus": random.choice(marital_status),
             "MotherTongue": random.choice(mother_tongues),
             "Country": "India",
             "State": random.choice(states),
             "City": random.choice(cities),
             "Pincode": fake.postcode(),
             "MobileNumber": fake.phone_number(),
             "EnableParentalVigilance": enable_pv,
             "ParentEmail": fake.email() if enable_pv == "Yes" else "",
             "ParentMobile": fake.phone_number() if enable_pv == "Yes" else "",
             "SelfDescription": random.choice(self_descriptions),
             "PartnerDescription": random.choice(partner_descriptions)
         }

         for i in range(15):
             user[f"MyProfile_Q{i+1}"] = random.choice(my_profile_options[i])
             user[f"PartnerPreference_Q{i+1}"] = random.choice(partner_preference_options[i])

         data.append(user)

     return pd.DataFrame(data)

# # Generate data
df = generate_user_data(500)

# # Arrange column order
reg_cols = [
     "FullName", "UserName", "Email", "Password", "CreateProfileFor", "Gender",
     "Height", "DateOfBirth", "Religion", "Caste", "MaritalStatus", "MotherTongue",
     "Country", "State", "City", "Pincode", "MobileNumber", "EnableParentalVigilance",
     "ParentEmail", "ParentMobile"
 ]
myprofile_cols = [f"MyProfile_Q{i+1}" for i in range(15)]
partnerpref_cols = [f"PartnerPreference_Q{i+1}" for i in range(15)]
desc_cols = ["SelfDescription", "PartnerDescription"]

ordered_columns = reg_cols + myprofile_cols + partnerpref_cols + desc_cols
df = df[ordered_columns]

# # Save to CSV
df.to_csv(r"C:\Users\Bhumika Tekam\OneDrive\Desktop\Sangmeet\my-react-app\synthetic_matrimonial_users_500_ordered.csv", index=False)
print("✅ File 'synthetic_matrimonial_users_500_ordered.csv' generated successfully.")

