import { useState, useEffect } from 'react';
import { Palette, Plus, Upload } from 'lucide-react';
import { identityApi } from '../utils/api';
import toast from 'react-hot-toast';

const Identity = () => {
  const [identities, setIdentities] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', logoBase64: '' });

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

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, logoBase64: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await identityApi.create(formData);
      toast.success('Identidade criada!');
      setShowForm(false);
      setFormData({ name: '', logoBase64: '' });
      loadIdentities();
    } catch (error) {
      toast.error('Erro ao criar identidade');
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-2">
            <Palette className="text-primary-600" />
            <span>Identidade Visual</span>
          </h1>
          <p className="text-gray-600 mt-1">Configure o DNA visual da sua marca</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center space-x-2">
          <Plus size={20} />
          <span>Nova Identidade</span>
        </button>
      </div>

      {showForm && (
        <div className="card mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nome da Identidade</label>
              <input required type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="input" placeholder="Ex: Minha Marca" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Logo</label>
              <div className="flex items-center space-x-4">
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" id="logo-upload" />
                <label htmlFor="logo-upload" className="btn-secondary cursor-pointer flex items-center space-x-2">
                  <Upload size={20} />
                  <span>Fazer Upload</span>
                </label>
                {formData.logoBase64 && <img src={formData.logoBase64} alt="Logo" className="h-16 w-16 object-contain" />}
              </div>
            </div>
            <button type="submit" className="btn-primary">Criar Identidade</button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {identities.map((identity) => (
          <div key={identity.id} className="card hover:shadow-lg transition-shadow">
            {identity.logoBase64 && <img src={identity.logoBase64} alt={identity.name} className="h-24 w-full object-contain mb-4" />}
            <h3 className="text-xl font-bold text-gray-900">{identity.name}</h3>
            <p className="text-sm text-gray-600 mt-2">Estilo: {identity.visualStyle}</p>
            <div className="flex mt-4 space-x-2">
              {identity.primaryColors.map((color, i) => (
                <div key={i} className="w-8 h-8 rounded-full" style={{ backgroundColor: color }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Identity;
