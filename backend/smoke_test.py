"""Run on a de-identified radiograph in the server environment."""
import sys
from pathlib import Path
from app import app
import os

if __name__ == '__main__':
    if len(sys.argv)!=3 or sys.argv[2] not in ('F','M'):
        sys.exit('Usage: python smoke_test.py /path/to/image.jpg M')
    raw=Path(sys.argv[1]).read_bytes()
    with app.test_client() as client:
        response=client.post('/api/predict',data=raw,
            content_type='image/png' if raw.startswith(b'\x89PNG') else 'image/jpeg',
            headers={'X-Moire-Sex':sys.argv[2],'X-Moire-Key':os.getenv('MOIRE_ACCESS_KEY','')})
        if response.status_code!=200:
            print(response.get_json())
            import pipeline
            pipeline.detectors()
            pipeline.age_model()
            sys.exit(1)
        data=response.get_json()
        assert len(data['previews'])==3
        assert data['confidence'] == data['detection_confidence']
        assert 0 <= data['segmentation_confidence'] <= 1
        print('Segmentation:',round(data['segmentation_confidence'],4))
        print('OK. Months:',data['months'],'Detection:',round(data['confidence'],4))
