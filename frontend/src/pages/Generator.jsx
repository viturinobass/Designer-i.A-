import { useState, useEffect } from 'react';
import { Sparkles, Download, RefreshCw } from 'lucide-react';
import { contentApi, identityApi } from '../utils/api';
import toast from 'react-hot-toast';

const Generator = () => {
  const [loading, setLoading] = useState(false);
  const [identities, setIdentities] = useState([]);
  const [formData, setFormData] = useState({
    topic: '',
    contentType: 'POST',
    identityId: '',
    format: '1080x1080',
    imageProvider: 'dall-e',
    includeVideo: false
  });
  const [generatedContent, setGeneratedContent] = useState(null);

  useEffect(() => {
    loadIdentities();
  }, []);

  const loadIdentities = async () => {
    try {
      const response = await identityApi.getAll();
      setIdentities(response.data.identities || []);
    } catch (error) {
      console.error('Error loading identities:', error);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await contentApi.generate(formData);
      setGeneratedContent(response.data.content);
      toast.success('Conteúdo gerado com sucesso!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Erro ao gerar conteúdo');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!generatedContent?.imageBase64) return;

    const link = document.createElement('a');
    link.href = `data:image/png;base64,${generatedContent.imageBase64}`;
    link.download = `content-${Date.now()}.png`;
    link.click();
    toast.success('Download iniciado!');
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-2">
          <Sparkles className="text-primary-600" />
          <span>Gerar Conteúdo com IA</span>
        </h1>
        <p className="text-gray-600 mt-1">
          Crie posts incríveis com inteligência artificial
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Configurações</h2>

          <form onSubmit={handleGenerate} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tópico / Tema
              </label>
              <textarea
                required
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                className="input"
                rows={3}
                placeholder="Ex: Dicas de marketing digital para pequenas empresas"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Conteúdo
              </label>
              <select
                value={formData.contentType}
                onChange={(e) => setFormData({ ...formData, contentType: e.target.value })}
                className="input"
              >
                <option value="POST">Post</option>
                <option value="STORY">Story</option>
                <option value="REEL">Reel</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Identidade Visual
              </label>
              <select
                value={formData.identityId}
                onChange={(e) => setFormData({ ...formData, identityId: e.target.value })}
                className="input"
              >
                <option value="">Nenhuma (usar padrão)</option>
                {identities.map((identity) => (
                  <option key={identity.id} value={identity.id}>
                    {identity.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Formato
              </label>
              <select
                value={formData.format}
                onChange={(e) => setFormData({ ...formData, format: e.target.value })}
                className="input"
              >
                <option value="1080x1080">Quadrado (1080x1080)</option>
                <option value="1080x1350">Retrato (1080x1350)</option>
                <option value="1080x1920">Story/Reel (1080x1920)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Provider de Imagem
              </label>
              <select
                value={formData.imageProvider}
                onChange={(e) => setFormData({ ...formData, imageProvider: e.target.value })}
                className="input"
              >
                <option value="dall-e">DALL-E 3 (OpenAI)</option>
                <option value="stable-diffusion">Stable Diffusion XL</option>
                <option value="leonardo">Leonardo.ai</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="animate-spin" size={20} />
                  <span>Gerando...</span>
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  <span>Gerar Conteúdo</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Preview */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Preview</h2>

          {!generatedContent ? (
            <div className="text-center py-16 text-gray-500">
              <Sparkles size={48} className="mx-auto mb-4 text-gray-300" />
              <p>Preencha o formulário e clique em gerar</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Image */}
              {generatedContent.imageBase64 && (
                <div className="rounded-lg overflow-hidden">
                  <img
                    src={`data:image/png;base64,${generatedContent.imageBase64}`}
                    alt="Generated content"
                    className="w-full"
                  />
                </div>
              )}

              {/* Legend */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Legenda</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{generatedContent.legend}</p>
              </div>

              {/* Title */}
              {generatedContent.title && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Título</h3>
                  <p className="text-gray-700">{generatedContent.title}</p>
                </div>
              )}

              {/* Hashtags */}
              {generatedContent.hashtags && generatedContent.hashtags.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Hashtags</h3>
                  <div className="flex flex-wrap gap-2">
                    {generatedContent.hashtags.map((tag, index) => (
                      <span key={index} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex space-x-4">
                <button onClick={handleDownload} className="btn-primary flex-1 flex items-center justify-center space-x-2">
                  <Download size={20} />
                  <span>Baixar Imagem</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Generator;
