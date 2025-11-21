import React, { useState, useEffect, useRef } from 'react';
import { sendMessageToGemini } from '../services/geminiService';
import { Sun, Cloud, Moon, Battery, Zap, ArrowLeft, AlertTriangle, RotateCcw, Plus, CheckCircle2, Cpu, ShieldCheck, HelpCircle, Snowflake, Briefcase, BarChart3 } from 'lucide-react';

interface GameViewProps {
  onBack: () => void;
}

type Weather = 'sunny' | 'cloudy' | 'night';
type Scenario = 'standard' | 'duck_curve' | 'winter_storm';

interface GameState {
  solarPanels: number; // 1 panel = 2kW (summer) / 0.6kW (winter)
  batteries: number;   // 1 battery = 5kWh capacity, 3kW output
  hasGridATS: boolean; 
  hasSmartEMS: boolean; 
  hasEfficientAppliances: boolean;
  
  batteryLevel: number; // kWh
  baseLoad: number; // kW
}

const GameView: React.FC<GameViewProps> = ({ onBack }) => {
  // Game Logic State
  const [weather, setWeather] = useState<Weather>('sunny');
  const [scenario, setScenario] = useState<Scenario>('standard');
  const [state, setState] = useState<GameState>({
    solarPanels: 1,
    batteries: 0,
    hasGridATS: false,
    hasSmartEMS: false,
    hasEfficientAppliances: false,
    batteryLevel: 0,
    baseLoad: 5, 
  });

  // Simulation Status
  const [currentGen, setCurrentGen] = useState(0);
  const [currentLoad, setCurrentLoad] = useState(0);
  const [isBlackout, setIsBlackout] = useState(false);
  const [wastedEnergy, setWastedEnergy] = useState(0); // Track wasted solar
  const [message, setMessage] = useState<string>("歡迎來到微電網模擬！");
  
  // AI Advisor
  const [advisorLoading, setAdvisorLoading] = useState(false);
  const [advisorSuggestion, setAdvisorSuggestion] = useState<string | null>(null);
  const [isCritique, setIsCritique] = useState(false); // Is the current message a critique?

  // Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      simulateTick();
    }, 2000);
    return () => clearInterval(interval);
  }, [weather, state, isBlackout, scenario]);

  const simulateTick = () => {
    // 1. Calculate Environment Modifiers based on Scenario
    let solarEfficiency = 1.0;
    let loadModifier = 1.0;

    if (scenario === 'winter_storm') {
      solarEfficiency = 0.3; // Winter sun is weak
      loadModifier = 1.8; // Heating needs
      // Force cloudy if not night in winter scenario for realism, or just rely on efficiency
    } else if (scenario === 'duck_curve') {
      // Duck Curve: Low load during day (work), High load at night
      if (weather === 'sunny' || weather === 'cloudy') {
        loadModifier = 0.4; // Nobody home
      } else {
        loadModifier = 1.5; // Everyone home cooking/TV
      }
    }

    // 2. Calculate Generation
    let solarOutputPerPanel = 0;
    if (weather === 'sunny') solarOutputPerPanel = 2 * solarEfficiency;
    if (weather === 'cloudy') solarOutputPerPanel = 0.5 * solarEfficiency;
    if (weather === 'night') solarOutputPerPanel = 0;

    const totalSolarGen = state.solarPanels * solarOutputPerPanel;
    
    // 3. Calculate Load
    let actualLoad = state.baseLoad * loadModifier;
    if (state.hasEfficientAppliances) actualLoad -= 1.5; 
    if (state.hasSmartEMS) actualLoad = actualLoad * 0.85; // Smart optimization
    if (actualLoad < 0.5) actualLoad = 0.5; // Minimum standby load

    // 4. Energy Balance
    let netEnergy = totalSolarGen - actualLoad;
    let blackout = false;
    let newBatteryLevel = state.batteryLevel;
    const maxBatteryCapacity = state.batteries * 5;
    const maxBatteryOutput = state.batteries * 3;
    let waste = 0;

    // Scenario A: Surplus Energy
    if (netEnergy > 0) {
      if (state.batteries > 0) {
        const spaceInBattery = maxBatteryCapacity - newBatteryLevel;
        const energyToStore = Math.min(spaceInBattery, netEnergy);
        newBatteryLevel += energyToStore;
        // If still excess, it is wasted (or sold back if we implemented feed-in-tariff)
        if (netEnergy > energyToStore) {
            waste = netEnergy - energyToStore;
        }
      } else {
        waste = netEnergy;
      }
    } 
    // Scenario B: Deficit Energy
    else {
      const deficit = Math.abs(netEnergy);
      const availableBatteryPower = Math.min(newBatteryLevel, maxBatteryOutput);
      
      if (availableBatteryPower >= deficit) {
        newBatteryLevel -= deficit;
      } else {
        newBatteryLevel = Math.max(0, newBatteryLevel - availableBatteryPower); 
        if (!state.hasGridATS) {
          blackout = true;
        }
      }
    }

    setCurrentGen(totalSolarGen);
    setCurrentLoad(actualLoad);
    setWastedEnergy(waste);
    setState(prev => ({ ...prev, batteryLevel: newBatteryLevel }));
    setIsBlackout(blackout);

    // Status Messages
    if (blackout) {
      setMessage("⚠️ 警告：電力不足，系統崩潰！");
    } else if (state.hasGridATS && totalSolarGen + (Math.min(state.batteryLevel, maxBatteryOutput)) < actualLoad) {
       setMessage("ℹ️ 太陽能不足，使用市電 (ATS) 中。");
    } else if (waste > 1.0) {
        setMessage("⚠️ 產能過剩！能量正在流失，請增加儲能。");
    } else {
       setMessage("✅ 系統運作正常。");
    }
  };

  const askAICritique = async () => {
    setAdvisorLoading(true);
    setIsCritique(true);
    
    let scenarioContext = "";
    if (scenario === 'duck_curve') {
        scenarioContext = "情境：上班族模式（鴨子曲線）。特徵：白天太陽能發電強但家裡沒人（負載低），晚上沒太陽但負載高。";
    } else if (scenario === 'winter_storm') {
        scenarioContext = "情境：嚴冬寒流。特徵：太陽能效率極低，且需要大量暖氣（負載極高）。";
    } else {
        scenarioContext = "情境：一般標準測試。";
    }

    const gameStateDesc = `
      ${scenarioContext}
      目前的微電網配置：
      - 天氣狀態：${weather}
      - 太陽能板：${state.solarPanels} 片 (發電: ${currentGen.toFixed(1)} kW)
      - 儲能電池：${state.batteries} 顆 (電量: ${state.batteryLevel.toFixed(1)} kWh)
      - 負載需求：${currentLoad.toFixed(1)} kW
      - 浪費電力：${wastedEnergy.toFixed(1)} kW
      - ATS市電切換：${state.hasGridATS ? '有' : '無'}
      - 智慧EMS：${state.hasSmartEMS ? '有' : '無'}
      - 是否停電：${isBlackout ? '是' : '否'}
    `;
    
    const prompt = `${gameStateDesc}\n\n請對這個設計提出一個尖銳的反問或質疑（Challenge）。\n如果他有很多太陽能但沒電池，問他晚上怎麼辦或浪費電的問題。\n如果他在冬天停電，問他太陽能是不是裝飾品。\n請用引導式語氣，讓用戶反思四能循環的缺口。50字以內。`;
    
    try {
      const advice = await sendMessageToGemini(prompt);
      setAdvisorSuggestion(advice);
    } catch (e) {
      setAdvisorSuggestion("連線錯誤，無法取得分析報告。");
    } finally {
      setAdvisorLoading(false);
    }
  };

  const toggleWeather = (w: Weather) => {
    setWeather(w);
  };

  const changeScenario = (s: Scenario) => {
    setScenario(s);
    setAdvisorSuggestion(null);
    // Reset helpful defaults for scenario start
    if (s === 'duck_curve') setWeather('sunny'); 
    if (s === 'winter_storm') setWeather('cloudy');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans pb-20 animate-fade-in">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700 p-4 flex justify-between items-center sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-slate-700 rounded-full transition">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Zap className="text-yellow-400 fill-current" /> 微電網設計實驗室
          </h1>
        </div>
        
        {/* Scenario Selector */}
        <div className="hidden md:flex items-center bg-slate-900 rounded-lg p-1 border border-slate-700">
            <button 
                onClick={() => changeScenario('standard')}
                className={`px-3 py-1.5 rounded-md text-sm flex items-center gap-2 transition ${scenario === 'standard' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
            >
                <Sun className="w-4 h-4" /> 標準
            </button>
            <button 
                onClick={() => changeScenario('duck_curve')}
                className={`px-3 py-1.5 rounded-md text-sm flex items-center gap-2 transition ${scenario === 'duck_curve' ? 'bg-blue-900 text-blue-100 shadow-sm' : 'text-slate-400 hover:text-white'}`}
            >
                <Briefcase className="w-4 h-4" /> 上班族 (鴨子曲線)
            </button>
            <button 
                onClick={() => changeScenario('winter_storm')}
                className={`px-3 py-1.5 rounded-md text-sm flex items-center gap-2 transition ${scenario === 'winter_storm' ? 'bg-teal-900 text-teal-100 shadow-sm' : 'text-slate-400 hover:text-white'}`}
            >
                <Snowflake className="w-4 h-4" /> 嚴冬寒流
            </button>
        </div>
      </div>

      {/* Mobile Scenario Selector (visible only on small screens) */}
      <div className="md:hidden p-4 bg-slate-800 border-b border-slate-700 flex gap-2 overflow-x-auto">
         <button onClick={() => changeScenario('standard')} className={`flex-shrink-0 px-3 py-1 rounded-full border text-xs ${scenario === 'standard' ? 'bg-white text-slate-900 border-white' : 'border-slate-600'}`}>標準模式</button>
         <button onClick={() => changeScenario('duck_curve')} className={`flex-shrink-0 px-3 py-1 rounded-full border text-xs ${scenario === 'duck_curve' ? 'bg-blue-500 text-white border-blue-500' : 'border-slate-600'}`}>上班族模式</button>
         <button onClick={() => changeScenario('winter_storm')} className={`flex-shrink-0 px-3 py-1 rounded-full border text-xs ${scenario === 'winter_storm' ? 'bg-teal-500 text-white border-teal-500' : 'border-slate-600'}`}>嚴冬模式</button>
      </div>

      <div className="max-w-6xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Visualizer */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Info Banner */}
          <div className="flex gap-2">
            <div className={`flex-1 p-3 rounded-xl border flex items-center gap-3 ${
                isBlackout 
                ? 'bg-red-900/50 border-red-500 text-red-200' 
                : 'bg-slate-800 border-slate-600 text-slate-300'
            }`}>
                {isBlackout ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                <span className="text-sm font-medium">{message}</span>
            </div>
            
            {/* Weather Toggles */}
            <div className="flex bg-slate-800 rounded-xl p-1 border border-slate-700">
                <button onClick={() => toggleWeather('sunny')} className={`p-2 rounded-lg transition ${weather === 'sunny' ? 'bg-yellow-500 text-white' : 'text-slate-400 hover:bg-slate-700'}`}><Sun className="w-5 h-5" /></button>
                <button onClick={() => toggleWeather('cloudy')} className={`p-2 rounded-lg transition ${weather === 'cloudy' ? 'bg-gray-500 text-white' : 'text-slate-400 hover:bg-slate-700'}`}><Cloud className="w-5 h-5" /></button>
                <button onClick={() => toggleWeather('night')} className={`p-2 rounded-lg transition ${weather === 'night' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}><Moon className="w-5 h-5" /></button>
            </div>
          </div>

          {/* Scenario Description Box */}
          {scenario !== 'standard' && (
             <div className="bg-indigo-900/30 border border-indigo-500/30 p-4 rounded-xl text-sm text-indigo-200 flex items-start gap-3">
                <HelpCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                    <p className="font-bold mb-1">
                        {scenario === 'duck_curve' ? '情境挑戰：鴨子曲線 (Duck Curve)' : '情境挑戰：嚴冬考驗'}
                    </p>
                    <p className="opacity-80">
                        {scenario === 'duck_curve' 
                            ? '白天大家都去上班了，用電量很低；晚上回家後用電量激增，但此時已經沒有太陽了。這對純太陽能系統是一大考驗。' 
                            : '寒流來襲！太陽能發電效率大幅下降，同時家家戶戶都開著暖氣，負載極高。你的系統撐得住嗎？'}
                    </p>
                </div>
             </div>
          )}

          {/* House Visual */}
          <div className="relative h-72 md:h-80 bg-slate-800 rounded-3xl border-2 border-slate-700 flex items-center justify-center overflow-hidden shadow-2xl">
            <div className={`absolute inset-0 transition-colors duration-1000 ${
              weather === 'sunny' ? 'bg-sky-300' : 
              weather === 'cloudy' ? 'bg-slate-400' : 'bg-slate-900'
            }`} />
            
            {/* Scenario Overlays */}
            {scenario === 'winter_storm' && <div className="absolute inset-0 bg-white/10 pointer-events-none backdrop-grayscale-[0.5]"></div>}

            {/* Celestial Bodies */}
            <div className={`absolute top-10 right-10 transition-all duration-1000 transform ${
               weather === 'sunny' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}>
               <Sun className="w-16 h-16 text-yellow-400 fill-yellow-400 animate-pulse" />
            </div>
            <div className={`absolute top-10 right-20 transition-all duration-1000 transform ${
               weather === 'cloudy' || scenario === 'winter_storm' ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-20'
            }`}>
               <Cloud className={`w-20 h-20 ${scenario === 'winter_storm' ? 'text-slate-200 fill-slate-300' : 'text-white/80 fill-white'}`} />
            </div>

            {/* House */}
            <div className="relative z-10 flex flex-col items-center mt-16">
               {/* Roof */}
               <div className="w-64 h-0 border-l-[128px] border-l-transparent border-r-[128px] border-r-transparent border-b-[80px] border-b-slate-700 relative">
                  <div className="absolute bottom-2 left-[-80px] flex justify-center gap-1 w-full">
                    {Array.from({ length: state.solarPanels }).map((_, i) => (
                      <div key={i} className="w-8 h-12 bg-blue-900 border border-blue-400 -skew-x-12 opacity-90 shadow-lg"></div>
                    ))}
                  </div>
                  {scenario === 'winter_storm' && <div className="absolute -top-1 left-0 w-full h-2 bg-white rounded-full opacity-80"></div>}
               </div>
               
               {/* Body */}
               <div className={`w-56 h-48 bg-slate-200 border-4 border-slate-700 relative transition-colors duration-300 ${isBlackout ? 'brightness-50' : 'brightness-100'}`}>
                  <div className="flex justify-between p-4">
                     <div className={`w-12 h-12 border-2 border-slate-400 transition-colors ${!isBlackout && (weather === 'night' || scenario === 'winter_storm' || (scenario === 'duck_curve' && weather === 'night')) ? 'bg-yellow-200 shadow-[0_0_15px_rgba(250,204,21,0.6)]' : 'bg-slate-800'}`}></div>
                     <div className={`w-12 h-12 border-2 border-slate-400 transition-colors ${!isBlackout && (weather === 'night' || scenario === 'winter_storm') ? 'bg-yellow-200 shadow-[0_0_15px_rgba(250,204,21,0.6)]' : 'bg-slate-800'}`}></div>
                  </div>
                  
                  {/* Indicators */}
                  <div className="absolute bottom-4 left-4 right-4 flex justify-around text-slate-600">
                     <div className="flex flex-col items-center gap-1">
                        <div className={`w-2 h-2 rounded-full ${!isBlackout ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <span className="text-xs font-bold">{scenario === 'winter_storm' ? '暖氣' : '空調'}</span>
                     </div>
                     <div className="flex flex-col items-center gap-1">
                        <div className={`w-2 h-2 rounded-full ${!isBlackout ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <span className="text-xs font-bold">電梯</span>
                     </div>
                  </div>
               </div>
            </div>
          </div>

          {/* Metrics with Waste Indicator */}
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            <div className="bg-slate-800 p-3 md:p-4 rounded-xl border border-slate-700 text-center relative overflow-hidden">
              {wastedEnergy > 0.5 && (
                <div className="absolute top-0 left-0 w-full bg-orange-500/80 text-white text-[10px] py-0.5 animate-pulse">
                    浪費中
                </div>
              )}
              <p className="text-slate-400 text-xs md:text-sm mb-1">發電 (創能)</p>
              <p className="text-xl md:text-2xl font-bold text-yellow-400">{currentGen.toFixed(1)} <span className="text-sm text-slate-500">kW</span></p>
              {wastedEnergy > 0.1 && <p className="text-xs text-orange-400 mt-1">-{wastedEnergy.toFixed(1)} 浪費</p>}
            </div>
            <div className="bg-slate-800 p-3 md:p-4 rounded-xl border border-slate-700 text-center">
              <p className="text-slate-400 text-xs md:text-sm mb-1">負載 (耗能)</p>
              <p className="text-xl md:text-2xl font-bold text-red-400">{currentLoad.toFixed(1)} <span className="text-sm text-slate-500">kW</span></p>
            </div>
            <div className="bg-slate-800 p-3 md:p-4 rounded-xl border border-slate-700 text-center">
              <p className="text-slate-400 text-xs md:text-sm mb-1">電池 (儲能)</p>
              <p className="text-xl md:text-2xl font-bold text-green-400">{state.batteryLevel.toFixed(1)} <span className="text-sm text-slate-500">kWh</span></p>
            </div>
          </div>
          
          {/* AI Critique Section */}
          <div className={`p-6 rounded-2xl border relative transition-colors duration-500 ${
              advisorSuggestion ? 'bg-slate-800 border-indigo-500' : 'bg-slate-800/50 border-slate-700 border-dashed'
          }`}>
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg flex items-center gap-2 text-white">
                  <BarChart3 className="w-5 h-5 text-indigo-400" /> 設計檢討與反問
                </h3>
                <button 
                  onClick={askAICritique} 
                  disabled={advisorLoading}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-full text-sm font-medium transition disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-indigo-500/20"
                >
                  {advisorLoading ? 'AI 分析中...' : '審查我的設計'}
                  {!advisorLoading && <HelpCircle className="w-4 h-4" />}
                </button>
            </div>
            
            {advisorSuggestion ? (
               <div className="flex gap-4 items-start animate-fade-in">
                  <div className="bg-indigo-500 rounded-full p-2 shrink-0 mt-1">
                    <Cpu className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-slate-700 rounded-2xl rounded-tl-none p-4 text-slate-200 leading-relaxed shadow-inner">
                     <p className="mb-2 font-bold text-indigo-300">顧問分析：</p>
                     "{advisorSuggestion}"
                  </div>
               </div>
            ) : (
                <div className="text-center py-4 text-slate-500">
                    <p className="text-sm">點擊上方按鈕，讓 AI 針對您目前的微電網設計提出挑戰與建議。</p>
                </div>
            )}
          </div>

        </div>

        {/* Right Column: Store */}
        <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 h-fit">
          <h2 className="text-xl font-bold mb-6 border-b border-slate-700 pb-4">設備配置</h2>
          
          <div className="space-y-5">
            {/* Creation */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-yellow-400 flex items-center gap-2"><Sun className="w-4 h-4" /> 創能</h3>
                <span className="text-xs bg-slate-900 px-2 py-1 rounded text-slate-400">x {state.solarPanels}</span>
              </div>
              <button onClick={() => setState(prev => ({ ...prev, solarPanels: prev.solarPanels + 1 }))} className="w-full py-3 bg-slate-700 hover:bg-yellow-600 hover:text-white rounded-xl transition flex items-center justify-center gap-2 font-medium text-slate-300">
                <Plus className="w-4 h-4" /> 增設太陽能板
              </button>
            </div>

            {/* Storage */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-purple-400 flex items-center gap-2"><Battery className="w-4 h-4" /> 儲能</h3>
                <span className="text-xs bg-slate-900 px-2 py-1 rounded text-slate-400">x {state.batteries}</span>
              </div>
              <button onClick={() => setState(prev => ({ ...prev, batteries: prev.batteries + 1 }))} className="w-full py-3 bg-slate-700 hover:bg-purple-600 hover:text-white rounded-xl transition flex items-center justify-center gap-2 font-medium text-slate-300">
                <Plus className="w-4 h-4" /> 增設儲能櫃
              </button>
            </div>

            {/* Smart / Saving */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-blue-400 flex items-center gap-2"><Cpu className="w-4 h-4" /> 慧能 & 節能</h3>
              </div>
              <div className="space-y-2">
                <button onClick={() => setState(prev => ({ ...prev, hasSmartEMS: true }))} disabled={state.hasSmartEMS} className={`w-full py-2 rounded-lg transition flex items-center justify-center gap-2 text-sm border ${state.hasSmartEMS ? 'bg-blue-900/30 border-blue-500/50 text-blue-400 cursor-default' : 'bg-slate-700 border-transparent text-slate-300 hover:bg-blue-600'}`}>
                  {state.hasSmartEMS ? <CheckCircle2 className="w-3 h-3" /> : <Plus className="w-3 h-3" />} 安裝 EMS
                </button>
                <button onClick={() => setState(prev => ({ ...prev, hasEfficientAppliances: true }))} disabled={state.hasEfficientAppliances} className={`w-full py-2 rounded-lg transition flex items-center justify-center gap-2 text-sm border ${state.hasEfficientAppliances ? 'bg-emerald-900/30 border-emerald-500/50 text-emerald-400 cursor-default' : 'bg-slate-700 border-transparent text-slate-300 hover:bg-emerald-600'}`}>
                   {state.hasEfficientAppliances ? <CheckCircle2 className="w-3 h-3" /> : <Plus className="w-3 h-3" />} 節能家電
                </button>
              </div>
            </div>

            {/* Grid */}
            <div>
               <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-red-400 flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> 韌性 (ATS)</h3>
              </div>
               <button onClick={() => setState(prev => ({ ...prev, hasGridATS: true }))} disabled={state.hasGridATS} className={`w-full py-3 rounded-xl transition flex items-center justify-center gap-2 font-medium border ${state.hasGridATS ? 'bg-red-900/30 border-red-500/50 text-red-400 cursor-default' : 'bg-slate-700 border-transparent text-slate-300 hover:bg-red-600 hover:text-white'}`}>
                   {state.hasGridATS ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />} 連接市電
                </button>
            </div>
            
            <div className="pt-4 border-t border-slate-700">
              <button onClick={() => {
                  setState({ solarPanels: 1, batteries: 0, hasGridATS: false, hasSmartEMS: false, hasEfficientAppliances: false, batteryLevel: 0, baseLoad: 5 });
                  setScenario('standard');
                  setWeather('sunny');
                  setAdvisorSuggestion(null);
              }} className="w-full py-2 text-slate-500 hover:text-white text-sm flex items-center justify-center gap-2">
                <RotateCcw className="w-3 h-3" /> 重置全部
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameView;