import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Save, Download } from 'lucide-react';
import toast from 'react-hot-toast';

const Editor = () => {
  const { id } = useParams();
  const canvasRef = useRef(null);
  const [fabricCanvas, setFabricCanvas] = useState(null);

  useEffect(() => {
    // Fabric.js seria inicializado aqui
    // const canvas = new fabric.Canvas(canvasRef.current);
    // setFabricCanvas(canvas);
    toast.info('Editor visual em desenvolvimento - Integração com Fabric.js');
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Editor Visual</h1>
        <p className="text-gray-600 mt-1">Edite suas artes com ferramentas profissionais</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Toolbar */}
        <div className="card">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Ferramentas</h2>
          <div className="space-y-2">
            <button className="w-full btn-secondary text-left">Texto</button>
            <button className="w-full btn-secondary text-left">Formas</button>
            <button className="w-full btn-secondary text-left">Imagens</button>
            <button className="w-full btn-secondary text-left">Elementos</button>
          </div>
        </div>

        {/* Canvas */}
        <div className="lg:col-span-3">
          <div className="card">
            <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
              <canvas ref={canvasRef} />
              <p className="text-gray-500">Canvas do Editor (Fabric.js)</p>
            </div>

            <div className="flex space-x-4 mt-6">
              <button className="btn-primary flex-1 flex items-center justify-center space-x-2">
                <Save size={20} />
                <span>Salvar</span>
              </button>
              <button className="btn-secondary flex-1 flex items-center justify-center space-x-2">
                <Download size={20} />
                <span>Exportar</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Editor;
