-- AutoData Warehouse: Star Schema Definition (Kimball Principles)
-- Target Database: DuckDB

-- 1. Create Dimension Tables
-- Dimension Date
CREATE TABLE dim_date (
    date_sid INTEGER PRIMARY KEY, -- YYYYMMDD as surrogate key is common for date dims
    full_date DATE NOT NULL,
    year INTEGER NOT NULL,
    month INTEGER NOT NULL,
    day INTEGER NOT NULL,
    quarter INTEGER NOT NULL,
    day_name TEXT,
    month_name TEXT,
    is_weekend BOOLEAN
);

-- Dimension Part (Unified Catalog)
CREATE SEQUENCE part_sid_seq;
CREATE TABLE dim_part (
    part_sid INTEGER PRIMARY KEY DEFAULT nextval('part_sid_seq'),
    original_sku TEXT,
    part_name TEXT NOT NULL,
    category TEXT,
    manufacturer TEXT
);

-- Dimension Source (Lineage)
CREATE TABLE dim_source (
    source_sid INTEGER PRIMARY KEY, -- 1: EU, 2: US, 3: DZ
    source_name TEXT NOT NULL,
    region TEXT,
    currency_standard TEXT
);

-- Dimension Customer (Standardized Profile)
CREATE SEQUENCE customer_sid_seq;
CREATE TABLE dim_customer (
    customer_sid INTEGER PRIMARY KEY DEFAULT nextval('customer_sid_seq'),
    gender TEXT NOT NULL, -- Standardized to 'M' or 'F'
    segment TEXT
);

-- 2. Create Fact Table
CREATE SEQUENCE fact_sales_sid_seq;
CREATE TABLE fact_sales (
    sales_sid INTEGER PRIMARY KEY DEFAULT nextval('fact_sales_sid_seq'),
    date_sid INTEGER REFERENCES dim_date(date_sid),
    part_sid INTEGER REFERENCES dim_part(part_sid),
    source_sid INTEGER REFERENCES dim_source(source_sid),
    customer_sid INTEGER REFERENCES dim_customer(customer_sid),
    
    -- Measures
    quantity_sold INTEGER NOT NULL,
    unit_price_usd DECIMAL(18, 2) NOT NULL,
    total_value_usd DECIMAL(18, 2) NOT NULL,
    
    -- Metadata
    etl_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Initial Metadata Inserts
INSERT INTO dim_source (source_sid, source_name, region, currency_standard) VALUES
(1, 'European Sales (CSV)', 'EU', 'EUR'),
(2, 'US Sales (JSONL)', 'USA', 'USD'),
(3, 'Algerian Transactions (SQLite)', 'DZ', 'DZD');
