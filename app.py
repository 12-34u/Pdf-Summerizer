from flask import Flask, request, jsonify
from flask_cors import CORS
import PyPDF2
import io
from transformers import pipeline, AutoTokenizer
import torch
import re
import os
from werkzeug.utils import secure_filename
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'pdf'}
MAX_CHUNK_SIZE = 1024  # Maximum tokens per chunk for summarization

# Ensure upload directory exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


class PDFSummarizer:
    def __init__(self):
        try:
            # Initialize the summarization pipeline with a lightweight model
            logger.info("Loading summarization model...")
            self.summarizer = pipeline(
                "summarization",
                model="facebook/bart-large-cnn",
                tokenizer="facebook/bart-large-cnn",
                device=0 if torch.cuda.is_available() else -1
            )
            self.tokenizer = AutoTokenizer.from_pretrained("facebook/bart-large-cnn")
            logger.info("Model loaded successfully!")
        except Exception as e:
            logger.error(f"Error loading model: {e}")
            # Fallback to a smaller model if BART fails
            try:
                self.summarizer = pipeline(
                    "summarization",
                    model="sshleifer/distilbart-cnn-12-6",
                    device=0 if torch.cuda.is_available() else -1
                )
                self.tokenizer = AutoTokenizer.from_pretrained("sshleifer/distilbart-cnn-12-6")
                logger.info("Fallback model loaded successfully!")
            except Exception as e2:
                logger.error(f"Error loading fallback model: {e2}")
                raise

    def extract_text_from_pdf(self, pdf_file):
        """Extract text from uploaded PDF file"""
        try:
            pdf_reader = PyPDF2.PdfReader(pdf_file)
            text = ""

            for page_num, page in enumerate(pdf_reader.pages):
                try:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
                except Exception as e:
                    logger.warning(f"Error extracting text from page {page_num}: {e}")
                    continue

            return text.strip()
        except Exception as e:
            logger.error(f"Error extracting text from PDF: {e}")
            raise

    def clean_text(self, text):
        """Clean and preprocess extracted text"""
        # Remove extra whitespace and newlines
        text = re.sub(r'\s+', ' ', text)
        # Remove special characters but keep punctuation
        text = re.sub(r'[^\w\s.,!?;:-]', '', text)
        return text.strip()

    def chunk_text(self, text, max_length=1024):
        """Split text into chunks that fit within model limits"""
        sentences = text.split('. ')
        chunks = []
        current_chunk = ""

        for sentence in sentences:
            # Check if adding this sentence would exceed the limit
            test_chunk = current_chunk + sentence + ". "
            if len(self.tokenizer.encode(test_chunk)) > max_length and current_chunk:
                chunks.append(current_chunk.strip())
                current_chunk = sentence + ". "
            else:
                current_chunk += sentence + ". "

        if current_chunk:
            chunks.append(current_chunk.strip())

        return chunks

    def summarize_text(self, text, max_length=150, min_length=50):
        """Summarize the extracted text"""
        try:
            # Clean the text
            cleaned_text = self.clean_text(text)

            if len(cleaned_text) < 100:
                return "The document is too short to summarize effectively."

            # Check if text needs to be chunked
            token_count = len(self.tokenizer.encode(cleaned_text))

            if token_count <= MAX_CHUNK_SIZE:
                # Text is short enough to summarize directly
                summary = self.summarizer(
                    cleaned_text,
                    max_length=max_length,
                    min_length=min_length,
                    do_sample=False
                )[0]['summary_text']
            else:
                # Split into chunks and summarize each
                chunks = self.chunk_text(cleaned_text)
                chunk_summaries = []

                for i, chunk in enumerate(chunks):
                    try:
                        chunk_summary = self.summarizer(
                            chunk,
                            max_length=min(max_length, len(chunk.split()) // 2),
                            min_length=min(min_length, len(chunk.split()) // 4),
                            do_sample=False
                        )[0]['summary_text']
                        chunk_summaries.append(chunk_summary)
                    except Exception as e:
                        logger.warning(f"Error summarizing chunk {i}: {e}")
                        continue

                # Combine chunk summaries
                combined_summary = " ".join(chunk_summaries)

                # If combined summary is still too long, summarize it again
                if len(self.tokenizer.encode(combined_summary)) > MAX_CHUNK_SIZE:
                    summary = self.summarizer(
                        combined_summary,
                        max_length=max_length,
                        min_length=min_length,
                        do_sample=False
                    )[0]['summary_text']
                else:
                    summary = combined_summary

            return summary

        except Exception as e:
            logger.error(f"Error during summarization: {e}")
            return f"Error occurred during summarization: {str(e)}"


# Initialize the summarizer
try:
    pdf_summarizer = PDFSummarizer()
except Exception as e:
    logger.error(f"Failed to initialize PDF summarizer: {e}")
    pdf_summarizer = None


def allowed_file(filename):
    """Check if uploaded file has allowed extension"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route('/', methods=['GET'])
def root():
    """Root endpoint"""
    return jsonify({
        'message': 'PDF Summarizer API is running!',
        'endpoints': {
            'health': '/health',
            'summarize': '/summarize (POST)',
            'test': '/test (POST)'
        },
        'status': 'ready'
    })


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': pdf_summarizer is not None
    })


@app.route('/summarize', methods=['POST'])
def summarize_pdf():
    """Main endpoint to handle PDF upload and summarization"""
    try:
        # Check if model is loaded
        if pdf_summarizer is None:
            return jsonify({
                'error': 'Summarization model not available',
                'success': False
            }), 500

        # Check if file was uploaded
        if 'file' not in request.files:
            return jsonify({
                'error': 'No file uploaded',
                'success': False
            }), 400

        file = request.files['file']

        if file.filename == '':
            return jsonify({
                'error': 'No file selected',
                'success': False
            }), 400

        if not allowed_file(file.filename):
            return jsonify({
                'error': 'Only PDF files are allowed',
                'success': False
            }), 400

        # Process the PDF
        logger.info(f"Processing file: {file.filename}")

        # Extract text from PDF
        text = pdf_summarizer.extract_text_from_pdf(file)

        if not text:
            return jsonify({
                'error': 'Could not extract text from PDF',
                'success': False
            }), 400

        # Get summary parameters from request
        max_length = int(request.form.get('max_length', 150))
        min_length = int(request.form.get('min_length', 50))

        # Summarize the text
        summary = pdf_summarizer.summarize_text(text, max_length, min_length)

        # Calculate some statistics
        original_words = len(text.split())
        summary_words = len(summary.split())
        compression_ratio = round((1 - summary_words / original_words) * 100, 1) if original_words > 0 else 0

        return jsonify({
            'success': True,
            'summary': summary,
            'original_length': original_words,
            'summary_length': summary_words,
            'compression_ratio': f"{compression_ratio}%",
            'filename': file.filename
        })

    except Exception as e:
        logger.error(f"Error processing request: {e}")
        return jsonify({
            'error': f'An error occurred: {str(e)}',
            'success': False
        }), 500


@app.route('/test', methods=['POST'])
def test_endpoint():
    """Test endpoint for debugging"""
    return jsonify({
        'message': 'Server is running',
        'model_status': 'loaded' if pdf_summarizer else 'not loaded'
    })


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('DEBUG', 'False').lower() == 'true'

    logger.info(f"Starting server on port {port}")
    app.run(host='0.0.0.0', port=port, debug=debug)