import express from 'express';
import { authenticate, checkUsageLimit } from '../../middleware/auth.js';
import prisma from '../../config/database.js';
import contentGenerator from '../../services/contentGenerator.js';
import imageGenerator from '../../services/imageGenerator.js';
import videoGenerator from '../../services/videoGenerator.js';

const router = express.Router();

/**
 * POST /content/generate
 * Gera conteúdo completo (imagem + legenda + hashtags)
 */
router.post('/generate', authenticate, checkUsageLimit('post'), async (req, res) => {
  try {
    const {
      topic,
      contentType = 'POST',
      identityId,
      clientId,
      format = '1080x1080',
      imageProvider = 'dall-e',
      includeVideo = false
    } = req.body;

    if (!topic) {
      return res.status(400).json({
        success: false,
        error: 'Topic is required'
      });
    }

    // Busca identidade visual se fornecida
    let brandIdentity = null;
    if (identityId) {
      brandIdentity = await prisma.brandIdentity.findFirst({
        where: {
          id: identityId,
          userId: req.user.id
        }
      });
    }

    // Gera conteúdo textual
    console.log('Generating content...');
    const textContent = await contentGenerator.generatePost({
      topic,
      brandIdentity,
      contentType: contentType.toLowerCase(),
      platform: 'instagram'
    });

    // Gera imagem
    console.log('Generating image...');
    let imageResult;

    try {
      imageResult = await imageGenerator.generate(textContent.imagePrompt, {
        provider: imageProvider,
        brandIdentity,
        format
      });
    } catch (error) {
      console.error('Image generation failed, using mock:', error);
      imageResult = await imageGenerator.generateMock(textContent.imagePrompt, {
        format,
        brandIdentity
      });
    }

    // Gera vídeo se solicitado
    let videoResult = null;
    if (includeVideo && (req.user.plan === 'PRO' || req.user.plan === 'AGENCY')) {
      console.log('Generating video...');
      try {
        videoResult = await videoGenerator.generateVideo({
          text: textContent.title || topic,
          brandIdentity,
          width: 1080,
          height: 1920
        });
      } catch (error) {
        console.error('Video generation failed:', error);
      }
    }

    // Salva conteúdo no banco
    const content = await prisma.content.create({
      data: {
        userId: req.user.id,
        clientId: clientId || null,
        identityId: identityId || null,
        type: contentType,
        topic,
        imageBase64: imageResult.imageBase64,
        legend: textContent.legend,
        title: textContent.title,
        hashtags: textContent.hashtags,
        prompt: textContent.imagePrompt,
        colorPalette: brandIdentity?.primaryColors || [],
        alternatives: textContent.alternatives || [],
        generatedData: {
          provider: imageResult.provider,
          dimensions: imageResult.dimensions,
          video: videoResult ? {
            duration: videoResult.duration,
            frames: videoResult.frameCount
          } : null
        },
        status: 'DRAFT'
      }
    });

    // Atualiza usage stats
    await prisma.usageStats.update({
      where: { id: req.usageStats.id },
      data: {
        postsGenerated: { increment: 1 },
        imagesGenerated: { increment: 1 },
        videosGenerated: videoResult ? { increment: 1 } : undefined
      }
    });

    res.status(201).json({
      success: true,
      content: {
        id: content.id,
        imageBase64: imageResult.imageBase64,
        videoPreview: videoResult?.previewImage || null,
        legend: textContent.legend,
        title: textContent.title,
        hashtags: textContent.hashtags,
        alternatives: textContent.alternatives,
        colorPalette: brandIdentity?.primaryColors || [],
        layoutUsed: imageResult.dimensions,
        provider: imageResult.provider
      }
    });
  } catch (error) {
    console.error('Content generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate content',
      details: error.message
    });
  }
});

/**
 * POST /content/variation
 * Gera variações de um conteúdo existente
 */
router.post('/variation', authenticate, async (req, res) => {
  try {
    const { contentId, count = 3 } = req.body;

    if (!contentId) {
      return res.status(400).json({
        success: false,
        error: 'Content ID is required'
      });
    }

    // Busca conteúdo original
    const original = await prisma.content.findFirst({
      where: {
        id: contentId,
        userId: req.user.id
      }
    });

    if (!original) {
      return res.status(404).json({
        success: false,
        error: 'Content not found'
      });
    }

    // Gera variações da legenda
    const variations = await contentGenerator.generateVariations(original.legend, count);

    res.json({
      success: true,
      variations: variations.map(legend => ({
        legend,
        hashtags: original.hashtags
      }))
    });
  } catch (error) {
    console.error('Variation generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate variations'
    });
  }
});

/**
 * POST /content/improve
 * Melhora um conteúdo existente
 */
router.post('/improve', authenticate, async (req, res) => {
  try {
    const { contentId, improvements } = req.body;

    if (!contentId) {
      return res.status(400).json({
        success: false,
        error: 'Content ID is required'
      });
    }

    // Busca conteúdo
    const content = await prisma.content.findFirst({
      where: {
        id: contentId,
        userId: req.user.id
      }
    });

    if (!content) {
      return res.status(404).json({
        success: false,
        error: 'Content not found'
      });
    }

    // Melhora legenda
    const improved = await contentGenerator.improveLegend(
      content.legend,
      improvements || ['make it more engaging', 'add call to action']
    );

    // Atualiza conteúdo
    const updated = await prisma.content.update({
      where: { id: contentId },
      data: {
        legend: improved.improved
      }
    });

    res.json({
      success: true,
      content: updated,
      changes: improved.changes
    });
  } catch (error) {
    console.error('Improvement error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to improve content'
    });
  }
});

/**
 * GET /content
 * Lista conteúdos do usuário
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const { clientId, type, status, page = 1, limit = 20 } = req.query;

    const where = {
      userId: req.user.id
    };

    if (clientId) where.clientId = clientId;
    if (type) where.type = type;
    if (status) where.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [contents, total] = await Promise.all([
      prisma.content.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
        include: {
          client: {
            select: {
              id: true,
              name: true
            }
          },
          identity: {
            select: {
              id: true,
              name: true
            }
          }
        }
      }),
      prisma.content.count({ where })
    ]);

    res.json({
      success: true,
      contents,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get contents error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get contents'
    });
  }
});

/**
 * GET /content/:id
 * Busca conteúdo específico
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const content = await prisma.content.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        client: true,
        identity: true
      }
    });

    if (!content) {
      return res.status(404).json({
        success: false,
        error: 'Content not found'
      });
    }

    res.json({
      success: true,
      content
    });
  } catch (error) {
    console.error('Get content error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get content'
    });
  }
});

/**
 * PUT /content/:id
 * Atualiza conteúdo
 */
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Verifica se conteúdo pertence ao usuário
    const existing = await prisma.content.findFirst({
      where: {
        id,
        userId: req.user.id
      }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Content not found'
      });
    }

    const content = await prisma.content.update({
      where: { id },
      data: updateData
    });

    res.json({
      success: true,
      content
    });
  } catch (error) {
    console.error('Update content error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update content'
    });
  }
});

/**
 * DELETE /content/:id
 * Remove conteúdo
 */
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await prisma.content.findFirst({
      where: {
        id,
        userId: req.user.id
      }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Content not found'
      });
    }

    await prisma.content.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Content deleted successfully'
    });
  } catch (error) {
    console.error('Delete content error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete content'
    });
  }
});

export default router;
