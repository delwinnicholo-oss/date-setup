import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Floating hearts canvas ──────────────────────────────────────────────────
function FloatingHeartsCanvas({ burst = false }) {
  const canvasRef = useRef(null);
  const hearts = useRef([]);
  const animRef = useRef(null);

  const spawnHeart = useCallback((canvas, isBurst = false) => {
    const emojis = ["❤️", "🩷", "✨", "💕", "💗", "🌸"];
    return {
      x: isBurst ? Math.random() * canvas.width : Math.random() * canvas.width,
      y: isBurst ? canvas.height * 0.6 : canvas.height + 20,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      size: isBurst ? 18 + Math.random() * 28 : 14 + Math.random() * 22,
      speed: isBurst ? 2 + Math.random() * 5 : 0.4 + Math.random() * 0.8,
      drift: (Math.random() - 0.5) * (isBurst ? 6 : 1.2),
      opacity: isBurst ? 0.95 : 0.55 + Math.random() * 0.4,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 3,
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Seed ambient hearts
    for (let i = 0; i < 18; i++) {
      const h = spawnHeart(canvas);
      h.y = Math.random() * canvas.height;
      hearts.current.push(h);
    }

    // Burst hearts
    if (burst) {
      for (let i = 0; i < 60; i++) {
        hearts.current.push(spawnHeart(canvas, true));
      }
    }

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      hearts.current.forEach((h) => {
        ctx.save();
        ctx.globalAlpha = h.opacity;
        ctx.font = `${h.size}px serif`;
        ctx.translate(h.x, h.y);
        ctx.rotate((h.rotation * Math.PI) / 180);
        ctx.fillText(h.emoji, -h.size / 2, h.size / 2);
        ctx.restore();
        h.y -= h.speed;
        h.x += h.drift;
        h.rotation += h.rotSpeed;
        if (h.y < -40) {
          Object.assign(h, spawnHeart(canvas));
        }
      });

      // Occasionally spawn new ambient heart
      if (Math.random() < 0.03) hearts.current.push(spawnHeart(canvas));
      if (hearts.current.length > 90) hearts.current.splice(0, 5);

      animRef.current = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [burst, spawnHeart]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}

// ── Mini calendar ───────────────────────────────────────────────────────────
function ElegantCalendar({ selected, onSelect }) {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());

  const monthNames = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December",
  ];
  const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const prev = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const next = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const isSel = (d) =>
    selected &&
    selected.getDate() === d &&
    selected.getMonth() === viewMonth &&
    selected.getFullYear() === viewYear;

  const isPast = (d) =>
    new Date(viewYear, viewMonth, d) < new Date(today.getFullYear(), today.getMonth(), today.getDate());

  return (
    <div style={{
      background: "rgba(255,255,255,0.75)",
      backdropFilter: "blur(12px)",
      borderRadius: 24,
      padding: "24px 20px",
      boxShadow: "0 8px 40px rgba(236,72,153,0.13)",
      maxWidth: 340,
      margin: "0 auto",
    }}>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
        <button onClick={prev} style={navBtn}>‹</button>
        <span style={{ fontFamily:"'Playfair Display',serif", fontSize:17, fontWeight:700, color:"#be185d" }}>
          {monthNames[viewMonth]} {viewYear}
        </span>
        <button onClick={next} style={navBtn}>›</button>
      </div>
      {/* Day headers */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4, marginBottom:6 }}>
        {dayNames.map(d => (
          <div key={d} style={{ textAlign:"center", fontSize:11, color:"#f9a8d4", fontFamily:"'Poppins',sans-serif", fontWeight:600 }}>{d}</div>
        ))}
      </div>
      {/* Cells */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4 }}>
        {cells.map((d, i) => (
          <motion.button
            key={i}
            whileHover={d && !isPast(d) ? { scale: 1.15 } : {}}
            whileTap={d && !isPast(d) ? { scale: 0.93 } : {}}
            onClick={() => d && !isPast(d) && onSelect(new Date(viewYear, viewMonth, d))}
            style={{
              ...dayCell,
              background: isSel(d) ? "linear-gradient(135deg,#ec4899,#f43f5e)" : "transparent",
              color: isSel(d) ? "#fff" : isPast(d) ? "#fca5a5" : d ? "#831843" : "transparent",
              cursor: d && !isPast(d) ? "pointer" : "default",
              fontWeight: isSel(d) ? 700 : 400,
              boxShadow: isSel(d) ? "0 4px 14px rgba(236,72,153,0.45)" : "none",
            }}
          >
            {d || ""}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

const navBtn = {
  background: "none", border: "none", fontSize: 22, color: "#ec4899",
  cursor: "pointer", padding: "0 8px", lineHeight: 1,
};
const dayCell = {
  border: "none", borderRadius: 10, padding: "8px 0",
  fontFamily: "'Poppins',sans-serif", fontSize: 13, transition: "all 0.15s",
};

// ── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState(0);
  const [noCount, setNoCount] = useState(0);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedFoods, setSelectedFoods] = useState([]);
  const [confetti, setConfetti] = useState(false);

  const noMessages = [
    "Not so fast 😏",
    "Are you sure? 🥺",
    "Think again! 💭",
    "Come on... 🫶",
    "Last chance! 👀",
    "Okay fine... but really? 😢",
    "My heart! 💔",
    "Pleeeease? 🥺",
    "You know you want to! ✨",
  ];

  const runAway = () => {
    const newX = (Math.random() - 0.5) * 280;
    const newY = (Math.random() - 0.5) * 180;
    setNoPos({ x: newX, y: newY });
    setNoCount(c => c + 1);
  };

  const times = [
    { label: "Evening", time: "7:00 PM", icon: "🌅" },
    { label: "Night", time: "8:30 PM", icon: "🌙" },
    { label: "Late Night", time: "10:00 PM", icon: "✨" },
  ];

  const foods = [
    { emoji: "🍣", name: "Sushi" }, { emoji: "🍝", name: "Pasta" },
    { emoji: "🍕", name: "Pizza" }, { emoji: "🍛", name: "Biryani" },
    { emoji: "🍢", name: "Kebabs" }, { emoji: "🌮", name: "Tacos" },
    { emoji: "🍜", name: "Ramen" }, { emoji: "🍔", name: "Burgers" },
    { emoji: "🍰", name: "Desserts" },
  ];

  const toggleFood = (name) => {
    setSelectedFoods(f =>
      f.includes(name) ? f.filter(x => x !== name) : [...f, name]
    );
  };

  const formatDate = (d) => {
    if (!d) return "";
    return d.toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric" });
  };

  const addToCalendar = () => {
    if (!selectedDate) return;
    const [h, m] = selectedTime?.time?.replace(" PM","").split(":").map(Number) || [19, 0];
    const start = new Date(selectedDate);
    start.setHours(h + 12 < 24 ? h + 12 : h, m, 0);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const fmt = (d) => d.toISOString().replace(/[-:]/g,"").slice(0,15) + "Z";
    const title = encodeURIComponent("Our Date Night 💕");
    const details = encodeURIComponent(`We're having: ${selectedFoods.join(", ")}\n\nEvery great love story has a first evening. This is ours.`);
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${fmt(start)}/${fmt(end)}&details=${details}`;
    window.open(url, "_blank");
  };

  const pageVariants = {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
    exit: { opacity: 0, y: -30, transition: { duration: 0.3 } },
  };

  const bg = "linear-gradient(160deg, #FCE7F3 0%, #FFF1F2 50%, #fce4ec 100%)";

  return (
    <div style={{ minHeight:"100vh", background: bg, display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden", position:"relative" }}>
      <FloatingHeartsCanvas burst={screen === 4} />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;900&family=Poppins:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: transparent; }
        ::-webkit-scrollbar { display: none; }
      `}</style>

      <div style={{ position:"relative", zIndex:1, width:"100%", maxWidth:480, padding:"0 16px" }}>
        <AnimatePresence mode="wait">

          {/* ── Screen 0: Will you go on a date? ── */}
          {screen === 0 && (
            <motion.div key="s0" variants={pageVariants} initial="initial" animate="animate" exit="exit"
              style={card}>
              <motion.div
                animate={{ scale:[1,1.15,1], rotate:[0,5,-5,0] }}
                transition={{ repeat:Infinity, duration:2.4, ease:"easeInOut" }}
                style={{ fontSize:72, textAlign:"center", marginBottom:8 }}>
                ❤️
              </motion.div>
              <h1 style={heading}>Will you go on a date with me?</h1>
              <p style={subtext}>A question worth asking</p>
              <div style={{ position:"relative", height:120, display:"flex", alignItems:"center", justifyContent:"center", gap:24, marginTop:16 }}>
                <motion.button
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setScreen(1)}
                  style={primaryBtn}>
                  Yes ❤️
                </motion.button>
                <motion.button
                  animate={{ x: noPos.x, y: noPos.y }}
                  transition={{ type:"spring", stiffness:300, damping:18 }}
                  onHoverStart={runAway}
                  onClick={runAway}
                  style={{
                    ...ghostBtn,
                    opacity: Math.max(0.15, 1 - noCount * 0.12),
                    fontSize: Math.max(10, 15 - noCount),
                  }}>
                  {noCount < noMessages.length ? (noCount === 0 ? "No 🙈" : noMessages[noCount - 1]) : "…"}
                </motion.button>
              </div>
              {noCount > 3 && (
                <motion.p initial={{opacity:0}} animate={{opacity:1}} style={{ textAlign:"center", color:"#f472b6", fontFamily:"'Poppins',sans-serif", fontSize:13, marginTop:8 }}>
                  The "No" button seems to have a mind of its own 😉
                </motion.p>
              )}
            </motion.div>
          )}

          {/* ── Screen 1: Pick a date ── */}
          {screen === 1 && (
            <motion.div key="s1" variants={pageVariants} initial="initial" animate="animate" exit="exit"
              style={card}>
              <h1 style={heading}>When are you free?</h1>
              <p style={subtext}>Pick a date</p>
              <div style={{ marginTop:20 }}>
                <ElegantCalendar selected={selectedDate} onSelect={setSelectedDate} />
              </div>
              {selectedDate && (
                <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}>
                  <p style={{ textAlign:"center", color:"#be185d", fontFamily:"'Poppins',sans-serif", fontSize:14, marginTop:14 }}>
                    ✨ {formatDate(selectedDate)}
                  </p>
                  <motion.button
                    whileHover={{scale:1.05}} whileTap={{scale:0.96}}
                    onClick={() => setScreen(2)}
                    style={{...primaryBtn, marginTop:16, width:"100%"}}>
                    Perfect →
                  </motion.button>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* ── Screen 2: What time? ── */}
          {screen === 2 && (
            <motion.div key="s2" variants={pageVariants} initial="initial" animate="animate" exit="exit"
              style={card}>
              <h1 style={heading}>What time?</h1>
              <p style={subtext}>Choose your hour</p>
              <div style={{ display:"flex", flexDirection:"column", gap:14, marginTop:24 }}>
                {times.map(t => (
                  <motion.button
                    key={t.time}
                    whileHover={{scale:1.03, x:4}}
                    whileTap={{scale:0.97}}
                    onClick={() => setSelectedTime(t)}
                    style={{
                      ...pillCard,
                      background: selectedTime?.time === t.time
                        ? "linear-gradient(135deg,#ec4899,#f43f5e)"
                        : "rgba(255,255,255,0.72)",
                      color: selectedTime?.time === t.time ? "#fff" : "#9d174d",
                      boxShadow: selectedTime?.time === t.time
                        ? "0 6px 20px rgba(236,72,153,0.38)"
                        : "0 2px 12px rgba(236,72,153,0.1)",
                    }}>
                    <span style={{fontSize:22}}>{t.icon}</span>
                    <div>
                      <div style={{fontWeight:600, fontFamily:"'Poppins',sans-serif", fontSize:15}}>{t.label}</div>
                      <div style={{fontFamily:"'Poppins',sans-serif", fontSize:12, opacity:0.8}}>{t.time}</div>
                    </div>
                  </motion.button>
                ))}
              </div>
              {selectedTime && (
                <motion.button
                  initial={{opacity:0}} animate={{opacity:1}}
                  whileHover={{scale:1.05}} whileTap={{scale:0.96}}
                  onClick={() => setScreen(3)}
                  style={{...primaryBtn, marginTop:22, width:"100%"}}>
                  Let's continue →
                </motion.button>
              )}
            </motion.div>
          )}

          {/* ── Screen 3: Food ── */}
          {screen === 3 && (
            <motion.div key="s3" variants={pageVariants} initial="initial" animate="animate" exit="exit"
              style={card}>
              <h1 style={heading}>What are we feeling?</h1>
              <p style={subtext}>Pick one or more</p>
              <div style={{
                display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginTop:22
              }}>
                {foods.map(f => {
                  const sel = selectedFoods.includes(f.name);
                  return (
                    <motion.button
                      key={f.name}
                      whileHover={{scale:1.08, y:-2}}
                      whileTap={{scale:0.92}}
                      animate={sel ? {scale:[1,1.18,1]} : {}}
                      transition={sel ? {duration:0.3} : {}}
                      onClick={() => toggleFood(f.name)}
                      style={{
                        ...foodCard,
                        background: sel
                          ? "linear-gradient(135deg,#ec4899,#f43f5e)"
                          : "rgba(255,255,255,0.72)",
                        color: sel ? "#fff" : "#9d174d",
                        boxShadow: sel
                          ? "0 6px 18px rgba(236,72,153,0.4)"
                          : "0 2px 10px rgba(236,72,153,0.1)",
                        border: sel ? "2px solid transparent" : "2px solid rgba(236,72,153,0.15)",
                      }}>
                      <div style={{fontSize:28}}>{f.emoji}</div>
                      <div style={{fontFamily:"'Poppins',sans-serif", fontSize:12, fontWeight:500, marginTop:4}}>{f.name}</div>
                    </motion.button>
                  );
                })}
              </div>
              {selectedFoods.length > 0 && (
                <motion.button
                  initial={{opacity:0}} animate={{opacity:1}}
                  whileHover={{scale:1.05}} whileTap={{scale:0.96}}
                  onClick={() => { setScreen(4); setConfetti(true); }}
                  style={{...primaryBtn, marginTop:22, width:"100%"}}>
                  Let's make it official ✨
                </motion.button>
              )}
            </motion.div>
          )}

          {/* ── Screen 4: Final ── */}
          {screen === 4 && (
            <motion.div key="s4" variants={pageVariants} initial="initial" animate="animate" exit="exit"
              style={{...card, textAlign:"center", padding:"40px 28px"}}>
              <motion.div
                initial={{scale:0, rotate:-20}} animate={{scale:1, rotate:0}}
                transition={{type:"spring",stiffness:200,damping:14,delay:0.1}}
                style={{fontSize:48, marginBottom:4}}>
                ✨
              </motion.div>
              <h1 style={{...heading, fontSize:34, marginBottom:4}}>It's a Date</h1>
              <motion.div
                initial={{opacity:0, y:20}} animate={{opacity:1, y:0}}
                transition={{delay:0.35}}
                style={summaryBox}>
                <div style={summaryLabel}>WHEN</div>
                <div style={summaryValue}>{formatDate(selectedDate)}</div>
                <div style={{...summaryValue, fontSize:20, marginTop:2}}>{selectedTime?.time}</div>

                {selectedFoods.length > 0 && <>
                  <div style={{...summaryLabel, marginTop:20}}>WHAT WE'RE HAVING</div>
                  <div style={summaryValue}>{selectedFoods.join(" • ")}</div>
                </>}
              </motion.div>

              <motion.p
                initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.6}}
                style={{
                  fontFamily:"'Playfair Display',serif",
                  fontStyle:"italic",
                  color:"#be185d",
                  fontSize:15,
                  lineHeight:1.7,
                  marginTop:22,
                  marginBottom:28,
                  padding:"0 8px",
                }}>
                "Every great love story has a first evening.<br/>This is ours."
              </motion.p>

              <motion.button
                initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.8}}
                whileHover={{scale:1.06}} whileTap={{scale:0.96}}
                onClick={addToCalendar}
                style={{...primaryBtn, fontSize:16, padding:"16px 36px"}}>
                📅 Add to Calendar
              </motion.button>

              <motion.button
                initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1}}
                onClick={() => { setScreen(0); setSelectedDate(null); setSelectedTime(null); setSelectedFoods([]); setNoCount(0); setNoPos({x:0,y:0}); }}
                style={{ marginTop:16, background:"none", border:"none", color:"#f9a8d4", fontFamily:"'Poppins',sans-serif", fontSize:13, cursor:"pointer", textDecoration:"underline" }}>
                Start over
              </motion.button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Shared styles ────────────────────────────────────────────────────────────
const card = {
  background: "rgba(255,255,255,0.68)",
  backdropFilter: "blur(20px)",
  borderRadius: 32,
  padding: "36px 28px",
  boxShadow: "0 12px 60px rgba(236,72,153,0.14), 0 2px 12px rgba(236,72,153,0.08)",
  border: "1px solid rgba(249,168,212,0.3)",
  textAlign: "center",
};
const heading = {
  fontFamily: "'Playfair Display', serif",
  fontWeight: 700,
  fontSize: 28,
  color: "#831843",
  lineHeight: 1.25,
  marginBottom: 8,
};
const subtext = {
  fontFamily: "'Poppins', sans-serif",
  fontSize: 14,
  color: "#f472b6",
  fontWeight: 400,
  letterSpacing: "0.04em",
};
const primaryBtn = {
  background: "linear-gradient(135deg, #ec4899, #f43f5e)",
  color: "#fff",
  border: "none",
  borderRadius: 50,
  padding: "14px 36px",
  fontFamily: "'Poppins', sans-serif",
  fontWeight: 600,
  fontSize: 15,
  cursor: "pointer",
  boxShadow: "0 6px 24px rgba(236,72,153,0.38)",
  letterSpacing: "0.03em",
};
const ghostBtn = {
  background: "rgba(255,255,255,0.6)",
  color: "#f472b6",
  border: "1.5px solid rgba(244,114,182,0.4)",
  borderRadius: 50,
  padding: "14px 28px",
  fontFamily: "'Poppins', sans-serif",
  fontWeight: 500,
  fontSize: 15,
  cursor: "pointer",
  backdropFilter: "blur(8px)",
};
const pillCard = {
  border: "none",
  borderRadius: 18,
  padding: "16px 20px",
  display: "flex",
  alignItems: "center",
  gap: 16,
  cursor: "pointer",
  transition: "all 0.2s",
  backdropFilter: "blur(8px)",
};
const foodCard = {
  border: "none",
  borderRadius: 18,
  padding: "16px 8px",
  cursor: "pointer",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  transition: "all 0.2s",
  backdropFilter: "blur(8px)",
};
const summaryBox = {
  background: "linear-gradient(135deg, rgba(252,231,243,0.7), rgba(255,241,242,0.7))",
  borderRadius: 20,
  padding: "24px 20px",
  margin: "0 auto",
  maxWidth: 320,
  border: "1px solid rgba(249,168,212,0.4)",
};
const summaryLabel = {
  fontFamily: "'Poppins', sans-serif",
  fontSize: 10,
  letterSpacing: "0.14em",
  color: "#f472b6",
  fontWeight: 600,
  textTransform: "uppercase",
  marginBottom: 4,
};
const summaryValue = {
  fontFamily: "'Playfair Display', serif",
  fontSize: 22,
  color: "#831843",
  fontWeight: 700,
};
