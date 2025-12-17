
# # # from flask import Flask, request, jsonify
# # # from flask_cors import CORS
# # # import joblib
# # # import numpy as np
# # # from pymongo import MongoClient
# # # from sklearn.metrics.pairwise import cosine_similarity

# # # # Load models and encoders
# # # xgb_model = joblib.load("xgb_model.pkl")
# # # tfidf_vectorizer = joblib.load("tfidf_vectorizer.pkl")
# # # label_encoders = joblib.load("label_encoders.pkl")  # feature_name -> LabelEncoder

# # # # Flask app
# # # app = Flask(__name__)
# # # CORS(app)

# # # # MongoDB connection
# # # client = MongoClient("mongodb://localhost:27017/")
# # # db = client["Project"]
# # # users_col = db["users"]
# # # profiles_col = db["profiles"]
# # # partnerpref_col = db["partnerpreference"]

# # # # Label encoding helper
# # # def encode_fields(values, field_names):
# # #     encoded = []
# # #     for val, name in zip(values, field_names):
# # #         encoder = label_encoders.get(name)
# # #         try:
# # #             if encoder:
# # #                 val_encoded = encoder.transform([val])[0]
# # #             else:
# # #                 if isinstance(val, bool):
# # #                     val_encoded = int(val)
# # #                 else:
# # #                     val_encoded = float(val)
# # #         except Exception:
# # #             val_encoded = 0.0
# # #         encoded.append(np.float32(val_encoded))
# # #     return encoded

# # # @app.route('/match', methods=['POST'])
# # # def match():
# # #     data = request.json
# # #     email = data['email']
# # #     structured_raw = data['structured']
# # #     self_description = data['selfDescription']
# # #     partner_description = data['partnerDescription']

# # #     # Field names used in training
# # #     user_field_names = [
# # #         "CreateProfileFor", "Gender", "Height", "Religion", "Caste",
# # #         "MaritalStatus", "MotherTongue", "Country", "State", "City",
# # #         "Pincode", "EnableParentalVigilance", "ParentEmail"
# # #     ]
# # #     profile_field_names = [f"profile_{i}" for i in range(len(structured_raw['myProfileAnswers']))]
# # #     partner_field_names = [f"partner_{i}" for i in range(len(structured_raw['PartnerpreferenceAnswers']))]

# # #     # Extract values and encode
# # #     user_fields = [structured_raw[field] for field in user_field_names]
# # #     profile_answers = structured_raw['myProfileAnswers']
# # #     partner_answers = structured_raw['PartnerpreferenceAnswers']

# # #     encoded_user = encode_fields(user_fields, user_field_names)
# # #     encoded_profile = encode_fields(profile_answers, profile_field_names)
# # #     encoded_partner = encode_fields(partner_answers, partner_field_names)

# # #     # NLP - TF-IDF vectorization
# # #     tfidf_self_vec = tfidf_vectorizer.transform([self_description]).toarray()[0]
# # #     tfidf_partner_vec = tfidf_vectorizer.transform([partner_description]).toarray()[0]
# # #     user_tfidf_self_val = tfidf_self_vec[0]
# # #     user_tfidf_partner_val = tfidf_partner_vec[0]

# # #     # Combine to form user's full input vector
# # #     structured_input = np.array(
# # #         encoded_user + encoded_profile + encoded_partner + [user_tfidf_self_val, user_tfidf_partner_val],
# # #         dtype=np.float32
# # #     ).reshape(1, -1)

# # #     # Predict compatibility score for the current user
# # #     gbm_score = xgb_model.predict(structured_input)[0]

# # #     # Get all other users
# # #     all_users = list(users_col.find({"Email": {"$ne": email}}))
# # #     profiles = {doc['Email']: doc for doc in profiles_col.find()}
# # #     prefs = {doc['Email']: doc for doc in partnerpref_col.find()}

# # #     results = []

# # #     for user in all_users:
# # #         user_email = user['Email']
# # #         if user_email not in profiles or user_email not in prefs:
# # #             continue

# # #         try:
# # #             # Extract and encode their fields
# # #             raw_fields = [
# # #                 user['CreateProfileFor'], user['Gender'], user['Height'], user['Religion'], user['Caste'],
# # #                 user['MaritalStatus'], user['MotherTongue'], user['Country'], user['State'], user['City'],
# # #                 user['Pincode'], user['EnableParentalVigilance'], user['ParentEmail']
# # #             ]
# # #             encoded_user_fields = encode_fields(raw_fields, user_field_names)

# # #             profile_answers = [qa['answer'] for qa in profiles[user_email]['myProfileAnswers']]
# # #             partner_answers = [qa['answer'] for qa in prefs[user_email]['PartnerpreferenceAnswers']]

# # #             profile_field_names = [f"profile_{i}" for i in range(len(profile_answers))]
# # #             partner_field_names = [f"partner_{i}" for i in range(len(partner_answers))]

# # #             encoded_profile = encode_fields(profile_answers, profile_field_names)
# # #             encoded_partner = encode_fields(partner_answers, partner_field_names)

# # #             partner_self_desc = profiles[user_email]['selfDescription']
# # #             partner_pref_desc = prefs[user_email]['partnerDescription']

# # #             tfidf_self_val = tfidf_vectorizer.transform([partner_self_desc]).toarray()[0][0]
# # #             tfidf_partner_val = tfidf_vectorizer.transform([partner_pref_desc]).toarray()[0][0]

# # #             full_vector = encoded_user_fields + encoded_profile + encoded_partner + [tfidf_self_val, tfidf_partner_val]
# # #             partner_vector = np.array(full_vector, dtype=np.float32).reshape(1, -1)

# # #             partner_gbm_score = xgb_model.predict(partner_vector)[0]

# # #             # NLP similarity between descriptions
# # #             nlp_similarity = cosine_similarity(
# # #                 tfidf_vectorizer.transform([self_description]),
# # #                 tfidf_vectorizer.transform([partner_self_desc])
# # #             )[0][0]

# # #             avg_gbm = (gbm_score + partner_gbm_score) / 2
# # #             final_score = (avg_gbm + nlp_similarity) / 2

# # #             results.append({
# # #                 "email": user_email,
# # #                 "score": final_score
# # #             })

# # #         except Exception as e:
# # #             print(f"⚠️ Error processing {user_email}: {e}")
# # #             continue

# # #     sorted_results = sorted(results, key=lambda x: x['score'], reverse=True)
# # #     return jsonify({"matches": sorted_results[:5]})

# # # if __name__ == '__main__':
# # #     app.run(port=5000)
# # # from flask import Flask, request, jsonify
# # # from flask_cors import CORS
# # # import joblib
# # # import numpy as np
# # # from pymongo import MongoClient
# # # from sklearn.metrics.pairwise import cosine_similarity


# # # # Load models and encoders
# # # xgb_model = joblib.load("xgb_model.pkl")
# # # tfidf_vectorizer = joblib.load("tfidf_vectorizer.pkl")
# # # label_encoders = joblib.load("label_encoders.pkl")  # feature_name -> LabelEncoder

# # # # Flask app
# # # app = Flask(__name__)
# # # CORS(app)

# # # # MongoDB connection
# # # client = MongoClient("mongodb://localhost:27017/")
# # # db = client["Project"]
# # # users_col = db["users"]
# # # profiles_col = db["profiles"]
# # # partnerpref_col = db["partnerpreference"]

# # # # Label encoding helper
# # # def encode_fields(values, field_names):
# # #     encoded = []
# # #     for val, name in zip(values, field_names):
# # #         encoder = label_encoders.get(name)
# # #         try:
# # #             if encoder:
# # #                 val_encoded = encoder.transform([val])[0]
# # #             else:
# # #                 if isinstance(val, bool):
# # #                     val_encoded = int(val)
# # #                 else:
# # #                     val_encoded = float(val)
# # #         except Exception:
# # #             val_encoded = 0.0
# # #         encoded.append(np.float32(val_encoded))
# # #     return encoded

# # # #     return jsonify({"matches": sorted_results[:5]})
# # # # @app.route('/match', methods=['POST'])
# # # # def match():
# # # #     data = request.json
# # # #     print("\n📦 Incoming Request Data:")
# # # #     pprint.pprint(data)

# # # #     email = data['email']
# # # #     #structured_raw = data['structured']
    
# # # #     structured_raw = data.get('structured')
# # # #     print("\n🔎 structured_raw type:", type(structured_raw))
# # # #     pprint.pprint(structured_raw)

# # # #     self_description = data['selfDescription']
# # # #     partner_description = data['partnerDescription']

# # # #     print(f"\n🔎 Received matchmaking request for: {email}")

# # # #     # Field names used in training
# # # #     user_field_names = [
# # # #         "CreateProfileFor", "Gender", "Height", "Religion", "Caste",
# # # #         "MaritalStatus", "MotherTongue", "Country", "State", "City",
# # # #         "Pincode", "EnableParentalVigilance", "ParentEmail"
# # # #     ]
# # # #     profile_field_names = [f"profile_{i}" for i in range(len(structured_raw['myProfileAnswers']))]
# # # #     partner_field_names = [f"partner_{i}" for i in range(len(structured_raw['PartnerpreferenceAnswers']))]

# # # #     # Extract values and encode
# # # #     user_fields = [structured_raw[field] for field in user_field_names]
# # # #     profile_answers = structured_raw['myProfileAnswers']
# # # #     partner_answers = structured_raw['PartnerpreferenceAnswers']

# # # #     encoded_user = encode_fields(user_fields, user_field_names)
# # # #     encoded_profile = encode_fields(profile_answers, profile_field_names)
# # # #     encoded_partner = encode_fields(partner_answers, partner_field_names)

# # # #     # NLP - TF-IDF vectorization
# # # #     tfidf_self_vec = tfidf_vectorizer.transform([self_description]).toarray()[0]
# # # #     tfidf_partner_vec = tfidf_vectorizer.transform([partner_description]).toarray()[0]
# # # #     user_tfidf_self_val = tfidf_self_vec[0]
# # # #     user_tfidf_partner_val = tfidf_partner_vec[0]

# # # #     # Combine to form user's full input vector
# # # #     structured_input = np.array(
# # # #         encoded_user + encoded_profile + encoded_partner + [user_tfidf_self_val, user_tfidf_partner_val],
# # # #         dtype=np.float32
# # # #     ).reshape(1, -1)

# # # #     # Predict compatibility score for the current user
# # # #     gbm_score = xgb_model.predict(structured_input)[0]

# # # #     all_users = list(users_col.find({"Email": {"$ne": email}}))
# # # #     profiles = {doc['Email']: doc for doc in profiles_col.find()}
# # # #     prefs = {doc['Email']: doc for doc in partnerpref_col.find()}

# # # #     results = []
# # # #     skipped = []

# # # #     for user in all_users:
# # # #         user_email = user['Email']

# # # #         if user_email not in profiles:
# # # #             print(f"⚠️ Skipping {user_email}: Missing profile.")
# # # #             skipped.append((user_email, "no_profile"))
# # # #             continue
# # # #         if user_email not in prefs:
# # # #             print(f"⚠️ Skipping {user_email}: Missing partner preference.")
# # # #             skipped.append((user_email, "no_partner_pref"))
# # # #             continue

# # # #         try:
# # # #             raw_fields = [
# # # #                 user['CreateProfileFor'], user['Gender'], user['Height'], user['Religion'], user['Caste'],
# # # #                 user['MaritalStatus'], user['MotherTongue'], user['Country'], user['State'], user['City'],
# # # #                 user['Pincode'], user['EnableParentalVigilance'], user['ParentEmail']
# # # #             ]
# # # #             encoded_user_fields = encode_fields(raw_fields, user_field_names)

# # # #             profile_answers = [qa['answer'] for qa in profiles[user_email]['myProfileAnswers']]
# # # #             partner_answers = [qa['answer'] for qa in prefs[user_email]['PartnerpreferenceAnswers']]

# # # #             if len(profile_answers) != 15 or len(partner_answers) != 15:
# # # #                 print(f"⚠️ Skipping {user_email}: Incomplete answers (profile: {len(profile_answers)}, partner: {len(partner_answers)})")
# # # #                 skipped.append((user_email, "incomplete_answers"))
# # # #                 continue

# # # #             profile_field_names = [f"profile_{i}" for i in range(len(profile_answers))]
# # # #             partner_field_names = [f"partner_{i}" for i in range(len(partner_answers))]

# # # #             encoded_profile = encode_fields(profile_answers, profile_field_names)
# # # #             encoded_partner = encode_fields(partner_answers, partner_field_names)

# # # #             partner_self_desc = profiles[user_email].get('selfDescription', '')
# # # #             partner_pref_desc = prefs[user_email].get('partnerDescription', '')

# # # #             if not partner_self_desc or not partner_pref_desc:
# # # #                 print(f"⚠️ Skipping {user_email}: Missing descriptions.")
# # # #                 skipped.append((user_email, "missing_descriptions"))
# # # #                 continue

# # # #             tfidf_self_val = tfidf_vectorizer.transform([partner_self_desc]).toarray()[0][0]
# # # #             tfidf_partner_val = tfidf_vectorizer.transform([partner_pref_desc]).toarray()[0][0]

# # # #             full_vector = encoded_user_fields + encoded_profile + encoded_partner + [tfidf_self_val, tfidf_partner_val]
# # # #             partner_vector = np.array(full_vector, dtype=np.float32).reshape(1, -1)

# # # #             partner_gbm_score = xgb_model.predict(partner_vector)[0]

# # # #             # NLP similarity
# # # #             nlp_similarity = cosine_similarity(
# # # #                 tfidf_vectorizer.transform([self_description]),
# # # #                 tfidf_vectorizer.transform([partner_self_desc])
# # # #             )[0][0]

# # # #             avg_gbm = (gbm_score + partner_gbm_score) / 2
# # # #             final_score = (avg_gbm + nlp_similarity) / 2

# # # #             results.append({
# # # #                 "email": user_email,
# # # #                 "score": final_score
# # # #             })

# # # #             print(f"✅ Matched: {user_email} (Score: {final_score:.4f})")

# # # #         except Exception as e:
# # # #             print(f"❌ Error processing {user_email}: {e}")
# # # #             skipped.append((user_email, "exception"))
# # # #             continue

# # # #     sorted_results = sorted(results, key=lambda x: x['score'], reverse=True)
# # # #     print(f"\n✅ Final matches: {len(sorted_results)} | Skipped: {len(skipped)}")

# # # #     return jsonify({
# # # #         "matches": sorted_results[:5],
# # # #         "debug": {
# # # #             "totalCandidates": len(all_users),
# # # #             "successfulMatches": len(results),
# # # #             "skippedUsers": skipped
# # # #         }
# # # #     })
# # # @app.route('/match', methods=['POST'])
# # # @cross_origin()
# # # def match():
# # #     try:
# # #         structured_raw = request.get_json()
# # #         print("Incoming matchmaking request:", structured_raw)

# # #         # ✅ Extract data from request
# # #         email = structured_raw["email"]
# # #         structured = structured_raw["structured"]
# # #         self_description = structured_raw["selfDescription"]
# # #         partner_description = structured_raw["partnerDescription"]

# # #         # ✅ Split structured answers into profile and partner preference
# # #         half = len(structured) // 2
# # #         profile_answers = structured[:half]
# # #         partner_answers = structured[half:]

# # #         profile_field_names = [f"profile_{i}" for i in range(half)]
# # #         partner_field_names = [f"partner_{i}" for i in range(half)]

# # #         # ✅ Create input feature dict
# # #         input_features = dict(zip(profile_field_names + partner_field_names, profile_answers + partner_answers))
# # #         print("Final structured features for model:", input_features)

# # #         # ✅ Encode features (label encoders previously loaded)
# # #         encoded_features = []
# # #         for key in profile_field_names + partner_field_names:
# # #             value = input_features[key]
# # #             encoder = encoders.get(key)
# # #             if encoder:
# # #                 encoded_value = encoder.transform([value])[0] if value in encoder.classes_ else 0
# # #                 encoded_features.append(encoded_value)
# # #             else:
# # #                 encoded_features.append(0)  # Default/fallback

# # #         # ✅ Predict compatibility using GBM model against all others
# # #         results = []

# # #         for idx, candidate in all_users.iterrows():
# # #             if candidate["Email"] == email:
# # #                 continue  # skip self

# # #             # Compare against this candidate using AI logic
# # #             candidate_features = candidate[profile_field_names + partner_field_names].tolist()
# # #             score_structured = model.predict([encoded_features])[0]

# # #             # ✅ NLP similarity
# # #             desc_1 = self_description
# # #             desc_2 = candidate["SelfDescription"]
# # #             vector_1 = tfidf.transform([desc_1])
# # #             vector_2 = tfidf.transform([desc_2])
# # #             similarity = cosine_similarity(vector_1, vector_2)[0][0]

# # #             final_score = round(((score_structured + similarity) / 2) * 100, 2)

# # #             results.append({
# # #                 "name": candidate["FullName"],
# # #                 "email": candidate["Email"],
# # #                 "score": final_score
# # #             })

# # #         # ✅ Sort and return top 5
# # #         results = sorted(results, key=lambda x: x["score"], reverse=True)[:5]
# # #         return jsonify({"matches": results})

# # #     except Exception as e:
# # #         print("🔥 Error in matchmaking:", e)
# # #         return jsonify({"error": "Internal server error"}), 500

# # # if __name__ == '__main__':
# # #     app.run(port=5000)
# # from flask import Flask, request, jsonify
# # from flask_cors import CORS, cross_origin
# # import joblib
# # import numpy as np
# # from pymongo import MongoClient
# # from sklearn.metrics.pairwise import cosine_similarity

# # # Load models and encoders
# # xgb_model = joblib.load("xgb_model.pkl")
# # tfidf_vectorizer = joblib.load("tfidf_vectorizer.pkl")
# # label_encoders = joblib.load("label_encoders.pkl")  # Dict[str, LabelEncoder]

# # # Flask app setup
# # app = Flask(__name__)
# # CORS(app)

# # # MongoDB connection
# # client = MongoClient("mongodb://localhost:27017/")
# # db = client["Project"]
# # users_col = db["users"]
# # profiles_col = db["profiles"]
# # partnerpref_col = db["partnerpreference"]

# # # Helper to encode values using label encoders
# # def encode_fields(values, field_names):
# #     encoded = []
# #     for val, name in zip(values, field_names):
# #         encoder = label_encoders.get(name)
# #         try:
# #             if encoder:
# #                 val_encoded = encoder.transform([val])[0]
# #             else:
# #                 if isinstance(val, bool):
# #                     val_encoded = int(val)
# #                 else:
# #                     val_encoded = float(val)
# #         except Exception:
# #             val_encoded = 0.0
# #         encoded.append(np.float32(val_encoded))
# #     return encoded

# # @app.route('/match', methods=['POST'])
# # @cross_origin()
# # def match():
# #     try:
# #         data = request.get_json()
# #         print("📥 Incoming matchmaking request:", data)

# #         email = data["email"]
# #         structured = data["structured"]  # Expecting a list of question-answer objects
# #         self_description = data["selfDescription"]
# #         partner_description = data["partnerDescription"]

# #         # Extract answers from structured profile and partner preference
# #         half = len(structured) // 2
# #         profile_answers = [qa["answer"] for qa in structured[:half]]
# #         partner_answers = [qa["answer"] for qa in structured[half:]]

# #         profile_field_names = [f"profile_{i}" for i in range(half)]
# #         partner_field_names = [f"partner_{i}" for i in range(half)]

# #         input_features = dict(zip(profile_field_names + partner_field_names, profile_answers + partner_answers))

# #         # Encode structured features
# #         encoded_features = []
# #         for key in profile_field_names + partner_field_names:
# #             value = input_features[key]
# #             encoder = label_encoders.get(key)
# #             if encoder:
# #                 encoded_value = encoder.transform([value])[0] if value in encoder.classes_ else 0
# #                 encoded_features.append(encoded_value)
# #             else:
# #                 encoded_features.append(0)

# #         # NLP vectorization
# #         tfidf_self = tfidf_vectorizer.transform([self_description])
# #         tfidf_partner = tfidf_vectorizer.transform([partner_description])
# #         self_vec = tfidf_self.toarray()[0]
# #         partner_vec = tfidf_partner.toarray()[0]
# #         self_val = self_vec[0] if len(self_vec) > 0 else 0.0
# #         partner_val = partner_vec[0] if len(partner_vec) > 0 else 0.0

# #         # Final feature vector
# #         structured_input = np.array(encoded_features + [self_val, partner_val], dtype=np.float32).reshape(1, -1)
# #         user_score = xgb_model.predict(structured_input)[0]

# #         # Fetch all other users for comparison
# #         all_users = list(users_col.find({"Email": {"$ne": email}}))
# #         profiles = {p["Email"]: p for p in profiles_col.find()}
# #         prefs = {p["Email"]: p for p in partnerpref_col.find()}

# #         results = []

# #         for user in all_users:
# #             user_email = user["Email"]

# #             if user_email not in profiles or user_email not in prefs:
# #                 continue

# #             profile_data = profiles[user_email]
# #             partner_data = prefs[user_email]

# #             try:
# #                 partner_profile_answers = [qa["answer"] for qa in profile_data["myProfileAnswers"]]
# #                 partner_pref_answers = [qa["answer"] for qa in partner_data["PartnerpreferenceAnswers"]]

# #                 if len(partner_profile_answers) != half or len(partner_pref_answers) != half:
# #                     continue

# #                 partner_field_names_profile = [f"profile_{i}" for i in range(half)]
# #                 partner_field_names_pref = [f"partner_{i}" for i in range(half)]

# #                 partner_input_features = dict(zip(partner_field_names_profile + partner_field_names_pref,
# #                                                   partner_profile_answers + partner_pref_answers))

# #                 encoded_partner = []
# #                 for key in partner_field_names_profile + partner_field_names_pref:
# #                     value = partner_input_features[key]
# #                     encoder = label_encoders.get(key)
# #                     if encoder:
# #                         val = encoder.transform([value])[0] if value in encoder.classes_ else 0
# #                         encoded_partner.append(val)
# #                     else:
# #                         encoded_partner.append(0)

# #                 partner_self_desc = profile_data.get("selfDescription", "")
# #                 partner_pref_desc = partner_data.get("partnerDescription", "")
# #                 tfidf_self_vec = tfidf_vectorizer.transform([partner_self_desc]).toarray()[0]
# #                 tfidf_pref_vec = tfidf_vectorizer.transform([partner_pref_desc]).toarray()[0]
# #                 tfidf_self_val = tfidf_self_vec[0] if len(tfidf_self_vec) > 0 else 0.0
# #                 tfidf_pref_val = tfidf_pref_vec[0] if len(tfidf_pref_vec) > 0 else 0.0

# #                 partner_vector = np.array(encoded_partner + [tfidf_self_val, tfidf_pref_val], dtype=np.float32).reshape(1, -1)
# #                 partner_score = xgb_model.predict(partner_vector)[0]

# #                 # NLP cosine similarity between self-descriptions
# #                 sim = cosine_similarity(tfidf_self, tfidf_vectorizer.transform([partner_self_desc]))[0][0]

# #                 avg_gbm = (user_score + partner_score) / 2
# #                 final_score = (avg_gbm + sim) / 2

# #                 results.append({
# #                     "email": user_email,
# #                     "name": user.get("FullName", ""),
# #                     "score": round(final_score * 100, 2)
# #                 })

# #             except Exception as e:
# #                 print(f"❌ Error processing {user_email}: {e}")
# #                 continue

# #         sorted_results = sorted(results, key=lambda x: x["score"], reverse=True)[:5]
# #         return jsonify({"matches": sorted_results})

# #     except Exception as e:
# #         print("🔥 Error in matchmaking:", e)
# #         return jsonify({"error": "Internal server error"}), 500

# # if __name__ == '__main__':
# #     app.run(port=5000)
# from flask import Flask, request, jsonify
# from flask_cors import CORS
# from pymongo import MongoClient
# import joblib
# import numpy as np
# from sklearn.metrics.pairwise import cosine_similarity

# app = Flask(__name__)
# CORS(app)

# gbm_model = joblib.load('xgb_model.pkl')
# tfidf = joblib.load('tfidf_vectorizer.pkl')
# encoders = joblib.load('label_encoders.pkl')
# feature_order = joblib.load('feature_order.joblib')  # list of 45 feature names in order

# # MongoDB connection
# client = MongoClient("mongodb://localhost:27017/")
# db = client["Project"]
# users_col = db["users"]
# profiles_col = db["profiles"]
# prefs_col = db["partnerpreferences"]

# @app.route('/match', methods=['POST'])
# def match():
#     data = request.get_json()
#     email = data.get('email')
#     if not email:
#         return jsonify({"error": "Email required"}), 400

#     print(f"🔎 Received matchmaking request for: {email}")

#     # Fetch current user
#     user_doc = users_col.find_one({'Email': email})
#     profile_doc = profiles_col.find_one({'Email': email})
#     pref_doc = prefs_col.find_one({'Email': email})

#     if not user_doc or not profile_doc or not pref_doc:
#         return jsonify({"error": "User profile or preferences not found"}), 404

#     current_gender = user_doc.get("Gender")
#     current_desc = profile_doc.get("selfDescription", "")
#     partner_desc = pref_doc.get("partnerDescription", "")

#     # Extract structured features
#     def extract_features(profile_answers, pref_answers):
#         answers = [q["answer"] for q in profile_answers + pref_answers]
#         return dict(zip(feature_order, answers))

#     structured_input = extract_features(
#         profile_doc["myProfileAnswers"],
#         pref_doc["PartnerpreferenceAnswers"]
#     )

#     # Label encode
#     # def encode_input(data_dict):
#     #     return [
#     #         encoders[feat].transform([data_dict[feat]])[0]
#     #         if feat in data_dict else 0
#     #         for feat in feature_order
#     #     ]
#     def safe_transform(encoder, value):
#         value = value.strip()
#         if value not in encoder.classes_:
#             print(f"⚠️ Unseen value: '{value}', replacing with '{encoder.classes_[0]}'")
#             return encoder.transform([encoder.classes_[0]])[0]
#         return encoder.transform([value])[0]

#     # Encode structured features
#     # def encode_input(data_dict):
#     #     return [
#     #         safe_transform(encoders[feat], data_dict[feat])
#     #         if feat in data_dict else 0
#     #         for feat in feature_order
#     #     ]
      
#     X_input = np.array(encode_input(structured_input)).reshape(1, -1)
#     tfidf_input = tfidf.transform([current_desc + " " + partner_desc])

#     # Get all opposite-gender candidates
#     candidates = users_col.find({'Gender': {'$ne': current_gender}})
#     results = []

#     for c in candidates:
#         c_email = c["Email"]
#         c_profile = profiles_col.find_one({'Email': c_email})
#         c_pref = prefs_col.find_one({'Email': c_email})

#         if not c_profile or not c_pref:
#             continue

#         try:
#             c_struct = extract_features(c_profile["myProfileAnswers"], c_pref["PartnerpreferenceAnswers"])
#             c_X = np.array(encode_input(c_struct)).reshape(1, -1)
#             score_structured = gbm_model.predict(np.abs(X_input - c_X))[0]

#             c_description = c_profile.get("selfDescription", "") + " " + c_pref.get("partnerDescription", "")
#             score_nlp = cosine_similarity(tfidf_input, tfidf.transform([c_description]))[0][0]

#             final_score = (score_structured + score_nlp) / 2

#             results.append({
#                 "Email": c["Email"],
#                 "FullName": c["FullName"],
#                 "Gender": c["Gender"],
#                 "City": c.get("City", ""),
#                 "State": c.get("State", ""),
#                 "Religion": c.get("Religion", ""),
#                 "MaritalStatus": c.get("MaritalStatus", ""),
#                 "Height": c.get("Height", ""),
#                 "score": round(final_score, 4)
#             })

#         except Exception as e:
#             print(f"⚠️ Error processing {c_email}: {e}")
#             continue

#     # Sort and return top 5
#     sorted_matches = sorted(results, key=lambda x: x["score"], reverse=True)[:5]
#     # return jsonify(sorted_matches)
#     return jsonify({"matches": sorted_matches})

# if __name__ == '__main__':
#     app.run(port=5000, debug=True)
from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
import joblib
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)
CORS(app)

# Load models and encoders
gbm_model = joblib.load('xgb_model.pkl')
tfidf = joblib.load('tfidf_vectorizer.pkl')
encoders = joblib.load('label_encoders.pkl')
feature_order = joblib.load('feature_order.joblib')  # list of 45 feature names in order

# MongoDB connection
client = MongoClient("mongodb://localhost:27017/")
db = client["Project"]
users_col = db["users"]
profiles_col = db["profiles"]
prefs_col = db["partnerpreferences"]

# --- Utility functions ---

def safe_transform(encoder, val):
    try:
        return encoder.transform([val])[0]
    except:
        return 0

def encode_input(data_dict):
    encoded = []
    for feat in feature_order:
        val = data_dict.get(feat, "").strip()
        if feat in encoders:
            encoded.append(safe_transform(encoders[feat], val))
        else:
            # Numeric or unencoded features (like Pincode)
            try:
                encoded.append(float(val))
            except:
                encoded.append(0.0)
    return encoded

def extract_features(profile_answers, pref_answers):
    answers = [q["answer"] for q in profile_answers + pref_answers]
    return dict(zip(feature_order, answers))


# --- Matchmaking route ---

@app.route('/match', methods=['POST'])
def match():
    data = request.get_json()
    email = data.get('email')
    if not email:
        return jsonify({"error": "Email required"}), 400

    print(f"🔎 Received matchmaking request for: {email}")

    # Fetch current user data
    user_doc = users_col.find_one({'Email': email})
    profile_doc = profiles_col.find_one({'Email': email})
    pref_doc = prefs_col.find_one({'Email': email})

    if not user_doc or not profile_doc or not pref_doc:
        return jsonify({"error": "User profile or preferences not found"}), 404

    current_gender = user_doc.get("Gender")
    current_desc = profile_doc.get("selfDescription", "")
    partner_desc = pref_doc.get("partnerDescription", "")

    # Structured input
    structured_input = extract_features(
        profile_doc["myProfileAnswers"],
        pref_doc["PartnerpreferenceAnswers"]
    )

    X_input = np.array(encode_input(structured_input)).reshape(1, -1)
    tfidf_input = tfidf.transform([current_desc + " " + partner_desc])

    # Find all opposite-gender candidates
    candidates = users_col.find({'Gender': {'$ne': current_gender}})
    results = []

    for c in candidates:
        c_email = c["Email"]
        c_profile = profiles_col.find_one({'Email': c_email})
        c_pref = prefs_col.find_one({'Email': c_email})

        if not c_profile or not c_pref:
            continue

        try:
            c_struct = extract_features(
                c_profile["myProfileAnswers"],
                c_pref["PartnerpreferenceAnswers"]
            )
            c_X = np.array(encode_input(c_struct)).reshape(1, -1)

            score_structured = gbm_model.predict(np.abs(X_input - c_X))[0]

            c_description = c_profile.get("selfDescription", "") + " " + c_pref.get("partnerDescription", "")
            score_nlp = cosine_similarity(tfidf_input, tfidf.transform([c_description]))[0][0]

            final_score = (score_structured + score_nlp) / 2

            results.append({
                "Email": c["Email"],
                "FullName": c.get("FullName", ""),
                "Gender": c.get("Gender", ""),
                "City": c.get("City", ""),
                "State": c.get("State", ""),
                "Religion": c.get("Religion", ""),
                "MaritalStatus": c.get("MaritalStatus", ""),
                "Height": c.get("Height", ""),
                "score": round(final_score, 4)
            })

        except Exception as e:
            print(f"⚠️ Error processing {c_email}: {e}")
            continue

    # Return top 5 matches
    sorted_matches = sorted(results, key=lambda x: x["score"], reverse=True)[:5]
    return jsonify({"matches": sorted_matches})


if __name__ == '__main__':
    app.run(port=5000, debug=True)
