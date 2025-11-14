import sharp from 'sharp';
import { createCanvas, loadImage } from 'canvas';

/**
 * IdentityAnalyzer - Analisa e extrai o DNA visual de uma marca
 * Detecta cores, estilos, padrões e personalidade da marca
 */
class IdentityAnalyzer {

  /**
   * Analisa uma imagem e extrai cores predominantes
   */
  async extractColors(imageBuffer) {
    try {
      const { dominant } = await sharp(imageBuffer)
        .resize(100, 100)
        .stats();

      // Extrai cores principais
      const primaryColor = this.rgbToHex(dominant.r, dominant.g, dominant.b);

      // Análise mais profunda com canvas
      const image = await loadImage(imageBuffer);
      const canvas = createCanvas(image.width, image.height);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const colorMap = new Map();

      // Amostragem de cores
      for (let i = 0; i < imageData.data.length; i += 4 * 10) {
        const r = imageData.data[i];
        const g = imageData.data[i + 1];
        const b = imageData.data[i + 2];
        const hex = this.rgbToHex(r, g, b);

        colorMap.set(hex, (colorMap.get(hex) || 0) + 1);
      }

      // Ordena cores por frequência
      const sortedColors = Array.from(colorMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([color]) => color);

      return {
        primary: sortedColors.slice(0, 3),
        secondary: sortedColors.slice(3, 6)
      };
    } catch (error) {
      console.error('Error extracting colors:', error);
      return {
        primary: ['#000000', '#FFFFFF', '#808080'],
        secondary: ['#333333', '#CCCCCC', '#999999']
      };
    }
  }

  /**
   * Converte RGB para HEX
   */
  rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => {
      const hex = Math.round(x).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('');
  }

  /**
   * Detecta o estilo visual da imagem
   */
  async detectVisualStyle(imageBuffer) {
    try {
      const { dominant, channels } = await sharp(imageBuffer).stats();

      // Análise de luminosidade
      const avgBrightness = (dominant.r + dominant.g + dominant.b) / 3;
      const isLight = avgBrightness > 128;
      const isDark = avgBrightness < 80;

      // Análise de saturação
      const maxChannel = Math.max(dominant.r, dominant.g, dominant.b);
      const minChannel = Math.min(dominant.r, dominant.g, dominant.b);
      const saturation = maxChannel - minChannel;
      const isVibrant = saturation > 80;
      const isMuted = saturation < 30;

      // Determina estilo
      let styles = [];
      if (isLight && isMuted) styles.push('minimalist', 'clean', 'modern');
      if (isDark && isVibrant) styles.push('bold', 'dramatic', 'powerful');
      if (isVibrant && !isDark) styles.push('energetic', 'vibrant', 'playful');
      if (isMuted && !isLight) styles.push('elegant', 'sophisticated', 'professional');

      return styles.length > 0 ? styles : ['modern', 'professional'];
    } catch (error) {
      console.error('Error detecting visual style:', error);
      return ['modern', 'professional'];
    }
  }

  /**
   * Analisa e gera o DNA completo da identidade visual
   */
  async analyzeIdentity(options) {
    const {
      logoBuffer,
      additionalImages = [],
      brandInfo = {}
    } = options;

    try {
      // Extrai cores do logo
      const logoColors = logoBuffer ? await this.extractColors(logoBuffer) : null;

      // Analisa estilo visual
      const visualStyles = logoBuffer ? await this.detectVisualStyle(logoBuffer) : ['modern'];

      // Gera DNA da marca
      const brandDNA = {
        primaryColors: logoColors?.primary || ['#1a1a1a', '#ffffff', '#4a90e2'],
        secondaryColors: logoColors?.secondary || ['#f5f5f5', '#e0e0e0', '#333333'],
        typography: brandInfo.typography || 'Inter, sans-serif',
        secondaryFont: brandInfo.secondaryFont || 'Georgia, serif',
        shapes: this.detectShapes(visualStyles),
        visualStyle: visualStyles[0] || 'modern',
        toneOfVoice: brandInfo.toneOfVoice || this.detectToneOfVoice(visualStyles),
        logoBase64: logoBuffer ? `data:image/png;base64,${logoBuffer.toString('base64')}` : null,
        brandPersonality: this.detectPersonality(visualStyles),
        emotionTriggers: this.detectEmotions(visualStyles),
        layoutPreferences: this.generateLayoutPreferences(visualStyles)
      };

      return brandDNA;
    } catch (error) {
      console.error('Error analyzing identity:', error);
      throw error;
    }
  }

  /**
   * Detecta formas baseadas no estilo
   */
  detectShapes(styles) {
    const shapeMap = {
      minimalist: ['circle', 'square', 'line'],
      modern: ['rounded-square', 'circle', 'hexagon'],
      elegant: ['circle', 'oval', 'curve'],
      bold: ['square', 'triangle', 'polygon'],
      playful: ['circle', 'star', 'wave']
    };

    const shapes = new Set();
    styles.forEach(style => {
      const styleShapes = shapeMap[style] || shapeMap.modern;
      styleShapes.forEach(shape => shapes.add(shape));
    });

    return Array.from(shapes);
  }

  /**
   * Detecta tom de voz baseado no estilo
   */
  detectToneOfVoice(styles) {
    const toneMap = {
      minimalist: 'professional and clear',
      modern: 'friendly and innovative',
      elegant: 'sophisticated and refined',
      bold: 'confident and direct',
      playful: 'casual and energetic'
    };

    return toneMap[styles[0]] || 'professional and friendly';
  }

  /**
   * Detecta personalidade da marca
   */
  detectPersonality(styles) {
    const personalityMap = {
      minimalist: ['clean', 'focused', 'efficient'],
      modern: ['innovative', 'forward-thinking', 'tech-savvy'],
      elegant: ['sophisticated', 'premium', 'timeless'],
      bold: ['confident', 'strong', 'impactful'],
      playful: ['creative', 'fun', 'approachable']
    };

    const personalities = new Set();
    styles.forEach(style => {
      const stylePersonalities = personalityMap[style] || personalityMap.modern;
      stylePersonalities.forEach(p => personalities.add(p));
    });

    return Array.from(personalities);
  }

  /**
   * Detecta gatilhos emocionais
   */
  detectEmotions(styles) {
    const emotionMap = {
      minimalist: ['calm', 'clarity', 'trust'],
      modern: ['excitement', 'innovation', 'progress'],
      elegant: ['aspiration', 'luxury', 'exclusivity'],
      bold: ['power', 'confidence', 'determination'],
      playful: ['joy', 'creativity', 'freedom']
    };

    const emotions = new Set();
    styles.forEach(style => {
      const styleEmotions = emotionMap[style] || emotionMap.modern;
      styleEmotions.forEach(e => emotions.add(e));
    });

    return Array.from(emotions);
  }

  /**
   * Gera preferências de layout
   */
  generateLayoutPreferences(styles) {
    const isMinimalist = styles.includes('minimalist');
    const isBold = styles.includes('bold');
    const isPlayful = styles.includes('playful');

    return {
      spacing: isMinimalist ? 'large' : isBold ? 'medium' : 'balanced',
      alignment: isMinimalist ? 'left' : 'center',
      hierarchy: isBold ? 'strong' : 'subtle',
      gridType: isPlayful ? 'asymmetric' : 'symmetric',
      whitespace: isMinimalist ? 'generous' : 'balanced',
      composition: {
        rule: isMinimalist ? 'thirds' : isBold ? 'centered' : 'golden-ratio',
        balance: isPlayful ? 'dynamic' : 'static'
      }
    };
  }
}

export default new IdentityAnalyzer();
