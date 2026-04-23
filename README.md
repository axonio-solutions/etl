# AutoData Warehouse (Full-Stack ETL)

A fully self-contained data platform to generate, extract, transform, and visualize automotive spare parts data.

## Tech Stack
- **Backend**: FastAPI, dlt (Data Load Tool), DuckDB
- **Frontend**: React (Vite), Tailwind CSS, Recharts
- **Sources**: CSV, JSONLines, SQLite

## Getting Started

### 1. Run the Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
```
The backend will run on `http://localhost:8000`.

### 2. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on `http://localhost:5173`.

## ETL Logic
1. **Extraction**: `dlt` reads `sales.csv`, `inventory.jsonl`, and `marketing.db`.
2. **Transformation**: DuckDB unifies product names, standardizes currencies (DZD/EUR -> USD), and parses dates.
3. **Cube**: An aggregated view provides monthly metrics for the dashboard.
