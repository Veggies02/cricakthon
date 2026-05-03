import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSquadStore } from '../store/useSquadStore';
import { generateTeamAnalysis, askAICoach } from '../services/aiService';

// Typewriter Effect Component
const TypewriterText = ({ text }) => {
    const [displayedText, setDisplayedText] = useState('');
    
    useEffect(() => {
        let i = 0;
        setDisplayedText('');
        const timer = setInterval(() => {
            if (i < text.length) {
                setDisplayedText(prev => prev + text.charAt(i));
                i++;
            } else {
                clearInterval(timer);
            }
        }, 15);
        return () => clearInterval(timer);
    }, [text]);

    return <span>{displayedText}</span>;
};

const AICoach = () => {
    const { draftedPlayers, budget } = useSquadStore();
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisData, setAnalysisData] = useState(null);
    const [chatHistory, setChatHistory] = useState([
        { id: 1, sender: 'ai', text: "Hello! I'm your AI Strategy Coach. I've analyzed 10,000+ match simulations. Ask me about your team balance, player matchups, or budget strategy." }
    ]);
    const [chatInput, setChatInput] = useState('');
    const [isChatLoading, setIsChatLoading] = useState(false);
    const chatEndRef = useRef(null);

    // Auto-scroll chat
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistory, isChatLoading]);

    const handleAnalyze = async () => {
        setIsAnalyzing(true);
        try {
            const data = await generateTeamAnalysis(draftedPlayers, budget);
            setAnalysisData(data);
        } catch (error) {
            console.error("Analysis failed:", error);
            // Fallback for errors
            setAnalysisData({
                verdict: "ANALYSIS ERROR",
                strength: { title: "API Issue", description: "Could not connect to AI Engine." },
                flaw: { title: "API Issue", description: "Ensure API key is configured." },
                xfactor: { title: "Unknown", description: "Please try again later." },
                trade: { reasoning: "Error connecting to server.", outPlayerName: "None", inPlayerName: "None", impact: "+0% Win Chance" }
            });
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleSendMessage = async (e) => {
        if (e) e.preventDefault();
        if (!chatInput.trim() || isChatLoading) return;

        const userMsg = { id: Date.now(), sender: 'user', text: chatInput };
        setChatHistory(prev => [...prev, userMsg]);
        setChatInput('');
        setIsChatLoading(true);

        try {
            const response = await askAICoach(chatHistory, chatInput, draftedPlayers);
            setChatHistory(prev => [...prev, { id: Date.now(), sender: 'ai', text: response }]);
        } catch (error) {
            setChatHistory(prev => [...prev, { id: Date.now(), sender: 'ai', text: "System Error: Neural link to AI Coach disconnected. Check your API settings." }]);
        } finally {
            setIsChatLoading(false);
        }
    };

    const handleQuickAction = (text) => {
        setChatInput(text);
        // We defer sending slightly to allow input state to update, or just send directly
        setTimeout(() => document.getElementById('send-btn')?.click(), 50);
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 md:p-8 max-w-6xl mx-auto space-y-8 h-full overflow-y-auto pb-24 lg:pb-8 relative"
        >
            {/* Background Ambient Glows */}
            <div className="fixed top-20 left-20 w-96 h-96 bg-red-500/10 rounded-full blur-[100px] pointer-events-none z-0"></div>
            <div className="fixed bottom-20 right-20 w-[500px] h-[500px] bg-slate-400/10 rounded-full blur-[120px] pointer-events-none z-0"></div>

            {/* Verdict Section */}
            <section className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-l-4 border-red-600 pl-4 md:pl-8 py-4 bg-white/40 backdrop-blur-md shadow-sm rounded-r-2xl border-y border-r border-white/60">
                <div>
                    <span className="font-label-red text-red-600 tracking-widest uppercase mb-1 block text-sm font-bold flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                        Season Analysis Outlook
                    </span>
                    <h1 className="font-display-xl text-3xl md:text-5xl text-on-surface uppercase italic drop-shadow-sm">
                        {isAnalyzing ? "Processing..." : (analysisData?.verdict || "AWAITING DATA")}
                    </h1>
                </div>
                <motion.button 
                    whileHover={{ scale: 1.05, boxShadow: "0px 10px 20px rgba(220, 38, 38, 0.2)" }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white px-8 py-3 rounded-full shadow-lg hover:shadow-xl transition-all group disabled:opacity-70"
                >
                    {isAnalyzing ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                        <span className="material-symbols-outlined text-white text-lg">memory</span>
                    )}
                    <span className="font-bold uppercase text-sm tracking-wider">
                        {isAnalyzing ? "Analyzing Core..." : (analysisData ? "Re-Analyze Pool" : "Run Deep Analysis")}
                    </span>
                </motion.button>
            </section>

            {/* Bento Grid Tactical Breakdown */}
            <AnimatePresence mode="wait">
                {analysisData && !isAnalyzing ? (
                    <motion.section 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10"
                    >
                        {/* Strengths */}
                        <motion.div whileHover={{ y: -5, scale: 1.02 }} className="bg-white/60 backdrop-blur-lg border border-white/80 p-6 rounded-2xl flex flex-col gap-4 shadow-xl shadow-slate-200/50 relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-green-600"></div>
                            <div className="flex items-center gap-2 text-green-600">
                                <span className="material-symbols-outlined">trending_up</span>
                                <h3 className="font-headline-md text-xl uppercase tracking-wide">Strengths</h3>
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 p-3 bg-green-50/80 rounded-xl border-l-4 border-green-500">
                                    <span className="text-xs font-black text-green-700 bg-green-200/50 px-2 py-1 rounded">TOP 1</span>
                                    <p className="text-sm font-bold text-slate-800">{analysisData.strength.title}</p>
                                </div>
                                <p className="text-sm text-slate-600 leading-relaxed font-medium">{analysisData.strength.description}</p>
                            </div>
                        </motion.div>

                        {/* Critical Flaws */}
                        <motion.div whileHover={{ y: -5, scale: 1.02 }} className="bg-white/60 backdrop-blur-lg border border-white/80 p-6 rounded-2xl flex flex-col gap-4 shadow-xl shadow-red-200/50 relative overflow-hidden group">
                            <div className="absolute -inset-1 bg-red-500/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-red-700"></div>
                            <div className="flex items-center gap-2 text-red-600 relative z-10">
                                <span className="material-symbols-outlined animate-pulse">warning</span>
                                <h3 className="font-headline-md text-xl uppercase tracking-wide">Critical Flaws</h3>
                            </div>
                            <div className="space-y-3 relative z-10">
                                <div className="flex items-center gap-3 p-3 bg-red-50/80 rounded-xl border-l-4 border-red-500">
                                    <span className="text-xs font-black text-red-700 bg-red-200/50 px-2 py-1 rounded">ALERT</span>
                                    <p className="text-sm font-bold text-slate-800">{analysisData.flaw.title}</p>
                                </div>
                                <p className="text-sm text-slate-600 leading-relaxed font-medium">{analysisData.flaw.description}</p>
                            </div>
                        </motion.div>

                        {/* X-Factor */}
                        <motion.div whileHover={{ y: -5, scale: 1.02 }} className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-2xl flex flex-col gap-4 shadow-xl relative overflow-hidden group border border-slate-700">
                            <div className="absolute -right-10 -top-10 w-32 h-32 bg-purple-500/30 blur-3xl group-hover:bg-purple-500/50 transition-colors duration-500 rounded-full"></div>
                            <div className="flex items-center gap-2 text-purple-400 relative z-10">
                                <span className="material-symbols-outlined text-yellow-400">auto_awesome</span>
                                <h3 className="font-headline-md text-xl uppercase tracking-wide text-white">X-Factor</h3>
                            </div>
                            <div className="space-y-3 relative z-10">
                                <div className="flex items-center gap-3 p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                                    <span className="text-xs font-black text-yellow-400 bg-yellow-400/20 px-2 py-1 rounded shadow-[0_0_10px_rgba(250,204,21,0.3)]">HIDDEN</span>
                                    <p className="text-sm font-bold text-white">{analysisData.xfactor.title}</p>
                                </div>
                                <p className="text-sm text-slate-300 leading-relaxed">{analysisData.xfactor.description}</p>
                            </div>
                        </motion.div>
                    </motion.section>
                ) : !isAnalyzing ? (
                    <motion.div className="flex flex-col items-center justify-center p-12 bg-white/40 border border-white/60 rounded-2xl border-dashed relative z-10 backdrop-blur-sm">
                        <span className="material-symbols-outlined text-6xl text-slate-300 mb-4">query_stats</span>
                        <h3 className="text-xl font-bold text-slate-500">No Analysis Data Available</h3>
                        <p className="text-slate-400 mt-2">Draft players and run the deep analysis engine to evaluate your squad.</p>
                    </motion.div>
                ) : null}
            </AnimatePresence>

            {/* Suggested Trade Box */}
            <AnimatePresence>
                {analysisData && !isAnalyzing && analysisData.trade && analysisData.trade.outPlayerName !== 'None' && (
                    <motion.section 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white/70 backdrop-blur-xl p-6 md:p-10 rounded-2xl border-l-8 border-red-600 shadow-2xl relative overflow-hidden group z-10"
                    >
                        <div className="absolute right-0 top-0 h-full w-1/2 md:w-1/3 opacity-[0.03] pointer-events-none group-hover:opacity-[0.05] transition-opacity duration-1000">
                            <img alt="Stadium" className="h-full w-full object-cover" src="/assets/stadium-bg.jpg" />
                        </div>
                        <div className="relative z-10 space-y-8">
                            <div className="flex items-center gap-3">
                                <div className="bg-red-100 p-2 rounded-xl text-red-600">
                                    <span className="material-symbols-outlined text-3xl">swap_horizontal_circle</span>
                                </div>
                                <h2 className="font-headline-lg text-2xl md:text-3xl text-slate-800 uppercase tracking-tight">Recommended Trade</h2>
                            </div>
                            
                            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                                <div className="lg:col-span-3 space-y-6">
                                    <p className="text-lg text-slate-600 font-medium leading-relaxed">{analysisData.trade.reasoning}</p>
                                    
                                    <div className="flex flex-col md:flex-row items-center gap-4 p-5 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-2xl shadow-sm">
                                        <div className="flex flex-col items-center flex-1 w-full p-4 bg-white rounded-xl border border-red-100 shadow-[0_4px_20px_rgba(220,38,38,0.05)]">
                                            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-2 border-2 border-slate-200">
                                                <span className="material-symbols-outlined text-slate-400 text-3xl">person_remove</span>
                                            </div>
                                            <span className="text-xs font-black tracking-widest text-slate-400 mb-1 uppercase">Out</span>
                                            <h4 className="font-bold text-xl text-slate-800 text-center">{analysisData.trade.outPlayerName}</h4>
                                        </div>
                                        
                                        <div className="bg-slate-100 p-3 rounded-full flex items-center justify-center">
                                            <motion.span 
                                                animate={{ x: [0, 8, 0] }}
                                                transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                                                className="material-symbols-outlined text-slate-400 text-3xl"
                                            >
                                                trending_flat
                                            </motion.span>
                                        </div>
                                        
                                        <div className="flex flex-col items-center flex-1 w-full p-4 bg-white rounded-xl border border-green-100 shadow-[0_4px_20px_rgba(34,197,94,0.05)] relative overflow-hidden">
                                            <div className="absolute inset-0 bg-green-50/50"></div>
                                            <div className="relative z-10 flex flex-col items-center">
                                                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-2 border-2 border-green-200">
                                                    <span className="material-symbols-outlined text-green-600 text-3xl">person_add</span>
                                                </div>
                                                <span className="text-xs font-black tracking-widest text-green-600 mb-1 uppercase">Target</span>
                                                <h4 className="font-bold text-xl text-slate-800 text-center">{analysisData.trade.inPlayerName}</h4>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="lg:col-span-2 flex flex-col justify-center gap-6">
                                    <div className="bg-gradient-to-br from-red-50 to-white p-6 rounded-2xl border border-red-100 shadow-sm relative overflow-hidden">
                                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-red-100 rounded-full blur-2xl"></div>
                                        <div className="flex justify-between items-end mb-4 relative z-10">
                                            <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Projected Impact</span>
                                            <span className="text-2xl font-black text-red-600 drop-shadow-sm">{analysisData.trade.impact}</span>
                                        </div>
                                        <div className="w-full bg-slate-200/80 h-3 rounded-full overflow-hidden shadow-inner relative z-10">
                                            <motion.div 
                                                initial={{ width: 0 }}
                                                whileInView={{ width: '78%' }}
                                                viewport={{ once: true }}
                                                transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                                                className="bg-gradient-to-r from-red-500 to-red-600 h-full relative"
                                            >
                                                <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]"></div>
                                            </motion.div>
                                        </div>
                                    </div>
                                    <motion.button 
                                        whileHover={{ scale: 1.02, boxShadow: "0px 10px 20px rgba(220, 38, 38, 0.15)" }}
                                        whileTap={{ scale: 0.98 }}
                                        className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg flex justify-center items-center gap-2"
                                    >
                                        <span>Proceed to Draft</span>
                                        <span className="material-symbols-outlined text-sm">arrow_forward</span>
                                    </motion.button>
                                </div>
                            </div>
                        </div>
                    </motion.section>
                )}
            </AnimatePresence>

            {/* Ask the Coach Chat UI */}
            <section className="bg-white/80 backdrop-blur-xl p-4 md:p-6 rounded-3xl shadow-2xl shadow-slate-200/50 border border-white relative z-10 flex flex-col h-[600px] overflow-hidden">
                <div className="flex items-center gap-4 px-2 md:px-4 border-b border-slate-100 pb-4 shrink-0">
                    <div className="relative">
                        <div className="absolute inset-0 bg-red-500 blur-md opacity-50 rounded-full animate-pulse"></div>
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shadow-lg relative z-10 border-2 border-white">
                            <span className="material-symbols-outlined text-white">smart_toy</span>
                            <span className="absolute -bottom-0 -right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></span>
                        </div>
                    </div>
                    <div>
                        <h3 className="font-headline-md text-xl text-slate-800">Coach's Terminal</h3>
                        <p className="text-xs font-bold text-red-600 tracking-wider uppercase">Live Neural Link Active</p>
                    </div>
                </div>
                
                <div className="flex-1 overflow-y-auto px-2 md:px-4 py-6 flex flex-col gap-6 custom-scrollbar">
                    {chatHistory.map((msg, idx) => (
                        <motion.div 
                            key={msg.id}
                            initial={{ opacity: 0, y: 10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.3 }}
                            className={`flex flex-col gap-1 max-w-[85%] ${msg.sender === 'user' ? 'self-end items-end' : 'self-start items-start'}`}
                        >
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">
                                {msg.sender === 'user' ? 'You' : 'AI Coach'}
                            </span>
                            <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                                msg.sender === 'user' 
                                ? 'bg-slate-900 text-white rounded-tr-sm' 
                                : 'bg-white border border-slate-100 text-slate-700 rounded-tl-sm'
                            }`}>
                                {msg.sender === 'ai' && idx === chatHistory.length - 1 ? (
                                    <TypewriterText text={msg.text} />
                                ) : (
                                    <span>{msg.text}</span>
                                )}
                            </div>
                        </motion.div>
                    ))}
                    {isChatLoading && (
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            className="self-start flex gap-2 items-center bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-sm shadow-sm"
                        >
                            <div className="flex gap-1.5">
                                <span className="w-2 h-2 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                                <span className="w-2 h-2 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                                <span className="w-2 h-2 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                            </div>
                        </motion.div>
                    )}
                    <div ref={chatEndRef} />
                </div>
                
                <div className="shrink-0 pt-4 flex flex-col gap-3">
                    <div className="flex gap-2 px-2 overflow-x-auto whitespace-nowrap scrollbar-hide pb-2 mask-linear-fade">
                        {["Best death bowlers?", "Spin utility check", "Budget picks under 2Cr", "Rate my captain choice"].map(q => (
                            <button 
                                key={q}
                                onClick={() => handleQuickAction(q)}
                                className="text-xs font-bold bg-white border border-slate-200 px-4 py-2 rounded-full hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all shadow-sm shrink-0"
                            >
                                {q}
                            </button>
                        ))}
                    </div>
                    <form onSubmit={handleSendMessage} className="relative flex items-center gap-2">
                        <input 
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 rounded-2xl px-6 py-4 text-sm shadow-inner transition-all outline-none text-slate-700" 
                            placeholder="Ask about team balance, player stats, or match-ups..." 
                            type="text" 
                        />
                        <motion.button 
                            id="send-btn"
                            type="submit"
                            disabled={isChatLoading || !chatInput.trim()}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="absolute right-2 p-3 bg-red-600 text-white rounded-xl flex items-center justify-center hover:bg-red-700 transition-all shadow-md disabled:opacity-50 disabled:hover:scale-100"
                        >
                            <span className="material-symbols-outlined text-lg">send</span>
                        </motion.button>
                    </form>
                </div>
            </section>
        </motion.div>
    );
};

export default AICoach;
