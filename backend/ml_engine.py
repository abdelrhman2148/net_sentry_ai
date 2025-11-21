import numpy as np
from sklearn.ensemble import IsolationForest
import joblib
import os
import logging

logger = logging.getLogger(__name__)

class AnomalyDetector:
    def __init__(self, model_path="anomaly_model.pkl"):
        self.model_path = model_path
        self.model = None
        self.load_model()

    def train(self, data: list):
        """
        Train the model on a list of feature vectors.
        Each vector: [packet_size, protocol_num, src_port, dst_port]
        """
        if not data:
            return
            
        try:
            X = np.array(data)
            # contamination='auto' lets the model decide the threshold
            self.model = IsolationForest(contamination='auto', random_state=42)
            self.model.fit(X)
            joblib.dump(self.model, self.model_path)
            logger.info("Anomaly detection model trained and saved.")
        except Exception as e:
            logger.error(f"Failed to train model: {e}")

    def load_model(self):
        if os.path.exists(self.model_path):
            try:
                self.model = joblib.load(self.model_path)
                logger.info("Loaded anomaly detection model.")
            except Exception as e:
                logger.error(f"Failed to load model: {e}")
                self.model = None
        else:
            logger.info("No existing anomaly model found.")
            self.model = None

    def predict(self, features: list) -> int:
        """
        Returns -1 for anomaly, 1 for normal.
        """
        if not self.model:
            return 1 # Default to normal if no model
            
        try:
            X = np.array([features])
            return self.model.predict(X)[0]
        except Exception as e:
            logger.error(f"Prediction error: {e}")
            return 1

ml_engine = AnomalyDetector()
