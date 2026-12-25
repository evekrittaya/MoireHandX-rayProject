from urllib.parse import unquote
from werkzeug.exceptions import HTTPException
import hmac
import io
from pathlib import Path
import os
import threading

from flask import Flask, jsonify, request, send_from_directory

PROJECT_ROOT = Path(__file__).resolve().parent.parent
app = Flask(__name__, root_path=str(PROJECT_ROOT))
app.config['MAX_CONTENT_LENGTH'] = 12 * 1024 * 1024
busy = threading.Lock()


@app.get("/")
@app.get("/index.html")
@app.get("/MoireProject")
def home():
    return send_from_directory(app.root_path, "index.html")


@app.get("/gantt.html")
def gantt():
    return send_from_directory(app.root_path, "gantt.html")


@app.get("/MoireProject/static/<path:filename>")
def web_assets(filename):
    return app.send_static_file(filename)


@app.get("/MoireProject/index.html")
def project_home():
    from flask import redirect
    return redirect("/MoireProject")


@app.get("/assessment.html")
@app.get("/MoireProject/WebApp")
def web():
    return send_from_directory(app.root_path, "assessment.html")


@app.after_request
def private_response(response):
    if request.path.startswith('/api/'):
        response.headers['Cache-Control'] = 'no-store, private'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    return response


@app.errorhandler(413)
def too_large(_):
    return jsonify(error="ไฟล์ต้องไม่เกิน 12 MB"), 413


def access():
    key = os.environ.get('MOIRE_ACCESS_KEY', '')
    if key:
        if not hmac.compare_digest(unquote(request.headers.get('X-Moire-Key','')).encode(), key.encode()):
            return jsonify(error='กรุณาระบุรหัสเข้าใช้งานที่ถูกต้อง'), 401
    elif request.remote_addr not in ('127.0.0.1','::1') or request.headers.get('X-Forwarded-For'):
        return jsonify(error='ขณะนี้เปิดประเมินเฉพาะในเครื่อง โปรดใช้ SSH tunnel หรือให้ผู้ดูแลตั้งรหัสบน HTTPS'), 403


@app.get('/api/status')
def status():
    from weights import ROOT, FILES
    return jsonify(locked=bool(os.getenv('MOIRE_ACCESS_KEY')),
                   installed=all((ROOT/name).is_file() for name in FILES))


@app.post('/api/predict')
def predict():
    denied = access()
    if denied:
        return denied
    if request.headers.get('Sec-Fetch-Site') == 'cross-site':
        return jsonify(error='กรุณาอัปโหลดผ่านหน้าเว็บโครงการ'), 403
    sex = request.headers.get('X-Moire-Sex')
    if sex not in ('M','F'):
        return jsonify(error='กรุณาเลือกเพศที่ใช้ในการประเมิน'), 400
    if request.mimetype not in ('image/png','image/jpeg'):
        return jsonify(error='รองรับเฉพาะไฟล์ PNG หรือ JPEG'), 415
    if not busy.acquire(False):
        return jsonify(error='กำลังประมวลผลภาพอื่น กรุณาลองอีกครั้ง'), 429
    try:
        raw = request.get_data(cache=False)
        import cv2
        import numpy as np
        from PIL import Image
        from pipeline import predict as infer, InvalidImage
        try:
            with Image.open(io.BytesIO(raw), formats=['PNG','JPEG']) as file:
                w,h = file.size
                if max(w,h)>6500 or w*h>20000000 or min(w,h)<64 or getattr(file,'is_animated',False):
                    return jsonify(error='ใช้ภาพนิ่งขนาดไม่เกิน 20 ล้านพิกเซล ด้านยาวไม่เกิน 6500 พิกเซล'), 422
                file.verify()
            image = cv2.imdecode(np.frombuffer(raw,np.uint8),cv2.IMREAD_COLOR)
            if image is None:
                raise ValueError
        except (OSError,ValueError,SyntaxError,Image.DecompressionBombError,cv2.error):
            return jsonify(error='อ่านภาพไม่ได้ กรุณาเลือกไฟล์ PNG หรือ JPEG ที่สมบูรณ์'), 422
        try:
            return jsonify(infer(image,sex))
        except InvalidImage as exc:
            return jsonify(error=str(exc)), 422
    except HTTPException:
        raise
    except (ImportError,FileNotFoundError) as exc:
        app.logger.error('Missing runtime or model: %s',exc)
        return jsonify(error='โมเดลหรือไลบรารียังไม่พร้อม โปรดให้ผู้ดูแลตรวจการติดตั้ง'),503
    except Exception as exc:
        app.logger.error('Inference failed: %s',type(exc).__name__)
        return jsonify(error='ประมวลผลไม่สำเร็จ โปรดตรวจโมเดลด้วย smoke_test.py'),500
    finally:
        busy.release()


if __name__ == "__main__":
    app.run(host=os.getenv('MOIRE_HOST','0.0.0.0'),port=5003)
