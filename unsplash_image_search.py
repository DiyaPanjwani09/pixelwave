from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import requests
import os
import threading
import webbrowser
import time

# Get absolute path to current directory to serve static files
current_dir = os.path.dirname(os.path.abspath(__file__))

# Configure Flask to serve static files from the current directory
app = Flask(__name__, static_folder=current_dir, static_url_path='')
CORS(app)

ACCESS_KEY = "exAlDsg0GhaOsU2k4r2wG8VCIfwLwQQGHiFoXzGuYOw"
BASE_URL = "https://api.unsplash.com/search/photos"

@app.route('/')
def index():
    return send_from_directory(current_dir, 'index.html')

@app.route('/<path:path>')
def serve_file(path):
    return send_from_directory(current_dir, path)

@app.route('/api/search', methods=['GET'])
def search_images():
    # Pass along all query parameters provided by the frontend (query, page, per_page, orientation, etc.)
    params = request.args.to_dict()
    
    headers = {
        "Authorization": f"Client-ID {ACCESS_KEY}"
    }

    try:
        response = requests.get(BASE_URL, headers=headers, params=params)
        
        # If Unsplash returned an error, return it gracefully
        if response.status_code != 200:
            return jsonify({
                "error": f"API Error {response.status_code}", 
                "details": response.text
            }), response.status_code

        data = response.json()
        return jsonify(data)
        
    except requests.exceptions.RequestException as e:
        return jsonify({"error": str(e)}), 500

def open_browser():
    # Wait a second to ensure Flask server wraps up initializing
    time.sleep(1.5)
    print("\nOpening the frontend in your browser...\n")
    webbrowser.open("http://127.0.0.1:5000/")

if __name__ == "__main__":
    # Start thread to open browser automatically
    # This fulfills the prompt to first open a front end, then let the user use the app!
    threading.Thread(target=open_browser, daemon=True).start()
    
    print("Starting Flask Backend and Static Server...")
    # debug=False is required so Flask's auto-reloader doesn't open the browser twice
    app.run(debug=False, port=5000)
