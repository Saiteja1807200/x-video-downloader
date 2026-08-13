import { useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:3000'

function getQualityLabel(format) {
  if (format.height) {
    return `${format.height}p`
  }

  return format.quality || 'Available quality'
}

function App() {
  const [url,setUrl] = useState('')
  const [loading,setLoading] = useState(false)
  const [downloading,setDownloading] = useState(false)
  const [video,setVideo] = useState(null)
  const [selectedFormat,setSelectedFormat] = useState('')
  const [error,setError] = useState('')

  const handleGetVideo = async () => {
    setError('')
    setVideo(null)
    setSelectedFormat('')

    const trimmedUrl = url.trim()

    if (!trimmedUrl) {
      setError('Please enter an X post URL.')
      return
    }

    if (
      !trimmedUrl.includes('x.com/') &&
      !trimmedUrl.includes('twitter.com/')
    ) {
      setError('Please enter a valid X post URL.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/video/info`,{
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: trimmedUrl,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || 'Unable to retrieve video information.'
        )
      }

      setVideo(result.data)

      if (result.data.formats?.length > 0) {
        setSelectedFormat(result.data.formats[0].formatId)
      }
    } catch (err) {
      setError(
        err.message || 'Unable to connect to the video service.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async () => {
    if (!video || !selectedFormat) {
      setError('Please select a video quality.')
      return
    }

    setError('')
    setDownloading(true)

    try {
      const downloadUrl =
        `${API_URL}/api/video/download` +
        `?url=${encodeURIComponent(video.webpageUrl)}` +
        `&formatId=${encodeURIComponent(selectedFormat)}`

      const response = await fetch(downloadUrl)

      if (!response.ok) {
        let message = 'Unable to download the video.'

        try {
          const result = await response.json()
          message = result.error || message
        } catch {
          // The server response was not JSON.
        }

        throw new Error(message)
      }

      const blob = await response.blob()

      if (!blob.size) {
        throw new Error('The downloaded video is empty.')
      }

      const blobUrl = URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = blobUrl
      link.download = 'x-video.mp4'

      document.body.appendChild(link)
      link.click()
      link.remove()

      setTimeout(() => {
        URL.revokeObjectURL(blobUrl)
      },1000)
    } catch (err) {
      console.error('Download error:',err)
      setError(
        err.message || 'Unable to download the video.'
      )
    } finally {
      setDownloading(false)
    }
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
          <label htmlFor="post-url">
            X post URL
          </label>

          <div className="input-row">
            <input
              id="post-url"
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  handleGetVideo()
                }
              }}
              placeholder="https://x.com/user/status/..."
              disabled={loading}
            />

            <button
              className="get-button"
              onClick={handleGetVideo}
              disabled={loading}
            >
              {loading ? 'Getting video...' : 'Get Video'}
            </button>
          </div>

          {error && (
            <p className="error">
              {error}
            </p>
          )}
        </div>
      </section>

      {video && (
        <section className="result-card">
          {video.thumbnail && (
            <div className="preview">
              <img
                src={video.thumbnail}
                alt="X video thumbnail"
              />
            </div>
          )}

          <div className="video-details">
            <h2>
              {video.title || 'X Video'}
            </h2>

            {video.uploader && (
              <p className="metadata">
                Posted by {video.uploader}
              </p>
            )}

            {video.duration && (
              <p className="metadata">
                Duration: {Math.round(video.duration)} seconds
              </p>
            )}

            <label htmlFor="quality">
              Video quality
            </label>

            <select
              id="quality"
              value={selectedFormat}
              onChange={(event) => {
                setSelectedFormat(event.target.value)
              }}
            >
              {video.formats?.length > 0 ? (
                video.formats.map((format,index) => (
                  <option
                    key={`${format.formatId}-${index}`}
                    value={format.formatId}
                  >
                    {getQualityLabel(format)}
                  </option>
                ))
              ) : (
                <option value="">
                  No compatible formats found
                </option>
              )}
            </select>

            <button
              className="download-button"
              onClick={handleDownload}
              disabled={
                downloading ||
                !video.formats?.length ||
                !selectedFormat
              }
            >
              {downloading
                ? 'Preparing download...'
                : 'Download Video'}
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
            <p>
              Copy the link to an X post containing a video.
            </p>
          </div>

          <div>
            <span>2</span>
            <h3>Get video</h3>
            <p>
              Retrieve available video information and qualities.
            </p>
          </div>

          <div>
            <span>3</span>
            <h3>Download</h3>
            <p>
              Select a quality and download the video.
            </p>
          </div>
        </div>
      </section>

      <footer>
        <p>X Video Downloader</p>
        <span>
          Built for learning and portfolio development.
        </span>
      </footer>
    </main>
  )
}

export default App
