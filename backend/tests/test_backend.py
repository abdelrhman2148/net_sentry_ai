"""
Comprehensive test suite for NetSentry AI backend
Run with: pytest -v
"""

import pytest
import sys
import os

# Add backend directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from analyzer import PacketAnalyzer
from ml_engine import MLEngine
from firewall import Firewall
import tempfile
import shutil

class TestPacketAnalyzer:
    """Test PCAP parsing and analysis"""
    
    def test_analyzer_initialization(self):
        """Test analyzer can be initialized"""
        with tempfile.NamedTemporaryFile(suffix='.pcap', delete=False) as f:
            temp_path = f.name
        
        try:
            analyzer = PacketAnalyzer(temp_path)
            assert analyzer.pcap_file == temp_path
            assert analyzer.packets == []
        finally:
            if os.path.exists(temp_path):
                os.remove(temp_path)
    
    def test_parse_empty_pcap(self):
        """Test parsing an empty PCAP file"""
        with tempfile.NamedTemporaryFile(suffix='.pcap', delete=False) as f:
            temp_path = f.name
        
        try:
            analyzer = PacketAnalyzer(temp_path)
            stats = analyzer.parse_pcap()
            assert 'total_packets' in stats
        finally:
            if os.path.exists(temp_path):
                os.remove(temp_path)


class TestMLEngine:
    """Test anomaly detection engine"""
    
    def test_ml_engine_initialization(self):
        """Test ML engine initializes correctly"""
        engine = MLEngine()
        assert engine.model is not None
    
    def test_train_with_empty_data(self):
        """Test training with no data"""
        engine = MLEngine()
        engine.train([])
        # Should not crash
    
    def test_prediction(self):
        """Test making a prediction"""
        engine = MLEngine()
        # Train with some dummy data
        dummy_features = [[1.0, 2.0, 3.0, 4.0, 5.0]]
        engine.train(dummy_features)
        
        # Predict
        result = engine.predict([1.0, 2.0, 3.0, 4.0, 5.0])
        assert result in [1, -1]  # Normal or anomaly


class TestFirewall:
    """Test firewall IP blocking functionality"""
    
    @pytest.fixture
    def firewall(self):
        """Create a firewall instance for testing"""
        fw = Firewall()
        yield fw
        # Cleanup: unblock all test IPs
        for ip in fw.blocked_ips.copy():
            fw.unblock_ip(ip)
    
    def test_block_ip(self, firewall):
        """Test blocking an IP address"""
        test_ip = "192.168.1.100"
        result = firewall.block_ip(test_ip)
        assert result is True
        assert test_ip in firewall.blocked_ips
    
    def test_unblock_ip(self, firewall):
        """Test unblocking an IP address"""
        test_ip = "192.168.1.101"
        firewall.block_ip(test_ip)
        result = firewall.unblock_ip(test_ip)
        assert result is True
        assert test_ip not in firewall.blocked_ips
    
    def test_list_blocked_ips(self, firewall):
        """Test listing blocked IPs"""
        test_ips = ["192.168.1.102", "192.168.1.103"]
        for ip in test_ips:
            firewall.block_ip(ip)
        
        blocked = firewall.list_blocked_ips()
        assert "blocked_ips" in blocked
        for ip in test_ips:
            assert ip in blocked["blocked_ips"]


class TestAuthentication:
    """Test authentication and JWT functionality"""
    
    def test_password_hashing(self):
        """Test password hashing works"""
        from auth import get_password_hash, verify_password
        
        password = "testpassword123"
        hashed = get_password_hash(password)
        
        assert hashed != password
        assert verify_password(password, hashed) is True
        assert verify_password("wrongpassword", hashed) is False
    
    def test_token_creation(self):
        """Test JWT token creation"""
        from auth import create_access_token
        from datetime import timedelta
        
        data = {"sub": "testuser"}
        token = create_access_token(data, expires_delta=timedelta(minutes=15))
        
        assert isinstance(token, str)
        assert len(token) > 0


class TestTopology:
    """Test network topology generation"""
    
    def test_topology_endpoint_exists(self):
        """Test topology router is defined"""
        from topology import router
        assert router is not None


class TestVoiceCommands:
    """Test voice command functionality"""
    
    def test_voice_router_exists(self):
        """Test voice router is defined"""
        from voice import router
        assert router is not None


# Integration tests
class TestIntegration:
    """Integration tests for full workflows"""
    
    def test_full_analysis_workflow(self):
        """Test complete analysis workflow"""
        # This would test: upload -> parse -> ML -> analysis
        # Skipped for now as it requires more setup
        pass


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
