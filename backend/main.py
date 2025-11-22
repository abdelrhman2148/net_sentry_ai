from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, status
from contextlib import asynccontextmanager
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
from auth import get_password_hash, verify_password, create_access_token, get_current_user, ACCESS_TOKEN_EXPIRE_MINUTES
from threat_intel import threat_intel
from database import get_db, AnalysisRecord, User
from fastapi.responses import FileResponse
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import shutil
import os
from dotenv import load_dotenv

load_dotenv()

from analyzer import PacketAnalyzer
from topology import router as topology_router
from voice import router as voice_router
from webauthn import router as webauthn_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    asyncio.create_task(broadcast_packets())
    yield
    # Shutdown (if needed)

app = FastAPI(title="NetSentry AI", description="AI-Powered Network Analyzer", lifespan=lifespan)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(topology_router, prefix="/api")
app.include_router(voice_router, prefix="/api")
app.include_router(webauthn_router, prefix="/api")

@app.get("/")
async def root():
    return {"message": "NetSentry AI Backend is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

class UserCreate(BaseModel):
    username: str
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

@app.post("/auth/register", response_model=Token)
async def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_password = get_password_hash(user.password)
    new_user = User(username=user.username, email=user.email, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": new_user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/auth/login", response_model=Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}


import uuid

from ml_engine import ml_engine

@app.post("/upload")
async def upload_pcap(file: UploadFile = File(...), current_user: str = Depends(get_current_user)):
    try:
        # Generate unique file ID
        file_id = str(uuid.uuid4())
        os.makedirs("uploads", exist_ok=True)
        file_location = f"uploads/{file_id}.pcap"
        
        with open(file_location, "wb+") as file_object:
            shutil.copyfileobj(file.file, file_object)
            
        analyzer = PacketAnalyzer(file_location)
        stats = analyzer.parse_pcap()
        
        # ML Training & Prediction
        features = analyzer.get_features_for_ml()
        if features:
            ml_engine.train(features)
            # Predict on the same data to find anomalies
            anomalies = 0
            for f in features:
                if ml_engine.predict(f) == -1:
                    anomalies += 1
            stats["anomaly_count"] = anomalies
        
        # Add file_id and filename to response
        stats["file_id"] = file_id
        stats["filename"] = file.filename
        
        if "error" in stats:
            raise HTTPException(status_code=500, detail=stats["error"])
            
        return stats
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/packets/{file_id}")
async def get_packets(
    file_id: str, 
    protocol: str = None, 
    src_ip: str = None, 
    dst_ip: str = None,
    current_user: str = Depends(get_current_user)
):
    try:
        file_location = f"uploads/{file_id}.pcap"
        if not os.path.exists(file_location):
            raise HTTPException(status_code=404, detail="PCAP file not found")
            
        analyzer = PacketAnalyzer(file_location)
        packets = analyzer.filter_packets(protocol=protocol, src_ip=src_ip, dst_ip=dst_ip)
        return {"packets": packets}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/export/pcap/{file_id}")
async def export_pcap(
    file_id: str, 
    protocol: str = None, 
    src_ip: str = None, 
    dst_ip: str = None,
    current_user: str = Depends(get_current_user)
):
    try:
        file_location = f"uploads/{file_id}.pcap"
        if not os.path.exists(file_location):
            raise HTTPException(status_code=404, detail="PCAP file not found")
            
        analyzer = PacketAnalyzer(file_location)
        
        # Create a temporary file for the filtered PCAP
        output_filename = f"filtered_{file_id}.pcap"
        output_path = f"uploads/{output_filename}"
        
        success = analyzer.export_filtered_pcap(output_path, protocol, src_ip, dst_ip)
        
        if not success:
            raise HTTPException(status_code=404, detail="No packets matched the filter criteria")
            

        return FileResponse(
            path=output_path, 
            filename=f"filtered_{file_id}.pcap", 
            media_type='application/vnd.tcpdump.pcap'
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/threat/ip/{ip}")
async def check_ip_reputation(ip: str, current_user: str = Depends(get_current_user)):
    return await threat_intel.check_ip(ip)

from playbooks import playbook_engine

@app.get("/packet/{file_id}/{packet_index}")
async def get_packet_detail(file_id: str, packet_index: int, current_user: str = Depends(get_current_user)):
    try:
        file_location = f"uploads/{file_id}.pcap"
        if not os.path.exists(file_location):
            raise HTTPException(status_code=404, detail="PCAP file not found")
            
        analyzer = PacketAnalyzer(file_location)
        details = analyzer.get_packet_details(packet_index)
        
        # Enrich with Threat Intelligence
        src_ip = None
        dst_ip = None
        
        # Extract IPs from layers
        for layer in details.get("layers", []):
            if layer["name"] == "IP":
                src_ip = layer["fields"].get("src")
                dst_ip = layer["fields"].get("dst")
                break
                
        if src_ip and dst_ip:
            # Fetch reputation in parallel
            src_rep, dst_rep = await asyncio.gather(
                threat_intel.check_ip(src_ip),
                threat_intel.check_ip(dst_ip)
            )
            
            details["threat_intel"] = {
                "src": src_rep,
                "dst": dst_rep
            }

            # Evaluate Playbooks
            # We construct a packet_info dict for the engine
            packet_info = {
                "src": src_ip,
                "dst": dst_ip,
                "threat_intel": details["threat_intel"]
            }
            await playbook_engine.evaluate_packet(packet_info)
            
        return details
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/playbooks/history")
async def get_playbook_history(current_user: str = Depends(get_current_user)):
    return playbook_engine.get_history()

@app.get("/playbooks/config")
async def get_playbook_config(current_user: str = Depends(get_current_user)):
    return playbook_engine.active_playbooks

@app.post("/playbooks/toggle/{playbook_id}")
async def toggle_playbook(playbook_id: str, current_user: str = Depends(get_current_user)):
    new_state = playbook_engine.toggle_playbook(playbook_id)
    return {"status": "success", "enabled": new_state}

from sqlalchemy.orm import Session
from fastapi import Depends
from database import get_db, AnalysisRecord
import json

@app.post("/analyze")
async def analyze_traffic(stats: dict, db: Session = Depends(get_db)):
    try:
        from ai_agent import AIAgent
        agent = AIAgent()
        insights = agent.analyze_traffic(stats)
        
        # Save to History
        if "file_id" in stats:
            record = AnalysisRecord(
                filename=stats.get("filename", "unknown.pcap"), # We need to pass filename from upload
                file_id=stats["file_id"],
                total_packets=stats.get("total_packets", 0),
                severity=insights.get("severity", "Unknown"),
                summary=insights.get("summary", ""),
                full_analysis_json=json.dumps(insights)
            )
            db.add(record)
            db.commit()
            
        return insights
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/history")
async def get_history(db: Session = Depends(get_db)):
    records = db.query(AnalysisRecord).order_by(AnalysisRecord.timestamp.desc()).limit(10).all()
    return records

# --- Real-time Monitoring ---
from fastapi import WebSocket, WebSocketDisconnect
from sockets import manager
from sniffer import sniffer
import asyncio

@app.websocket("/ws/live")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.post("/capture/start")
async def start_capture():
    sniffer.start()
    return {"status": "Capture started"}

@app.post("/capture/stop")
async def stop_capture():
    sniffer.stop()
    return {"status": "Capture stopped"}

# Background task to consume packets from queue and broadcast
# Background task to consume packets from queue and broadcast
# Startup handled by lifespan

async def broadcast_packets():
    while True:
        if not sniffer.packet_queue.empty():
            # Get up to 10 packets at a time to batch or just one by one
            # For responsiveness, one by one is fine for now, or small batches
            try:
                packet = sniffer.packet_queue.get_nowait()
                await manager.broadcast(packet)
            except:
                pass
        else:
            await asyncio.sleep(0.1)

class ChatRequest(BaseModel):
    message: str
    context: dict

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    try:
        from ai_agent import AIAgent
        agent = AIAgent()
        response = agent.chat_with_context(request.message, request.context)
        return {"response": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class ReportRequest(BaseModel):
    stats: dict
    analysis: dict

@app.post("/report/generate")
async def generate_report(request: ReportRequest):
    try:
        from reporting import report_generator
        html_content = report_generator.generate_html_report(request.stats, request.analysis)
        return {"html": html_content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/report/generate/pdf")
async def generate_pdf_report(request: ReportRequest):
    try:
        from reporting import report_generator
        filename = f"report_{uuid.uuid4()}.pdf"
        output_path = f"uploads/{filename}"
        
        result = report_generator.generate_pdf_report(request.stats, request.analysis, output_path)
        
        if result.startswith("Error"):
            raise HTTPException(status_code=500, detail=result)
            
        return FileResponse(
            path=output_path, 
            filename=filename, 
            media_type='application/pdf'
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

from firewall import firewall

@app.post("/firewall/block")
async def block_ip(ip: str, current_user: str = Depends(get_current_user)):
    success = firewall.block_ip(ip)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to block IP")
    return {"status": "blocked", "ip": ip}

@app.post("/firewall/unblock")
async def unblock_ip(ip: str, current_user: str = Depends(get_current_user)):
    success = firewall.unblock_ip(ip)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to unblock IP")
    return {"status": "unblocked", "ip": ip}

from geoip import geoip

@app.post("/analyze/geo")
async def analyze_geo(ips: list[str], current_user: str = Depends(get_current_user)):
    results = []
    # Limit to top 20 to avoid rate limits
    target_ips = ips[:20]
    
    # Fetch Geo and Threat Intel in parallel
    geo_tasks = [geoip.get_ip_location(ip) for ip in target_ips]
    threat_tasks = [threat_intel.check_ip(ip) for ip in target_ips]
    
    geo_results = await asyncio.gather(*geo_tasks)
    threat_results = await asyncio.gather(*threat_tasks)
    
    for i, ip in enumerate(target_ips):
        location = geo_results[i]
        threat = threat_results[i]
        
        if location:
            results.append({
                "ip": ip,
                **location,
                "threat": threat
            })
    return results

@app.get("/firewall/list")
async def list_blocked_ips(current_user: str = Depends(get_current_user)):
    return firewall.list_blocked_ips()

import psutil

@app.get("/system/stats")
async def get_system_stats():
    """Get current system resource usage."""
    return {
        "cpu_percent": psutil.cpu_percent(interval=1),
        "memory": {
            "percent": psutil.virtual_memory().percent,
            "used": psutil.virtual_memory().used,
            "total": psutil.virtual_memory().total
        },
        "disk": {
            "percent": psutil.disk_usage('/').percent,
            "used": psutil.disk_usage('/').used,
            "total": psutil.disk_usage('/').total
        }
    }

from simulation import simulation_engine

@app.post("/simulation/start")
async def start_simulation(scenario: str, target: str = "192.168.1.100", current_user: str = Depends(get_current_user)):
    return await simulation_engine.start_simulation(scenario, target)

@app.post("/simulation/stop")
async def stop_simulation(current_user: str = Depends(get_current_user)):
    return await simulation_engine.stop_simulation()

@app.get("/simulation/status")
async def get_simulation_status(current_user: str = Depends(get_current_user)):
    return simulation_engine.get_status()

from oracle import oracle

# Store active sensor connections
active_sensors = {}

@app.websocket("/ws/sensor/{sensor_id}")
async def sensor_endpoint(websocket: WebSocket, sensor_id: str):
    """WebSocket endpoint for distributed sensor agents."""
    await websocket.accept()
    
    # Authenticate sensor (check for Bearer token in headers)
    try:
        auth_header = websocket.headers.get("authorization", "")
        if not auth_header.startswith("Bearer "):
            await websocket.close(code=1008, reason="Missing authentication")
            return
        
        # For now, accept any token (in production, validate against database)
        token = auth_header.split("Bearer ")[1]
        
        # Register sensor
        active_sensors[sensor_id] = {
            "websocket": websocket,
            "connected_at": datetime.now().timestamp(),
            "packet_count": 0
        }
        
        print(f"✅ Sensor {sensor_id} connected. Active sensors: {len(active_sensors)}")
        
        try:
            while True:
                # Receive packet data from sensor
                data = await websocket.receive_text()
                packet_data = json.loads(data)
                
                # Skip heartbeats
                if packet_data.get("type") == "heartbeat":
                    continue
                
                # Increment packet count
                active_sensors[sensor_id]["packet_count"] += 1
                
                # Add to main packet queue for broadcast to dashboard
                packet_queue.put(packet_data)
                
        except WebSocketDisconnect:
            print(f"Sensor {sensor_id} disconnected")
        except Exception as e:
            print(f"Sensor {sensor_id} error: {e}")
        finally:
            # Unregister sensor
            if sensor_id in active_sensors:
                del active_sensors[sensor_id]
            print(f"Sensor {sensor_id} removed. Active sensors: {len(active_sensors)}")
            
    except Exception as e:
        print(f"Sensor authentication failed: {e}")
        await websocket.close(code=1008, reason="Authentication failed")

@app.get("/sensors/status")
async def get_sensors_status(current_user: str = Depends(get_current_user)):
    """Get status of all connected sensors."""
    return {
        "active_count": len(active_sensors),
        "sensors": [
            {
                "id": sensor_id,
                "connected_at": info["connected_at"],
                "packet_count": info["packet_count"]
            }
            for sensor_id, info in active_sensors.items()
        ]
    }

@app.websocket("/ws/chat")
async def chat_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            response = await oracle.process_query(data)
            await websocket.send_text(response)
    except Exception as e:
        print(f"Chat WebSocket error: {e}")
    finally:
        await websocket.close()

# Modified WebSocket to include simulation data
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            # 1. Real Live Packets
            if not packet_queue.empty():
                packet = packet_queue.get()
                
                # Update Oracle Context if high risk
                if packet.get("threat_intel", {}).get("src", {}).get("risk") == "High":
                     oracle.context["high_risk_ips"].append({
                         "ip": packet["src"],
                         "score": packet["threat_intel"]["src"]["score"]
                     })
                
                await websocket.send_json(packet)
            
            # 2. Simulated Packets
            if simulation_engine.is_running:
                try:
                    # Non-blocking get from simulation queue
                    sim_packet = simulation_engine.packet_queue.get_nowait()
                    await websocket.send_json(sim_packet)
                except asyncio.QueueEmpty:
                    pass
                
            # Small sleep to prevent CPU hogging
            await asyncio.sleep(0.01)
    except Exception as e:
        print(f"WebSocket error: {e}")
    finally:
        await websocket.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
