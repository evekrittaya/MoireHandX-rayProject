"""Only accept the three known research checkpoints. No model uploads via HTTP."""
import hashlib
import os
from pathlib import Path
import shutil
import sys
import zipfile

ROOT = Path(os.environ.get("MOIRE_MODELS", Path(__file__).resolve().parent.parent / "models")).expanduser()
FILES = {
    "detect.pt": ("best_detect_fold4_finetuned (3).zip", "7d99a225734bb3c1dd9057901673838d262479d6b29205fd508d79c2def01632"),
    "segment.pt": ("selected_segmenter (10).zip", "eba91879b118896f31a51d86a0b5b5028a99e1376831e366201e6aed8a7f0cbb"),
    "baa.keras": ("baa_moire_robust_final (2).zip", "aa8e3c26837168f8b2b532546f45bc1642d3f737a25a5a58588a5ba90bb41fdc"),
}


def check(path, name):
    digest = hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda: f.read(1048576), b''):
            digest.update(block)
    if digest.hexdigest() != FILES[name][1]:
        raise ValueError(f"Unexpected checkpoint: {name}")
    return path


if __name__ == '__main__':
    folder = Path(sys.argv[1]).expanduser() if len(sys.argv) > 1 else Path.home() / 'Downloads'
    ROOT.mkdir(exist_ok=True, parents=True, mode=0o700)
    for name, (original, _) in FILES.items():
        target = ROOT / name
        if not target.exists():
            source = folder / original
            if not source.exists():
                source = folder / name
            with check(source, name).open('rb') as src, target.open('xb') as dst:
                shutil.copyfileobj(src, dst)
            target.chmod(0o600)
        check(target, name)
        print(name, "OK")
    if '--bundle' in sys.argv:
        with zipfile.ZipFile('MoireWeights.zip', 'x') as bundle:
            for name in FILES:
                bundle.write(ROOT/name, name)
