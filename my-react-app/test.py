# # import pandas as pd
# # import numpy as np
# # from sklearn.preprocessing import LabelEncoder
# # from sklearn.model_selection import train_test_split
# # from xgboost import XGBRegressor
# # from sklearn.metrics import mean_squared_error, r2_score
# # from sklearn.feature_extraction.text import TfidfVectorizer
# # from sklearn.metrics.pairwise import cosine_similarity
# # import matplotlib.pyplot as plt
# # import seaborn as sns

# # # -------------------------------------
# # # Load dataset
# # # -------------------------------------
# # df = pd.read_csv(r"C:\Users\Bhumika Tekam\OneDrive\Desktop\Sangmeet\my-react-app\synthetic_matrimonial_users_500_ordered.csv")

# # # Drop irrelevant or sensitive columns
# # drop_cols = ["UserName", "Email", "Password", "ConfirmPassword", "Country", "State", "Pincode",
# #              "MobileNumber", "UploadDocument", "ParentEmail", "ParentMobile", "EnableParentalVigilance"]
# # df.drop(columns=drop_cols, inplace=True)

# # # Handle missing values in Q8 and Q10
# # df['Q8'].fillna("Neutral", inplace=True)
# # df['Q10'].fillna("Neutral", inplace=True)

# # # Label encoding for categorical fields (except text fields)
# # label_encoders = {}
# # for col in df.select_dtypes(include='object').columns:
# #     if col not in ["selfDescription", "partnerDescription", "FullName", "DateOFBirth"]:
# #         le = LabelEncoder()
# #         df[col] = le.fit_transform(df[col])
# #         label_encoders[col] = le

# # # -------------------------------------
# # # Create compatibility score (synthetic)
# # # -------------------------------------
# # preference_cols = [f"P{i}" for i in range(1, 16)]
# # self_cols = [f"Q{i}" for i in range(1, 16)]
# # df["CompatibilityScore"] = (
# #     df[preference_cols].sum(axis=1) * 0.6 +
# #     df[self_cols].sum(axis=1) * 0.4
# # )

# # # -------------------------------------
# # # Train XGBoost Model
# # # -------------------------------------
# # X = df.drop(columns=["CompatibilityScore", "FullName", "DateOFBirth", "selfDescription", "partnerDescription"])
# # y = df["CompatibilityScore"]
# # X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# # model = XGBRegressor(n_estimators=400, learning_rate=0.5, max_depth=2, random_state=42)
# # model.fit(X_train, y_train)
# # y_pred = model.predict(X_test)

# # # Store GBM predictions in full dataset
# # df["GBMCompatibilityScore"] = model.predict(X)

# # # -------------------------------------
# # # Evaluate Model
# # # -------------------------------------
# # rmse = np.sqrt(mean_squared_error(y_test, y_pred))
# # r2 = r2_score(y_test, y_pred)

# # print(f"\n✅ Model Evaluation:")
# # print(f"🔹 RMSE: {rmse:.2f}")
# # print(f"🔹 R² Score: {r2:.2f}")

# # # -------------------------------------
# # # NLP - TF-IDF + Cosine Similarity
# # # -------------------------------------
# # df["CombinedText"] = df["selfDescription"] + " " + df["partnerDescription"]
# # vectorizer = TfidfVectorizer()
# # tfidf_matrix = vectorizer.fit_transform(df["CombinedText"])

# # # Similarity with self (used as NLP score)
# # nlp_scores = np.diagonal(cosine_similarity(tfidf_matrix)) * 100
# # df["NLPCompatibilityScore"] = nlp_scores

# # # -------------------------------------
# # # Final Score = Weighted GBM + NLP
# # # -------------------------------------
# # alpha = 0.5
# # df["FinalCompatibilityScore"] = (
# #     alpha * df["GBMCompatibilityScore"] + (1 - alpha) * df["NLPCompatibilityScore"]
# # )

# # # -------------------------------------
# # # Plot Prediction
# # # -------------------------------------
# # plt.figure(figsize=(10, 6))
# # sns.scatterplot(x=y_test, y=y_pred)
# # plt.plot([min(y_test), max(y_test)], [min(y_test), max(y_test)], color='red', linestyle="--")
# # plt.xlabel("Actual Compatibility Score")
# # plt.ylabel("Predicted GBM Score")
# # plt.title(f"XGBoost Prediction (RMSE: {rmse:.2f}, R²: {r2:.2f})")
# # plt.grid(True)
# # plt.tight_layout()
# # plt.show()

# # # -------------------------------------
# # # Matching Function
# # # -------------------------------------
# # def suggest_matches(user_index=10, top_n=5):
# #     gender = df.loc[user_index, "Gender"]
# #     opposite_gender = 1 - gender  # Assuming binary gender: 0 = Female, 1 = Male

# #     # Cosine similarity with selected user
# #     sim_scores = cosine_similarity(tfidf_matrix[user_index], tfidf_matrix).flatten()
# #     df["TextSimilarityScore"] = sim_scores * 100

# #     # Update NLP and final scores based on that
# #     df["NLPCompatibilityScore"] = df["TextSimilarityScore"]
# #     df["FinalCompatibilityScore"] = (
# #         alpha * df["GBMCompatibilityScore"] + (1 - alpha) * df["NLPCompatibilityScore"]
# #     )

# #     # Filter for opposite gender
# #     matched = df[df["Gender"] == opposite_gender].copy()
# #     matched = matched.drop(index=user_index, errors='ignore')

# #     # Sort and return top N
# #     matched = matched.sort_values(by="FinalCompatibilityScore", ascending=False).head(top_n)
# #     return matched[["FullName", "selfDescription", "GBMCompatibilityScore", "NLPCompatibilityScore", "FinalCompatibilityScore"]]

# # # -------------------------------------
# # # Suggest Matches for User 10
# # # -------------------------------------
# # print("\n🔥 Top Matches for User 10:")
# # print(suggest_matches(10).to_string(index=False))

# import pandas as pd
# import numpy as np
# from sklearn.feature_extraction.text import TfidfVectorizer
# from sklearn.metrics.pairwise import cosine_similarity
# from sklearn.preprocessing import LabelEncoder
# from xgboost import XGBRegressor
# from sklearn.model_selection import train_test_split
# from sklearn.metrics import mean_squared_error, r2_score
# import matplotlib.pyplot as plt
# from itertools import product

# # 1. Load CSV
# df = pd.read_csv(r"C:\Users\Bhumika Tekam\OneDrive\Desktop\Sangmeet\my-react-app\synthetic_matrimonial_users_500_ordered.csv")

# # 2. Define relevant columns
# profile_cols = [f"MyProfile_Q{i}" for i in range(1, 16)]
# pref_cols = [f"PartnerPreference_Q{i}" for i in range(1, 16)]

# # 3. Encode all Q&A as numbers
# le = LabelEncoder()
# for col in profile_cols + pref_cols:
#     df[col] = le.fit_transform(df[col].astype(str))

# # 4. Split users by gender
# males = df[df['Gender'] == 'Male'].reset_index(drop=True)
# females = df[df['Gender'] == 'Female'].reset_index(drop=True)

# # 5. Generate all male-female pairs
# pairs = list(product(males.index, females.index))

# # 6. Prepare feature vectors and synthetic target scores
# X_numeric = []
# X_text_sim = []
# y_scores = []

# # 7. Setup TF-IDF on all descriptions
# tfidf = TfidfVectorizer()
# all_desc = pd.concat([df['SelfDescription'], df['PartnerDescription']]).unique()
# tfidf.fit(all_desc)

# for m_idx, f_idx in pairs:
#     male = males.loc[m_idx]
#     female = females.loc[f_idx]

#     # Numerical Q&A similarity
#     qa_diff = np.abs(female[pref_cols].values - male[profile_cols].values)
#     X_numeric.append(qa_diff)

#     # NLP similarity
#     vec1 = tfidf.transform([female['PartnerDescription']])
#     vec2 = tfidf.transform([male['SelfDescription']])
#     text_sim = cosine_similarity(vec1, vec2)[0][0]
#     X_text_sim.append([text_sim])

#     # Final score = 70% numerical + 30% text similarity
#     qa_score = 1 - (np.mean(qa_diff) / qa_diff.max())
#     final_score = 0.7 * qa_score + 0.3 * text_sim
#     y_scores.append(final_score)

# # 8. Convert to arrays
# X_numeric = np.array(X_numeric)
# X_text_sim = np.array(X_text_sim)
# X = np.hstack([X_numeric, X_text_sim])
# y = np.array(y_scores)

# # 9. Train-Test Split
# X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# # 10. Train the XGBoost Regressor
# model = XGBRegressor(n_estimators=20, learning_rate=0.1, max_depth=4, random_state=42)
# model.fit(X_train, y_train)

# # 11. Evaluate
# y_pred = model.predict(X_test)
# #rmse = mean_squared_error(y_test, y_pred, squared=False)
# rmse = np.sqrt(mean_squared_error(y_test, y_pred))

# r2 = r2_score(y_test, y_pred)

# # 12. Plot results
# plt.figure(figsize=(6, 4))
# plt.scatter(y_test, y_pred, color='blue')
# plt.plot([0, 1], [0, 1], 'r--')
# plt.xlabel("Actual Compatibility Score")
# plt.ylabel("Predicted Score")
# plt.title("XGBoost Model: Actual vs Predicted")
# plt.grid(True)
# plt.tight_layout()
# plt.show()

# # 13. Print metrics
# print(f"RMSE: {rmse:.4f}")
# print(f"R² Score: {r2:.4f}")



import pandas as pd
import numpy as np
import joblib
import matplotlib.pyplot as plt
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import LabelEncoder
from xgboost import XGBRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score
from itertools import product
from datetime import datetime

# Load dataset
df = pd.read_csv(r"C:\Users\Bhumika Tekam\OneDrive\Desktop\Sangmeet\my-react-app\synthetic_matrimonial_users_500_ordered.csv")

# Convert DOB to Age
df['DateOfBirth'] = pd.to_datetime(df['DateOfBirth'], errors='coerce')
df['Age'] = datetime.now().year - df['DateOfBirth'].dt.year

# Drop users with missing age
df = df.dropna(subset=['Age'])

# Define columns
profile_cols = [f"MyProfile_Q{i}" for i in range(1, 16)]
pref_cols = [f"PartnerPreference_Q{i}" for i in range(1, 16)]

reg_cols = ['Height', 'Religion', 'Caste', 'MotherTongue', 'City', 'State', 'Country', 'Age']

# Encode categorical features
le = LabelEncoder()
for col in profile_cols + pref_cols + reg_cols:
    df[col] = le.fit_transform(df[col].astype(str))

# Split into males and females
males = df[df['Gender'] == 'Male'].reset_index(drop=True)
females = df[df['Gender'] == 'Female'].reset_index(drop=True)

# Generate all male-female pairs
pairs = list(product(males.index, females.index))

# TF-IDF vectorizer
tfidf = TfidfVectorizer()
all_desc = pd.concat([df['SelfDescription'], df['PartnerDescription']]).astype(str).unique()
tfidf.fit(all_desc)

# Prepare training data
X_features, y_scores = [], []

for m_idx, f_idx in pairs:
    male = males.loc[m_idx]
    female = females.loc[f_idx]

    # Q&A similarity
    qa_diff = np.abs(female[pref_cols].values - male[profile_cols].values)

    # Registration similarity
    reg_diff = np.abs(female[reg_cols].values - male[reg_cols].values)

    # Text similarity
    vec1 = tfidf.transform([female['PartnerDescription']])
    vec2 = tfidf.transform([male['SelfDescription']])
    text_sim = cosine_similarity(vec1, vec2)[0][0]

    # Combine features
    features = np.concatenate([qa_diff, reg_diff, [text_sim]])
    X_features.append(features)

    # Compatibility score
    qa_score = 1 - (np.mean(qa_diff) / qa_diff.max())
    reg_score = 1 - (np.mean(reg_diff) / reg_diff.max())
    final_score = 0.5 * qa_score + 0.3 * reg_score + 0.2 * text_sim
    y_scores.append(final_score)

# Final matrices
X = np.array(X_features)
y = np.array(y_scores)

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train model
model = XGBRegressor(n_estimators=100, learning_rate=0.05, max_depth=6, random_state=42)
model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
rmse = np.sqrt(mean_squared_error(y_test, y_pred))
r2 = r2_score(y_test, y_pred)

print(f"✅ Model Trained!\nRMSE: {rmse:.4f}\nR² Score: {r2:.4f}")

# Bar chart: Actual vs Predicted
# plt.figure(figsize=(10, 6))
# plt.plot(y_test[:50], label='Actual', marker='o')
# plt.plot(y_pred[:50], label='Predicted', marker='x')
# plt.title("🔍 Actual vs Predicted Compatibility Scores")
# plt.xlabel("Sample Index")
# plt.ylabel("Score")
# plt.legend()
# plt.grid(True)
# plt.tight_layout()
# plt.show()
# Scatter plot: Actual vs Predicted
plt.figure(figsize=(8, 6))
plt.scatter(y_test, y_pred, alpha=0.6, color='teal', edgecolors='k')
plt.plot([0, 1], [0, 1], color='red', linestyle='--')  # reference line (perfect prediction)
plt.title("Actual vs Predicted Compatibility Scores (Scatter Plot)")
plt.xlabel("Actual Score")
plt.ylabel("Predicted Score")
plt.grid(True)
plt.tight_layout()
plt.show()

# Save model and tools
joblib.dump(model, "matchmaking_model.pkl")
joblib.dump(tfidf, "tfidf_vectorizer.pkl")
joblib.dump(le, "label_encoder.pkl")
df.to_csv("processed_users.csv", index=False)

print("✅ All files saved: Model, Vectorizer, Encoder, and Processed CSV")
