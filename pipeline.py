import base64
import math
import os
from functools import lru_cache

import cv2
import numpy as np
from weights import ROOT, check

os.environ.setdefault('YOLO_OFFLINE', 'true')
os.environ.setdefault('TF_USE_LEGACY_KERAS', '1')
os.environ.setdefault('TF_FORCE_GPU_ALLOW_GROWTH', 'true')


class InvalidImage(Exception):
    pass


@lru_cache(maxsize=1)
def detectors():
    from ultralytics import YOLO
    models = []
    for task in ('detect', 'segment'):
        model = YOLO(str(check(ROOT / (task+'.pt'), task+'.pt')), task=task)
        hand, = [k for k,v in model.names.items() if v.lower() == 'hand']
        models.append((model, hand))
    return models


@lru_cache(maxsize=1)
def age_model():
    import tf_keras
    return tf_keras.models.load_model(str(check(ROOT/'baa.keras','baa.keras')), compile=False)


def run_yolo(pair, image, **kwargs):
    model, hand = pair
    try:
        return model.predict(image, classes=[hand], conf=0.25, imgsz=640,
                             verbose=False, save=False, **kwargs)[0]
    finally:
        # Ultralytics predictors can otherwise retain the most recent patient image.
        predictor = getattr(model, 'predictor', None)
        if predictor is not None:
            for attr in ('batch', 'results', 'dataset', 'plotted_img'):
                setattr(predictor, attr, None)


def prepare(image):
    detector, segmenter = detectors()
    boxes = run_yolo(detector, image, max_det=5, rect=False).boxes
    if boxes is None or not len(boxes):
        raise InvalidImage('ตรวจไม่พบมือ กรุณาใช้ภาพเอกซเรย์ที่เห็นมือและข้อมือครบ')
    i = int(boxes.conf.argmax().item())
    x,y,r,b = boxes.xyxy[i].int().tolist()
    dx,dy = int((r-x)*.08), int((b-y)*.08)
    h,w = image.shape[:2]
    crop = image[max(0,y-dy):min(h,b+dy), max(0,x-dx):min(w,r+dx)].copy()
    if not crop.size:
        raise InvalidImage('กรอบมือว่าง กรุณาเลือกภาพใหม่')
    segmented = run_yolo(segmenter, crop, max_det=1, retina_masks=True)
    masks = segmented.masks
    if masks is None or not len(masks):
        raise InvalidImage('แยกมือออกจากพื้นหลังไม่ได้ ลองใช้ภาพที่เห็นขอบมือชัดขึ้น')
    # Ultralytics pairs each instance mask with the box at the same index.
    if segmented.boxes is None or len(segmented.boxes) != len(masks):
        raise InvalidImage('ไม่พบคะแนนที่ตรงกับพื้นที่มือ กรุณาเลือกภาพใหม่')
    seg_conf = float(segmented.boxes.conf[0].item())
    mask = masks.data[0].detach().cpu().numpy() > .5
    if mask.shape != crop.shape[:2] or not mask.any():
        raise InvalidImage('ขนาดพื้นที่มือไม่ถูกต้อง กรุณาเลือกภาพใหม่')
    masked = np.where(mask[..., None], crop, 0)
    gray = cv2.cvtColor(masked, cv2.COLOR_BGR2GRAY)
    rgb = cv2.cvtColor(cv2.createCLAHE(clipLimit=3).apply(gray), cv2.COLOR_GRAY2RGB)
    h,w = gray.shape
    n = max(h,w)
    square = np.zeros((n,n,3), np.uint8)
    top,left = (n-h)//2,(n-w)//2
    square[top:top+h,left:left+w] = rgb
    ready = cv2.resize(square,(600,600),interpolation=cv2.INTER_AREA)
    return ready, masked, [x,y,r,b], float(boxes.conf[i].item()), seg_conf


def preview(img):
    scale = min(1, 800/max(img.shape[:2]))
    if scale < 1:
        img = cv2.resize(img,None,fx=scale,fy=scale,interpolation=cv2.INTER_AREA)
    return 'data:image/jpeg;base64,'+base64.b64encode(cv2.imencode('.jpg',img)[1]).decode()


def predict(image, sex):
    ready, masked, box, confidence, seg_conf = prepare(image)
    # Model contains its own rescaling. Keep input in 0–255 as in the notebooks.
    inputs = [ready[None].astype(np.float32),np.array([[sex=='M']],dtype=np.float32)]
    value = np.asarray(age_model()(inputs,training=False)).item()
    if not math.isfinite(value) or value < 0:
        raise InvalidImage('ผลประเมินไม่ถูกต้อง กรุณาตรวจสอบภาพและโมเดล')
    x,y,r,b = box
    cv2.rectangle(image,(x,y),(r,b),(119,233,45),max(2,max(image.shape)//240))
    return dict(months=round(value,2), confidence=confidence,
                detection_confidence=confidence, segmentation_confidence=seg_conf,
                previews=[preview(v) for v in (image,masked,ready)])
