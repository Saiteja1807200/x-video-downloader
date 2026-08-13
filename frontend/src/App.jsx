import { useState } from 'react'
import './App.css'

function App() {
  const [url,setUrl] = useState('')
  const [loading,setLoading] = useState(false)
  const [video,setVideo] = useState(null)
  const [error,setError] = useState('')

  const handleGetVideo = () => {
    setError('')
    setVideo(null)

    if (!url.trim()) {
      setError('Please enter an X post URL.')
      return
    }

    if (!url.includes('x.com/') && !url.includes('twitter.com/')) {
      setError('Please enter a valid X post URL.')
      return
    }

    setLoading(true)

    // Temporary mock response.
    // We will connect this to the backend later.
    setTimeout(() => {
      setVideo({
        title: 'Video ready to download',
        duration: '00:12',
        thumbnail: 'https://placehold.co/800x450/18181b/ffffff?text=Video+Preview',
        qualities: ['360p','480p','720p'],
      })
      setLoading(false)
    },1000)
  }

  return (
    <main className="app">
      <section className="hero">
        <div className="brand-icon">X</div>

        <h1>X Video Downloader</h1>

        <p className="subtitle">
          Download videos from publicly accessible X posts.
        </p>

        <div className="downloader-card">
          <label htmlFor="post-url">X post URL</label>

          <div className="input-row">
            <input
              id="post-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://x.com/user/status/..."
            />

            <button
              className="get-button"
              onClick={handleGetVideo}
              disabled={loading}
            >
              {loading ? 'Checking...' : 'Get Video'}
            </button>
          </div>

          {error && <p className="error">{error}</p>}
        </div>
      </section>

      {video && (
        <section className="result-card">
          <div className="preview">
            <img
              src={video.thumbnail}
              alt="Video preview"
            />
          </div>

          <div className="video-details">
            <h2>{video.title}</h2>
            <p>Duration: {video.duration}</p>

            <label htmlFor="quality">Video quality</label>

            <select id="quality">
              {video.qualities.map((quality) => (
                <option key={quality} value={quality}>
                  {quality}
                </option>
              ))}
            </select>

            <button className="download-button">
              Download Video
            </button>
          </div>
        </section>
      )}

      <section className="info">
        <h2>How it works</h2>

        <div className="steps">
          <div>
            <span>1</span>
            <h3>Paste URL</h3>
            <p>Copy the link to an X post containing a video.</p>
          </div>

          <div>
            <span>2</span>
            <h3>Get video</h3>
            <p>We check the post and find available video qualities.</p>
          </div>

          <div>
            <span>3</span>
            <h3>Download</h3>
            <p>Select a quality and download the video.</p>
          </div>
        </div>
      </section>

      <footer>
        <p>X Video Downloader</p>
        <span>Built for learning and portfolio development.</span>
      </footer>
    </main>
  )
}

export default App
