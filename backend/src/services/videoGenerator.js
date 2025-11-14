import { createCanvas, registerFont, loadImage } from 'canvas';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';

/**
 * VideoGenerator - Gera vídeos curtos para Reels/TikTok/Stories
 * Mock funcional usando sequência de frames
 */
class VideoGenerator {
  constructor() {
    this.uploadDir = process.env.UPLOAD_DIR || './uploads';
  }

  /**
   * Gera um vídeo curto
   */
  async generateVideo(options = {}) {
    const {
      text,
      duration = 5,
      width = 1080,
      height = 1920,
      brandIdentity = null,
      backgroundImage = null,
      animation = 'fade-zoom',
      fps = 30
    } = options;

    try {
      console.log('Generating video...');

      // Gera frames do vídeo
      const frames = await this.generateFrames({
        text,
        duration,
        width,
        height,
        brandIdentity,
        backgroundImage,
        animation,
        fps
      });

      // Em produção, usaríamos FFmpeg aqui:
      // const videoPath = await this.encodeVideo(frames, fps);

      // Mock: retorna informações do vídeo
      const videoData = {
        success: true,
        format: 'mp4',
        duration,
        width,
        height,
        fps,
        frameCount: frames.length,
        animation,
        // Em produção: videoUrl, videoBuffer
        videoMockInfo: {
          message: 'Video generated successfully (mock mode)',
          frames: frames.length,
          size: `${width}x${height}`,
          duration: `${duration}s`
        }
      };

      // Gera um frame de preview
      const previewFrame = frames[Math.floor(frames.length / 2)];
      videoData.previewImage = previewFrame.toString('base64');

      return videoData;
    } catch (error) {
      console.error('Video generation error:', error);
      throw error;
    }
  }

  /**
   * Gera frames do vídeo
   */
  async generateFrames(options) {
    const { text, duration, width, height, brandIdentity, backgroundImage, animation, fps } = options;

    const totalFrames = duration * fps;
    const frames = [];

    for (let i = 0; i < totalFrames; i++) {
      const progress = i / totalFrames;
      const frame = await this.generateFrame({
        text,
        width,
        height,
        brandIdentity,
        backgroundImage,
        animation,
        progress
      });

      frames.push(frame);
    }

    return frames;
  }

  /**
   * Gera um frame individual
   */
  async generateFrame(options) {
    const { text, width, height, brandIdentity, backgroundImage, animation, progress } = options;

    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Background
    if (backgroundImage) {
      try {
        const img = await loadImage(backgroundImage);
        ctx.drawImage(img, 0, 0, width, height);
      } catch (error) {
        this.drawGradientBackground(ctx, width, height, brandIdentity);
      }
    } else {
      this.drawGradientBackground(ctx, width, height, brandIdentity);
    }

    // Overlay semi-transparente
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(0, 0, width, height);

    // Aplica animação
    this.applyAnimation(ctx, text, width, height, animation, progress, brandIdentity);

    return canvas.toBuffer('image/png');
  }

  /**
   * Desenha background com gradiente
   */
  drawGradientBackground(ctx, width, height, brandIdentity) {
    const gradient = ctx.createLinearGradient(0, 0, width, height);

    if (brandIdentity?.primaryColors && brandIdentity.primaryColors.length > 0) {
      gradient.addColorStop(0, brandIdentity.primaryColors[0]);
      gradient.addColorStop(1, brandIdentity.primaryColors[1] || brandIdentity.primaryColors[0]);
    } else {
      gradient.addColorStop(0, '#667eea');
      gradient.addColorStop(1, '#764ba2');
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  /**
   * Aplica animação ao texto
   */
  applyAnimation(ctx, text, width, height, animation, progress, brandIdentity) {
    ctx.save();

    switch (animation) {
      case 'fade-zoom':
        this.animateFadeZoom(ctx, text, width, height, progress, brandIdentity);
        break;

      case 'slide-left':
        this.animateSlideLeft(ctx, text, width, height, progress, brandIdentity);
        break;

      case 'typewriter':
        this.animateTypewriter(ctx, text, width, height, progress, brandIdentity);
        break;

      case 'bounce':
        this.animateBounce(ctx, text, width, height, progress, brandIdentity);
        break;

      default:
        this.animateFadeZoom(ctx, text, width, height, progress, brandIdentity);
    }

    ctx.restore();
  }

  /**
   * Animação: Fade + Zoom
   */
  animateFadeZoom(ctx, text, width, height, progress, brandIdentity) {
    // Fade in nos primeiros 20%, stay, fade out nos últimos 20%
    let opacity = 1;
    if (progress < 0.2) {
      opacity = progress / 0.2;
    } else if (progress > 0.8) {
      opacity = (1 - progress) / 0.2;
    }

    // Zoom suave
    const scale = 0.8 + (Math.sin(progress * Math.PI) * 0.2);

    ctx.globalAlpha = opacity;
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-width / 2, -height / 2);

    this.drawText(ctx, text, width, height, brandIdentity);
  }

  /**
   * Animação: Slide da esquerda
   */
  animateSlideLeft(ctx, text, width, height, progress, brandIdentity) {
    const slideDistance = width * 0.3;
    const x = -slideDistance + (slideDistance * this.easeOutCubic(progress));

    ctx.translate(x, 0);

    let opacity = 1;
    if (progress < 0.2) {
      opacity = progress / 0.2;
    }

    ctx.globalAlpha = opacity;
    this.drawText(ctx, text, width, height, brandIdentity);
  }

  /**
   * Animação: Typewriter
   */
  animateTypewriter(ctx, text, width, height, progress, brandIdentity) {
    const visibleChars = Math.floor(text.length * progress);
    const visibleText = text.substring(0, visibleChars);

    this.drawText(ctx, visibleText, width, height, brandIdentity);
  }

  /**
   * Animação: Bounce
   */
  animateBounce(ctx, text, width, height, progress, brandIdentity) {
    const bounce = Math.abs(Math.sin(progress * Math.PI * 4)) * 30;

    ctx.translate(0, -bounce);
    this.drawText(ctx, text, width, height, brandIdentity);
  }

  /**
   * Desenha texto no canvas
   */
  drawText(ctx, text, width, height, brandIdentity) {
    // Sombra
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;

    // Cor do texto
    ctx.fillStyle = '#FFFFFF';

    // Font
    const fontSize = Math.floor(width / 15);
    ctx.font = `bold ${fontSize}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Quebra texto em linhas
    const maxWidth = width * 0.8;
    const lines = this.wrapText(ctx, text, maxWidth);

    const lineHeight = fontSize * 1.3;
    const totalHeight = lines.length * lineHeight;
    const startY = (height - totalHeight) / 2;

    // Desenha cada linha
    lines.forEach((line, i) => {
      const y = startY + (i * lineHeight) + (lineHeight / 2);
      ctx.fillText(line, width / 2, y);
    });
  }

  /**
   * Quebra texto em linhas
   */
  wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = words[0] || '';

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const testLine = currentLine + ' ' + word;
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    lines.push(currentLine);
    return lines;
  }

  /**
   * Easing function: ease out cubic
   */
  easeOutCubic(x) {
    return 1 - Math.pow(1 - x, 3);
  }

  /**
   * Codifica frames em vídeo MP4 (requer FFmpeg)
   */
  async encodeVideo(frames, fps = 30) {
    // Em produção, usaríamos FFmpeg:
    /*
    const ffmpeg = require('fluent-ffmpeg');
    const tempDir = path.join(this.uploadDir, 'temp', uuidv4());
    await fs.mkdir(tempDir, { recursive: true });

    // Salva frames
    for (let i = 0; i < frames.length; i++) {
      const framePath = path.join(tempDir, `frame_${String(i).padStart(5, '0')}.png`);
      await fs.writeFile(framePath, frames[i]);
    }

    // Codifica com FFmpeg
    const outputPath = path.join(this.uploadDir, `video_${uuidv4()}.mp4`);

    return new Promise((resolve, reject) => {
      ffmpeg()
        .input(path.join(tempDir, 'frame_%05d.png'))
        .inputFPS(fps)
        .videoCodec('libx264')
        .outputOptions([
          '-pix_fmt yuv420p',
          '-preset fast',
          '-crf 23'
        ])
        .output(outputPath)
        .on('end', () => {
          fs.rm(tempDir, { recursive: true });
          resolve(outputPath);
        })
        .on('error', reject)
        .run();
    });
    */

    throw new Error('FFmpeg encoding not implemented in mock mode');
  }
}

export default new VideoGenerator();
