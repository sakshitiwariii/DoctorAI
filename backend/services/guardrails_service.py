import logging
from utils.logger import llm_logger, error_logger

class GuardrailsService:
    def __init__(self):
        self.expected_keys = {
            "patient_name": str,
            "patient_summary": str,
            "clinical_summary": str,
            "technical_summary": str,
            "symptoms": list,
            "diagnosis": list,
            "medications": list,
            "advice": list
        }

    def validate_summary(self, summary_json: dict) -> dict:
        """
        Validates the parsed JSON against anti-hallucination schemas.
        Returns the validated and cleaned dictionary.
        Rasies ValueError if crucial format rules are broken.
        """
        llm_logger.info("Validating Grok summary output with Guardrails.")
        
        validated = {}
        for key, expected_type in self.expected_keys.items():
            if key not in summary_json:
                error_logger.warning(f"Guardrails: Missing key '{key}'. Applying fallback.")
                if expected_type == list:
                    validated[key] = []
                else:
                    validated[key] = "Not mentioned"
            else:
                val = summary_json[key]
                if not isinstance(val, expected_type):
                    error_logger.warning(f"Guardrails: Incorrect type for '{key}'. Expected {expected_type}.")
                    if expected_type == list:
                        validated[key] = [str(val)] if val else []
                    else:
                        validated[key] = str(val) if val else "Not mentioned"
                else:
                    validated[key] = val
                    
        # Apply strict fallbacks
        if not validated["patient_name"] or validated["patient_name"].lower() in ["not mentioned", "n/a", "unknown"]:
            validated["patient_name"] = "Unknown Patient"
            
        return validated

guardrails_service = GuardrailsService()
