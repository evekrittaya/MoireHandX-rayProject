FROM python:3.11-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1 \
    MOIRE_MODELS=/models YOLO_CONFIG_DIR=/tmp/ultralytics YOLO_OFFLINE=true \
    OMP_NUM_THREADS=2 TF_NUM_INTRAOP_THREADS=2 TF_NUM_INTEROP_THREADS=1
WORKDIR /srv/app
RUN apt-get update && apt-get install -y --no-install-recommends libgl1 libglib2.0-0 libgomp1 && rm -rf /var/lib/apt/lists/* && useradd --create-home --uid 10001 moire
COPY backend/requirements.txt backend/requirements-ml.txt ./
RUN python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu && python -m pip install -r requirements-ml.txt && python -m pip check
COPY backend/app.py backend/weights.py backend/pipeline.py backend/online.py ./backend/
COPY index.html gantt.html assessment.html ./
COPY static/ static/
USER moire
EXPOSE 5003
CMD ["sh","-c","exec gunicorn --chdir backend --bind 0.0.0.0:${PORT:-5003} --workers 1 --threads 2 --timeout 180 --preload online:app"]
