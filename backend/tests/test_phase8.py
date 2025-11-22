"""
Test suite for Phase 8: Neural Nexus & Immersive Ops
Tests simulation engine, oracle AI, and related endpoints.
"""
import pytest
import asyncio
from simulation import SimulationEngine
from oracle import Oracle


class TestSimulationEngine:
    """Test War Games simulation engine."""
    
    @pytest.mark.asyncio
    async def test_start_ddos_simulation(self):
        """Test starting a DDoS simulation."""
        engine = SimulationEngine()
        result = await engine.start_simulation("ddos", "192.168.1.100")
        
        assert result["status"] == "started"
        assert result["scenario"] == "ddos"
        assert engine.is_running is True
        assert engine.active_simulation is not None
        assert engine.active_simulation["type"] == "ddos"
        
        await engine.stop_simulation()
    
    @pytest.mark.asyncio
    async def test_start_botnet_simulation(self):
        """Test starting a botnet simulation."""
        engine = SimulationEngine()
        result = await engine.start_simulation("botnet", "192.168.1.100")
        
        assert result["status"] == "started"
        assert result["scenario"] == "botnet"
        assert engine.is_running is True
        
        await engine.stop_simulation()
    
    @pytest.mark.asyncio
    async def test_start_exfiltration_simulation(self):
        """Test starting a data exfiltration simulation."""
        engine = SimulationEngine()
        result = await engine.start_simulation("exfiltration", "192.168.1.100")
        
        assert result["status"] == "started"
        assert result["scenario"] == "exfiltration"
        assert engine.is_running is True
        
        await engine.stop_simulation()
    
    @pytest.mark.asyncio
    async def test_stop_simulation(self):
        """Test stopping an active simulation."""
        engine = SimulationEngine()
        await engine.start_simulation("ddos", "192.168.1.100")
        
        result = await engine.stop_simulation()
        
        assert result["status"] == "stopped"
        assert engine.is_running is False
        assert engine.active_simulation is None
    
    @pytest.mark.asyncio
    async def test_simulation_generates_packets(self):
        """Test that simulation generates packets."""
        engine = SimulationEngine()
        await engine.start_simulation("ddos", "192.168.1.100")
        
        # Wait a bit for packets to be generated
        await asyncio.sleep(0.5)
        
        # Check that packets are in the queue
        assert not engine.packet_queue.empty()
        
        # Get a packet and verify structure
        packet = await engine.packet_queue.get()
        assert "timestamp" in packet
        assert "src" in packet
        assert "dst" in packet
        assert "protocol" in packet
        assert "length" in packet
        assert packet["simulated"] is True
        
        await engine.stop_simulation()
    
    @pytest.mark.asyncio
    async def test_get_status(self):
        """Test getting simulation status."""
        engine = SimulationEngine()
        
        # Initially no simulation
        status = engine.get_status()
        assert status is None
        
        # Start simulation
        await engine.start_simulation("ddos", "192.168.1.100")
        status = engine.get_status()
        
        assert status is not None
        assert status["type"] == "ddos"
        assert status["status"] == "running"
        assert "start_time" in status
        assert "target" in status
        
        await engine.stop_simulation()
    
    @pytest.mark.asyncio
    async def test_restart_simulation(self):
        """Test restarting a simulation (stop previous, start new)."""
        engine = SimulationEngine()
        
        # Start first simulation
        await engine.start_simulation("ddos", "192.168.1.100")
        assert engine.active_simulation["type"] == "ddos"
        
        # Start second simulation (should auto-stop first)
        await engine.start_simulation("botnet", "192.168.1.200")
        assert engine.active_simulation["type"] == "botnet"
        assert engine.active_simulation["target"] == "192.168.1.200"
        
        await engine.stop_simulation()


class TestOracle:
    """Test The Oracle AI analyst."""
    
    @pytest.mark.asyncio
    async def test_process_threat_query(self):
        """Test processing threat-related queries."""
        oracle = Oracle()
        
        # No threats initially
        response = await oracle.process_query("Are there any high risk IPs?")
        assert "analyzing" in response.lower() or "no high-risk" in response.lower()
        
        # Add some threats to context
        oracle.update_context({
            "high_risk_ips": [
                {"ip": "192.168.1.50", "score": 95},
                {"ip": "10.0.0.100", "score": 88}
            ]
        })
        
        response = await oracle.process_query("Show me dangerous IPs")
        assert "192.168.1.50" in response or "10.0.0.100" in response
    
    @pytest.mark.asyncio
    async def test_process_system_status_query(self):
        """Test processing system status queries."""
        oracle = Oracle()
        
        response = await oracle.process_query("What's the system status?")
        assert "operational" in response.lower() or "cpu" in response.lower()
    
    @pytest.mark.asyncio
    async def test_process_simulation_query(self):
        """Test processing simulation-related queries."""
        oracle = Oracle()
        
        response = await oracle.process_query("Can you run a war game?")
        assert "simulation" in response.lower() or "war game" in response.lower()
    
    @pytest.mark.asyncio
    async def test_process_analysis_query(self):
        """Test processing general analysis queries."""
        oracle = Oracle()
        
        response = await oracle.process_query("Analyze the network traffic")
        assert len(response) > 0
        assert isinstance(response, str)
    
    @pytest.mark.asyncio
    async def test_update_context(self):
        """Test updating Oracle context."""
        oracle = Oracle()
        
        initial_context = oracle.context.copy()
        
        oracle.update_context({
            "high_risk_ips": [{"ip": "1.2.3.4", "score": 100}],
            "system_status": "degraded"
        })
        
        assert oracle.context["high_risk_ips"] != initial_context["high_risk_ips"]
        assert oracle.context["system_status"] == "degraded"
    
    @pytest.mark.asyncio
    async def test_fallback_response(self):
        """Test fallback response for unknown queries."""
        oracle = Oracle()
        
        response = await oracle.process_query("Random gibberish xyz123")
        assert len(response) > 0
        assert isinstance(response, str)


class TestPacketGeneration:
    """Test packet generation for different scenarios."""
    
    @pytest.mark.asyncio
    async def test_ddos_packet_characteristics(self):
        """Test DDoS packets have correct characteristics."""
        engine = SimulationEngine()
        await engine.start_simulation("ddos", "192.168.1.100")
        
        await asyncio.sleep(0.3)
        
        # Collect some packets
        packets = []
        for _ in range(10):
            if not engine.packet_queue.empty():
                packets.append(await engine.packet_queue.get())
        
        assert len(packets) > 0
        
        # DDoS should have many different sources
        sources = set(p["src"] for p in packets)
        assert len(sources) > 1  # Multiple sources
        
        # All should target the same destination
        destinations = set(p["dst"] for p in packets)
        assert destinations == {"192.168.1.100"}
        
        await engine.stop_simulation()
    
    @pytest.mark.asyncio
    async def test_botnet_packet_characteristics(self):
        """Test botnet packets have correct characteristics."""
        engine = SimulationEngine()
        await engine.start_simulation("botnet", "192.168.1.100")
        
        await asyncio.sleep(0.3)
        
        # Collect some packets
        packets = []
        for _ in range(10):
            if not engine.packet_queue.empty():
                packets.append(await engine.packet_queue.get())
        
        if len(packets) > 0:
            # Botnet should use specific bot IPs
            sources = set(p["src"] for p in packets)
            expected_bots = {"10.0.0.50", "10.0.0.51", "10.0.0.52", "10.0.0.53", "10.0.0.54"}
            assert sources.issubset(expected_bots)
        
        await engine.stop_simulation()
    
    @pytest.mark.asyncio
    async def test_exfiltration_packet_characteristics(self):
        """Test exfiltration packets have correct characteristics."""
        engine = SimulationEngine()
        await engine.start_simulation("exfiltration", "192.168.1.100")
        
        await asyncio.sleep(0.5)
        
        # Collect some packets
        packets = []
        for _ in range(10):
            if not engine.packet_queue.empty():
                packets.append(await engine.packet_queue.get())
        
        if len(packets) > 0:
            # Exfiltration should have large packets
            for packet in packets:
                assert packet["length"] >= 1000  # Large payload
                assert packet["src"] == "192.168.1.100"  # From target
        
        await engine.stop_simulation()


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
