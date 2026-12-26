import pandas as pd
from pathlib import Path

DATASET_PATH = Path(
    r"C:\Users\ULLAS\.cache\kagglehub\datasets\suraj520\customer-support-ticket-dataset\versions\1\customer_support_tickets.csv"
)

print("=" * 65)
print("PRIORIX - DATASET AUDIT")
print("=" * 65)

df = pd.read_csv(DATASET_PATH)

# 1. Dataset dimensions
print("\n1. DATASET DIMENSIONS")
print("Rows:", df.shape[0])
print("Columns:", df.shape[1])

# 2. Column information
print("\n2. COLUMN NAMES AND DATA TYPES")
print(df.dtypes.to_string())

# 3. Missing values
print("\n3. MISSING VALUES")
missing = df.isnull().sum()
print(missing[missing > 0].to_string() if missing.any() else "No missing values")

# 4. Duplicate records
print("\n4. DUPLICATE RECORDS")
print("Exact duplicate rows:", df.duplicated().sum())

if "Ticket ID" in df.columns:
    print("Duplicate ticket IDs:", df["Ticket ID"].duplicated().sum())

# 5. Category distribution
for column in ["Ticket Type", "Ticket Priority", "Ticket Channel",
               "Ticket Status", "Customer Satisfaction Rating"]:

    if column in df.columns:
        print(f"\n5. DISTRIBUTION: {column}")
        print(df[column].value_counts(dropna=False).to_string())

# 6. Text quality
for column in ["Ticket Subject", "Ticket Description"]:
    if column in df.columns:
        text = df[column].fillna("").astype(str)
        print(f"\n6. TEXT QUALITY: {column}")
        print("Empty values:", (text.str.strip() == "").sum())
        print("Average characters:", round(text.str.len().mean(), 2))
        print("Minimum characters:", text.str.len().min())
        print("Maximum characters:", text.str.len().max())

# 7. Potential duplicate text
if "Ticket Description" in df.columns:
    descriptions = df["Ticket Description"].dropna()
    print("\n7. DUPLICATE DESCRIPTIONS")
    print("Repeated descriptions:",
          descriptions.duplicated().sum())

# 8. Sample records
print("\n8. SAMPLE RECORDS")
print(df.head(5).to_string(index=False))

print("\n" + "=" * 65)
print("DATASET AUDIT COMPLETED")
print("=" * 65)
