import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Plus } from 'lucide-react';
import { calendarApi } from '../utils/api';
import toast from 'react-hot-toast';

const Calendar = () => {
  const [calendars, setCalendars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [formData, setFormData] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    postsPerWeek: 3,
    niche: ''
  });

  useEffect(() => {
    loadCalendars();
  }, []);

  const loadCalendars = async () => {
    try {
      const response = await calendarApi.getAll();
      setCalendars(response.data.calendars || []);
    } catch (error) {
      console.error('Error loading calendars:', error);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await calendarApi.generate(formData);
      toast.success('Calendário gerado com sucesso!');
      setShowGenerator(false);
      loadCalendars();
    } catch (error) {
      toast.error('Erro ao gerar calendário');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-2">
            <CalendarIcon className="text-primary-600" />
            <span>Calendário de Conteúdo</span>
          </h1>
          <p className="text-gray-600 mt-1">Gere calendários mensais completos automaticamente</p>
        </div>
        <button onClick={() => setShowGenerator(!showGenerator)} className="btn-primary flex items-center space-x-2">
          <Plus size={20} />
          <span>Novo Calendário</span>
        </button>
      </div>

      {showGenerator && (
        <div className="card mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Gerar Calendário</h2>
          <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mês</label>
              <select value={formData.month} onChange={(e) => setFormData({ ...formData, month: parseInt(e.target.value) })} className="input">
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>{new Date(2000, i).toLocaleDateString('pt-BR', { month: 'long' })}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Ano</label>
              <input type="number" value={formData.year} onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })} className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Posts por Semana</label>
              <select value={formData.postsPerWeek} onChange={(e) => setFormData({ ...formData, postsPerWeek: parseInt(e.target.value) })} className="input">
                <option value={3}>3 posts</option>
                <option value={5}>5 posts</option>
                <option value={7}>7 posts (diário)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nicho (opcional)</label>
              <input type="text" value={formData.niche} onChange={(e) => setFormData({ ...formData, niche: e.target.value })} className="input" placeholder="Ex: Marketing Digital" />
            </div>
            <div className="md:col-span-2">
              <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Gerando...' : 'Gerar Calendário'}</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {calendars.map((calendar) => (
          <div key={calendar.id} className="card hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="text-xl font-bold text-gray-900">{calendar.monthName} {calendar.year}</h3>
            <p className="text-gray-600 mt-2">{calendar.totalPosts} posts programados</p>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">Ver Calendário</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Calendar;
