import hashlib

class CacheService:
    def __init__(self):
        # Extremely simple thread-safe in-memory cache for MVP local constraints
        self._cache = {}

    def _generate_key(self, audio_data: bytes) -> str:
        return hashlib.sha256(audio_data).hexdigest()

    def get_cached_result(self, audio_data: bytes):
        key = self._generate_key(audio_data)
        return self._cache.get(key)
        
    def set_cached_result(self, audio_data: bytes, result: dict):
        key = self._generate_key(audio_data)
        self._cache[key] = result

cache_service = CacheService()
