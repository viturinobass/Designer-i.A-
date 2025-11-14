import express from 'express';
import { authenticate } from '../../middleware/auth.js';
import prisma from '../../config/database.js';
import identityAnalyzer from '../../services/identityAnalyzer.js';

const router = express.Router();

/**
 * POST /identity/upload
 * Faz upload e analisa identidade visual
 */
router.post('/upload', authenticate, async (req, res) => {
  try {
    const { name, clientId, brandInfo } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Name is required'
      });
    }

    // Recebe logo em base64 ou file
    let logoBuffer = null;

    if (req.files && req.files.logo) {
      logoBuffer = req.files.logo.data;
    } else if (req.body.logoBase64) {
      const base64Data = req.body.logoBase64.replace(/^data:image\/\w+;base64,/, '');
      logoBuffer = Buffer.from(base64Data, 'base64');
    }

    // Analisa identidade
    const brandDNA = await identityAnalyzer.analyzeIdentity({
      logoBuffer,
      brandInfo: brandInfo ? JSON.parse(brandInfo) : {}
    });

    // Salva no banco
    const identity = await prisma.brandIdentity.create({
      data: {
        name,
        userId: req.user.id,
        clientId: clientId || null,
        primaryColors: brandDNA.primaryColors,
        secondaryColors: brandDNA.secondaryColors,
        typography: brandDNA.typography,
        secondaryFont: brandDNA.secondaryFont,
        shapes: brandDNA.shapes,
        visualStyle: brandDNA.visualStyle,
        toneOfVoice: brandDNA.toneOfVoice,
        logoBase64: brandDNA.logoBase64,
        brandPersonality: brandDNA.brandPersonality,
        emotionTriggers: brandDNA.emotionTriggers,
        layoutPreferences: brandDNA.layoutPreferences
      }
    });

    res.status(201).json({
      success: true,
      identity
    });
  } catch (error) {
    console.error('Identity upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create identity'
    });
  }
});

/**
 * GET /identity
 * Lista todas as identidades do usuário
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const { clientId } = req.query;

    const where = {
      userId: req.user.id
    };

    if (clientId) {
      where.clientId = clientId;
    }

    const identities = await prisma.brandIdentity.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      success: true,
      identities
    });
  } catch (error) {
    console.error('Get identities error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get identities'
    });
  }
});

/**
 * GET /identity/:id
 * Busca identidade específica
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const identity = await prisma.brandIdentity.findFirst({
      where: {
        id,
        userId: req.user.id
      }
    });

    if (!identity) {
      return res.status(404).json({
        success: false,
        error: 'Identity not found'
      });
    }

    res.json({
      success: true,
      identity
    });
  } catch (error) {
    console.error('Get identity error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get identity'
    });
  }
});

/**
 * PUT /identity/:id
 * Atualiza identidade
 */
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Verifica se identidade pertence ao usuário
    const existing = await prisma.brandIdentity.findFirst({
      where: {
        id,
        userId: req.user.id
      }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Identity not found'
      });
    }

    // Atualiza
    const identity = await prisma.brandIdentity.update({
      where: { id },
      data: updateData
    });

    res.json({
      success: true,
      identity
    });
  } catch (error) {
    console.error('Update identity error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update identity'
    });
  }
});

/**
 * DELETE /identity/:id
 * Remove identidade
 */
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    // Verifica se identidade pertence ao usuário
    const existing = await prisma.brandIdentity.findFirst({
      where: {
        id,
        userId: req.user.id
      }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Identity not found'
      });
    }

    await prisma.brandIdentity.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Identity deleted successfully'
    });
  } catch (error) {
    console.error('Delete identity error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete identity'
    });
  }
});

/**
 * POST /identity/auto-detect
 * Detecta identidade automaticamente de várias imagens
 */
router.post('/auto-detect', authenticate, async (req, res) => {
  try {
    const { name, clientId } = req.body;

    if (!req.files || !req.files.images) {
      return res.status(400).json({
        success: false,
        error: 'Images are required'
      });
    }

    // Processa múltiplas imagens
    const images = Array.isArray(req.files.images) ? req.files.images : [req.files.images];
    const logoBuffer = images[0].data;

    // Analisa identidade
    const brandDNA = await identityAnalyzer.analyzeIdentity({
      logoBuffer,
      additionalImages: images.slice(1).map(img => img.data)
    });

    // Salva no banco
    const identity = await prisma.brandIdentity.create({
      data: {
        name: name || 'Auto-detected Identity',
        userId: req.user.id,
        clientId: clientId || null,
        primaryColors: brandDNA.primaryColors,
        secondaryColors: brandDNA.secondaryColors,
        typography: brandDNA.typography,
        secondaryFont: brandDNA.secondaryFont,
        shapes: brandDNA.shapes,
        visualStyle: brandDNA.visualStyle,
        toneOfVoice: brandDNA.toneOfVoice,
        logoBase64: brandDNA.logoBase64,
        brandPersonality: brandDNA.brandPersonality,
        emotionTriggers: brandDNA.emotionTriggers,
        layoutPreferences: brandDNA.layoutPreferences
      }
    });

    res.status(201).json({
      success: true,
      identity,
      analysis: brandDNA
    });
  } catch (error) {
    console.error('Auto-detect error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to auto-detect identity'
    });
  }
});

export default router;
