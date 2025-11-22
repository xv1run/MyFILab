const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const ffmpegPath = require('ffmpeg-static');

const videosDir = path.join(__dirname, '..', 'videos');
const idlePath = path.join(videosDir, 'idle.mp4');
const samplePath = path.join(videosDir, 'sample.mp4');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function createVideoIfMissing(outputPath, ffmpegArgs) {
  if (fs.existsSync(outputPath)) {
    return;
  }

  if (!ffmpegPath) {
    console.warn('ffmpeg-static is unavailable. Please provide video files manually.');
    return;
  }

  console.log(`Generating ${path.basename(outputPath)}...`);
  const result = spawnSync(ffmpegPath, ffmpegArgs, { stdio: 'inherit' });
  if (result.error) {
    console.warn(`Failed to generate ${outputPath}:`, result.error.message);
  }
}

ensureDir(videosDir);

createVideoIfMissing(idlePath, [
  '-f', 'lavfi',
  '-i', 'color=c=black:s=1280x720:d=10',
  '-c:v', 'libx264',
  '-pix_fmt', 'yuv420p',
  '-movflags', '+faststart',
  idlePath,
]);

createVideoIfMissing(samplePath, [
  '-f', 'lavfi',
  '-i', 'testsrc=size=1280x720:rate=30:duration=5',
  '-c:v', 'libx264',
  '-pix_fmt', 'yuv420p',
  '-movflags', '+faststart',
  samplePath,
]);
