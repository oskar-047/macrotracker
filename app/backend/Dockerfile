FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# copy app data
COPY src/ src/

# start uvicorn
CMD ["uvicorn", "src.main:app", "--host=0.0.0.0", "--port=8000"]
