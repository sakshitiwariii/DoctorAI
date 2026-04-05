import assemblyai as aai
from config.settings import settings
from utils.logger import transcription_logger, error_logger

class AssemblyAIService:
    def __init__(self):
        aai.settings.api_key = settings.assemblyai_api_key
        self.transcriber = aai.Transcriber()

    async def transcribe_audio(self, audio_url: str) -> str:
        """
        Transcribes the audio from the given URL.
        Uses AssemblyAI standard polling transcription.
        """
        try:
            transcription_logger.info(f"Starting transcription for {audio_url}")
            transcription_logger.info(f"Using AssemblyAI model: {settings.assemblyai_model}")

            config = aai.TranscriptionConfig(
                speaker_labels=True,
                format_text=True,
                speech_models=[settings.assemblyai_model]
            )
            
            transcript = self.transcriber.transcribe(audio_url, config=config)
            
            if transcript.status == aai.TranscriptStatus.error:
                error_logger.error(f"AssemblyAI Transcription failed: {transcript.error}")
                raise Exception(f"Transcription failed: {transcript.error}")
                
            transcription_logger.info("Transcription completed successfully.")
            
            # Format transcript with speaker labels if available
            formatted_text = ""
            if transcript.utterances:
                for utterance in transcript.utterances:
                    formatted_text += f"Speaker {utterance.speaker}: {utterance.text}\n"
            else:
                formatted_text = transcript.text
                
            return formatted_text
            
        except Exception as e:
            error_logger.error(f"Error in AssemblyAI service: {e}")
            raise e

assemblyai_service = AssemblyAIService()
