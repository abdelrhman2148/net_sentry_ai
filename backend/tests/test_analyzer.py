import pytest
from analyzer import PacketAnalyzer
import os

# Create test data file
@pytest.fixture
def sample_pcap():
    return "uploads/test.pcap"

def test_parse_pcap_basic(sample_pcap):
    """Test basic PCAP parsing."""
    analyzer = PacketAnalyzer(sample_pcap)
    stats = analyzer.parse_pcap()
    
    # Check stats structure
    assert "total_packets" in stats
    assert "protocol_distribution" in stats
    assert "top_source_ips" in stats
    assert "top_dest_ips" in stats
    assert "traffic_series" in stats
    assert "conversations" in stats

def test_filter_packets():
    """Test packet filtering."""
    # This is a placeholder test
    # In real tests, you'd create a mock PCAP or use test fixtures
    pass

def test_get_features_for_ml():
    """Test ML feature extraction."""
    # Placeholder
    pass
