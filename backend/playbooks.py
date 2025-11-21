import logging
from typing import Dict, Any, List
from datetime import datetime
from firewall import firewall
from threat_intel import threat_intel

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("Playbooks")

class PlaybookEngine:
    def __init__(self):
        self.active_playbooks = [
            {
                "id": "pb_001",
                "name": "Block High Risk IPs",
                "enabled": True,
                "trigger": {"type": "threat_score", "threshold": 80},
                "actions": ["block_ip", "log_alert"]
            },
            {
                "id": "pb_002",
                "name": "Log Suspicious Activity",
                "enabled": True,
                "trigger": {"type": "threat_score", "threshold": 50},
                "actions": ["log_alert"]
            }
        ]
        self.action_history = []

    async def evaluate_packet(self, packet_info: Dict[str, Any]):
        """
        Evaluates a packet against active playbooks.
        packet_info should contain: src_ip, dst_ip, protocol, etc.
        """
        src_ip = packet_info.get("src")
        if not src_ip:
            return

        # Check threat intel (this might be expensive to do for every packet, 
        # ideally we pass the already enriched data or cache heavily)
        # For now, we assume packet_info might already have threat_intel, 
        # or we fetch it if it's a "new" flow.
        
        threat_data = packet_info.get("threat_intel", {}).get("src")
        if not threat_data:
            # If not provided, we might skip or fetch. 
            # Fetching here would be slow for live traffic.
            # We'll assume the caller provides it or we skip.
            return

        score = threat_data.get("score", 0)

        for playbook in self.active_playbooks:
            if not playbook["enabled"]:
                continue

            trigger = playbook["trigger"]
            
            if trigger["type"] == "threat_score" and score >= trigger["threshold"]:
                await self._execute_actions(playbook, src_ip, threat_data)

    async def _execute_actions(self, playbook: Dict[str, Any], ip: str, threat_data: Dict[str, Any]):
        for action in playbook["actions"]:
            if action == "block_ip":
                success = firewall.block_ip(ip)
                if success:
                    self._log_action(playbook["id"], "block_ip", ip, f"Blocked IP {ip} (Score: {threat_data.get('score')})")
            
            elif action == "log_alert":
                logger.warning(f"ALERT: High Risk IP Detected: {ip} - Score: {threat_data.get('score')}")
                self._log_action(playbook["id"], "log_alert", ip, f"Alert logged for {ip}")

    def _log_action(self, playbook_id: str, action: str, target: str, details: str):
        record = {
            "timestamp": datetime.now().isoformat(),
            "playbook_id": playbook_id,
            "action": action,
            "target": target,
            "details": details
        }
        self.action_history.append(record)
        # In a real app, save to DB

    def get_history(self):
        return self.action_history[-50:] # Return last 50 actions

    def toggle_playbook(self, playbook_id: str) -> bool:
        for pb in self.active_playbooks:
            if pb["id"] == playbook_id:
                pb["enabled"] = not pb["enabled"]
                return pb["enabled"]
        return False

playbook_engine = PlaybookEngine()
