import { verifyToken } from '../utils/jwt.js';
import prisma from '../config/database.js';

/**
 * Middleware de autenticação
 */
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'No token provided'
      });
    }

    const token = authHeader.substring(7);

    try {
      const decoded = verifyToken(token);

      // Busca usuário
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          plan: true,
          avatar: true
        }
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'User not found'
        });
      }

      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token'
      });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      error: 'Authentication error'
    });
  }
};

/**
 * Middleware para verificar papel do usuário
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden - insufficient permissions'
      });
    }

    next();
  };
};

/**
 * Middleware para verificar plano de assinatura
 */
export const requirePlan = (...plans) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    if (!plans.includes(req.user.plan)) {
      return res.status(403).json({
        success: false,
        error: 'This feature requires a higher plan',
        requiredPlans: plans
      });
    }

    next();
  };
};

/**
 * Middleware para verificar limite de uso
 */
export const checkUsageLimit = (type) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.id;
      const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

      // Busca ou cria usage stats
      let usageStats = await prisma.usageStats.findUnique({
        where: {
          userId_month: {
            userId,
            month: currentMonth
          }
        }
      });

      if (!usageStats) {
        // Cria novo registro de uso
        const limits = getUsageLimits(req.user.plan);

        usageStats = await prisma.usageStats.create({
          data: {
            userId,
            month: currentMonth,
            ...limits
          }
        });
      }

      // Verifica limite
      const limits = {
        image: { used: usageStats.imagesGenerated, limit: usageStats.imageLimit },
        video: { used: usageStats.videosGenerated, limit: usageStats.videoLimit },
        post: { used: usageStats.postsGenerated, limit: usageStats.postLimit }
      };

      const usage = limits[type];

      if (!usage) {
        return next();
      }

      if (usage.limit !== -1 && usage.used >= usage.limit) {
        return res.status(429).json({
          success: false,
          error: 'Usage limit reached',
          used: usage.used,
          limit: usage.limit,
          type
        });
      }

      req.usageStats = usageStats;
      next();
    } catch (error) {
      console.error('Usage limit check error:', error);
      next(); // Permite continuar em caso de erro
    }
  };
};

/**
 * Retorna limites baseado no plano
 */
function getUsageLimits(plan) {
  const limits = {
    FREE: {
      imageLimit: 10,
      videoLimit: 0,
      postLimit: 10
    },
    BASIC: {
      imageLimit: 50,
      videoLimit: 10,
      postLimit: 50
    },
    PRO: {
      imageLimit: 200,
      videoLimit: 50,
      postLimit: 200
    },
    AGENCY: {
      imageLimit: -1, // Ilimitado
      videoLimit: -1,
      postLimit: -1
    }
  };

  return limits[plan] || limits.FREE;
}
