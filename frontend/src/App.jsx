import { useState, useEffect, useRef } from 'react'
import './index.css'

function App() {
  const [track, setTrack] = useState('monza');
  const [raceState, setRaceState] = useState(null);
  const [chatLog, setChatLog] = useState([
    { sender: 'System', msg: 'Welcome to RaceMind AI. Connected to Granite.' }
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const canvasRef = useRef(null);

  // Fetch state loop
  useEffect(() => {
    const fetchState = async () => {
      try {
        const res = await fetch('http://localhost:3001/api/state');
        const data = await res.json();
        setRaceState(data);
      } catch (err) {
        console.error(err);
      }
    };
    
    fetchState();
    const interval = setInterval(fetchState, 200);
    return () => clearInterval(interval);
  }, []);

  // Draw Canvas
  useEffect(() => {
    if (!canvasRef.current || !raceState) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear
    ctx.fillStyle = '#222222';
    ctx.fillRect(0, 0, width, height);

    // Draw Track (Simple Oval for now)
    ctx.strokeStyle = '#555555';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.ellipse(width/2, height/2, width/2 - 50, height/2 - 50, 0, 0, 2 * Math.PI);
    ctx.stroke();

    // Draw Start/Finish Line
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(width/2, 50 - 10);
    ctx.lineTo(width/2, 50 + 10);
    ctx.stroke();

    // Draw Cars
    raceState.cars.forEach((car, index) => {
      const angle = (car.trackPosition / 100) * 2 * Math.PI - Math.PI / 2; // Start at top
      const rx = width/2 - 50;
      const ry = height/2 - 50;
      const x = width/2 + rx * Math.cos(angle);
      const y = height/2 + ry * Math.sin(angle);

      // Colors based on team
      const colors = {
        'Red Bull': '#0600ef',
        'Mercedes': '#00d2be',
        'Ferrari': '#dc0000',
        'McLaren': '#ff8700',
        'Aston Martin': '#006f62'
      };

      ctx.fillStyle = colors[car.team] || '#FFFFFF';
      ctx.fillRect(x - 6, y - 6, 12, 12);
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '8px "Press Start 2P"';
      ctx.fillText(car.id, x + 8, y + 4);
    });
  }, [raceState]);

  const startRace = async () => {
    await fetch('http://localhost:3001/api/start', { method: 'POST' });
  };
  const pauseRace = async () => {
    await fetch('http://localhost:3001/api/pause', { method: 'POST' });
  };
  const resetRace = async () => {
    await fetch('http://localhost:3001/api/reset', { method: 'POST' });
  };

  const askEngineer = async () => {
    if (!inputMsg) return;
    setChatLog(prev => [...prev, { sender: 'User', msg: inputMsg }]);
    setInputMsg('');
    
    try {
      // Get analysis for P1 just as an example
      const p1Car = raceState.cars.find(c => c.position === 1);
      if (p1Car) {
        const res = await fetch(`http://localhost:3001/api/agent/${p1Car.id}`);
        const data = await res.json();
        setChatLog(prev => [...prev, { sender: 'Granite', msg: data.report }]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-retro-bg text-retro-text p-4 font-pixel flex flex-col">
      <header className="flex justify-between items-center pixel-border bg-retro-panel p-4 mb-4">
        <h1 className="text-2xl text-retro-red tracking-widest uppercase">RaceMind AI</h1>
        <div className="flex gap-4 items-center">
          <button onClick={startRace} className="bg-retro-green text-black px-2 py-1 text-xs hover:bg-green-400">START</button>
          <button onClick={pauseRace} className="bg-retro-yellow text-black px-2 py-1 text-xs hover:bg-yellow-400">PAUSE</button>
          <button onClick={resetRace} className="bg-retro-red text-white px-2 py-1 text-xs hover:bg-red-400">RESET</button>
          
          <label className="text-sm ml-4">Track:</label>
          <select 
            value={track} 
            onChange={(e) => setTrack(e.target.value)}
            className="bg-black text-retro-green border-2 border-retro-green p-2 outline-none uppercase text-xs"
          >
            <option value="monza">Monza</option>
            <option value="silverstone">Silverstone</option>
            <option value="monaco">Monaco</option>
            <option value="spa">Spa</option>
          </select>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-grow">
        {/* Left Column: Digital Twin & Telemetry */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="pixel-border bg-retro-panel flex-grow relative overflow-hidden flex items-center justify-center min-h-[400px]">
            <div className="absolute top-2 left-2 text-retro-yellow text-xs z-10 bg-black p-1">DIGITAL TWIN SIMULATOR</div>
            <canvas 
              ref={canvasRef} 
              width={800} 
              height={400} 
              className="max-w-full h-auto"
            />
          </div>
          
          <div className="pixel-border bg-retro-panel p-4 h-48 overflow-y-auto">
            <h2 className="text-retro-blue text-sm mb-4">TELEMETRY DATA</h2>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="bg-black p-2 border border-retro-blue">
                <span className="text-gray-400">LAP:</span> {raceState ? `${raceState.currentLap}/${raceState.totalLaps}` : '-'}
              </div>
              <div className="bg-black p-2 border border-retro-blue">
                <span className="text-gray-400">WEATHER:</span> {raceState ? raceState.weather : '-'}
              </div>
              <div className="bg-black p-2 border border-retro-blue">
                <span className="text-gray-400">TEMP:</span> {raceState ? raceState.trackTemp : '-'}C
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              {raceState?.cars.map(car => (
                <div key={car.id} className="bg-black p-2 border border-gray-600 text-xs flex justify-between">
                  <span>P{car.position} - {car.id} ({car.team})</span>
                  <span className="text-gray-400">Compound: {car.tireCompound} | Wear: {Math.round(car.tireWear)}% | Pits: {car.pitStops}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Engineer Chat */}
        <div className="pixel-border bg-retro-panel flex flex-col">
          <div className="bg-retro-green text-black p-2 text-sm text-center">
            CHIEF RACE ENGINEER (GRANITE)
          </div>
          <div className="flex-grow p-4 overflow-y-auto flex flex-col gap-4 text-xs">
            {chatLog.map((log, i) => (
              <div key={i} className={`bg-black border ${log.sender === 'User' ? 'border-gray-500' : 'border-retro-green'} p-3 whitespace-pre-wrap`}>
                <span className={log.sender === 'User' ? 'text-gray-400' : 'text-retro-green'}>[{log.sender.toUpperCase()}]:</span> {log.msg}
              </div>
            ))}
          </div>
          <div className="p-2 border-t-2 border-gray-600 flex gap-2">
            <input 
              type="text" 
              placeholder="Ask engineer..." 
              value={inputMsg}
              onChange={e => setInputMsg(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && askEngineer()}
              className="flex-grow bg-black text-retro-text p-2 outline-none border border-gray-600 text-xs"
            />
            <button 
              onClick={askEngineer}
              className="bg-retro-green text-black px-4 py-2 hover:bg-green-400 text-xs"
            >
              SEND
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
