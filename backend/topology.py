from fastapi import APIRouter
from analyzer import PacketAnalyzer
from scapy.all import IP
import networkx as nx
import json

router = APIRouter()

@router.get("/topology/{file_id}")
async def get_topology(file_id: str):
    file_path = f"uploads/{file_id}.pcap"
    analyzer = PacketAnalyzer(file_path)
    
    # Parse packets first if not already done
    if not analyzer.packets:
        analyzer.parse_pcap()
    
    # Build graph of src->dst IPs
    edges = []
    for pkt in analyzer.packets:
        if IP in pkt:
            src = pkt[IP].src
            dst = pkt[IP].dst
            if src and dst:
                edges.append((src, dst))
    
    G = nx.DiGraph()
    G.add_edges_from(edges)
    data = nx.node_link_data(G)
    return data
