import OpenAI from 'openai';

/**
 * ContentGenerator - Gera legendas, títulos, hashtags e conteúdo textual
 */
class ContentGenerator {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  /**
   * Gera conteúdo completo para um post
   */
  async generatePost(options = {}) {
    const {
      topic,
      brandIdentity = null,
      contentType = 'post',
      platform = 'instagram',
      tone = 'professional'
    } = options;

    try {
      const prompt = this.buildPrompt(topic, brandIdentity, contentType, platform, tone);

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are an expert social media content creator. Generate engaging, creative, and platform-optimized content.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.8,
        max_tokens: 1500
      });

      const content = JSON.parse(response.choices[0].message.content);

      return {
        success: true,
        legend: content.legend || content.caption || '',
        title: content.title || '',
        hashtags: content.hashtags || [],
        alternatives: content.alternatives || [],
        hook: content.hook || '',
        callToAction: content.callToAction || '',
        imagePrompt: content.imagePrompt || topic
      };
    } catch (error) {
      console.error('Content generation error:', error);
      return this.generateMockContent(topic, contentType);
    }
  }

  /**
   * Constrói o prompt para geração de conteúdo
   */
  buildPrompt(topic, brandIdentity, contentType, platform, tone) {
    let prompt = `Generate social media content for ${platform} about: ${topic}\n\n`;

    prompt += `Content Type: ${contentType}\n`;
    prompt += `Tone: ${tone}\n\n`;

    if (brandIdentity) {
      prompt += `Brand Identity:\n`;
      prompt += `- Style: ${brandIdentity.visualStyle || 'modern'}\n`;
      prompt += `- Tone of Voice: ${brandIdentity.toneOfVoice || 'professional'}\n`;
      prompt += `- Personality: ${brandIdentity.brandPersonality?.join(', ') || 'innovative'}\n\n`;
    }

    prompt += `Generate a JSON response with the following structure:\n`;
    prompt += `{\n`;
    prompt += `  "legend": "The main caption/legend (engaging and formatted with line breaks)",\n`;
    prompt += `  "title": "A catchy title",\n`;
    prompt += `  "hashtags": ["array", "of", "relevant", "hashtags"],\n`;
    prompt += `  "hook": "Opening hook to grab attention",\n`;
    prompt += `  "callToAction": "Clear call to action",\n`;
    prompt += `  "imagePrompt": "Detailed prompt for image generation",\n`;
    prompt += `  "alternatives": [\n`;
    prompt += `    {"legend": "Alternative caption 1", "title": "Alternative title 1"},\n`;
    prompt += `    {"legend": "Alternative caption 2", "title": "Alternative title 2"}\n`;
    prompt += `  ]\n`;
    prompt += `}\n\n`;

    prompt += `Requirements:\n`;
    prompt += `- Legend should be ${contentType === 'story' ? '50-100' : '150-300'} characters\n`;
    prompt += `- Include 10-15 relevant hashtags\n`;
    prompt += `- Make it engaging and actionable\n`;
    prompt += `- Use emojis appropriately\n`;
    prompt += `- Create 2 alternative versions\n`;

    return prompt;
  }

  /**
   * Gera legendas variadas para o mesmo tópico
   */
  async generateVariations(originalLegend, count = 3) {
    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are an expert at creating variations of social media content while maintaining the core message.'
          },
          {
            role: 'user',
            content: `Create ${count} variations of this social media caption, maintaining the same core message but with different wording and style:\n\n"${originalLegend}"\n\nReturn as JSON: {"variations": ["variation1", "variation2", ...]}`
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.9
      });

      const result = JSON.parse(response.choices[0].message.content);
      return result.variations || [];
    } catch (error) {
      console.error('Variation generation error:', error);
      return [originalLegend, originalLegend, originalLegend];
    }
  }

  /**
   * Melhora uma legenda existente
   */
  async improveLegend(legend, improvements = []) {
    const improvementText = improvements.join(', ');

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are an expert at improving social media content to make it more engaging and effective.'
          },
          {
            role: 'user',
            content: `Improve this social media caption by: ${improvementText}\n\nOriginal: "${legend}"\n\nReturn improved version as JSON: {"improved": "improved caption", "changes": ["list of changes made"]}`
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7
      });

      const result = JSON.parse(response.choices[0].message.content);
      return {
        improved: result.improved,
        changes: result.changes || []
      };
    } catch (error) {
      console.error('Improvement error:', error);
      return { improved: legend, changes: [] };
    }
  }

  /**
   * Gera hashtags relevantes
   */
  async generateHashtags(topic, count = 15, niche = null) {
    try {
      const nicheText = niche ? ` in the ${niche} niche` : '';

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'user',
            content: `Generate ${count} relevant and trending hashtags for a post about "${topic}"${nicheText}. Mix popular and niche hashtags. Return as JSON: {"hashtags": ["hashtag1", "hashtag2", ...]}`
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7
      });

      const result = JSON.parse(response.choices[0].message.content);
      return result.hashtags || [];
    } catch (error) {
      console.error('Hashtag generation error:', error);
      return this.generateMockHashtags(topic);
    }
  }

  /**
   * Gera conteúdo mock (fallback)
   */
  generateMockContent(topic, contentType) {
    return {
      success: true,
      legend: `🚀 Descubra como ${topic} pode transformar seu negócio!\n\nNo mundo digital de hoje, é essencial estar à frente. Veja como você pode aproveitar ao máximo!\n\n💡 Dica: Comece hoje mesmo!\n\n#${topic.replace(/\s+/g, '')} #MarketingDigital #Inovacao`,
      title: `${topic}: O Guia Completo`,
      hashtags: this.generateMockHashtags(topic),
      alternatives: [
        {
          legend: `✨ ${topic} está revolucionando o mercado! Não fique para trás.`,
          title: `Revolução em ${topic}`
        },
        {
          legend: `🎯 Quer melhorar seus resultados? ${topic} é a solução!`,
          title: `Resultados com ${topic}`
        }
      ],
      hook: `🚀 ${topic} está mudando tudo!`,
      callToAction: 'Comente "QUERO" para saber mais!',
      imagePrompt: `Professional, modern design about ${topic}, clean composition, vibrant colors`
    };
  }

  /**
   * Gera hashtags mock
   */
  generateMockHashtags(topic) {
    const baseHashtags = [
      topic.replace(/\s+/g, ''),
      'MarketingDigital',
      'Negocios',
      'Empreendedorismo',
      'Inovacao',
      'Tecnologia',
      'Sucesso',
      'Dicas',
      'Estrategia',
      'Crescimento',
      'Digital',
      'SocialMedia',
      'ContentCreator',
      'Brasil',
      'Inspiracao'
    ];

    return baseHashtags.map(tag => tag.replace(/[^a-zA-Z0-9]/g, ''));
  }
}

export default new ContentGenerator();
