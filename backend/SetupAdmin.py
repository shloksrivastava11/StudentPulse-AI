"""Run from PowerShell with python SetupAdmin.py."""
from pathlib import Path
import subprocess
import sys

def setup(folder):
    if not (folder/'create_admin.py').is_file():
        raise SystemExit('Check the StudentPulse backend path.')
    exe = 'Scripts/python.exe' if sys.platform == 'win32' else 'bin/python'
    python = next((folder/env/exe for env in ('venv','.venv') if (folder/env/exe).is_file()),None)
    if python is None:
        subprocess.run([sys.executable,'-m','venv','.venv'],cwd=folder,check=True)
        python = folder/'.venv'/exe
    subprocess.run([python,'-m','pip','install','-r','requirements.txt'],cwd=folder,check=True)
    subprocess.run([python,'create_admin.py'],cwd=folder,check=True)
    print(f'Backend command for PowerShell: & "{python}" "{folder / "run.py"}"')

if __name__=='__main__':
    try:
        setup(Path(sys.argv[1] if len(sys.argv)>1 else Path(__file__).resolve().parent).resolve())
    except subprocess.CalledProcessError as exc:
        sys.exit(exc.returncode)
