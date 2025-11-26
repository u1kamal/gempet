import React, { useState, useEffect, useRef } from 'react';
import { ActivityLevel, AgeGroup, PetProfile, FeedingRecommendation, ChatMessage, FeedHistoryItem } from './types';
import { devices, pets } from './services/api';
import { Navbar } from './components/Navbar';
import { 
  Send, 
  Zap, 
  TrendingUp, 
  MessageCircle, 
  Utensils 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

// --- Sub-Components ---

const DeviceDashboard = ({ deviceId, onChatClick }: { deviceId: string, onChatClick: (id: string) => void }) => {
  const [weight, setWeight] = useState(0);
  const [feeding, setFeeding] = useState(false);
  const [history, setHistory] = useState<FeedHistoryItem[]>([]);
  const [customGrams, setCustomGrams] = useState<string>('');
  
  // Polling for telemetry and history
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [histRes, telRes] = await Promise.all([
          devices.history(deviceId),
          devices.telemetry(deviceId)
        ]);
        setHistory(histRes.data);
        if (telRes.data.weight) setWeight(telRes.data.weight);
      } catch (e) {
        // Silent fail for polling
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [deviceId]);

  const handleFeed = async (grams: number) => {
    setFeeding(true);
    try {
      await devices.trigger(deviceId, grams);
      alert(`Dispensing ${grams}g...`);
    } catch (e) {
      alert("Failed to trigger feed");
    } finally {
      setFeeding(false);
    }
  };

  // Simulated MJPEG stream URL (replace IP in real deployment)
  const streamUrl = "https://picsum.photos/640/480?random=1"; 

  return (
    <div className="space-y-6">
      {/* Live Feed & Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-black rounded-xl overflow-hidden shadow-lg relative aspect-video flex items-center justify-center">
          <img src={streamUrl} alt="Live Feed" className="w-full h-full object-cover" />
          <div className="absolute top-4 left-4 bg-red-600 text-white text-xs px-2 py-1 rounded animate-pulse flex items-center gap-1">
             <div className="w-2 h-2 bg-white rounded-full"></div> LIVE
          </div>
          <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full backdrop-blur-sm">
            Bowl: {weight}g
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col justify-between">
          <div>
             <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
               <Utensils className="text-indigo-500" /> Manual Feed
             </h2>
             <div className="grid grid-cols-2 gap-3 mb-4">
                {[50, 100, 150, 200].map(g => (
                  <button 
                    key={g}
                    disabled={feeding}
                    onClick={() => handleFeed(g)}
                    className="py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg border border-indigo-200 transition"
                  >
                    {g}g
                  </button>
                ))}
             </div>
             <div className="flex gap-2">
               <input 
                 type="number" 
                 placeholder="Custom g" 
                 value={customGrams}
                 onChange={(e) => setCustomGrams(e.target.value)}
                 className="flex-1 border p-2 rounded-lg"
               />
               <button 
                 onClick={() => handleFeed(parseInt(customGrams))}
                 disabled={!customGrams || feeding}
                 className="bg-indigo-600 text-white px-4 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
               >
                 Feed
               </button>
             </div>
          </div>
          
          <button 
            onClick={() => onChatClick(deviceId)}
            className="mt-6 w-full py-3 bg-emerald-500 text-white rounded-xl shadow-md hover:bg-emerald-600 transition flex items-center justify-center gap-2"
          >
            <MessageCircle size={20} /> AI Nutrition Chat
          </button>
        </div>
      </div>

      {/* History Chart */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <TrendingUp size={20} className="text-indigo-500"/> Feeding History
        </h3>
        <div className="h-64">
           <ResponsiveContainer width="100%" height="100%">
             <BarChart data={history.slice(-10)}>
               <XAxis dataKey="timestamp" tickFormatter={(t) => new Date(t).toLocaleTimeString()} />
               <YAxis />
               <Tooltip labelFormatter={(t) => new Date(t).toLocaleString()} />
               <Bar dataKey="grams" fill="#6366f1" radius={[4, 4, 0, 0]} />
             </BarChart>
           </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const NutritionChat = ({ deviceId, onBack }: { deviceId: string, onBack: () => void }) => {
  const [profile, setProfile] = useState<PetProfile>({
    name: 'Buddy',
    weight_kg: 10,
    age_group: AgeGroup.ADULT,
    activity_level: ActivityLevel.NORMAL,
    device_id: deviceId
  });
  const [recommendation, setRecommendation] = useState<FeedingRecommendation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // In a real app we might fetch existing profile here
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getRecommendation = async () => {
    setLoading(true);
    try {
      await pets.create(profile);
      const res = await pets.recommend(profile.name); 
      setRecommendation(res.data);
      setMessages(prev => [...prev, { role: 'model', text: res.data.reasoning }]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    
    try {
      const res = await pets.chat(profile.name, userMsg);
      setMessages(prev => [...prev, { role: 'model', text: res.data.response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', text: "Sorry, I couldn't process that." }]);
    }
  };

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col md:flex-row gap-4">
      {/* Sidebar: Profile & Stats */}
      <div className="w-full md:w-1/3 bg-white p-4 rounded-xl shadow-lg overflow-y-auto">
         <button onClick={onBack} className="mb-4 text-gray-500 hover:text-gray-900">&larr; Back to Dashboard</button>
         <h2 className="text-xl font-bold mb-4 text-indigo-700">Pet Profile</h2>
         <div className="space-y-3">
           <div>
             <label className="text-xs font-bold text-gray-500">NAME</label>
             <input className="w-full border p-2 rounded" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} />
           </div>
           <div>
             <label className="text-xs font-bold text-gray-500">WEIGHT (KG)</label>
             <input type="number" className="w-full border p-2 rounded" value={profile.weight_kg} onChange={e => setProfile({...profile, weight_kg: Number(e.target.value)})} />
           </div>
           <div>
             <label className="text-xs font-bold text-gray-500">AGE GROUP</label>
             <select className="w-full border p-2 rounded" value={profile.age_group} onChange={e => setProfile({...profile, age_group: e.target.value as AgeGroup})}>
               {Object.values(AgeGroup).map(v => <option key={v} value={v}>{v}</option>)}
             </select>
           </div>
           <div>
             <label className="text-xs font-bold text-gray-500">ACTIVITY</label>
             <select className="w-full border p-2 rounded" value={profile.activity_level} onChange={e => setProfile({...profile, activity_level: e.target.value as ActivityLevel})}>
               {Object.values(ActivityLevel).map(v => <option key={v} value={v}>{v}</option>)}
             </select>
           </div>
           <button 
             onClick={getRecommendation}
             className="w-full bg-indigo-600 text-white py-2 rounded shadow hover:bg-indigo-700 transition"
             disabled={loading}
           >
             {loading ? 'Analyzing...' : 'Update & Get Plan'}
           </button>
         </div>

         {recommendation && (
           <div className="mt-6 bg-emerald-50 border border-emerald-200 p-4 rounded-lg">
             <h3 className="font-bold text-emerald-800 mb-2">Recommended Plan</h3>
             <div className="flex justify-between border-b border-emerald-200 pb-2 mb-2">
               <span>Daily Total:</span>
               <span className="font-bold">{recommendation.daily_grams}g</span>
             </div>
             <div className="flex justify-between border-b border-emerald-200 pb-2 mb-2">
               <span>Per Meal:</span>
               <span className="font-bold">{recommendation.grams_per_meal}g</span>
             </div>
             <div className="flex justify-between">
               <span>Meals/Day:</span>
               <span className="font-bold">{recommendation.meals_per_day}</span>
             </div>
           </div>
         )}
      </div>

      {/* Chat Area */}
      <div className="flex-1 bg-white rounded-xl shadow-lg flex flex-col overflow-hidden">
        <div className="bg-gray-50 p-4 border-b">
          <h3 className="font-bold text-gray-700 flex items-center gap-2">
            <Zap size={18} className="text-yellow-500"/> AI Nutrition Assistant
          </h3>
        </div>
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50">
          {messages.length === 0 && (
             <div className="text-center text-gray-400 mt-10">
               <p>Ask me anything about {profile.name}'s diet!</p>
             </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-lg text-sm ${
                m.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white border shadow-sm rounded-bl-none'
              }`}>
                {m.text}
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
        <div className="p-4 bg-white border-t flex gap-2">
          <input 
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:border-indigo-500"
            placeholder="Ask a question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          />
          <button onClick={sendMessage} className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700">
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [view, setView] = useState<'dashboard' | 'chat'>('dashboard');
  const [activeDeviceId, setActiveDeviceId] = useState<string>('APF-TEST-001');

  return (
    <div className="min-h-screen bg-gray-100 pb-10">
      <Navbar 
        currentPage={view}
        onNavigate={setView}
      />
      <div className="container mx-auto px-4 py-6">
        {view === 'dashboard' ? (
          <DeviceDashboard 
            deviceId={activeDeviceId} 
            onChatClick={(id) => { setActiveDeviceId(id); setView('chat'); }} 
          />
        ) : (
          <NutritionChat 
            deviceId={activeDeviceId} 
            onBack={() => setView('dashboard')} 
          />
        )}
      </div>
    </div>
  );
}