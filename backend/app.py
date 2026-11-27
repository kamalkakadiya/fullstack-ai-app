"""Flask application entry point for the Intelligent Web Dashboard API."""

from __future__ import annotations

import os

from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS

from routes.classify import classify_bp
from routes.health import health_bp
from routes.predictions import predictions_bp
from routes.sentiment import sentiment_bp
from routes.stats import stats_bp

load_dotenv()


def create_app() -> Flask:
    app = Flask(__name__)

    max_mb = float(os.getenv("MAX_IMAGE_SIZE_MB", "5"))
    app.config["MAX_CONTENT_LENGTH"] = int(max_mb * 1024 * 1024) + 1024

    raw_origins = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
    origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
    CORS(app, resources={r"/api/*": {"origins": origins}})

    app.register_blueprint(health_bp)
    app.register_blueprint(predictions_bp)
    app.register_blueprint(sentiment_bp)
    app.register_blueprint(classify_bp)
    app.register_blueprint(stats_bp)

    @app.errorhandler(413)
    def handle_file_too_large(_err):
        return jsonify({"error": f"Request payload exceeds {max_mb} MB limit."}), 413

    @app.errorhandler(404)
    def handle_not_found(_err):
        return jsonify({"error": "Endpoint not found"}), 404

    @app.errorhandler(500)
    def handle_server_error(_err):
        return jsonify({"error": "Internal server error"}), 500

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(debug=True, host="0.0.0.0", port=port)
