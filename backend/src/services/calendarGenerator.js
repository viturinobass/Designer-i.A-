import contentGenerator from './contentGenerator.js';
import imageGenerator from './imageGenerator.js';

/**
 * CalendarGenerator - Gera calendários mensais completos de conteúdo
 */
class CalendarGenerator {
  /**
   * Gera um calendário mensal completo
   */
  async generateMonthCalendar(options = {}) {
    const {
      month,
      year,
      userId,
      clientId = null,
      brandIdentity = null,
      postsPerWeek = 3,
      includeReels = true,
      includeStories = true,
      niche = null,
      topics = []
    } = options;

    try {
      console.log(`Generating calendar for ${month}/${year}...`);

      const monthName = this.getMonthName(month);
      const daysInMonth = new Date(year, month, 0).getDate();

      // Gera tópicos se não fornecidos
      const calendarTopics = topics.length > 0 ? topics : await this.generateTopics(niche, postsPerWeek * 4, brandIdentity);

      // Gera posts para o mês
      const posts = [];
      let topicIndex = 0;

      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month - 1, day);
        const dayOfWeek = date.getDay();

        // Pula domingos (ou ajuste conforme necessário)
        if (dayOfWeek === 0) continue;

        // Distribui posts ao longo da semana
        const shouldPost = this.shouldPostOnDay(dayOfWeek, postsPerWeek);

        if (shouldPost && topicIndex < calendarTopics.length) {
          const topic = calendarTopics[topicIndex];
          const contentType = this.selectContentType(day, includeReels, includeStories);

          const post = await this.generatePost({
            date: date.toISOString().split('T')[0],
            topic,
            contentType,
            brandIdentity
          });

          posts.push(post);
          topicIndex++;
        }
      }

      const calendar = {
        month: `${year}-${String(month).padStart(2, '0')}`,
        year,
        monthName,
        posts,
        totalPosts: posts.length,
        breakdown: this.getBreakdown(posts)
      };

      return {
        success: true,
        calendar
      };
    } catch (error) {
      console.error('Calendar generation error:', error);
      throw error;
    }
  }

  /**
   * Gera tópicos para o mês
   */
  async generateTopics(niche, count, brandIdentity) {
    const topics = [];

    // Tópicos base por categoria
    const topicCategories = {
      educational: [
        'Dica prática',
        'Tutorial passo a passo',
        'Mito vs. Verdade',
        'Guia completo',
        'Erros comuns'
      ],
      engagement: [
        'Pergunta para audiência',
        'Enquete',
        'Desafio',
        'Compartilhe sua experiência',
        'Quiz'
      ],
      promotional: [
        'Novo produto/serviço',
        'Depoimento de cliente',
        'Bastidores',
        'Oferta especial',
        'Case de sucesso'
      ],
      inspirational: [
        'Motivação',
        'História inspiradora',
        'Conquista',
        'Transformação',
        'Reflexão'
      ]
    };

    // Distribui tópicos entre categorias
    const categories = Object.keys(topicCategories);
    const nicheText = niche || 'seu nicho';

    for (let i = 0; i < count; i++) {
      const category = categories[i % categories.length];
      const topicTemplates = topicCategories[category];
      const template = topicTemplates[Math.floor(Math.random() * topicTemplates.length)];

      topics.push(`${template} sobre ${nicheText}`);
    }

    return topics;
  }

  /**
   * Determina se deve postar em determinado dia
   */
  shouldPostOnDay(dayOfWeek, postsPerWeek) {
    // Segunda (1), Quarta (3), Sexta (5) são dias populares
    const preferredDays = [1, 3, 5];

    if (postsPerWeek === 3) {
      return preferredDays.includes(dayOfWeek);
    } else if (postsPerWeek === 5) {
      return dayOfWeek >= 1 && dayOfWeek <= 5; // Seg-Sex
    } else if (postsPerWeek === 7) {
      return true; // Todos os dias
    } else {
      // Distribui uniformemente
      const interval = Math.floor(7 / postsPerWeek);
      return dayOfWeek % interval === 1;
    }
  }

  /**
   * Seleciona tipo de conteúdo
   */
  selectContentType(day, includeReels, includeStories) {
    // Distribui tipos de conteúdo
    if (includeReels && day % 7 === 0) {
      return 'REEL';
    }

    if (includeStories && day % 3 === 0) {
      return 'STORY';
    }

    return 'POST';
  }

  /**
   * Gera um post individual
   */
  async generatePost(options) {
    const { date, topic, contentType, brandIdentity } = options;

    try {
      // Gera conteúdo textual
      const content = await contentGenerator.generatePost({
        topic,
        brandIdentity,
        contentType: contentType.toLowerCase(),
        platform: 'instagram'
      });

      // Para o calendário, não geramos imagens automaticamente (pode ser feito sob demanda)
      // Mas guardamos o imagePrompt para geração posterior

      return {
        date,
        type: contentType,
        topic,
        legend: content.legend,
        title: content.title,
        hashtags: content.hashtags,
        imagePrompt: content.imagePrompt,
        hook: content.hook,
        callToAction: content.callToAction,
        status: 'DRAFT'
      };
    } catch (error) {
      console.error('Post generation error:', error);

      // Retorna post básico em caso de erro
      return {
        date,
        type: contentType,
        topic,
        legend: `Post sobre: ${topic}`,
        title: topic,
        hashtags: ['marketing', 'digital', 'negocios'],
        imagePrompt: topic,
        status: 'DRAFT'
      };
    }
  }

  /**
   * Retorna breakdown do calendário
   */
  getBreakdown(posts) {
    const breakdown = {
      total: posts.length,
      byType: {},
      byWeek: {}
    };

    posts.forEach(post => {
      // Por tipo
      breakdown.byType[post.type] = (breakdown.byType[post.type] || 0) + 1;

      // Por semana
      const date = new Date(post.date);
      const week = Math.ceil(date.getDate() / 7);
      breakdown.byWeek[`Week ${week}`] = (breakdown.byWeek[`Week ${week}`] || 0) + 1;
    });

    return breakdown;
  }

  /**
   * Retorna nome do mês
   */
  getMonthName(month) {
    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    return monthNames[month - 1] || 'Unknown';
  }

  /**
   * Gera datas-chave para o mês
   */
  getKeyDates(month, year) {
    // Datas comemorativas brasileiras e internacionais
    const keyDates = {
      1: [
        { day: 1, name: 'Ano Novo' },
        { day: 25, name: 'Aniversário de São Paulo' }
      ],
      2: [
        { day: 14, name: 'Dia dos Namorados (Valentine)' }
      ],
      3: [
        { day: 8, name: 'Dia Internacional da Mulher' }
      ],
      4: [
        { day: 21, name: 'Dia de Tiradentes' }
      ],
      5: [
        { day: 1, name: 'Dia do Trabalho' },
        { day: 12, name: 'Dia das Mães' }
      ],
      6: [
        { day: 12, name: 'Dia dos Namorados (Brasil)' }
      ],
      8: [
        { day: 11, name: 'Dia do Estudante' }
      ],
      9: [
        { day: 7, name: 'Independência do Brasil' }
      ],
      10: [
        { day: 12, name: 'Dia das Crianças' }
      ],
      11: [
        { day: 15, name: 'Proclamação da República' },
        { day: 24, name: 'Black Friday' }
      ],
      12: [
        { day: 25, name: 'Natal' },
        { day: 31, name: 'Réveillon' }
      ]
    };

    return keyDates[month] || [];
  }
}

export default new CalendarGenerator();
