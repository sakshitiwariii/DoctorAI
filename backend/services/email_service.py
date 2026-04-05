import smtplib
from email.message import EmailMessage
from config.settings import settings
from utils.logger import email_logger, error_logger

class EmailService:
    def __init__(self):
        self.server = settings.smtp_server
        self.port = settings.smtp_port
        self.user = settings.smtp_user
        self.password = settings.smtp_password
        self.from_email = settings.email_from

    def send_pdf_email(self, to_email: str, subject: str, body: str, pdf_bytes: bytes, filename: str = "Clinical_Summary.pdf"):
        if not self.server or not self.password:
            email_logger.warning("SMTP not configured. Skipping email dispatch.")
            return

        email_logger.info(f"Preparing to send email to {to_email}")
        msg = EmailMessage()
        msg['Subject'] = subject
        msg['From'] = self.from_email
        msg['To'] = to_email
        msg.set_content(body)

        msg.add_attachment(pdf_bytes, maintype='application', subtype='pdf', filename=filename)

        try:
            with smtplib.SMTP(self.server, self.port) as server:
                server.starttls()
                server.login(self.user, self.password)
                server.send_message(msg)
            email_logger.info(f"Email successfully sent to {to_email}")
        except Exception as e:
            error_logger.error(f"Failed to send email to {to_email}: {e}")
            raise e

email_service = EmailService()
