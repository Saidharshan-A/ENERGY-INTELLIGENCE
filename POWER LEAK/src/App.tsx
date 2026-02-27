/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Zap, 
  Wind, 
  Tv, 
  Laptop, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  DollarSign, 
  Leaf, 
  Activity,
  Power,
  Clock,
  Github,
  Twitter,
  Linkedin,
  History,
  ShieldAlert,
  Gauge,
  ArrowUpRight,
  Cpu
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Constants
const SIMULATION_SPEED = 1000; // 1 second real time = 1 minute simulated time
const BILL_RATE = 8; // ₹ per kWh
const CO2_FACTOR = 0.82; // kg CO2 per kWh
const USAGE_THRESHOLD = 2.5; // kWh threshold for alert

interface Device {
  id: string;
  name: string;
  power: number; // in kW
  icon: React.ReactNode;
  color: string;
}

const DEVICES: Device[] = [
  { id: 'ac', name: 'Air Conditioner', power: 1.5, icon: <Wind size={24} />, color: '#10b981' },
  { id: 'fan', name: 'Fan', power: 0.07, icon: <Zap size={24} />, color: '#3b82f6' },
  { id: 'tv', name: 'Television', power: 0.1, icon: <Tv size={24} />, color: '#8b5cf6' },
  { id: 'laptop', name: 'Laptop', power: 0.05, icon: <Laptop size={24} />, color: '#f59e0b' },
];

interface DeviceState {
  isOn: boolean;
  energy: number; // kWh
  secondsActive: number;
}

interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'warning' | 'success';
}

export default function App() {
  const [deviceStates, setDeviceStates] = useState<Record<string, DeviceState>>(
    DEVICES.reduce((acc, device) => ({
      ...acc,
      [device.id]: { isOn: false, energy: 0, secondsActive: 0 }
    }), {})
  );
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [simTime, setSimTime] = useState(new Date());
  const [particles, setParticles] = useState<Particle[]>([]);
  const logEndRef = useRef<HTMLDivElement>(null);

  // Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setSimTime(prev => new Date(prev.getTime() + 60000)); // Add 1 minute
      setDeviceStates(prev => {
        const next = { ...prev };
        DEVICES.forEach(device => {
          if (next[device.id].isOn) {
            const energyIncrement = device.power * (1 / 60);
            next[device.id] = {
              ...next[device.id],
              energy: next[device.id].energy + energyIncrement,
              secondsActive: next[device.id].secondsActive + 1
            };

            // Spawn particles occasionally
            if (Math.random() > 0.7) {
              const id = Math.random().toString(36).substr(2, 9);
              setParticles(curr => [...curr, {
                id,
                color: device.color,
                tx: (Math.random() - 0.5) * 400,
                ty: (Math.random() - 0.5) * 400
              }]);
            }
          }
        });
        return next;
      });
    }, SIMULATION_SPEED);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const addLog = (message: string, type: LogEntry['type'] = 'info') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      message,
      type
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50));
  };

  const toggleDevice = (id: string) => {
    const device = DEVICES.find(d => d.id === id);
    const newState = !deviceStates[id].isOn;
    setDeviceStates(prev => ({
      ...prev,
      [id]: { ...prev[id], isOn: newState }
    }));
    addLog(`${device?.name} turned ${newState ? 'ON' : 'OFF'}`, newState ? 'success' : 'info');
  };

  // Calculations
  const totalEnergy = useMemo(() => 
    (Object.values(deviceStates) as DeviceState[]).reduce((sum, s) => sum + s.energy, 0), 
  [deviceStates]);

  const totalBill = totalEnergy * BILL_RATE;
  const totalCO2 = totalEnergy * CO2_FACTOR;
  const efficiencyScore = Math.max(0, Math.min(100, Math.round(100 - (totalEnergy * 4))));
  const isHighUsage = totalEnergy > USAGE_THRESHOLD;

  const chartData = DEVICES.map(d => ({
    name: d.name,
    energy: parseFloat(deviceStates[d.id].energy.toFixed(3)),
    color: d.color
  }));

  const pieData = [
    { name: 'Efficiency', value: efficiencyScore, color: efficiencyScore > 70 ? '#10b981' : efficiencyScore > 40 ? '#f59e0b' : '#ef4444' },
    { name: 'Waste', value: 100 - efficiencyScore, color: '#ffffff10' }
  ];

  return (
    <div className={cn(
      "min-h-screen bg-[#020203] text-white font-sans selection:bg-emerald-500/30 overflow-x-hidden transition-colors duration-1000",
      isHighUsage && "bg-red-950/10"
    )}>
      {/* Immersive Background */}
      <div className="fixed inset-0 cyber-grid opacity-20 pointer-events-none" />
      <div className="fixed inset-0 scanline" />
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-500/10 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 blur-[150px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
        {isHighUsage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-red-500/5 blur-[100px]"
          />
        )}
        {/* Render Particles */}
        {particles.map(p => (
          <EnergyParticle 
            key={p.id} 
            {...p} 
            onComplete={() => setParticles(curr => curr.filter(x => x.id !== p.id))} 
          />
        ))}
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl border-b border-white/5 bg-black/40">
        <div className="max-w-[1600px] mx-auto px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div 
              whileHover={{ rotate: 180 }}
              className="p-2.5 bg-emerald-500 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.4)]"
            >
              <Zap className="text-black" size={24} fill="currentColor" />
            </motion.div>
            <div>
              <h1 className="text-2xl font-display font-bold tracking-tight">PowerLeak</h1>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-[0.3em] text-emerald-500 font-bold">Smart Simulator</span>
                <span className="w-1 h-1 rounded-full bg-white/20" />
                <span className="text-[10px] uppercase tracking-[0.3em] text-white/40 font-bold">v2.0 Pro</span>
              </div>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Simulated Time</span>
              <span className="text-sm font-mono font-medium text-emerald-400">
                {simTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className={cn(
              "flex items-center gap-3 px-5 py-2 rounded-2xl border text-sm font-bold transition-all duration-500",
              isHighUsage 
                ? "bg-red-500/10 border-red-500/30 text-red-400 neon-glow-red" 
                : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 neon-glow-emerald"
            )}>
              <div className={cn(
                "w-2.5 h-2.5 rounded-full animate-ping",
                isHighUsage ? "bg-red-500" : "bg-emerald-500"
              )} />
              {isHighUsage ? "CRITICAL LOAD" : "SYSTEM OPTIMAL"}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-[1600px] mx-auto px-8 py-12 relative z-10">
        {/* Hero Section */}
        <section className="mb-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-bold uppercase tracking-widest mb-6">
              <Cpu size={12} />
              AI-Driven Behavioral Modeling
            </div>
            <h2 className="text-6xl md:text-7xl font-display font-bold mb-8 leading-[1.1] tracking-tight">
              The Future of <br />
              <span className="text-emerald-500">Energy Intelligence.</span>
            </h2>
            <p className="text-white/50 text-xl max-w-xl leading-relaxed">
              Experience the next generation of household monitoring. Simulate consumption, predict costs, and minimize your carbon footprint with precision.
            </p>
            <div className="mt-10 flex items-center gap-6">
              <button className="px-8 py-4 bg-emerald-500 text-black font-bold rounded-2xl hover:bg-emerald-400 transition-all hover:scale-105 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                Start Full Audit
              </button>
              <button className="px-8 py-4 bg-white/5 border border-white/10 font-bold rounded-2xl hover:bg-white/10 transition-all">
                View Reports
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative flex justify-center"
          >
            {/* System Scan Line Overlay */}
            <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden rounded-[3rem]">
              <motion.div 
                animate={{ y: ['0%', '100%', '0%'] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                className="w-full h-1 bg-emerald-500/20 blur-sm"
              />
            </div>
            
            {/* Efficiency Gauge */}
            <div className="relative w-[350px] h-[350px]">
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                <span className="text-[10px] uppercase tracking-[0.4em] text-white/40 font-bold mb-2">Efficiency</span>
                <span className="text-7xl font-display font-bold tracking-tighter">{efficiencyScore}%</span>
                <div className={cn(
                  "mt-4 px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest",
                  efficiencyScore > 70 ? "bg-emerald-500/20 text-emerald-400" : efficiencyScore > 40 ? "bg-amber-500/20 text-amber-400" : "bg-red-500/20 text-red-400"
                )}>
                  {efficiencyScore > 70 ? "Excellent" : efficiencyScore > 40 ? "Moderate" : "Poor"}
                </div>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={130}
                    outerRadius={160}
                    startAngle={225}
                    endAngle={-45}
                    paddingAngle={0}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 rounded-full border-[20px] border-white/5 pointer-events-none" />
            </div>
          </motion.div>
        </section>

        {/* KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <KPICard 
            title="Total Consumption" 
            value={totalEnergy.toFixed(2)} 
            unit="kWh" 
            icon={<Activity className="text-emerald-400" />}
            trend="+12% vs last hour"
            delay={0.1}
          />
          <KPICard 
            title="Projected Cost" 
            value={totalBill.toFixed(2)} 
            unit="₹" 
            icon={<DollarSign className="text-blue-400" />}
            trend="On track"
            delay={0.2}
          />
          <KPICard 
            title="Carbon Impact" 
            value={totalCO2.toFixed(2)} 
            unit="kg CO2" 
            icon={<Leaf className="text-emerald-500" />}
            trend="-5% reduction"
            delay={0.3}
          />
          <KPICard 
            title="Active Load" 
            value={(Object.values(deviceStates) as DeviceState[]).filter(s => s.isOn).length} 
            unit="Devices" 
            icon={<Gauge className="text-purple-400" />}
            trend="Peak hours approaching"
            delay={0.4}
          />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Device Panel */}
          <section className="lg:col-span-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-emerald-500 rounded-full" />
                <h3 className="text-2xl font-display font-bold">Device Control Matrix</h3>
              </div>
              <div className="flex items-center gap-2 text-white/40 text-xs font-bold uppercase tracking-widest">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Sync Active
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {DEVICES.map((device, index) => (
                <DeviceCard 
                  key={device.id}
                  device={device}
                  state={deviceStates[device.id]!}
                  onToggle={() => toggleDevice(device.id)}
                  index={index}
                />
              ))}
            </div>

            {/* Usage Chart */}
            <div className="mt-12 p-8 rounded-[2rem] glass-card">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-display font-bold">Consumption Distribution</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span className="text-[10px] text-white/40 font-bold uppercase">Active</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-white/10" />
                    <span className="text-[10px] text-white/40 font-bold uppercase">Idle</span>
                  </div>
                </div>
              </div>
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      stroke="#ffffff20" 
                      fontSize={11} 
                      tickLine={false} 
                      axisLine={false}
                      dy={10}
                    />
                    <YAxis 
                      stroke="#ffffff20" 
                      fontSize={11} 
                      tickLine={false} 
                      axisLine={false}
                    />
                    <Tooltip 
                      cursor={{ fill: '#ffffff05' }}
                      contentStyle={{ 
                        backgroundColor: '#0a0a0c', 
                        border: '1px solid #ffffff10',
                        borderRadius: '16px',
                        fontSize: '12px',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                      }}
                    />
                    <Bar dataKey="energy" radius={[8, 8, 0, 0]} barSize={40}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Sidebar: Alerts & Activity Feed */}
          <aside className="lg:col-span-4 space-y-8">
            {/* Alerts */}
            <div className="space-y-4">
              <h3 className="text-xl font-display font-bold flex items-center gap-2">
                <ShieldAlert size={20} className="text-emerald-500" />
                System Alerts
              </h3>
              <AnimatePresence mode="wait">
                {isHighUsage ? (
                  <motion.div 
                    key="alert-high"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-6 rounded-3xl bg-red-500/10 border border-red-500/20 neon-glow-red"
                  >
                    <div className="flex items-center gap-4 mb-3">
                      <div className="p-2 bg-red-500/20 rounded-xl">
                        <AlertTriangle className="text-red-500" size={20} />
                      </div>
                      <h4 className="font-bold text-red-400">Critical Consumption</h4>
                    </div>
                    <p className="text-sm text-red-400/70 leading-relaxed">
                      Your current load of <span className="font-bold text-red-400">{totalEnergy.toFixed(2)} kWh</span> is exceeding safety limits. Immediate optimization required.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="alert-normal"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 neon-glow-emerald"
                  >
                    <div className="flex items-center gap-4 mb-3">
                      <div className="p-2 bg-emerald-500/20 rounded-xl">
                        <CheckCircle className="text-emerald-500" size={20} />
                      </div>
                      <h4 className="font-bold text-emerald-400">Efficiency Optimal</h4>
                    </div>
                    <p className="text-sm text-emerald-400/70 leading-relaxed">
                      System running at peak efficiency. Sustainability score is currently <span className="font-bold text-emerald-400">{efficiencyScore}%</span>.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Peak Demand Prediction */}
            <div className="p-8 rounded-[2rem] glass-card hardware-surface border-blue-500/20">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-display font-bold flex items-center gap-2">
                  <TrendingUp size={20} className="text-blue-500" />
                  Demand Forecast
                </h3>
                <div className="px-2 py-1 rounded bg-blue-500/10 text-[10px] text-blue-400 font-bold uppercase tracking-widest">Predictive AI</div>
              </div>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/40 font-medium">Next Peak Hour</span>
                  <span className="text-sm font-mono font-bold text-blue-400">19:30 - 21:00</span>
                </div>
                <div className="relative h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    animate={{ width: ['20%', '85%', '20%'] }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-y-0 left-0 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                  />
                </div>
                <p className="text-xs text-white/30 leading-relaxed italic">
                  "System predicts a 15% surge in grid demand within the next 2 hours. Consider delaying high-power tasks."
                </p>
              </div>
            </div>

            {/* Activity Feed */}
            <div className="p-8 rounded-[2rem] glass-card flex flex-col h-[600px]">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-display font-bold flex items-center gap-2">
                  <History size={20} className="text-emerald-500" />
                  Live Activity
                </h3>
                <span className="px-2 py-0.5 rounded bg-white/5 text-[10px] text-white/40 font-bold uppercase tracking-widest">Real-time</span>
              </div>
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-hide">
                <AnimatePresence initial={false}>
                  {logs.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-white/20 text-center">
                      <Activity size={40} className="mb-4 opacity-20" />
                      <p className="text-sm font-medium">Waiting for system events...</p>
                    </div>
                  )}
                  {logs.map((log) => (
                    <motion.div 
                      key={log.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex gap-4 items-start group"
                    >
                      <div className={cn(
                        "mt-1.5 w-1.5 h-1.5 rounded-full shrink-0",
                        log.type === 'success' ? 'bg-emerald-500' : log.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                      )} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-mono text-white/30">{log.timestamp}</span>
                          <span className={cn(
                            "text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded",
                            log.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' : log.type === 'warning' ? 'bg-amber-500/10 text-amber-500' : 'bg-blue-500/10 text-blue-500'
                          )}>
                            {log.type}
                          </span>
                        </div>
                        <p className="text-xs text-white/60 font-medium group-hover:text-white transition-colors">{log.message}</p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                <div ref={logEndRef} />
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-[1600px] mx-auto px-8 py-16 border-t border-white/5 mt-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-center">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
              <Zap className="text-emerald-500" size={24} />
            </div>
            <div>
              <h4 className="font-display font-bold text-lg">PowerLeak</h4>
              <p className="text-xs text-white/40 font-medium tracking-tight">Sustainable Intelligence Platform</p>
            </div>
          </div>
          
          <div className="flex justify-center">
            <div className="flex items-center gap-3 px-6 py-3 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-black font-bold text-lg">7</div>
              <div className="text-[10px] leading-tight text-white/60 uppercase font-bold tracking-wider">
                UN Sustainable <br /> Development Goal
              </div>
            </div>
          </div>
          
          <div className="flex justify-center md:justify-end gap-4">
            <SocialIcon icon={<Github size={18} />} />
            <SocialIcon icon={<Twitter size={18} />} />
            <SocialIcon icon={<Linkedin size={18} />} />
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-white/20 uppercase tracking-[0.4em] font-bold">
            © 2026 PowerLeak Simulation Engine. Built for the Future.
          </p>
          <div className="flex gap-8 text-[10px] text-white/20 uppercase tracking-[0.2em] font-bold">
            <a href="#" className="hover:text-emerald-500 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-emerald-500 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function KPICard({ title, value, unit, icon, trend, delay }: { title: string, value: string | number, unit: string, icon: React.ReactNode, trend: string, delay: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="p-8 rounded-[2rem] glass-card hardware-surface bezel-glow group hover:bg-white/[0.06] transition-all duration-500"
    >
      <div className="flex items-center justify-between mb-6">
        <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] font-mono">{title}</span>
        <div className="p-3 bg-white/5 rounded-2xl group-hover:scale-110 group-hover:bg-emerald-500/10 transition-all duration-500 relative">
          <div className="absolute inset-0 rounded-2xl bg-current opacity-0 group-hover:opacity-20 blur-md transition-opacity" />
          {icon}
        </div>
      </div>
      <div className="flex items-baseline gap-2 mb-4">
        <span className="text-4xl font-display font-bold tracking-tighter neon-text-emerald">{value}</span>
        <span className="text-sm font-bold text-white/20 uppercase tracking-widest font-mono">{unit}</span>
      </div>
      <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500/60 uppercase tracking-widest font-mono">
        <ArrowUpRight size={12} />
        {trend}
      </div>
    </motion.div>
  );
}

interface DeviceCardProps {
  device: Device;
  state: DeviceState;
  onToggle: () => void;
  index: number;
  key?: React.Key;
}

function DeviceCard({ device, state, onToggle, index }: DeviceCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.1 * index }}
      className={cn(
        "p-8 rounded-[2.5rem] border transition-all duration-700 relative overflow-hidden group bezel-glow hardware-surface",
        state.isOn 
          ? "bg-white/[0.08] border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.3)]" 
          : "bg-white/[0.02] border-white/5 opacity-60 grayscale-[0.5]"
      )}
    >
      {/* Animated Glow when ON */}
      {state.isOn && (
        <>
          <div 
            className="absolute inset-0 opacity-20 pointer-events-none blur-[60px]"
            style={{ 
              background: `radial-gradient(circle at 50% 50%, ${device.color} 0%, transparent 70%)` 
            }}
          />
          <div className="absolute top-8 right-8 w-4 h-4">
            <div className="pulse-ring" style={{ color: device.color }} />
            <div className="w-2 h-2 rounded-full bg-current absolute top-1 left-1" style={{ color: device.color }} />
          </div>
        </>
      )}

      <div className="flex items-start justify-between relative z-10">
        <div className="flex items-center gap-5">
          <div className={cn(
            "p-4 rounded-2xl transition-all duration-500 shadow-lg relative",
            state.isOn ? "bg-white text-black scale-110" : "bg-white/5 text-white/40"
          )}>
            {state.isOn && (
              <motion.div 
                layoutId={`glow-${device.id}`}
                className="absolute inset-0 bg-current blur-lg opacity-40 rounded-2xl"
              />
            )}
            <div className="relative z-10">{device.icon}</div>
          </div>
          <div>
            <h4 className="font-display font-bold text-xl tracking-tight">{device.name}</h4>
            <div className="flex items-center gap-2 text-[10px] text-white/40 font-bold uppercase tracking-widest mt-1 font-mono">
              <Zap size={12} className="text-emerald-500" />
              {device.power} kW Load
            </div>
          </div>
        </div>

        <button 
          onClick={onToggle}
          className={cn(
            "w-14 h-7 rounded-full relative transition-all duration-500 p-1",
            state.isOn ? "bg-emerald-500 neon-glow-emerald" : "bg-white/10"
          )}
        >
          <motion.div 
            animate={{ x: state.isOn ? 28 : 0 }}
            className="w-5 h-5 rounded-full bg-white shadow-xl"
          />
        </button>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-8 relative z-10">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[10px] text-white/30 uppercase font-bold tracking-[0.2em] font-mono">
            <Clock size={12} />
            Active Time
          </div>
          <div className="text-lg font-mono font-medium tracking-tighter">
            {formatTime(state.secondsActive)}
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[10px] text-white/30 uppercase font-bold tracking-[0.2em] font-mono">
            <Activity size={12} />
            Consumption
          </div>
          <div className="text-lg font-mono font-medium tracking-tighter neon-text-emerald">
            {state.energy.toFixed(3)} <span className="text-xs text-white/20">kWh</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-8 h-1.5 w-full bg-white/5 rounded-full overflow-hidden relative z-10">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: state.isOn ? '100%' : '0%' }}
          transition={{ duration: 2, repeat: Infinity }}
          className="h-full bg-emerald-500/40"
        />
      </div>
    </motion.div>
  );
}

function formatTime(seconds: number) {
  const hours = Math.floor(seconds / 60);
  const mins = seconds % 60;
  return `${hours}h ${mins}m`;
}

function SocialIcon({ icon }: { icon: React.ReactNode }) {
  return (
    <motion.div 
      whileHover={{ y: -5, backgroundColor: 'rgba(255,255,255,0.1)' }}
      className="w-12 h-12 rounded-2xl border border-white/10 flex items-center justify-center cursor-pointer transition-all text-white/40 hover:text-white hover:border-white/20"
    >
      {icon}
    </motion.div>
  );
}

interface Particle {
  id: string;
  color: string;
  tx: number;
  ty: number;
}

function EnergyParticle({ color, tx, ty, onComplete }: Particle & { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div 
      className="energy-particle"
      style={{ 
        backgroundColor: color,
        boxShadow: `0 0 10px ${color}`,
        '--tx': `${tx}px`,
        '--ty': `${ty}px`
      } as React.CSSProperties}
    />
  );
}

