import logging
import os
from logging.handlers import RotatingFileHandler

LOG_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "logs")
if not os.path.exists(LOG_DIR):
    os.makedirs(LOG_DIR)

def setup_logger(name: str, log_file: str, level=logging.INFO):
    """Function to setup a logger with a specific file context."""
    formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
    
    file_path = os.path.join(LOG_DIR, log_file)
    handler = RotatingFileHandler(file_path, maxBytes=5*1024*1024, backupCount=5)
    handler.setFormatter(formatter)
    
    console_handler = logging.StreamHandler()
    console_handler.setFormatter(formatter)

    logger = logging.getLogger(name)
    logger.setLevel(level)
    
    if not logger.handlers:
        logger.addHandler(handler)
        logger.addHandler(console_handler)
        
    return logger

app_logger = setup_logger('app', 'app.log')
error_logger = setup_logger('error', 'error.log', level=logging.ERROR)
transcription_logger = setup_logger('transcription', 'transcription.log')
llm_logger = setup_logger('llm', 'llm.log')
email_logger = setup_logger('email', 'email.log')
