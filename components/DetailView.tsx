import React from 'react';
import { ContentSection } from '../types';
import { ArrowLeft, Sun, Wind, Cpu, Activity, Leaf, Battery, Zap, CheckCircle2 } from 'lucide-react';

interface DetailViewProps {
  data: ContentSection;
  onBack: () => void;
  colorClass: string;
}

const DetailView: React.FC<DetailViewProps> = ({ data, onBack, colorClass }) => {
  
  // Helper to render dynamic icons based on string name
  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sun': return <Sun className={`w-8 h-8 ${colorClass}`} />;
      case 'Wind': return <Wind className={`w-8 h-8 ${colorClass}`} />;
      case 'Cpu': return <Cpu className={`w-8 h-8 ${colorClass}`} />;
      case 'Activity': return <Activity className={`w-8 h-8 ${colorClass}`} />;
      case 'Leaf': return <Leaf className={`w-8 h-8 ${colorClass}`} />;
      case 'Battery': return <Battery className={`w-8 h-8 ${colorClass}`} />;
      case 'Zap': return <Zap className={`w-8 h-8 ${colorClass}`} />;
      default: return <CheckCircle2 className={`w-8 h-8 ${colorClass}`} />;
    }
  };

  return (
    <div className="min-h-screen bg-white animate-fade-in">
      {/* Hero Section of Detail View */}
      <div className="relative h-[40vh] md:h-[50vh] overflow-hidden">
        <img 
          src={data.image} 
          alt={data.title} 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
        
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 tracking-tight">{data.title}</h1>
            <p className="text-xl md:text-2xl text-gray-200 max-w-2xl">{data.subtitle}</p>
        </div>

        <button 
          onClick={onBack}
          className="absolute top-6 left-6 md:top-10 md:left-10 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full backdrop-blur-md border border-white/30 flex items-center gap-2 transition group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition" />
          返回首頁
        </button>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 py-12 md:py-20">
        
        {/* Introduction */}
        <div className="mb-16 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-800 mb-6">核心概念</h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            {data.description}
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {data.details.map((item, idx) => (
            <div key={idx} className="bg-slate-50 rounded-2xl p-8 border border-slate-100 hover:shadow-lg transition duration-300 group">
              <div className="mb-6 p-4 bg-white rounded-xl inline-block shadow-sm group-hover:scale-110 transition duration-300">
                {renderIcon(item.iconName)}
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-4">{item.title}</h3>
              <p className="text-slate-600 leading-relaxed">{item.content}</p>
            </div>
          ))}
        </div>

        {/* Conclusion Box */}
        <div className={`mt-16 p-8 rounded-3xl ${colorClass.replace('text-', 'bg-').replace('600', '50')} border ${colorClass.replace('text-', 'border-').replace('600', '200')}`}>
          <div className="flex items-start md:items-center gap-6 flex-col md:flex-row">
            <div className={`p-4 rounded-full ${colorClass.replace('text-', 'bg-').replace('600', '100')} shrink-0`}>
              <Zap className={`w-8 h-8 ${colorClass}`} />
            </div>
            <div>
              <h4 className="text-xl font-bold text-slate-800 mb-2">微電網的重要性</h4>
              <p className="text-slate-600">
                透過<span className={`font-bold ${colorClass}`}>{data.title}</span>，我們不僅僅是改變了電力的使用方式，更是為未來的智慧城市奠定了堅實的基礎。它讓我們的城市在面對極端氣候與能源挑戰時，擁有更高的韌性與適應力。
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DetailView;
