from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from io import BytesIO
from utils.logger import app_logger

class PDFService:
    def __init__(self):
        self.styles = getSampleStyleSheet()
        self.styles.add(ParagraphStyle(name='CenterTitle', parent=self.styles['Heading1'], alignment=TA_CENTER))

    def generate_clinical_pdf(self, record_data: dict) -> bytes:
        """
        Generates a PDF bytes object given a standard record summary dict.
        """
        app_logger.info(f"Generating PDF for record: {record_data.get('record_id')}")
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=72, leftMargin=72, topMargin=72, bottomMargin=18)

        story = []
        
        # Title
        story.append(Paragraph(f"Clinical Audio Summary for {record_data.get('patient_name', 'Unknown')}", self.styles['CenterTitle']))
        story.append(Spacer(1, 12))

        # Basic Info
        story.append(Paragraph(f"<b>Record ID:</b> {record_data.get('record_id')}", self.styles['Normal']))
        story.append(Paragraph(f"<b>Doctor ID:</b> {record_data.get('doctor_id')}", self.styles['Normal']))
        story.append(Spacer(1, 12))

        # Patient Summary
        story.append(Paragraph("Patient Summary", self.styles['Heading2']))
        story.append(Paragraph(record_data.get('patient_summary', 'Not provided'), self.styles['Normal']))
        story.append(Spacer(1, 12))

        # Clinical Summary
        story.append(Paragraph("Clinical Summary", self.styles['Heading2']))
        story.append(Paragraph(record_data.get('clinical_summary', 'Not provided'), self.styles['Normal']))
        story.append(Spacer(1, 12))

        # Build Document
        doc.build(story)
        
        buffer.seek(0)
        return buffer.read()

pdf_service = PDFService()
