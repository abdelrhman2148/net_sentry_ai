import aiohttp
import logging

logger = logging.getLogger(__name__)

class GeoIP:
    def __init__(self):
        self.base_url = "http://ip-api.com/json/"
        self.cache = {}

    async def get_ip_location(self, ip: str):
        # Check cache
        if ip in self.cache:
            return self.cache[ip]
            
        # Skip private IPs
        if ip.startswith(("192.168.", "10.", "127.", "172.16.")):
            return None

        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self.base_url}{ip}") as response:
                    if response.status == 200:
                        data = await response.json()
                        if data.get("status") == "success":
                            result = {
                                "country": data.get("country"),
                                "city": data.get("city"),
                                "lat": data.get("lat"),
                                "lon": data.get("lon"),
                                "isp": data.get("isp")
                            }
                            self.cache[ip] = result
                            return result
        except Exception as e:
            logger.error(f"GeoIP lookup failed for {ip}: {e}")
            
        return None

geoip = GeoIP()
