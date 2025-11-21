import re
import random
from typing import Dict, Any, List

class Oracle:
    def __init__(self):
        self.context = {
            "high_risk_ips": [],
            "recent_alerts": [],
            "system_status": "healthy"
        }

    def update_context(self, new_context: Dict[str, Any]):
        self.context.update(new_context)

    async def process_query(self, query: str) -> str:
        """
        Process a natural language query and return a context-aware response.
        Simulates an LLM by using intent recognition and template filling.
        """
        query = query.lower()
        
        # Intent: High Risk IPs
        if "risk" in query or "threat" in query or "dangerous" in query:
            if not self.context["high_risk_ips"]:
                return "I'm currently analyzing the network traffic. No high-risk threats have been identified yet, but I'm maintaining vigilance."
            
            ips = ", ".join([ip['ip'] for ip in self.context["high_risk_ips"][:3]])
            return f"I've detected critical threats originating from {ips}. These IPs show signs of botnet activity and should be blocked immediately."

        # Intent: System Status
        if "system" in query or "status" in query or "health" in query:
            return f"All systems are operational. CPU and Memory usage are within normal parameters. The automated defense grid is active and monitoring {len(self.context.get('active_connections', []))} active connections."

        # Intent: Attack Simulation
        if "simulation" in query or "war game" in query:
            return "I can initiate a War Games simulation to test our defenses. Available scenarios include DDoS, Botnet Swarm, and Data Exfiltration. Would you like me to start one?"

        # Intent: General Analysis
        if "analyze" in query or "insight" in query:
            return "Based on current telemetry, I'm seeing a slight uptick in UDP traffic on port 53. This could indicate a DNS amplification attempt. I recommend tightening the firewall rules for incoming DNS queries."

        # Fallback
        responses = [
            "I'm monitoring the network stream. Please specify a target or anomaly you'd like me to investigate.",
            "My neural networks are scanning for patterns. What specific vector are you concerned about?",
            "Accessing the mainframe... No immediate anomalies detected in the core sectors."
        ]
        return random.choice(responses)

oracle = Oracle()
