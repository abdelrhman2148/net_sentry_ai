from scapy.all import rdpcap, wrpcap, IP, TCP, UDP, Packet
from collections import Counter
import pandas as pd
from typing import Dict, Any, List
import os

class PacketAnalyzer:
    def __init__(self, pcap_path: str):
        self.pcap_path = pcap_path
        self.packets = []
        self.summary_stats = {}

    def parse_pcap(self) -> Dict[str, Any]:
        """
        Reads the PCAP file and extracts basic statistics.
        """
        try:
            # Read packets (scapy)
            self.packets = rdpcap(self.pcap_path)
            
            total_packets = len(self.packets)
            protocols = Counter()
            src_ips = Counter()
            dst_ips = Counter()
            
            traffic_data = []

            for pkt in self.packets:
                if IP in pkt:
                    src = pkt[IP].src
                    dst = pkt[IP].dst
                    src_ips[src] += 1
                    dst_ips[dst] += 1
                    
                    proto = "Other"
                    if TCP in pkt:
                        proto = "TCP"
                    elif UDP in pkt:
                        proto = "UDP"
                    
                    protocols[proto] += 1
                    
                    traffic_data.append({
                        "index": self.packets.index(pkt),
                        "timestamp": float(pkt.time),
                        "src": src,
                        "dst": dst,
                        "protocol": proto,
                        "length": len(pkt)
                    })

            self.summary_stats = {
                "total_packets": total_packets,
                "protocol_distribution": dict(protocols),
                "top_source_ips": dict(src_ips.most_common(5)),
                "top_dest_ips": dict(dst_ips.most_common(5)),
                "traffic_series": traffic_data[:100], # Return first 100 for now to avoid payload bloat
                "conversations": traffic_data[:200] # Return more data for the graph
            }
            
            return self.summary_stats

        except Exception as e:
            return {"error": str(e)}

    def filter_packets(self, protocol: str = None, src_ip: str = None, dst_ip: str = None) -> List[Dict[str, Any]]:
        """
        Filters packets based on criteria.
        """
        filtered_data = []
        # Reload packets if not in memory (for the new endpoint pattern)
        if not self.packets and os.path.exists(self.pcap_path):
             self.packets = rdpcap(self.pcap_path)

        for pkt in self.packets:
            if IP in pkt:
                p_src = pkt[IP].src
                p_dst = pkt[IP].dst
                
                p_proto = "Other"
                if TCP in pkt:
                    p_proto = "TCP"
                elif UDP in pkt:
                    p_proto = "UDP"

                # Apply filters
                if protocol and protocol.upper() != p_proto:
                    continue
                if src_ip and src_ip not in p_src:
                    continue
                if dst_ip and dst_ip not in p_dst:
                    continue

                filtered_data.append({
                    "index": self.packets.index(pkt),
                    "timestamp": float(pkt.time),
                    "src": p_src,
                    "dst": p_dst,
                    "protocol": p_proto,
                    "length": len(pkt)
                })
        
        return filtered_data

    def get_packet_details(self, packet_index: int) -> Dict[str, Any]:
        """
        Returns detailed information for a specific packet, including headers and payload.
        """
        if not self.packets and os.path.exists(self.pcap_path):
             self.packets = rdpcap(self.pcap_path)
             
        if packet_index < 0 or packet_index >= len(self.packets):
            return {"error": "Packet index out of range"}
            
        pkt = self.packets[packet_index]
        
        details = {
            "summary": pkt.summary(),
            "time": float(pkt.time),
            "length": len(pkt),
            "layers": [],
            "payload_hex": "",
            "payload_text": ""
        }
        
        # Extract layers
        current_layer = pkt
        while current_layer:
            layer_name = current_layer.name
            layer_fields = current_layer.fields
            # Convert bytes fields to string for JSON serialization
            clean_fields = {}
            for k, v in layer_fields.items():
                if isinstance(v, bytes):
                    try:
                        clean_fields[k] = v.decode('utf-8', errors='ignore')
                    except:
                        clean_fields[k] = str(v)
                else:
                    clean_fields[k] = str(v)
            
            details["layers"].append({
                "name": layer_name,
                "fields": clean_fields
            })
            current_layer = current_layer.payload
            if current_layer.name == "NoPayload":
                break
                
        # Extract payload
        if hasattr(pkt, "load"):
            details["payload_hex"] = pkt.load.hex()
            try:
                details["payload_text"] = pkt.load.decode('utf-8', errors='ignore')
            except:
                details["payload_text"] = "<Non-printable data>"
        
        return details

    def get_dataframe(self) -> pd.DataFrame:
        """
        Returns a pandas DataFrame of the traffic data for advanced analysis.
        """
        data = []
        for pkt in self.packets:
            if IP in pkt:
                data.append({
                    "time": float(pkt.time),
                    "src": pkt[IP].src,
                    "dst": pkt[IP].dst,
                    "len": len(pkt),
                    "proto": pkt[IP].proto
                })
        return pd.DataFrame(data)

    def export_filtered_pcap(self, output_path: str, protocol: str = None, src_ip: str = None, dst_ip: str = None) -> bool:
        """
        Filters packets and writes them to a new PCAP file.
        """
        if not self.packets and os.path.exists(self.pcap_path):
             self.packets = rdpcap(self.pcap_path)

        filtered_packets = []
        for pkt in self.packets:
            if IP in pkt:
                p_src = pkt[IP].src
                p_dst = pkt[IP].dst
                
                p_proto = "Other"
                if TCP in pkt:
                    p_proto = "TCP"
                elif UDP in pkt:
                    p_proto = "UDP"

                # Apply filters
                if protocol and protocol.upper() != p_proto:
                    continue
                if src_ip and src_ip not in p_src:
                    continue
                if dst_ip and dst_ip not in p_dst:
                    continue

                filtered_packets.append(pkt)
        
        if filtered_packets:
            wrpcap(output_path, filtered_packets)
            return True
        return False

    def get_features_for_ml(self) -> List[List[float]]:
        """
        Extracts features for ML training.
        Returns list of [length, protocol_num, src_port, dst_port]
        """
        features = []
        for pkt in self.packets:
            if IP in pkt:
                length = len(pkt)
                proto = pkt[IP].proto
                sport = 0
                dport = 0
                
                if TCP in pkt:
                    sport = pkt[TCP].sport
                    dport = pkt[TCP].dport
                elif UDP in pkt:
                    sport = pkt[UDP].sport
                    dport = pkt[UDP].dport
                    
                features.append([float(length), float(proto), float(sport), float(dport)])
        return features
