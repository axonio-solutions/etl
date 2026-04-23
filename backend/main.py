from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional, List
import os

# Import our custom modules - handles both direct execution and package mode
try:
    from backend import analytics
    from backend import pipeline
except (ImportError, ModuleNotFoundError):
    import analytics
    import pipeline

app = FastAPI(title="AutoData Warehouse API")

# Enable CORS for local React development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "AutoData Warehouse API is running."}

@app.get("/api/cube-data")
def get_cube_data(
    year: Optional[int] = Query(None, description="Filter by year (YYYY)"),
    region: Optional[str] = Query(None, description="Filter by region (EU, US, DZ)")
):
    """
    Returns monthly aggregated sales and marketing data for charts.
    """
    try:
        data = analytics.get_cube_data(year, region)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/raw-integrated")
def get_raw_integrated(
    year: Optional[int] = Query(None),
    region: Optional[str] = Query(None)
):
    """
    Returns granular unified event records for the data grid.
    """
    try:
        data = analytics.get_raw_integrated(year, region)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/refresh")
def refresh_warehouse():
    """
    Triggers the ETL pipeline to refresh data from sources.
    """
    try:
        pipeline.run_pipeline()
        return {"status": "success", "message": "Warehouse refreshed successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
