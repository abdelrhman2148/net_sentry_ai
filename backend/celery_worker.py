from celery import Celery
from analyzer import PacketAnalyzer

celery_app = Celery('net_sentry', broker='redis://localhost:6379/0')

@celery_app.task
def async_analyze(file_path: str, file_id: str):
    analyzer = PacketAnalyzer(file_path)
    stats = analyzer.parse_pcap()
    # Here you could store stats in DB and trigger Gemini AI
    return stats
