import { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [apiStatus, setApiStatus] = useState('Checking...');

  useEffect(() => {
    fetch('http://localhost:5000/api/health')
      .then((response) => response.json())
      .then((data) => {
        setApiStatus(data.message);
      })
      .catch(() => {
        setApiStatus('API Disconnected');
      });
  }, []);

  return (
    <div>
      <h1>📚 PaperPop</h1>
      <h2>Your Creative Stationery Store!</h2>

      <p>
        Discover notebooks, pens, pencils and
        everything you need for your creative journey.
      </p>

      <nav>
        <a href="#">Home</a> |{" "}
        <a href="#">Products</a> |{" "}
        <a href="#">About</a> |{" "}
        <a href="#">Contact</a>
      </nav>

      <p className="api-status">{apiStatus}</p>

      <h2>Explore Our Categories</h2>

      <div>
        <h3>📓 Notebooks</h3>
        <p>Diaries, Journals and Notepads</p>

        <h3>🖊️ Writing Supplies</h3>
        <p>Pens, Pencils and Markers</p>

        <h3>🎨 Art Supplies</h3>
        <p>Colours, Paints and Brushes</p>

        <h3>📁 Office Essentials</h3>
        <p>Files, Folders and Sticky Notes</p>
      </div>
    </div>
  );
}

export default App;