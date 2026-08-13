const express = require('express')
const fs = require('fs')
const path = require('path')
const os = require('os')
const crypto = require('crypto')

const {
  getVideoInfo,
  downloadVideo
} = require('../services/videoService')

const router = express.Router()

router.post('/info',async (req,res) => {
  const { url } = req.body

  if (!url) {
    return res.status(400).json({
      success: false,
      error: 'X post URL is required.'
    })
  }

  if (!url.includes('x.com/') && !url.includes('twitter.com/')) {
    return res.status(400).json({
      success: false,
      error: 'Invalid X post URL.'
    })
  }

  try {
    const videoInfo = await getVideoInfo(url)

    res.json({
      success: true,
      data: videoInfo
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      error: 'Unable to retrieve video information.'
    })
  }
})

router.get('/download',async (req,res) => {
  const { url,formatId } = req.query

  if (!url || !formatId) {
    return res.status(400).json({
      success: false,
      error: 'Video URL and format are required.'
    })
  }

  if (!url.includes('x.com/') && !url.includes('twitter.com/')) {
    return res.status(400).json({
      success: false,
      error: 'Invalid X post URL.'
    })
  }

  const temporaryName = `x-video-${crypto.randomBytes(8).toString('hex')}.mp4`
  const outputPath = path.join(os.tmpdir(),temporaryName)

  try {
    await downloadVideo(url,formatId,outputPath)

    res.download(
      outputPath,
      'x-video.mp4',
      (error) => {
        fs.unlink(outputPath,() => {})

        if (error && !res.headersSent) {
          res.status(500).json({
            success: false,
            error: 'Unable to download the video.'
          })
        }
      }
    )
  } catch (error) {
    console.error(error)

    fs.unlink(outputPath,() => {})

    res.status(500).json({
      success: false,
      error: 'Unable to download the selected video.'
    })
  }
})

module.exports = router
