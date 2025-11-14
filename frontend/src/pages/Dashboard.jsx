import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Calendar, Palette, TrendingUp, Image, Video } from 'lucide-react';
import { contentApi } from '../utils/api';
import useAuthStore from '../store/authStore';

const Dashboard = () => {
  const user = useAuthStore((state) => state.user);
  const [stats, setStats] = useState({
    totalContents: 0,
    thisMonth: 0,
    calendars: 0
  });
  const [recentContents, setRecentContents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const response = await contentApi.getAll({ page: 1, limit: 5 });
      setRecentContents(response.data.contents || []);
      setStats({
        totalContents: response.data.pagination?.total || 0,
        thisMonth: response.data.contents?.length || 0,
        calendars: 3
      });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Gerar Conteúdo',
      description: 'Crie posts com IA',
      icon: Sparkles,
      color: 'from-purple-500 to-pink-500',
      link: '/generator'
    },
    {
      title: 'Calendário',
      description: 'Gere calendário mensal',
      icon: Calendar,
      color: 'from-blue-500 to-cyan-500',
      link: '/calendar'
    },
    {
      title: 'Identidade Visual',
      description: 'Configure sua marca',
      icon: Palette,
      color: 'from-orange-500 to-red-500',
      link: '/identity'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Bem-vindo, {user?.name}! 👋
        </h1>
        <p className="text-gray-600 mt-1">
          Aqui está um resumo da sua atividade
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total de Conteúdos</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalContents}</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <Image className="text-primary-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Este Mês</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.thisMonth}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-green-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Calendários</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.calendars}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Calendar className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Ações Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickActions.map((action, index) => (
            <Link
              key={index}
              to={action.link}
              className="group card hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className={`w-12 h-12 bg-gradient-to-r ${action.color} rounded-lg flex items-center justify-center mb-4`}>
                <action.icon className="text-white" size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                {action.title}
              </h3>
              <p className="text-gray-600 text-sm mt-1">{action.description}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Contents */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Conteúdos Recentes</h2>
          <Link to="/library" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            Ver todos
          </Link>
        </div>

        {loading ? (
          <div className="card text-center py-8">
            <p className="text-gray-600">Carregando...</p>
          </div>
        ) : recentContents.length === 0 ? (
          <div className="card text-center py-8">
            <p className="text-gray-600 mb-4">Você ainda não criou nenhum conteúdo</p>
            <Link to="/generator" className="btn-primary inline-block">
              Criar Primeiro Conteúdo
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentContents.map((content) => (
              <div key={content.id} className="card hover:shadow-lg transition-shadow cursor-pointer">
                {content.imageBase64 && (
                  <img
                    src={`data:image/png;base64,${content.imageBase64}`}
                    alt={content.title}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                )}
                <h3 className="font-semibold text-gray-900">{content.title || content.topic}</h3>
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">{content.legend}</p>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs text-gray-500">{content.type}</span>
                  <span className="text-xs text-gray-500">
                    {new Date(content.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
