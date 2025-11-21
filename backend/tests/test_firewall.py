import pytest
from firewall import FirewallManager

def test_firewall_mock_mode():
    """Test firewall in mock mode."""
    fw = FirewallManager()
    
    # Block an IP
    result = fw.block_ip("192.168.1.100")
    assert result == True
    
    # List blocked IPs
    blocked = fw.list_blocked_ips()
    assert "192.168.1.100" in blocked
    
    # Unblock
    result = fw.unblock_ip("192.168.1.100")
    assert result == True
    
    # Check it's removed
    blocked = fw.list_blocked_ips()
    assert "192.168.1.100" not in blocked
