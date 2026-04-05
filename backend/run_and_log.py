import sys
import asyncio

sys.stdout = open("debug_results.log", "w", encoding="utf-8")
sys.stderr = sys.stdout

import debug_backend
asyncio.run(debug_backend.run_tests())
