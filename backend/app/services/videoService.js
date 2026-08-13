const { execFile } = require('child_process')

function runYtDlp(args,timeout = 120000) {
  return new Promise((resolve,reject) => {
    execFile(
      'yt-dlp',
      args,
      {
        maxBuffer: 20 * 1024 * 1024,
        timeout
      },
      (error,stdout,stderr) => {
        if (error) {
          console.error('yt-dlp error:',stderr)
          reject(new Error(stderr || error.message))
          return
        }

        resolve(stdout)
      }
    )
  })
}

async function getVideoInfo(url) {
  const output = await runYtDlp([
    '--dump-single-json',
    '--no-download',
    '--no-warnings',
    url
  ])

  const data = JSON.parse(output)

  const formats = (data.formats || [])
    .filter((format) => {
      return (
        format.ext === 'mp4' &&
        format.vcodec !== 'none' &&
        format.acodec !== 'none'
      )
    })
    .map((format) => ({
      formatId: format.format_id,
      quality: format.format_note || null,
      width: format.width || null,
      height: format.height || null,
      fps: format.fps || null,
      filesize: format.filesize || format.filesize_approx || null
    }))

  return {
    id: data.id,
    title: data.title || 'X Video',
    duration: data.duration || null,
    thumbnail: data.thumbnail || null,
    uploader: data.uploader || null,
    webpageUrl: data.webpage_url || url,
    formats
  }
}

async function downloadVideo(url,formatId,outputPath) {
  return runYtDlp([
    '--no-warnings',
    '--no-playlist',
    '-f',
    formatId,
    '-o',
    outputPath,
    url
  ],300000)
}

module.exports = {
  getVideoInfo,
  downloadVideo
}
