import kagglehub
from pathlib import Path

print("Downloading PRIORIX training dataset...")

path = kagglehub.dataset_download(
    "suraj520/customer-support-ticket-dataset"
)

print("\nDownload successful!")
print("Dataset location:", path)

print("\nFiles found:")

for file in Path(path).rglob("*"):
    if file.is_file():
        print(
            f"{file.name} | "
            f"{file.stat().st_size / (1024 * 1024):.2f} MB"
        )
