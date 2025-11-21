from fastapi import APIRouter, UploadFile, File, HTTPException
import io
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()

# Check if Google Cloud credentials are configured
GOOGLE_CREDENTIALS_CONFIGURED = os.getenv("GOOGLE_APPLICATION_CREDENTIALS") is not None

if GOOGLE_CREDENTIALS_CONFIGURED:
    try:
        from google.cloud import speech
        speech_client = speech.SpeechClient()
    except Exception as e:
        print(f"Failed to initialize Google Cloud Speech client: {e}")
        GOOGLE_CREDENTIALS_CONFIGURED = False

@router.post("/voice/command")
async def voice_command(file: UploadFile = File(...)):
    """Accept an audio file and perform speech-to-text transcription.
    Uses Google Cloud Speech-to-Text if credentials are configured, otherwise returns mock response.
    """
    try:
        # Read the uploaded audio data
        audio_bytes = await file.read()
        
        if GOOGLE_CREDENTIALS_CONFIGURED:
            # Real Google Cloud Speech-to-Text
            audio = speech.RecognitionAudio(content=audio_bytes)
            config = speech.RecognitionConfig(
                encoding=speech.RecognitionConfig.AudioEncoding.WEBM_OPUS,  # Common for web audio
                sample_rate_hertz=48000,
                language_code="en-US",
                enable_automatic_punctuation=True,
            )
            
            response = client.recognize(config=config, audio=audio)
            
            # Extract transcription from response
            transcription = ""
            for result in response.results:
                transcription += result.alternatives[0].transcript + " "
            
            if not transcription:
                transcription = "[No speech detected]"
                
            return {"transcription": transcription.strip(), "source": "google_stt"}
        else:
            # Fallback to mock transcription
            return {
                "transcription": "[Mock transcription - configure GOOGLE_APPLICATION_CREDENTIALS to enable real STT]",
                "source": "mock"
            }
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Voice processing error: {str(e)}")
