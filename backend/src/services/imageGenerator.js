import axios from 'axios';
import OpenAI from 'openai';
import sharp from 'sharp';
import { createCanvas, loadImage } from 'canvas';

/**
 * ImageGenerator - Gera imagens reais usando APIs de IA
 * Suporta: Stable Diffusion XL, DALL-E 3, Leonardo.ai
 */
class ImageGenerator {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    this.stabilityApiKey = process.env.STABILITY_API_KEY;
    this.stabilityApiHost = process.env.STABILITY_API_HOST || 'https://api.stability.ai';
    this.leonardoApiKey = process.env.LEONARDO_API_KEY;
  }

  /**
   * Gera imagem usando DALL-E 3
   */
  async generateWithDallE(prompt, options = {}) {
    try {
      const {
        size = '1024x1024',
        quality = 'standard',
        style = 'vivid'
      } = options;

      console.log('Generating image with DALL-E 3...');

      const response = await this.openai.images.generate({
        model: 'dall-e-3',
        prompt: prompt,
        n: 1,
        size: size,
        quality: quality,
        style: style,
        response_format: 'url'
      });

      const imageUrl = response.data[0].url;

      // Download da imagem
      const imageResponse = await axios.get(imageUrl, {
        responseType: 'arraybuffer'
      });

      const imageBuffer = Buffer.from(imageResponse.data);

      return {
        success: true,
        imageBuffer,
        imageUrl,
        provider: 'dall-e-3',
        revisedPrompt: response.data[0].revised_prompt
      };
    } catch (error) {
      console.error('DALL-E generation error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.message,
        provider: 'dall-e-3'
      };
    }
  }

  /**
   * Gera imagem usando Stable Diffusion XL
   */
  async generateWithStableDiffusion(prompt, options = {}) {
    try {
      const {
        width = 1024,
        height = 1024,
        steps = 30,
        seed = 0,
        cfgScale = 7,
        style_preset = 'photographic',
        negativePrompt = 'blurry, bad quality, distorted'
      } = options;

      console.log('Generating image with Stable Diffusion XL...');

      const response = await axios.post(
        `${this.stabilityApiHost}/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image`,
        {
          text_prompts: [
            {
              text: prompt,
              weight: 1
            },
            {
              text: negativePrompt,
              weight: -1
            }
          ],
          cfg_scale: cfgScale,
          height: height,
          width: width,
          steps: steps,
          samples: 1,
          seed: seed === 0 ? Math.floor(Math.random() * 1000000) : seed,
          style_preset: style_preset
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${this.stabilityApiKey}`
          }
        }
      );

      if (response.data.artifacts && response.data.artifacts.length > 0) {
        const imageBase64 = response.data.artifacts[0].base64;
        const imageBuffer = Buffer.from(imageBase64, 'base64');

        return {
          success: true,
          imageBuffer,
          imageBase64,
          provider: 'stable-diffusion-xl',
          seed: response.data.artifacts[0].seed
        };
      }

      throw new Error('No image generated');
    } catch (error) {
      console.error('Stable Diffusion generation error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.message,
        provider: 'stable-diffusion-xl'
      };
    }
  }

  /**
   * Gera imagem usando Leonardo.ai
   */
  async generateWithLeonardo(prompt, options = {}) {
    try {
      const {
        width = 1024,
        height = 1024,
        modelId = 'e316348f-7773-490e-adcd-46757c738eb7', // Leonardo Creative model
        numImages = 1
      } = options;

      console.log('Generating image with Leonardo.ai...');

      // Inicia geração
      const generateResponse = await axios.post(
        'https://cloud.leonardo.ai/api/rest/v1/generations',
        {
          prompt: prompt,
          modelId: modelId,
          width: width,
          height: height,
          num_images: numImages
        },
        {
          headers: {
            'Authorization': `Bearer ${this.leonardoApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const generationId = generateResponse.data.sdGenerationJob.generationId;

      // Aguarda geração (polling)
      let attempts = 0;
      const maxAttempts = 30;

      while (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 2000));

        const statusResponse = await axios.get(
          `https://cloud.leonardo.ai/api/rest/v1/generations/${generationId}`,
          {
            headers: {
              'Authorization': `Bearer ${this.leonardoApiKey}`
            }
          }
        );

        const generation = statusResponse.data.generations_by_pk;

        if (generation.status === 'COMPLETE') {
          const imageUrl = generation.generated_images[0].url;

          // Download da imagem
          const imageResponse = await axios.get(imageUrl, {
            responseType: 'arraybuffer'
          });

          const imageBuffer = Buffer.from(imageResponse.data);

          return {
            success: true,
            imageBuffer,
            imageUrl,
            provider: 'leonardo-ai',
            generationId
          };
        }

        if (generation.status === 'FAILED') {
          throw new Error('Leonardo generation failed');
        }

        attempts++;
      }

      throw new Error('Generation timeout');
    } catch (error) {
      console.error('Leonardo generation error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.message,
        provider: 'leonardo-ai'
      };
    }
  }

  /**
   * Gera imagem usando o provider especificado
   */
  async generate(prompt, options = {}) {
    const {
      provider = 'dall-e', // dall-e, stable-diffusion, leonardo
      brandIdentity = null,
      layout = null,
      format = '1080x1080'
    } = options;

    // Enriquece o prompt com a identidade visual
    let enrichedPrompt = prompt;

    if (brandIdentity) {
      enrichedPrompt = this.enrichPromptWithIdentity(prompt, brandIdentity);
    }

    if (layout) {
      enrichedPrompt = this.enrichPromptWithLayout(enrichedPrompt, layout);
    }

    // Mapeia formato para dimensões
    const dimensions = this.formatToDimensions(format);

    // Gera com o provider escolhido
    let result;

    switch (provider) {
      case 'dall-e':
        result = await this.generateWithDallE(enrichedPrompt, {
          size: dimensions.dalleSize,
          ...options
        });
        break;

      case 'stable-diffusion':
        result = await this.generateWithStableDiffusion(enrichedPrompt, {
          width: dimensions.width,
          height: dimensions.height,
          ...options
        });
        break;

      case 'leonardo':
        result = await this.generateWithLeonardo(enrichedPrompt, {
          width: dimensions.width,
          height: dimensions.height,
          ...options
        });
        break;

      default:
        throw new Error(`Unknown provider: ${provider}`);
    }

    if (!result.success) {
      throw new Error(`Image generation failed: ${result.error}`);
    }

    // Redimensiona se necessário
    let finalBuffer = result.imageBuffer;

    if (dimensions.width !== 1024 || dimensions.height !== 1024) {
      finalBuffer = await sharp(result.imageBuffer)
        .resize(dimensions.width, dimensions.height, {
          fit: 'cover',
          position: 'center'
        })
        .toBuffer();
    }

    // Adiciona logo se fornecido
    if (brandIdentity?.logoBase64) {
      finalBuffer = await this.addLogo(finalBuffer, brandIdentity.logoBase64, dimensions);
    }

    return {
      ...result,
      imageBuffer: finalBuffer,
      imageBase64: finalBuffer.toString('base64'),
      dimensions
    };
  }

  /**
   * Enriquece o prompt com informações da identidade visual
   */
  enrichPromptWithIdentity(prompt, identity) {
    const styleDescriptors = [];

    if (identity.visualStyle) {
      styleDescriptors.push(identity.visualStyle);
    }

    if (identity.primaryColors && identity.primaryColors.length > 0) {
      const colorNames = identity.primaryColors.slice(0, 2).join(' and ');
      styleDescriptors.push(`using colors ${colorNames}`);
    }

    if (identity.brandPersonality && identity.brandPersonality.length > 0) {
      styleDescriptors.push(`with a ${identity.brandPersonality[0]} personality`);
    }

    const enriched = `${prompt}, ${styleDescriptors.join(', ')}, professional design, high quality, clean composition`;

    return enriched;
  }

  /**
   * Enriquece o prompt com informações de layout
   */
  enrichPromptWithLayout(prompt, layout) {
    const layoutDescriptors = [];

    if (layout.composition) {
      layoutDescriptors.push(`${layout.composition} composition`);
    }

    if (layout.style) {
      layoutDescriptors.push(layout.style);
    }

    if (layoutDescriptors.length > 0) {
      return `${prompt}, ${layoutDescriptors.join(', ')}`;
    }

    return prompt;
  }

  /**
   * Converte formato para dimensões
   */
  formatToDimensions(format) {
    const formats = {
      '1080x1080': { width: 1080, height: 1080, dalleSize: '1024x1024' },
      '1080x1350': { width: 1080, height: 1350, dalleSize: '1024x1792' },
      '1080x1920': { width: 1080, height: 1920, dalleSize: '1024x1792' },
      '1920x1080': { width: 1920, height: 1080, dalleSize: '1792x1024' }
    };

    return formats[format] || formats['1080x1080'];
  }

  /**
   * Adiciona logo à imagem
   */
  async addLogo(imageBuffer, logoBase64, dimensions) {
    try {
      // Remove prefixo data:image
      const logoData = logoBase64.replace(/^data:image\/\w+;base64,/, '');
      const logoBuffer = Buffer.from(logoData, 'base64');

      // Tamanho do logo (10% da largura)
      const logoSize = Math.floor(dimensions.width * 0.1);

      // Redimensiona logo
      const resizedLogo = await sharp(logoBuffer)
        .resize(logoSize, logoSize, {
          fit: 'inside',
          withoutEnlargement: true
        })
        .toBuffer();

      // Posiciona logo (canto inferior direito com margem)
      const margin = 20;
      const result = await sharp(imageBuffer)
        .composite([{
          input: resizedLogo,
          gravity: 'southeast',
          top: dimensions.height - logoSize - margin,
          left: dimensions.width - logoSize - margin
        }])
        .toBuffer();

      return result;
    } catch (error) {
      console.error('Error adding logo:', error);
      return imageBuffer; // Retorna imagem original se falhar
    }
  }

  /**
   * Gera mock de imagem (fallback quando APIs não estão disponíveis)
   */
  async generateMock(prompt, options = {}) {
    const { format = '1080x1080', brandIdentity = null } = options;
    const dimensions = this.formatToDimensions(format);

    const canvas = createCanvas(dimensions.width, dimensions.height);
    const ctx = canvas.getContext('2d');

    // Background com gradiente
    const gradient = ctx.createLinearGradient(0, 0, dimensions.width, dimensions.height);

    if (brandIdentity?.primaryColors && brandIdentity.primaryColors.length > 0) {
      gradient.addColorStop(0, brandIdentity.primaryColors[0]);
      gradient.addColorStop(1, brandIdentity.primaryColors[1] || brandIdentity.primaryColors[0]);
    } else {
      gradient.addColorStop(0, '#667eea');
      gradient.addColorStop(1, '#764ba2');
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, dimensions.width, dimensions.height);

    // Texto
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const lines = this.wrapText(ctx, prompt.substring(0, 100), dimensions.width - 100);
    const lineHeight = 60;
    const startY = (dimensions.height - (lines.length * lineHeight)) / 2;

    lines.forEach((line, i) => {
      ctx.fillText(line, dimensions.width / 2, startY + (i * lineHeight));
    });

    // Adiciona indicador de mock
    ctx.font = '20px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fillText('Mock Image - Configure API Keys', dimensions.width / 2, dimensions.height - 30);

    const buffer = canvas.toBuffer('image/png');

    return {
      success: true,
      imageBuffer: buffer,
      imageBase64: buffer.toString('base64'),
      provider: 'mock',
      dimensions
    };
  }

  /**
   * Quebra texto em múltiplas linhas
   */
  wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const width = ctx.measureText(currentLine + ' ' + word).width;

      if (width < maxWidth) {
        currentLine += ' ' + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }

    lines.push(currentLine);
    return lines;
  }
}

export default new ImageGenerator();
