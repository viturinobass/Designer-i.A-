import { useState, useEffect } from 'react';
import { Images, Search } from 'lucide-react';
import { contentApi } from '../utils/api';

const Library = () => {
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    loadContents();
  }, []);

  const loadContents = async () => {
    try {
      const response = await contentApi.getAll({ page: 1, limit: 50 });
      setContents(response.data.contents || []);
    } catch (error) {
      console.error('Error loading contents:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredContents = contents.filter(c =>
    c.title?.toLowerCase().includes(filter.toLowerCase()) ||
    c.topic?.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-2">
          <Images className="text-primary-600" />
          <span>Biblioteca de Conteúdo</span>
        </h1>
        <p className="text-gray-600 mt-1">Todos os seus conteúdos criados</p>
      </div>

      <div className="card mb-8">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input pl-12"
            placeholder="Buscar conteúdo..."
          />
        </div>
      </div>

      {loading ? (
        <div className="card text-center py-8">
          <p className="text-gray-600">Carregando...</p>
        </div>
      ) : filteredContents.length === 0 ? (
        <div className="card text-center py-8">
          <p className="text-gray-600">Nenhum conteúdo encontrado</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredContents.map((content) => (
            <div key={content.id} className="card hover:shadow-lg transition-shadow cursor-pointer">
              {content.imageBase64 && (
                <img
                  src={`data:image/png;base64,${content.imageBase64}`}
                  alt={content.title}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              )}
              <h3 className="font-semibold text-gray-900 truncate">{content.title || content.topic}</h3>
              <p className="text-sm text-gray-600 mt-1">{content.type}</p>
              <div className="mt-2">
                <span className="text-xs text-gray-500">
                  {new Date(content.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Library;
