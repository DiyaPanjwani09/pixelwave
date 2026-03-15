# Unsplash Image Search - PixelWave

PixelWave is a beautiful, responsive web application that allows users to search, view, and discover high-resolution images using the Unsplash API. The project features a stunning glassmorphic UI, a custom Python backend proxy, and an intuitive user experience.

## ✨ Features

- **Search Images**: Fast and responsive search functionality to find any image on Unsplash.
- **Filters**: Filter your search results by image orientation (Landscape, Portrait, Squarish) and sort by relevance or latest.
- **Image Details Modal**: Click on any image to view it in full size along with photographer details, description, and tags.
- **Favorites (Local Storage)**: Save your favorite images to view them later. Favorites are stored locally in your browser.
- **Dark/Light Mode**: Easily toggle between dark and light themes for a comfortable viewing experience.
- **Infinite Scrolling / Load More**: Seamlessly load more images as you browse.
- **Backend Proxy**: Uses a Python Flask backend to securely handle Unsplash API requests without exposing API keys on the client-side.

## 🛠️ Technologies Used

### Frontend
- **HTML5 & CSS3**: Vanilla HTML and CSS with modern layout techniques (Flexbox, Grid) and glassmorphism design.
- **JavaScript (ES6+)**: Vanilla JavaScript for DOM manipulation, event handling, and API integration.
- **FontAwesome**: For beautiful, scalable icons.
- **Google Fonts**: Uses the 'Outfit' font family for a modern typographic look.

### Backend
- **Python**: Core backend language.
- **Flask**: Lightweight web framework for handling API proxy requests.
- **Flask-CORS**: To handle Cross-Origin Resource Sharing.
- **Requests**: For making HTTP calls to the Unsplash API.

## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine.

### Prerequisites

Make sure you have [Python 3.x](https://www.python.org/downloads/) installed on your machine.
You will also need an API key from Unsplash. You can get one by registering as a developer at [Unsplash Developers](https://unsplash.com/developers).

### Installation

1. **Clone the repository** (if applicable) or download the project files.

2. **Set up the Backend Environment**
   Navigate to the project directory and install the required Python dependencies:
   ```bash
   pip install flask flask-cors requests
   ```
   *(Alternatively, if a `requirements.txt` is provided, run `pip install -r requirements.txt`)*

3. **Configure the API Key**
   Open `unsplash_image_search.py` and replace the `ACCESS_KEY` variable with your actual Unsplash Access Key if necessary.
   ```python
   ACCESS_KEY = "your_unsplash_access_key_here"
   ```

4. **Run the Backend Server**
   Start the Flask application:
   ```bash
   python unsplash_image_search.py
   ```
   The backend will start running on `http://127.0.0.1:5000`.

5. **Run the Frontend**
   Since the frontend uses standard HTML/CSS/JS, you can serve it using a simple HTTP server to avoid CORS issues when loading local resources. 
   In a new terminal window, navigate to the project directory and run:
   ```bash
   python -m http.server 8000
   ```
   Then, open your web browser and go to `http://localhost:8000`.

## 🎨 UI/UX Design

The application emphasizes a premium, visually appealing aesthetic ("PixelWave"):
- **Glassmorphism**: Transparent, frosted-glass effects on the navbar and modal to add depth.
- **Animations**: Smooth transitions on hover states, modal popups, and loading skeletons.
- **Responsive Design**: Adapts beautifully to mobile, tablet, and desktop screens.

## 📜 License

This project is licensed under the MIT License - feel free to build upon it and use it for your own purposes! Images are sourced from Unsplash and are subject to the [Unsplash License](https://unsplash.com/license).
