# Moire Project · Web App

หน้าโครงการอยู่ที่ /MoireProject และปุ่ม Web App เปิด /MoireProject/WebApp ผ่าน Flask บนพอร์ต 5003 ต้องรัน Python จึงประเมินได้

เรียกคำสั่งด้านล่างจากโฟลเดอร์หลักของโปรเจกต์ `MoireHandX-rayProject/`

## ติดตั้งในสภาพแวดล้อมแยกด้วย Python 3.11

```bash
conda create -n moire-web python=3.11 -y
conda activate moire-web
python -m pip install -r backend/requirements-ml.txt
```

หากใช้ Linux ไม่มีหน้าจอและ import cv2 ไม่ได้ ให้ตรวจ libGL และ libglib ก่อน ติดตั้ง PyTorch ให้ตรงกับระบบ CPU หรือ CUDA ของเครื่อง
ตัวโหลดใช้ tf-keras 2.21 ตาม metadata ของไฟล์ และโหลดด้วย compile=False

## ไฟล์โมเดล

ถ้าได้รับ MoireWeights.zip ให้แตกครั้งเดียวลงใน models/ ที่ระดับเดียวกับ index.html แล้วตรวจค่า SHA-256

```bash
unzip -n ~/MoireWeights.zip -d models
python backend/weights.py
```

อีกวิธีหนึ่ง ถ้ามีไฟล์ต้นฉบับทั้งสามอยู่ใน Downloads ให้เรียก python backend/weights.py "$HOME/Downloads" เพื่อคัดลอกและตั้งชื่ออัตโนมัติ ห้ามแตกไฟล์ ZIP ต้นฉบับทั้งสามแยกเป็นชิ้น เพราะเป็นรูปแบบภายในของโมเดลอยู่แล้ว
- best_detect_fold4_finetuned (3).zip → models/detect.pt
- selected_segmenter (10).zip → models/segment.pt
- baa_moire_robust_final (2).zip → models/baa.keras

หากแยกที่เก็บโมเดลจากโปรเจกต์ ให้ตั้ง MOIRE_MODELS เป็นเส้นทางแบบเต็ม ห้ามวางไว้ใน static หรืออัปโหลดเข้า Git

## ทดสอบก่อนให้ผู้อื่นใช้

```bash
python backend/smoke_test.py /path/to/deidentified.jpg M
MOIRE_HOST=127.0.0.1 python backend/app.py
```

เปลี่ยน path และ M หรือ F ให้ตรงกับเคสจริง เปิด http://127.0.0.1:5003/MoireProject/WebApp
ตรวจภาพทั้ง 3 ขั้นและเปรียบเทียบเดือนกับผลจาก Notebook โดยใช้ไฟล์ เพศ และ checkpoint เดียวกันก่อนวิจัย บน Mac ทดสอบการอ่านน้ำหนักผ่าน PyTorch แยกต่างหาก ยังไม่ได้รัน tf_keras ในสภาพแวดล้อมเป้าหมาย

## การทำงาน

เลือก JPG หรือ PNG ที่ลบข้อมูลระบุตัวบุคคลแล้ว ขนาดไม่เกิน 12 MB และ 20 ล้านพิกเซล ด้านยาวไม่เกิน 6500 px ไม่รับ DICOM หรือ HEIC ระบุเพศตามข้อมูลที่ใช้ฝึกโมเดล
YOLO ที่ 640 px ความมั่นใจขั้นต่ำ 0.25 เลือกกรอบมือคะแนนสูงสุด เผื่อขอบ 8% ใช้ retina mask ที่มากกว่า 0.5 จากภาพครอป จากนั้นแปลงภาพระดับเทา ทำ CLAHE clipLimit 3 เติมขอบดำและ resize เป็น 600 × 600 RGB แบบ float32 ช่วง 0–255 ป้อนร่วมกับเพศ M=1 F=0
รายงานผลโมเดลเดี่ยวเป็นเดือนและปัดเดือนใกล้ที่สุดเพื่อแสดงปีและเดือน แสดง detection_confidence ของกรอบมือที่ใช้ครอป และ segmentation_confidence ของวัตถุที่ตรงกับ mask ที่เลือก คะแนนหลังเป็นความมั่นใจระดับวัตถุ ไม่ใช่ Dice หรือ IoU ส่วน confidence เดิมยังเป็นคะแนน Detection ไม่มีการประเมินความแม่นยำเชิงคลินิกในแอปนี้

## การใช้งานจากเซิร์ฟเวอร์

รันโดยผูกกับ localhost เท่านั้นสำหรับทดสอบ หากพอร์ต 5003 ใช้กับเว็บเก่าอยู่ให้ทดสอบแยกที่ 5004 ก่อน

```bash
gunicorn --chdir backend -w 1 --threads 2 --timeout 240 --bind 127.0.0.1:5004 app:app
```

บน Mac ใช้ ssh -L 5004:127.0.0.1:5004 USER@HOST แล้วเปิด http://127.0.0.1:5004/MoireProject/WebApp
หากใช้ reverse proxy ต้องปิดพอร์ต backend จากภายนอก ใช้ HTTPS และกำหนด MOIRE_ACCESS_KEY เป็นค่าสุ่มยาวจากระบบจัดการความลับก่อนเริ่ม Gunicorn ตั้งการยืนยันตัวตน จำกัดคำขอ และปิดการบันทึกเนื้อหาภาพหรือเขียน request ลงไฟล์ชั่วคราวที่ proxy
Flask รับไบต์ภาพผ่าน POST /api/predict ในหน่วยความจำ ไม่เก็บประวัติ ใช้ X-Moire-Sex และ X-Moire-Key เมื่อเปิดใช้รหัส
กดล้างข้อมูลทุกครั้งที่จบเคส การส่งผ่าน HTTP สาธารณะถูกปิดจากหน้าเว็บ

## ถ่ายภาพจากกล้อง

กดถ่ายภาพจากกล้อง อนุญาตการเข้าถึงกล้อง แล้วกดถ่ายภาพ ตรวจภาพและเลือกถ่ายใหม่หรือใช้ภาพนี้ ระบบขอเฉพาะวิดีโอและปิดกล้องหลังถ่ายเสร็จ การส่งภาพไปยัง Flask จะเริ่มเมื่อกดประเมินเท่านั้น ใช้ HTTPS หรือ localhost ในเครื่องเดียวกัน หากมีหลายกล้องสามารถสลับได้ และยังใช้การอัปโหลดไฟล์แบบเดิมได้
