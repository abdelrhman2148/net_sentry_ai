import subprocess
import logging
import shutil
import sys

logger = logging.getLogger(__name__)

class FirewallManager:
    def __init__(self):
        self.chain_name = "NETSENTRY_BLOCK"
        self.iptables_path = shutil.which("iptables")
        self.mock_blocked_ips = set()
        
        if self.iptables_path:
            self._ensure_chain()
        else:
            logger.warning("iptables not found. Running in MOCK mode (Active Defense will be simulated).")

    def _run_command(self, command: list) -> bool:
        if not self.iptables_path:
            return True
            
        try:
            subprocess.run(command, check=True, capture_output=True)
            return True
        except subprocess.CalledProcessError as e:
            logger.error(f"Firewall command failed: {e.stderr.decode()}")
            return False

    def _ensure_chain(self):
        if not self.iptables_path:
            return

        # Check if chain exists
        check = subprocess.run([self.iptables_path, "-L", self.chain_name], capture_output=True)
        if check.returncode != 0:
            # Create chain
            self._run_command([self.iptables_path, "-N", self.chain_name])
            # Insert chain at top of INPUT
            self._run_command([self.iptables_path, "-I", "INPUT", "-j", self.chain_name])

    def block_ip(self, ip: str) -> bool:
        if not self.iptables_path:
            self.mock_blocked_ips.add(ip)
            logger.info(f"[MOCK] Blocked IP: {ip}")
            return True

        # Check if already blocked
        check = subprocess.run([self.iptables_path, "-C", self.chain_name, "-s", ip, "-j", "DROP"], capture_output=True)
        if check.returncode == 0:
            return True # Already blocked

        logger.info(f"Blocking IP: {ip}")
        return self._run_command([self.iptables_path, "-A", self.chain_name, "-s", ip, "-j", "DROP"])

    def unblock_ip(self, ip: str) -> bool:
        if not self.iptables_path:
            if ip in self.mock_blocked_ips:
                self.mock_blocked_ips.remove(ip)
            logger.info(f"[MOCK] Unblocked IP: {ip}")
            return True

        logger.info(f"Unblocking IP: {ip}")
        return self._run_command([self.iptables_path, "-D", self.chain_name, "-s", ip, "-j", "DROP"])

    def list_blocked_ips(self) -> list:
        if not self.iptables_path:
            return list(self.mock_blocked_ips)

        try:
            res = subprocess.run([self.iptables_path, "-L", self.chain_name, "-n", "--line-numbers"], capture_output=True, check=True)
            output = res.stdout.decode()
            ips = []
            # Output format example:
            # Chain NETSENTRY_BLOCK (1 references)
            # num  target     prot opt source               destination
            # 1    DROP       all  --  1.2.3.4              0.0.0.0/0
            
            lines = output.splitlines()
            if len(lines) < 3:
                return []
                
            for line in lines[2:]: # Skip header lines
                parts = line.split()
                if len(parts) >= 5 and parts[1] == "DROP":
                    # source is usually index 3 (0-based) -> 4th column
                    ips.append(parts[3])
            return ips
        except Exception as e:
            logger.error(f"Failed to list IPs: {e}")
            return []

firewall = FirewallManager()
