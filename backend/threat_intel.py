import os
import json
import aiohttp
import asyncio
from redis.asyncio import Redis
from typing import Dict, Optional, Any
from datetime import timedelta

# Configure Redis
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

class ThreatIntel:
    def __init__(self):
        self.vt_api_key = os.getenv("VIRUSTOTAL_API_KEY")
        self.abuse_api_key = os.getenv("ABUSEIPDB_API_KEY")
        self.redis: Optional[Redis] = None

    async def _get_redis(self) -> Optional[Redis]:
        if not self.redis:
            try:
                self.redis = Redis.from_url(REDIS_URL, decode_responses=True)
                await self.redis.ping()
            except Exception as e:
                print(f"Redis connection failed: {e}")
                self.redis = None
        return self.redis

    async def check_ip(self, ip_address: str) -> Dict[str, Any]:
        """
        Check IP reputation using available threat intel sources.
        Prioritizes cache, then AbuseIPDB (cheaper/faster), then VirusTotal.
        """
        # 1. Check Cache
        redis_client = await self._get_redis()
        if redis_client:
            try:
                cached_result = await redis_client.get(f"reputation:{ip_address}")
                if cached_result:
                    return json.loads(cached_result)
            except Exception as e:
                print(f"Redis get failed: {e}")
        
        result = {
            "ip": ip_address,
            "score": 0,  # 0-100 (100 = malicious)
            "risk": "Low",
            "source": "Internal",
            "details": "No external intelligence available",
            "isp": "Unknown",
            "country": "Unknown"
        }

        # 2. Check AbuseIPDB
        if self.abuse_api_key:
            abuse_res = await self._check_abuseipdb(ip_address)
            if abuse_res:
                result.update(abuse_res)
                result["source"] = "AbuseIPDB"
                await self._cache_result(ip_address, result)
                return result

        # 3. Check VirusTotal (Fallback or if AbuseIPDB fails/not configured)
        if self.vt_api_key:
            vt_res = await self._check_virustotal(ip_address)
            if vt_res:
                result.update(vt_res)
                result["source"] = "VirusTotal"
                await self._cache_result(ip_address, result)
                return result
        
        # 4. Mock/Fallback if no keys
        if not self.abuse_api_key and not self.vt_api_key:
             # Deterministic mock based on IP hash to be consistent
             # Only mock private IPs as safe, others random for demo
            if ip_address.startswith("192.168.") or ip_address.startswith("10.") or ip_address == "127.0.0.1":
                result["score"] = 0
                result["risk"] = "Low"
            else:
                result["score"] = hash(ip_address) % 101
                result["risk"] = "High" if result["score"] > 80 else "Medium" if result["score"] > 50 else "Low"
                result["source"] = "Mock Data"
                
        return result

    async def _check_abuseipdb(self, ip: str) -> Optional[Dict[str, Any]]:
        try:
            url = "https://api.abuseipdb.com/api/v2/check"
            headers = {
                "Key": self.abuse_api_key,
                "Accept": "application/json"
            }
            params = {"ipAddress": ip, "maxAgeInDays": "90"}
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url, headers=headers, params=params, timeout=5) as response:
                    if response.status == 200:
                        data = await response.json()
                        data = data["data"]
                        score = data["abuseConfidenceScore"]
                        return {
                            "score": score,
                            "risk": "High" if score > 80 else "Medium" if score > 50 else "Low",
                            "isp": data.get("isp", "Unknown"),
                            "country": data.get("countryCode", "Unknown"),
                            "details": f"Reports: {data.get('totalReports', 0)}"
                        }
        except Exception as e:
            print(f"AbuseIPDB Error: {e}")
        return None

    async def _check_virustotal(self, ip: str) -> Optional[Dict[str, Any]]:
        try:
            url = f"https://www.virustotal.com/api/v3/ip_addresses/{ip}"
            headers = {"x-apikey": self.vt_api_key}
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url, headers=headers, timeout=5) as response:
                    if response.status == 200:
                        data = await response.json()
                        data = data["data"]["attributes"]
                        stats = data["last_analysis_stats"]
                        malicious = stats["malicious"]
                        suspicious = stats["suspicious"]
                        
                        # Calculate simple score based on VT stats
                        total_engines = sum(stats.values())
                        score = 0
                        if total_engines > 0:
                            score = int(((malicious + suspicious) / total_engines) * 100)
                        
                        # Boost score if confirmed malicious
                        if malicious > 0:
                            score = max(score, 60) # At least suspicious
                        if malicious > 5:
                            score = max(score, 90) # Highly malicious

                        return {
                            "score": score,
                            "risk": "High" if score > 80 else "Medium" if score > 50 else "Low",
                            "isp": data.get("as_owner", "Unknown"),
                            "country": data.get("country", "Unknown"),
                            "details": f"Malicious: {malicious}/{total_engines}"
                        }
        except Exception as e:
            print(f"VirusTotal Error: {e}")
        return None

    async def _cache_result(self, ip: str, data: Dict[str, Any]):
        redis_client = await self._get_redis()
        if redis_client:
            try:
                # Cache for 24 hours
                await redis_client.setex(f"reputation:{ip}", timedelta(hours=24), json.dumps(data))
            except Exception as e:
                print(f"Redis set failed: {e}")

# Singleton instance
threat_intel = ThreatIntel()
