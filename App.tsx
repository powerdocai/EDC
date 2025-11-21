import React, { useState, useEffect } from 'react';
import { CycleType, ContentSection } from './types';
import ChatWidget from './components/ChatWidget';
import DetailView from './components/DetailView';
import GameView from './components/GameView';
import { Sun, Cpu, Leaf, Battery, ArrowRight, Zap, Anchor, ShieldCheck, Gamepad2 } from 'lucide-react';

// Constants for content data
const CYCLE_CONTENT: Record<string, ContentSection> = {
  [CycleType.CREATION]: {
    id: CycleType.CREATION,
    title: "創能 (Creation)",
    subtitle: "多元化的分散式能源產生",
    description: "創能是微電網的心臟，強調利用在地資源進行發電，減少對長距離輸電的依賴。這不僅包含傳統的太陽能與風能，更整合了地熱、生質能以及創新的機械能回收技術。",
    image: "https://picsum.photos/1920/1080?random=1",
    details: [
      {
        title: "太陽光電 (Solar Power)",
        content: "利用屋頂、閒置空地甚至建築整合型光電(BIPV)，將太陽輻射轉化為電能。現代技術已能大幅提升光電轉換效率，是微電網中最常見的電源。",
        iconName: "Sun"
      },
      {
        title: "風力發電 (Wind Energy)",
        content: "在沿海或風場豐富區域，利用垂直或水平軸風力機發電。微電網中常使用小型風機，配合太陽能形成「風光互補」系統。",
        iconName: "Wind"
      },
      {
        title: "地熱與機械能 (Geothermal & Mechanical)",
        content: "利用地底熱能進行基載發電。機械能則包括利用工廠餘壓、電梯下降重力位能等進行發電，將浪費的能量回收再利用。",
        iconName: "Zap"
      },
      {
        title: "生質能 (Biomass)",
        content: "將有機廢棄物（如廚餘、農業廢料）轉化為沼氣發電，實現廢棄物資源化，解決環保問題同時創造能源。",
        iconName: "Leaf"
      }
    ]
  },
  [CycleType.SMART]: {
    id: CycleType.SMART,
    title: "慧能 (Smart)",
    subtitle: "電網的大腦與神經系統",
    description: "慧能是將傳統電力系統升級為「會思考」的網路。透過感測器、物聯網(IoT)與人工智慧(AI)，即時監控電力流向，進行最佳化調度，確保供需平衡。",
    image: "https://picsum.photos/1920/1080?random=2",
    details: [
      {
        title: "智慧調度 (Smart Scheduling)",
        content: "AI 演算法根據天氣預測、歷史用電數據，自動決定何時使用太陽能、何時釋放電池電力，或何時啟動備用發電機。",
        iconName: "Cpu"
      },
      {
        title: "自動化除錯 (Auto-Debugging)",
        content: "當電網某處發生故障，系統能自動隔離故障點，並透過替代路徑重新供電（自癒功能），大幅縮短停電時間。",
        iconName: "Activity"
      },
      {
        title: "需量反應 (Demand Response)",
        content: "透過電價誘因或自動化控制，引導用戶在尖峰時刻減少用電，將用電移至離峰時段，降低電網負載壓力。",
        iconName: "Zap"
      },
      {
        title: "視覺化監控 (Visual Monitoring)",
        content: "透過數位孿生(Digital Twin)技術，在中央控制室即可一目瞭然全區電力流動狀況，輔助決策者進行管理。",
        iconName: "Activity"
      }
    ]
  },
  [CycleType.SAVING]: {
    id: CycleType.SAVING,
    title: "節能 (Saving)",
    subtitle: "打造低碳環保的用電環境",
    description: "節能不僅是少用電，更是「有效率地用電」。在微電網架構下，節能是降低建置成本與環境衝擊的關鍵。透過高效設備與管理策略，達成淨零排放目標。",
    image: "https://picsum.photos/1920/1080?random=3",
    details: [
      {
        title: "高效能設備 (High Efficiency)",
        content: "推廣使用變頻馬達、LED照明及一級能效家電。在工業端，則透過製程優化減少不必要的能源耗損。",
        iconName: "CheckCircle2"
      },
      {
        title: "能源管理系統 (EMS)",
        content: "家庭(HEMS)或大樓(BEMS)能源管理系統能自動分析能耗熱點，找出浪費源頭，並建議改善措施。",
        iconName: "Cpu"
      },
      {
        title: "低碳建築設計 (Low Carbon Design)",
        content: "結合被動式建築設計，利用自然通風與採光，減少空調與照明需求，從源頭降低建築物的能源強度(EUI)。",
        iconName: "Leaf"
      },
      {
        title: "智慧計量 (Smart Metering)",
        content: "智慧電表讓用戶能即時看見自己的用電量與碳足跡，進而改變用電行為，主動參與節能。",
        iconName: "Activity"
      }
    ]
  },
  [CycleType.STORAGE]: {
    id: CycleType.STORAGE,
    title: "儲能 (Storage)",
    subtitle: "電網的緩衝與調節器",
    description: "再生能源具有間歇性（如沒太陽就沒電），儲能系統(ESS)則解決了這個問題。它不僅能「削峰填谷」，更是穩定電網頻率、提升電力品質的關鍵設施。",
    image: "https://picsum.photos/1920/1080?random=4",
    details: [
      {
        title: "削峰填谷 (Peak Shaving)",
        content: "在電價便宜的離峰時段或太陽能發電過剩時充電，在用電尖峰時段放電，降低契約容量成本並減緩電網壓力。",
        iconName: "Battery"
      },
      {
        title: "平滑化輸出 (Power Smoothing)",
        content: "針對太陽能與風能忽大忽小的特性，儲能系統能快速充放電，將輸出至電網的功率變得平滑穩定。",
        iconName: "Activity"
      },
      {
        title: "頻率調節 (Frequency Regulation)",
        content: "當電網負載突然變化導致頻率波動時，儲能系統能在毫秒級時間內反應，注入或吸收功率，維持電網頻率穩定(60Hz)。",
        iconName: "Zap"
      },
      {
        title: "孤島運轉 (Island Mode)",
        content: "當市電發生大規模停電時，微電網可利用儲能系統作為建立電壓的參考源(Voltage Source)，維持區域內重要設施供電。",
        iconName: "ShieldCheck"
      }
    ]
  }
};

const App: React.FC = () => {
  const [activeCycle, setActiveCycle] = useState<CycleType>(CycleType.HOME);

  // Scroll to top when view changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeCycle]);

  // Render Game View
  if (activeCycle === CycleType.GAME) {
    return <GameView onBack={() => setActiveCycle(CycleType.HOME)} />;
  }

  // Render active detail view
  if (activeCycle !== CycleType.HOME) {
    let colorClass = 'text-slate-600';
    if (activeCycle === CycleType.CREATION) colorClass = 'text-energy-yellow';
    if (activeCycle === CycleType.SMART) colorClass = 'text-tech-blue';
    if (activeCycle === CycleType.SAVING) colorClass = 'text-eco-green';
    if (activeCycle === CycleType.STORAGE) colorClass = 'text-storage-purple';

    return (
      <>
        <DetailView 
          data={CYCLE_CONTENT[activeCycle]} 
          onBack={() => setActiveCycle(CycleType.HOME)}
          colorClass={colorClass}
        />
        <ChatWidget />
      </>
    );
  }

  // Landing Page Render
  return (
    <div className="min-h-screen bg-slate-50 font-sans overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed w-full z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth'})}>
              <Zap className="w-6 h-6 text-tech-blue" />
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tech-blue to-indigo-600">
                MicroGrid Edu
              </span>
            </div>
            <div className="hidden md:flex space-x-8 items-center">
              <button onClick={() => document.getElementById('cycles')?.scrollIntoView({behavior: 'smooth'})} className="text-slate-600 hover:text-tech-blue transition">四能循環</button>
              <button onClick={() => document.getElementById('resilience')?.scrollIntoView({behavior: 'smooth'})} className="text-slate-600 hover:text-tech-blue transition">都市韌性</button>
              <button onClick={() => document.getElementById('about')?.scrollIntoView({behavior: 'smooth'})} className="text-slate-600 hover:text-tech-blue transition">關於我們</button>
              <button 
                onClick={() => setActiveCycle(CycleType.GAME)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-full text-sm hover:bg-indigo-700 transition flex items-center gap-2"
              >
                <Gamepad2 className="w-4 h-4" /> 模擬體驗
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative h-screen flex items-center justify-center overflow-hidden">
        <img 
          src="https://picsum.photos/1920/1080?grayscale&blur=2" 
          alt="Smart City" 
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-50/90"></div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto animate-fade-in-up">
          <span className="inline-block py-1 px-3 rounded-full bg-blue-100 text-tech-blue text-sm font-semibold mb-4 tracking-wider uppercase">
            Future Energy
          </span>
          <h1 className="text-5xl md:text-7xl font-bold text-slate-900 mb-6 tracking-tight">
            微電網與<span className="text-transparent bg-clip-text bg-gradient-to-r from-tech-blue to-indigo-600">四能循環</span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-600 mb-10 leading-relaxed">
            探索創能、慧能、節能與儲能的協作，<br className="hidden md:block" />
            了解智慧電網如何打造更具韌性的永續城市。
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button 
              onClick={() => document.getElementById('cycles')?.scrollIntoView({behavior: 'smooth'})}
              className="bg-slate-900 text-white px-8 py-4 rounded-full text-lg font-medium hover:bg-slate-800 transition transform hover:scale-105 flex items-center justify-center gap-2 shadow-lg"
            >
              開始探索 <ArrowRight className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setActiveCycle(CycleType.GAME)}
              className="bg-white text-slate-800 border border-slate-200 px-8 py-4 rounded-full text-lg font-medium hover:bg-slate-50 transition transform hover:scale-105 flex items-center justify-center gap-2 shadow-lg"
            >
              <Gamepad2 className="w-5 h-5 text-indigo-600" /> 規劃模擬遊戲
            </button>
          </div>
        </div>
      </div>

      {/* Four Cycles Navigation Section */}
      <div id="cycles" className="py-24 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">四能循環系統</h2>
          <p className="text-lg text-slate-600">點擊下方卡片深入了解各個環節</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Creation Card */}
          <div 
            onClick={() => setActiveCycle(CycleType.CREATION)}
            className="group relative h-96 rounded-3xl overflow-hidden cursor-pointer shadow-md hover:shadow-2xl transition-all duration-500"
          >
            <img src={CYCLE_CONTENT[CycleType.CREATION].image} alt="Creation" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90 group-hover:opacity-80 transition-opacity" />
            <div className="absolute bottom-0 left-0 p-6 w-full">
              <div className="bg-energy-yellow/20 w-12 h-12 rounded-xl flex items-center justify-center backdrop-blur-md mb-4 text-energy-yellow">
                <Sun className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">創能</h3>
              <p className="text-gray-300 text-sm opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                太陽能、風能與地熱的多元整合
              </p>
            </div>
          </div>

          {/* Smart Card */}
          <div 
            onClick={() => setActiveCycle(CycleType.SMART)}
            className="group relative h-96 rounded-3xl overflow-hidden cursor-pointer shadow-md hover:shadow-2xl transition-all duration-500"
          >
            <img src={CYCLE_CONTENT[CycleType.SMART].image} alt="Smart" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90 group-hover:opacity-80 transition-opacity" />
            <div className="absolute bottom-0 left-0 p-6 w-full">
              <div className="bg-tech-blue/20 w-12 h-12 rounded-xl flex items-center justify-center backdrop-blur-md mb-4 text-tech-blue">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">慧能</h3>
              <p className="text-gray-300 text-sm opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                AI調度與智慧化電網管理
              </p>
            </div>
          </div>

          {/* Saving Card */}
          <div 
            onClick={() => setActiveCycle(CycleType.SAVING)}
            className="group relative h-96 rounded-3xl overflow-hidden cursor-pointer shadow-md hover:shadow-2xl transition-all duration-500"
          >
            <img src={CYCLE_CONTENT[CycleType.SAVING].image} alt="Saving" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90 group-hover:opacity-80 transition-opacity" />
            <div className="absolute bottom-0 left-0 p-6 w-full">
              <div className="bg-eco-green/20 w-12 h-12 rounded-xl flex items-center justify-center backdrop-blur-md mb-4 text-eco-green">
                <Leaf className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">節能</h3>
              <p className="text-gray-300 text-sm opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                低碳環保的用電環境
              </p>
            </div>
          </div>

          {/* Storage Card */}
          <div 
            onClick={() => setActiveCycle(CycleType.STORAGE)}
            className="group relative h-96 rounded-3xl overflow-hidden cursor-pointer shadow-md hover:shadow-2xl transition-all duration-500"
          >
            <img src={CYCLE_CONTENT[CycleType.STORAGE].image} alt="Storage" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90 group-hover:opacity-80 transition-opacity" />
            <div className="absolute bottom-0 left-0 p-6 w-full">
              <div className="bg-storage-purple/20 w-12 h-12 rounded-xl flex items-center justify-center backdrop-blur-md mb-4 text-storage-purple">
                <Battery className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">儲能</h3>
              <p className="text-gray-300 text-sm opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                削峰填谷與電網穩定基石
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Urban Resilience Section */}
      <div id="resilience" className="bg-slate-100 py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">都市韌性 (Urban Resilience)</h2>
              <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                未來的都市面臨極端氣候與能源短缺的挑戰。微電網不僅是一個供電系統，更是都市的「免疫系統」。
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-4">
                  <div className="bg-white p-2 rounded-lg shadow-sm text-tech-blue"><ShieldCheck className="w-6 h-6" /></div>
                  <div>
                    <h4 className="font-bold text-slate-800">災害應變</h4>
                    <p className="text-sm text-slate-600">當大電網癱瘓時，微電網能獨立運作（孤島模式），保障醫院、避難所等關鍵設施供電。</p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <div className="bg-white p-2 rounded-lg shadow-sm text-eco-green"><Anchor className="w-6 h-6" /></div>
                  <div>
                    <h4 className="font-bold text-slate-800">在地能源自主</h4>
                    <p className="text-sm text-slate-600">減少對外部長距離輸電的依賴，實現能源在地生產、在地使用，降低傳輸損耗。</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="relative h-[500px] rounded-3xl overflow-hidden shadow-2xl">
               <img 
                  src="https://picsum.photos/800/1000?grayscale" 
                  alt="Resilient City" 
                  className="absolute inset-0 w-full h-full object-cover"
               />
               <div className="absolute inset-0 bg-gradient-to-r from-tech-blue/20 to-indigo-600/20 mix-blend-overlay"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer id="about" className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
               <Zap className="w-6 h-6 text-tech-blue" />
               <span className="text-xl font-bold text-white">MicroGrid Edu</span>
            </div>
            <p className="text-sm">致力於推廣智慧電網知識，為永續未來盡一份心力。</p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">快速連結</h4>
            <ul className="space-y-2 text-sm">
              <li><button onClick={() => setActiveCycle(CycleType.CREATION)} className="hover:text-white">創能技術</button></li>
              <li><button onClick={() => setActiveCycle(CycleType.SMART)} className="hover:text-white">慧能應用</button></li>
              <li><button onClick={() => setActiveCycle(CycleType.SAVING)} className="hover:text-white">節能策略</button></li>
              <li><button onClick={() => setActiveCycle(CycleType.STORAGE)} className="hover:text-white">儲能系統</button></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">聯絡資訊</h4>
            <p className="text-sm">如有任何問題，歡迎使用右下角的 AI 助手進行詢問。</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-8 pt-8 border-t border-slate-800 text-center text-xs">
          © {new Date().getFullYear()} MicroGrid Edu. Powered by React & Gemini.
        </div>
      </footer>

      <ChatWidget />
    </div>
  );
};

export default App;