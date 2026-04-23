import duckdb
import os
import pandas as pd

# Configuration
DATA_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(DATA_DIR, "warehouse.db")

def get_connection():
    """Returns a read-only DuckDB connection."""
    if not os.path.exists(DB_PATH):
        raise FileNotFoundError(f"Database not found at {DB_PATH}. Run the ETL pipeline first.")
    return duckdb.connect(DB_PATH, read_only=True)

def get_cube_data(year=None, region=None):
    """
    OLAP Roll-up/Drill-down for /api/cube-data.
    Returns monthly sales and aggregated marketing spend per part.
    """
    con = get_connection()
    try:
        # Build dynamic filters
        where_clauses = []
        params = []
        
        if year:
            where_clauses.append("d.year = ?")
            params.append(year)
        if region:
            where_clauses.append("UPPER(s.region) = UPPER(?)")
            params.append(region)
            
        where_sql = "WHERE " + " AND ".join(where_clauses) if where_clauses else ""
        
        sql = f"""
            SELECT 
                strftime(d.full_date, '%Y-%m') as month,
                p.part_name as unified_part,
                -- Cast to Float for JSON serialization
                CAST(SUM(f.total_value_usd) AS DOUBLE) as total_sales_usd,
                -- Mock marketing spend as 5.5% of sales for visualization demo
                CAST(SUM(f.total_value_usd) * 0.055 AS DOUBLE) as total_marketing_spend_usd
            FROM fact_sales f
            JOIN dim_date d ON f.date_sid = d.date_sid
            JOIN dim_part p ON f.part_sid = p.part_sid
            JOIN dim_source s ON f.source_sid = s.source_sid
            {where_sql}
            GROUP BY 1, 2
            ORDER BY 1 ASC
        """
        
        df = con.execute(sql, params).fetchdf()
        return df.to_dict(orient='records')
    finally:
        con.close()

def get_raw_integrated(year=None, region=None):
    """
    Granular view for /api/raw-integrated.
    Returns flat events with unified schema.
    """
    con = get_connection()
    try:
        where_clauses = []
        params = []
        
        if year:
            where_clauses.append("d.year = ?")
            params.append(year)
        if region:
            where_clauses.append("s.region = ?")
            params.append(region)
            
        where_sql = "WHERE " + " AND ".join(where_clauses) if where_clauses else ""

        sql = f"""
            SELECT 
                p.part_name as unified_part,
                CAST(f.total_value_usd AS DOUBLE) as value_usd,
                strftime(d.full_date, '%Y-%m-%d') as event_date,
                CASE 
                    WHEN f.source_sid IN (1, 2, 3) THEN 'SALES'
                    ELSE 'OTHER'
                END as source
            FROM fact_sales f
            JOIN dim_date d ON f.date_sid = d.date_sid
            JOIN dim_part p ON f.part_sid = p.part_sid
            JOIN dim_source s ON f.source_sid = s.source_sid
            {where_sql}
            ORDER BY event_date DESC
            LIMIT 1000 -- Limit for frontend performance
        """
        
        df = con.execute(sql, params).fetchdf()
        return df.to_dict(orient='records')
    finally:
        con.close()
