# DEV-215: Update dependencies inside their ranges
Reporter: Rizwan

Run npm update. Only package-lock.json may change: every version stays inside the range package.json already allows. make check is the proof.
