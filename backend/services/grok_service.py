import aiohttp
import json
from config.settings import settings
from utils.logger import llm_logger, error_logger

class GrokService:
    def __init__(self):
        self.api_key = settings.grok_api_key
        self.base_url = "https://openrouter.ai/api/v1/chat/completions"
        self.system_prompt = """
        You are a highly skilled clinical AI assistant. You read medical transcripts and generate detailed summaries strictly in JSON format.
        
        RULES:
        1. ALWAYS return valid JSON matching this exact structure:
        {
            "patient_name": "string",
            "patient_summary": "string",
            "clinical_summary": "string",
            "technical_summary": "string",
            "symptoms": ["string"],
            "diagnosis": ["string"],
            "medications": ["string"],
            "advice": ["string"]
        }
        2. Do not invent details. Use only the provided transcript.
        3. If patient name is not mentioned, use "Unknown Patient".
        4. If a field is not mentioned, write "Not mentioned" or leave lists empty [].
        5. DO NOT include markdown blocks like ```json , just output the raw JSON string.
        """

    async def extract_summary(self, transcript: str) -> dict:
        llm_logger.info("Sending transcript to Grok for summarization.")
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": "google/gemini-2.5-flash", 
            "messages": [
                {"role": "system", "content": self.system_prompt},
                {"role": "user", "content": f"Transcript:\n{transcript}"}
            ],
            "temperature": 0.2
        }

        try:
            async with aiohttp.ClientSession() as session:
                async with session.post(self.base_url, headers=headers, json=payload) as response:
                    if response.status != 200:
                        err_text = await response.text()
                        error_logger.error(f"Grok API Error {response.status}: {err_text}")
                        raise Exception(f"Failed to generate summary: HTTP {response.status}")
                        
                    data = await response.json()
                    
                    content = data["choices"][0]["message"]["content"]
                    
                    # Clean potential markdown wrapping
                    if content.startswith("```json"):
                        content = content[7:]
                    if content.startswith("```"):
                        content = content[3:]
                    if content.endswith("```"):
                        content = content[:-3]
                        
                    parsed_json = json.loads(content.strip())
                    llm_logger.info("Successfully generated and parsed JSON from Grok.")
                    return parsed_json
                    
        except json.JSONDecodeError as je:
            error_logger.error(f"Failed to parse Grok JSON output: {je}. Raw output: {content}")
            raise ValueError("Grok returned malformed JSON.")
        except Exception as e:
            error_logger.error(f"Error in GrokService: {e}")
            raise e

grok_service = GrokService()
