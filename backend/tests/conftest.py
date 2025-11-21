import pytest

@pytest.fixture
def sample_pcap():
    """Fixture for test PCAP file path."""
    return "test_data/sample.pcap"
