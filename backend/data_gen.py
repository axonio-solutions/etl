import csv
import json
import sqlite3
import os
import random
import time
from datetime import datetime, timedelta

# Constants for Mock Data
PARTS_CATALOG = [
    {"name_fr": "Jeu de Plaquettes de Frein", "name_en": "Brake Pads Set", "sku": "BP-772"},
    {"name_fr": "Huile Moteur Synthétique 5W30", "name_en": "Synthetic Engine Oil 5W30", "sku": "OL-530"},
    {"name_fr": "Kit de Bougies d'Allumage", "name_en": "Spark Plug Kit", "sku": "SP-001"},
    {"name_fr": "Filtre à Air Haute Performance", "name_en": "High Performance Air Filter", "sku": "AF-99"},
    {"name_fr": "Disque de Frein Ventilé", "name_en": "Ventilated Brake Disc", "sku": "BD-450"},
    {"name_fr": "Courroie de Distribution", "name_en": "Timing Belt", "sku": "TB-120"},
    {"name_fr": "Alternateur 120A", "name_en": "Alternator 120A", "sku": "AL-882"},
    {"name_fr": "Radiateur de Refroidissement", "name_en": "Cooling Radiator", "sku": "RD-331"},
]

DATA_DIR = os.path.dirname(os.path.abspath(__file__))

def generate_eu_csv(num_rows):
    """
    File 1 (CSV): Use European formats. 
    Columns: nom_piece (French), qte, prix_eur (Euros), date_vente (DD/MM/YYYY), genre_client ('homme' or 'femme').
    """
    file_path = os.path.join(DATA_DIR, "sales_eu.csv")
    genders = ['homme', 'femme']
    
    with open(file_path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f, delimiter=';') # Semi-colon is common in EU CSVs
        writer.writerow(["nom_piece", "qte", "prix_eur", "date_vente", "genre_client"])
        
        for _ in range(num_rows):
            part = random.choice(PARTS_CATALOG)
            date = datetime.now() - timedelta(days=random.randint(0, 365))
            writer.writerow([
                part["name_fr"],
                random.randint(1, 5),
                round(random.uniform(15.0, 450.0), 2),
                date.strftime("%d/%m/%Y"),
                random.choice(genders)
            ])
    print(f"Generated EU CSV: {file_path} ({os.path.getsize(file_path) / 1024 / 1024:.2f} MB)")

def generate_us_jsonl(num_rows):
    """
    File 2 (JSONL): Use US formats. 
    Fields: ItemName (English), Sold_Amount, Cost_USD (Dollars), Timestamp (Unix epoch), Buyer_Sex (1 for Male, 0 for Female).
    """
    file_path = os.path.join(DATA_DIR, "sales_us.jsonl")
    
    with open(file_path, 'w', encoding='utf-8') as f:
        for _ in range(num_rows):
            part = random.choice(PARTS_CATALOG)
            date = datetime.now() - timedelta(days=random.randint(0, 365))
            record = {
                "ItemName": part["name_en"],
                "Sold_Amount": random.randint(1, 5),
                "Cost_USD": round(random.uniform(16.0, 480.0), 2),
                "Timestamp": int(date.timestamp()),
                "Buyer_Sex": random.randint(0, 1)
            }
            f.write(json.dumps(record) + "\n")
    print(f"Generated US JSONL: {file_path} ({os.path.getsize(file_path) / 1024 / 1024:.2f} MB)")

def generate_dz_sqlite(num_rows):
    """
    File 3 (SQLite DB): Use Algerian formats. 
    Table transactions with columns: piece_id (mixed names), nombre, prix_dzd (Algerian Dinar), date_transaction (YYYY-MM-DD), sexe ('M' or 'F').
    """
    db_path = os.path.join(DATA_DIR, "transactions_dz.db")
    if os.path.exists(db_path):
        os.remove(db_path)
        
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            piece_id TEXT,
            nombre INTEGER,
            prix_dzd REAL,
            date_transaction TEXT,
            sexe TEXT
        )
    """)
    
    genders = ['M', 'F']
    batch_size = 10000
    
    for i in range(0, num_rows, batch_size):
        batch = []
        current_batch_size = min(batch_size, num_rows - i)
        for _ in range(current_batch_size):
            part = random.choice(PARTS_CATALOG)
            # Mixed names for DZ: some SKU, some FR, some EN
            name_source = random.random()
            if name_source < 0.33:
                piece_id = part["sku"]
            elif name_source < 0.66:
                piece_id = part["name_fr"]
            else:
                piece_id = part["name_en"]
                
            date = datetime.now() - timedelta(days=random.randint(0, 365))
            batch.append((
                piece_id,
                random.randint(1, 5),
                round(random.uniform(2000.0, 60000.0), 2), # DZD
                date.strftime("%Y-%m-%d"),
                random.choice(genders)
            ))
            
        cursor.executemany("""
            INSERT INTO transactions (piece_id, nombre, prix_dzd, date_transaction, sexe)
            VALUES (?, ?, ?, ?, ?)
        """, batch)
        
    conn.commit()
    conn.close()
    print(f"Generated DZ SQLite: {db_path} ({os.path.getsize(db_path) / 1024 / 1024:.2f} MB)")

def run_generation(target_mb=20):
    print(f"Starting mock data generation (Target: ~{target_mb}MB per file)...")
    
    # Heuristic estimates for rows per MB (Calculated from previous run)
    rows_per_mb_csv = 22000 
    rows_per_mb_jsonl = 10000
    rows_per_mb_sqlite = 24000 
    
    num_rows_csv = int(target_mb * rows_per_mb_csv)
    num_rows_jsonl = int(target_mb * rows_per_mb_jsonl)
    num_rows_sqlite = int(target_mb * rows_per_mb_sqlite)
    
    generate_eu_csv(num_rows_csv)
    generate_us_jsonl(num_rows_jsonl)
    generate_dz_sqlite(num_rows_sqlite)
    
    print("Generation complete.")

if __name__ == "__main__":
    run_generation(target_mb=20)
