import pandas as pd
import sqlite3
import duckdb
import os
import json
from datetime import datetime

# Configuration
DATA_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(DATA_DIR, "warehouse.db")
SCHEMA_PATH = os.path.join(DATA_DIR, "star_schema.sql")

# Sources
EU_CSV = os.path.join(DATA_DIR, "sales_eu.csv")
US_JSONL = os.path.join(DATA_DIR, "sales_us.jsonl")
DZ_DB = os.path.join(DATA_DIR, "transactions_dz.db")

# Conversion Rates
EUR_TO_USD = 1.08
DZD_TO_USD = 1.0 / 135.0

# Canonical Mapping
PART_MAPPING = {
    # Variations -> Canonical Name
    "Jeu de Plaquettes de Frein": "Brake Pads Set",
    "Brake Pads Set": "Brake Pads Set",
    "BP-772": "Brake Pads Set",
    
    "Huile Moteur Synthétique 5W30": "Synthetic Engine Oil 5W30",
    "Synthetic Engine Oil 5W30": "Synthetic Engine Oil 5W30",
    "OL-530": "Synthetic Engine Oil 5W30",
    
    "Kit de Bougies d'Allumage": "Spark Plug Kit",
    "Spark Plug Kit": "Spark Plug Kit",
    "SP-001": "Spark Plug Kit",
    
    "Filtre à Air Haute Performance": "High Performance Air Filter",
    "High Performance Air Filter": "High Performance Air Filter",
    "AF-99": "High Performance Air Filter",
    
    "Disque de Frein Ventilé": "Ventilated Brake Disc",
    "Ventilated Brake Disc": "Ventilated Brake Disc",
    "BD-450": "Ventilated Brake Disc",
    
    "Courroie de Distribution": "Timing Belt",
    "Timing Belt": "Timing Belt",
    "TB-120": "Timing Belt",
    
    "Alternateur 120A": "Alternator 120A",
    "Alternator 120A": "Alternator 120A",
    "AL-882": "Alternator 120A",
    
    "Radiateur de Refroidissement": "Cooling Radiator",
    "Cooling Radiator": "Cooling Radiator",
    "RD-331": "Cooling Radiator"
}

def initialize_database():
    print(f"Initializing DuckDB at {DB_PATH}...")
    con = duckdb.connect(DB_PATH)
    with open(SCHEMA_PATH, 'r') as f:
        con.execute(f.read())
    con.close()

def extract_data():
    print("Extracting data from sources...")
    
    # 1. EU CSV
    df_eu = pd.read_csv(EU_CSV, sep=';', encoding='utf-8')
    
    # 2. US JSONL
    df_us = pd.read_json(US_JSONL, lines=True)
    
    # 3. DZ SQLite
    conn = sqlite3.connect(DZ_DB)
    df_dz = pd.read_sql_query("SELECT * FROM transactions", conn)
    conn.close()
    
    return df_eu, df_us, df_dz

def transform_data(df_eu, df_us, df_dz):
    print("Transforming and unifying data...")
    
    # Standardize EU
    df_eu_clean = pd.DataFrame({
        'part_name': df_eu['nom_piece'].map(PART_MAPPING),
        'quantity': df_eu['qte'],
        'unit_price_usd': df_eu['prix_eur'] * EUR_TO_USD,
        'date': pd.to_datetime(df_eu['date_vente'], format='%d/%m/%Y'),
        'gender': df_eu['genre_client'].map({'homme': 'M', 'femme': 'F'}),
        'source_sid': 1
    })

    # Standardize US
    df_us_clean = pd.DataFrame({
        'part_name': df_us['ItemName'].map(PART_MAPPING),
        'quantity': df_us['Sold_Amount'],
        'unit_price_usd': df_us['Cost_USD'],
        'date': pd.to_datetime(df_us['Timestamp'], unit='s'),
        'gender': df_us['Buyer_Sex'].map({1: 'M', 0: 'F'}),
        'source_sid': 2
    })

    # Standardize DZ
    df_dz_clean = pd.DataFrame({
        'part_name': df_dz['piece_id'].map(PART_MAPPING),
        'quantity': df_dz['nombre'],
        'unit_price_usd': df_dz['prix_dzd'] * DZD_TO_USD,
        'date': pd.to_datetime(df_dz['date_transaction']),
        'gender': df_dz['sexe'], # Already M/F
        'source_sid': 3
    })

    # Combine
    df_unified = pd.concat([df_eu_clean, df_us_clean, df_dz_clean], ignore_index=True)
    
    # Final measures
    df_unified['total_value_usd'] = df_unified['quantity'] * df_unified['unit_price_usd']
    df_unified['date_sid'] = df_unified['date'].dt.strftime('%Y%m%d').astype(int)
    
    # Drop rows with unmapped parts (if any)
    initial_count = len(df_unified)
    df_unified = df_unified.dropna(subset=['part_name'])
    if len(df_unified) < initial_count:
        print(f"Warning: Dropped {initial_count - len(df_unified)} rows due to part mapping failure.")
        
    return df_unified

def load_dimensions(con, df_unified):
    print("Loading dimension tables...")
    
    # 1. Dim Part
    unique_parts = df_unified['part_name'].unique()
    part_data = pd.DataFrame({'part_name': unique_parts})
    # Reset sequence/table first in script if needed, but schema handled it.
    # We use DuckDB's native insertion for simplicity
    con.execute("DELETE FROM dim_part")
    for part in unique_parts:
        con.execute("INSERT INTO dim_part (part_name) VALUES (?)", [part])
        
    # 2. Dim Date
    df_dates = df_unified.copy()
    df_dates['date_day'] = df_dates['date'].dt.floor('D')
    unique_dates = df_dates[['date_day', 'date_sid']].drop_duplicates()
    con.execute("DELETE FROM dim_date")
    for _, row in unique_dates.iterrows():
        d = row['date_day']
        con.execute("""
            INSERT INTO dim_date (date_sid, full_date, year, month, day, quarter, day_name, month_name, is_weekend)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, [
            int(row['date_sid']), d.date(), int(d.year), int(d.month), int(d.day), 
            int((d.month-1)//3 + 1), d.strftime('%A'), d.strftime('%B'), bool(d.weekday() >= 5)
        ])

    # 3. Dim Customer (Standardized Genders)
    con.execute("DELETE FROM dim_customer")
    con.execute("INSERT INTO dim_customer (gender) VALUES ('M'), ('F')")

def load_fact(con, df_unified):
    print("Loading fact table...")
    con.execute("DELETE FROM fact_sales")
    
    # Get dimension lookups
    dim_parts = con.execute("SELECT part_sid, part_name FROM dim_part").fetchdf()
    dim_customers = con.execute("SELECT customer_sid, gender FROM dim_customer").fetchdf()
    
    # Merge SIDs into unified dataframe
    df_final = df_unified.merge(dim_parts, on='part_name')
    df_final = df_final.merge(dim_customers, on='gender')
    
    # Insert in batches
    con.execute("INSERT INTO fact_sales (date_sid, part_sid, source_sid, customer_sid, quantity_sold, unit_price_usd, total_value_usd) SELECT date_sid, part_sid, source_sid, customer_sid, quantity, unit_price_usd, total_value_usd FROM df_final")

def run_pipeline():
    # 1. Setup
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)
    initialize_database()
    
    # 2. E
    df_eu, df_us, df_dz = extract_data()
    
    # 3. T
    df_unified = transform_data(df_eu, df_us, df_dz)
    
    # 4. L
    con = duckdb.connect(DB_PATH)
    try:
        load_dimensions(con, df_unified)
        load_fact(con, df_unified)
        
        # Verify
        row_count = con.execute("SELECT COUNT(*) FROM fact_sales").fetchone()[0]
        total_value = con.execute("SELECT SUM(total_value_usd) FROM fact_sales").fetchone()[0]
        print(f"ETL Complete. Loaded {row_count} rows into fact_sales.")
        print(f"Total Portfolio Value: ${total_value:,.2f} USD")
    finally:
        con.close()

if __name__ == "__main__":
    run_pipeline()
