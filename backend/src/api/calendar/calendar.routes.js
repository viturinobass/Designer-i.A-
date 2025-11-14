import express from 'express';
import { authenticate } from '../../middleware/auth.js';
import prisma from '../../config/database.js';
import calendarGenerator from '../../services/calendarGenerator.js';

const router = express.Router();

/**
 * POST /calendar/generate
 * Gera calendário mensal completo
 */
router.post('/generate', authenticate, async (req, res) => {
  try {
    const {
      month,
      year,
      clientId,
      identityId,
      postsPerWeek = 3,
      includeReels = true,
      includeStories = true,
      niche,
      topics = []
    } = req.body;

    if (!month || !year) {
      return res.status(400).json({
        success: false,
        error: 'Month and year are required'
      });
    }

    // Busca identidade se fornecida
    let brandIdentity = null;
    if (identityId) {
      brandIdentity = await prisma.brandIdentity.findFirst({
        where: {
          id: identityId,
          userId: req.user.id
        }
      });
    }

    // Gera calendário
    const result = await calendarGenerator.generateMonthCalendar({
      month: parseInt(month),
      year: parseInt(year),
      userId: req.user.id,
      clientId,
      brandIdentity,
      postsPerWeek,
      includeReels,
      includeStories,
      niche,
      topics
    });

    // Salva no banco
    const calendar = await prisma.calendar.create({
      data: {
        userId: req.user.id,
        clientId: clientId || null,
        month: result.calendar.month,
        year: parseInt(year),
        monthName: result.calendar.monthName,
        posts: result.calendar.posts,
        totalPosts: result.calendar.totalPosts
      }
    });

    res.status(201).json({
      success: true,
      calendar: {
        ...calendar,
        breakdown: result.calendar.breakdown
      }
    });
  } catch (error) {
    console.error('Calendar generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate calendar'
    });
  }
});

/**
 * GET /calendar
 * Lista calendários do usuário
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const { clientId, year } = req.query;

    const where = {
      userId: req.user.id
    };

    if (clientId) where.clientId = clientId;
    if (year) where.year = parseInt(year);

    const calendars = await prisma.calendar.findMany({
      where,
      orderBy: [
        { year: 'desc' },
        { month: 'desc' }
      ],
      include: {
        client: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    res.json({
      success: true,
      calendars
    });
  } catch (error) {
    console.error('Get calendars error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get calendars'
    });
  }
});

/**
 * GET /calendar/:id
 * Busca calendário específico
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const calendar = await prisma.calendar.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        client: true
      }
    });

    if (!calendar) {
      return res.status(404).json({
        success: false,
        error: 'Calendar not found'
      });
    }

    res.json({
      success: true,
      calendar
    });
  } catch (error) {
    console.error('Get calendar error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get calendar'
    });
  }
});

/**
 * DELETE /calendar/:id
 * Remove calendário
 */
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await prisma.calendar.findFirst({
      where: {
        id,
        userId: req.user.id
      }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'Calendar not found'
      });
    }

    await prisma.calendar.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Calendar deleted successfully'
    });
  } catch (error) {
    console.error('Delete calendar error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete calendar'
    });
  }
});

export default router;
