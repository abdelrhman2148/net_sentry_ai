from typing import Dict, Any
import os
import json
import google.generativeai as genai

# Global model instance to avoid re-initialization
_gemini_model = None

def get_gemini_model():
    global _gemini_model
    if _gemini_model is None:
        api_key = os.getenv("GEMINI_API_KEY")
        if api_key:
            genai.configure(api_key=api_key)
            # Using gemini-2.5-flash (latest fast model)
            _gemini_model = genai.GenerativeModel('gemini-2.5-flash')
    return _gemini_model

class AIAgent:
    _cache = {}

    def __init__(self):
        self.model = get_gemini_model()

    def analyze_traffic(self, traffic_stats: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyzes traffic statistics using Google Gemini or falls back to mock data.
        """
        if not self.model:
            print("WARNING: GEMINI_API_KEY not found. Using mock AI agent.")
            return self._mock_analysis(traffic_stats)

        # Simple caching based on total packets and top IPs (proxy for content change)
        # In a real app, we'd use a more robust hash of the entire stats dict
        cache_key = f"{traffic_stats.get('total_packets')}-{str(traffic_stats.get('top_src_ips'))}"
        if cache_key in self._cache:
            print("Returning cached analysis result")
            return self._cache[cache_key]

        try:
            prompt = self._construct_prompt(traffic_stats)
            
            response = self.model.generate_content(
                prompt,
                generation_config={"response_mime_type": "application/json"}
            )

            content = response.text
            if not content:
                raise ValueError("Empty response from AI")
            
            analysis_result = json.loads(content)
            
            # Cache the result
            self._cache[cache_key] = analysis_result
            
            return analysis_result

        except Exception as e:
            print(f"Error during AI analysis: {e}")
            return self._mock_analysis(traffic_stats)

    def _construct_prompt(self, stats: Dict[str, Any]) -> str:
        """
        Constructs a detailed prompt for the LLM based on traffic stats.
        """
        return f"""
        You are NetSentry AI, an expert Network Security Analyst. Your job is to analyze network traffic summaries and detect potential security threats, anomalies, or suspicious patterns.

        Analyze the following network traffic statistics and provide a security assessment.

        TRAFFIC DATA:
        - Total Packets: {stats.get('total_packets')}
        - Anomaly Count (ML Detected): {stats.get('anomaly_count', 'N/A')}
        - Protocol Distribution: {stats.get('protocol_distribution')}
        - Top Source IPs: {stats.get('top_src_ips')}
        - Top Destination IPs: {stats.get('top_dst_ips')}
        
        OUTPUT FORMAT (JSON):
        {{
            "severity": "Low" | "Medium" | "High" | "Critical",
            "summary": "A brief, executive summary of the findings (1-2 sentences).",
            "analysis": "A detailed technical analysis of the traffic patterns, highlighting any anomalies or suspicious behavior.",
            "recommendations": [
                "Actionable recommendation 1",
                "Actionable recommendation 2",
                "Actionable recommendation 3"
            ]
        }}
        """

    def _mock_analysis(self, stats: Dict[str, Any]) -> Dict[str, Any]:
        """
        Fallback mock analysis if no API key is present.
        """
        total_packets = stats.get("total_packets", 0)
        protocols = stats.get("protocol_distribution", {})
        
        severity = "Low"
        summary = "Traffic appears normal with standard protocol distribution."
        recommendations = ["Continue monitoring for unusual spikes."]
        
        if total_packets > 1000:
            severity = "Medium"
            summary = "High volume of traffic detected."
            recommendations.append("Check for potential DoS attempts.")

        if "TCP" in protocols and protocols["TCP"] > (total_packets * 0.8):
             severity = "High"
             summary = "Unusually high percentage of TCP traffic detected."
             recommendations = ["Investigate potential port scanning.", "Review firewall logs for TCP SYN floods."]

        return {
            "severity": severity,
            "summary": summary,
            "analysis": f"Analyzed {total_packets} packets. Protocol breakdown: {protocols}. No specific signatures matched known threats in this mock mode.",
            "recommendations": recommendations
        }

    def chat_with_context(self, message: str, context: Dict[str, Any]) -> str:
        """
        Chat with the AI about the current analysis context.
        """
        if not self.model:
            return "I am currently running in offline mode (no API key). I cannot answer specific questions, but I can tell you that this feature requires a Google Gemini API key."

        try:
            system_prompt = f"""
            You are NetSentry AI, an expert Network Security Analyst.
            You are currently analyzing a network packet capture.
            
            CURRENT ANALYSIS CONTEXT:
            {json.dumps(context, indent=2)}
            
            User Question: {message}
            
            Answer the user's question based on the provided context. Be concise, technical, and helpful.
            If the user asks about a specific packet, refer to the packet details in the context if available.
            """
            
            response = self.model.generate_content(system_prompt)
            
            return response.text
            
        except Exception as e:
            print(f"Error during AI chat: {e}")
            return "I encountered an error while processing your request."
