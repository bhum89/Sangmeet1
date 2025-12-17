import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.metrics import mean_squared_error
from xgboost import XGBRegressor
import matplotlib.pyplot as plt
import seaborn as sns

# === Load Data ===
df = pd.read_csv(r"C:\Users\Bhumika Tekam\OneDrive\Desktop\Sangmeet\my-react-app\synthetic_matrimonial_users_500_ordered.csv")

# Drop unnecessary columns
columns_to_drop = ['FullName', 'UserName', 'Email', 'Password', 'DateOfBirth']
df_cleaned = df.drop(columns=columns_to_drop)

# === Label Encode ===
label_encoders = {}
# for column in df_cleaned.select_dtypes(include='object').columns:
#     if column not in ['SelfDescription', 'PartnerDescription']:
#         le = LabelEncoder()
#         df_cleaned[column] = le.fit_transform(df_cleaned[column])
#         label_encoders[column] = le
for column in df_cleaned.select_dtypes(include='object').columns:
    if column not in ['SelfDescription', 'PartnerDescription']:
        le = LabelEncoder()
        # Prepare unique values + handle fallback
        unique_vals = df_cleaned[column].dropna().unique().tolist()
        if "All of the above" not in unique_vals:
            unique_vals.append("All of the above")
        le.fit(unique_vals)

        # Fill NaNs before transforming
        df_cleaned[column] = df_cleaned[column].fillna("All of the above")
        df_cleaned[column] = le.transform(df_cleaned[column])

        label_encoders[column] = le




# === Feature Splitting ===
text_self = df_cleaned['SelfDescription'].fillna("")
text_partner = df_cleaned['PartnerDescription'].fillna("")
structured_features = df_cleaned.drop(columns=['SelfDescription', 'PartnerDescription'])
joblib.dump(structured_features.columns.tolist(), 'feature_order.joblib')


# === Simulated Compatibility Score ===
X_train_structured, X_test_structured = train_test_split(structured_features, test_size=0.2, random_state=42)
compatibility_score = np.random.uniform(0.5, 1.0, size=len(structured_features))
y_train = compatibility_score[X_train_structured.index]
y_test = compatibility_score[X_test_structured.index]

# === Train GBM Model ===
xgb_model = XGBRegressor(n_estimators=50, max_depth=4, learning_rate=0.1, random_state=42)
xgb_model.fit(X_train_structured, y_train)

# === Predict GBM Scores ===
gbm_scores = xgb_model.predict(structured_features)
rmse = np.sqrt(mean_squared_error(compatibility_score, gbm_scores))
print(f"XGBoost RMSE on synthetic compatibility: {rmse:.4f}")

# === NLP Similarity Score ===
tfidf = TfidfVectorizer()
tfidf_self = tfidf.fit_transform(text_self)
tfidf_partner = tfidf.transform(text_partner)
nlp_similarity_scores = np.diag(cosine_similarity(tfidf_self, tfidf_partner))

# === Final Compatibility Score ===
final_scores = (gbm_scores + nlp_similarity_scores) / 2
df_cleaned['GBM_Score'] = gbm_scores
df_cleaned['NLP_Similarity'] = nlp_similarity_scores
df_cleaned['Final_Compatibility_Score'] = final_scores


joblib.dump(xgb_model, "xgb_model.pkl")
joblib.dump(tfidf, "tfidf_vectorizer.pkl")
joblib.dump(label_encoders, "label_encoders.pkl")

print("\n✅ Model, vectorizer, and encoders saved successfully.")
# === Histogram Plot ===
plt.figure(figsize=(10, 6))
sns.histplot(df_cleaned['Final_Compatibility_Score'], bins=30, kde=True, color='purple')
plt.title("Final Compatibility Score Distribution")
plt.xlabel("Compatibility Score")
plt.ylabel("Number of Users")
plt.grid(True)
plt.tight_layout()
plt.show()

# === Scatter Plot ===
plt.figure(figsize=(10, 6))
sns.scatterplot(
    data=df_cleaned,
    x='GBM_Score',
    y='NLP_Similarity',
    hue='Final_Compatibility_Score',
    palette='viridis',
    alpha=0.8,
    s=70
)
plt.title("Structured vs Unstructured Compatibility")
plt.xlabel("XGBoost (GBM) Compatibility Score")
plt.ylabel("NLP Cosine Similarity Score")
plt.legend(title="Final Score", loc='best')
plt.grid(True)
plt.tight_layout()
plt.show()

# === New Line Plot ===
plt.figure(figsize=(12, 6))
plt.plot(df_cleaned.index, df_cleaned['Final_Compatibility_Score'], marker='o', linestyle='-', color='teal')
plt.title("Userwise Final Compatibility Score (Line Plot)")
plt.xlabel("User Index")
plt.ylabel("Final Compatibility Score")
plt.grid(True)
plt.tight_layout()
plt.show()

# === Matchmaking Function: Opposite Gender Only ===
def get_top_n_matches(user_index, n=5):
    """
    Return top N most compatible matches for a given user based on Final_Compatibility_Score.
    Filters only opposite-gender users.
    """
    user_vector = df_cleaned.iloc[user_index]
    user_gender = user_vector['Gender']

    # Filter opposite-gender users
    if user_gender == 1:  # Male
        potential_matches = df_cleaned[df_cleaned['Gender'] == 0]
    else:  # Female
        potential_matches = df_cleaned[df_cleaned['Gender'] == 1]

    scores = []
    for idx, other_user in potential_matches.iterrows():
        score = (user_vector['GBM_Score'] + other_user['GBM_Score']) / 2
        nlp_score = cosine_similarity(
            tfidf.transform([user_vector['SelfDescription']]),
            tfidf.transform([other_user['PartnerDescription']])
        )[0][0]
        final_score = (score + nlp_score) / 2
        scores.append((idx, final_score))

    top_matches = sorted(scores, key=lambda x: x[1], reverse=True)[:n]
    return df_cleaned.iloc[[i for i, _ in top_matches]].assign(Score=[s for _, s in top_matches])

# === Example Usage ===
top_matches_for_user_0 = get_top_n_matches(0, n=5)
print("\nTop 5 Matches for User 0:")
print(top_matches_for_user_0[['Gender', 'Final_Compatibility_Score', 'Score']])

# === Actual vs Predicted GBM Scores ===
plt.figure(figsize=(10, 6))
plt.scatter(compatibility_score, gbm_scores, color='orange', alpha=0.7, edgecolor='k')
plt.plot([0.5, 1.0], [0.5, 1.0], color='blue', linestyle='--', label="Perfect Prediction Line")
plt.title("Actual vs Predicted Compatibility Scores (GBM)")
plt.xlabel("Actual Compatibility Score (Synthetic)")
plt.ylabel("Predicted GBM Score")
plt.legend()
plt.grid(True)
plt.tight_layout()
plt.show()
