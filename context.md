# Project Report: AutoData Warehouse (ETL & Analytics)

## Project Overview
**AutoData Warehouse** is a full-stack, self-contained data platform designed to simulate an end-to-end ETL (Extract, Transform, Load) workflow for automotive spare parts data. It integrates multiple data sources, performs complex transformations using DuckDB, and exposes analytics through a modern React dashboard.

---

## Technical Architecture

### Backend (Python/FastAPI)
- **Framework**: FastAPI provides the REST API layer.
- **Data Ingestion**: Uses `dlt` (Data Load Tool) to ingest data from heterogeneous sources into a normalized schema.
- **Storage & Compute**: DuckDB serves as both the data warehouse engine and the transformation layer, offering high performance for analytical queries.
- **Workflow**:
    1. **Mock Generation**: `data_gen.py` creates realistic daily sales, inventory levels, and marketing spends.
    2. **Extraction**: `pipeline.py` uses `dlt` to load `sales.csv`, `inventory.jsonl`, and `marketing.db`.
    3. **Transformation (Silver Layer)**: Standardizes part names, normalizes currencies (DZD, EUR) to USD, and parses date formats into a unified `integrated_warehouse` table.
    4. **Aggregation (Gold Layer)**: Generates an `aggregated_cube` table containing monthly metrics (total sales, average stock value, marketing spend).

### Frontend (React/Vite)
- **Framework**: React 19 with Vite for optimal development experience.
- **Styling**: Tailwind CSS 4.0 for a premium, high-contrast dark-mode UI.
- **Visualization**: Recharts for dynamic analytics charts (Sales Trends, Marketing ROI).
- **State Management**: React `useState` and `useEffect` with `axios` for API communication.

---

## Data Model & ETL Logic

### Sources
| Source | Format | Key Fields |
| :--- | :--- | :--- |
| **Sales** | CSV | `product`, `qty_sold`, `price_dzd`, `date_str` |
| **Inventory** | JSONL | `article`, `stock_level`, `cost_cents`, `unix_timestamp` |
| **Marketing** | SQLite | `merchandise`, `spend_eur`, `created_date` |

### Integrated Schema (`integrated_warehouse`)
All sources are mapped to a unified schema:
- `unified_part`: Canonical name of the automotive part.
- `value_usd`: Standardized monetary value.
- `event_date`: Standardized ISO date.
- `source`: Origin of the data (SALES, INVENTORY, MARKETING).

---

## API Documentation

### Base URL: `http://localhost:8000/`

- **`POST /api/refresh`**
    - Triggers the full ETL pipeline.
    - Regenerates mock data, re-runs ingestion, and refreshes the DuckDB warehouse.
- **`GET /api/cube-data`**
    - Returns aggregated monthly metrics for charting.
- **`GET /api/raw-integrated`**
    - Returns paginated records from the integrated warehouse.

---

## Setup & Execution

### Prerequisites
- Python 3.10+
- Node.js 18+

### Steps
1. **Backend**:
   ```bash
   cd backend
   pip install -r requirements.txt
   python main.py
   ```
2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## Future Roadmap (Next Steps)
- [ ] Implement dbt for structured transformation management.
- [ ] Add user authentication (RBAC).
- [ ] Support real-time streaming ingestion via Kafka or WebSockets.
- [ ] Export reports to PDF/Excel formats.

---
*Report generated on 2026-04-16*
