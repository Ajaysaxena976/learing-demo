
export function getDashboardHtml(serviceName: string) {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Architecture Intelligence - ${serviceName}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg: #0f172a;
            --card-bg: rgba(30, 41, 59, 0.7);
            --accent: #38bdf8;
            --accent-glow: rgba(56, 189, 248, 0.3);
            --text-primary: #f8fafc;
            --text-secondary: #94a3b8;
            --success: #22c55e;
            --danger: #ef4444;
            --warning: #f59e0b;
            --glass-border: rgba(255, 255, 255, 0.1);
        }

        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
            background-color: var(--bg);
            color: var(--text-primary);
            font-family: 'Outfit', sans-serif;
            background-image: 
                radial-gradient(at 0% 0%, rgba(56, 189, 248, 0.15) 0px, transparent 50%),
                radial-gradient(at 100% 100%, rgba(56, 189, 248, 0.1) 0px, transparent 50%);
            min-height: 100vh;
            padding: 2rem;
            line-height: 1.6;
            overflow-x: hidden;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
        }

        header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 2rem;
            animation: fadeInDown 0.8s ease-out;
        }

        .header-left h1 {
            font-size: 2.5rem;
            font-weight: 700;
            background: linear-gradient(135deg, #fff 0%, #38bdf8 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            letter-spacing: -1px;
        }

        .controls {
            display: flex;
            gap: 1rem;
            align-items: center;
        }

        .live-toggle {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            background: rgba(255,255,255,0.05);
            padding: 0.4rem 1rem;
            border-radius: 99px;
            font-size: 0.8rem;
            border: 1px solid var(--glass-border);
            cursor: pointer;
            transition: all 0.3s;
        }

        .live-toggle.active {
            border-color: var(--success);
            color: var(--success);
            box-shadow: 0 0 15px rgba(34, 197, 94, 0.2);
        }

        .live-dot {
            width: 8px;
            height: 8px;
            background: var(--text-secondary);
            border-radius: 50%;
        }

        .active .live-dot {
            background: var(--success);
            box-shadow: 0 0 10px var(--success);
            animation: blink 1s infinite;
        }

        @keyframes blink { 50% { opacity: 0.3; } }

        .grid {
            display: grid;
            grid-template-columns: repeat(12, 1fr);
            gap: 1.5rem;
        }

        .card {
            background: var(--card-bg);
            backdrop-filter: blur(12px);
            border: 1px solid var(--glass-border);
            border-radius: 24px;
            padding: 2rem;
            transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        .card:hover { border-color: var(--accent); }

        .col-4 { grid-column: span 4; }
        .col-8 { grid-column: span 8; }
        .col-12 { grid-column: span 12; }

        .stat-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 1rem;
            margin-bottom: 1.5rem;
        }

        .stat-card {
            background: rgba(255,255,255,0.03);
            border-radius: 16px;
            padding: 1rem;
            border: 1px solid var(--glass-border);
            text-align: center;
            animation: fadeInUp 0.5s ease-out backwards;
        }

        .stat-value {
            font-size: 1.2rem;
            font-weight: 700;
            display: block;
            margin-top: 0.2rem;
        }

        .stat-label {
            font-size: 0.65rem;
            color: var(--text-secondary);
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        .analogy-icon {
            font-size: 3rem;
            margin-bottom: 1rem;
            display: block;
        }

        h2 {
            font-size: 1.5rem;
            margin-bottom: 1rem;
            color: var(--accent);
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .comparison-strip {
            display: flex;
            gap: 1rem;
            margin-top: 1rem;
        }

        .comparison-item {
            flex: 1;
            padding: 1.5rem;
            border-radius: 16px;
            font-size: 0.95rem;
        }

        .traditional { background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.2); color: #fca5a5; }
        .clean { background: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.2); color: #86efac; }

        .layer-item {
            background: rgba(255,255,255,0.03);
            border-radius: 16px;
            padding: 1.2rem;
            border: 1px solid var(--glass-border);
        }

        .tour-item {
            display: flex;
            align-items: center;
            gap: 0.8rem;
            padding: 0.8rem;
            border-radius: 12px;
            margin-bottom: 0.5rem;
            background: rgba(255,255,255,0.02);
            font-family: monospace;
            font-size: 0.8rem;
        }

        .violation-card {
            border-left: 4px solid var(--danger);
            background: rgba(239, 68, 68, 0.05);
            padding: 1.2rem;
            margin-top: 0.8rem;
            border-radius: 12px;
        }

        .status-badge {
            font-size: 0.7rem;
            padding: 0.2rem 0.6rem;
            border-radius: 4px;
            font-weight: 700;
        }
        .status-up { background: var(--success); color: #fff; }
        .status-down { background: var(--danger); color: #fff; }

        @keyframes fadeInDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

        #loading-overlay {
            position: fixed;
            top: 0; left: 0; width: 100%; height: 100%;
            background: var(--bg);
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        }

        .loader {
            width: 60px; height: 60px;
            border: 4px solid var(--glass-border);
            border-top-color: var(--accent);
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
    </style>
</head>
<body>
    <div id="loading-overlay">
        <div class="loader"></div>
        <p style="margin-top: 1rem; color: var(--text-secondary); font-size: 0.8rem;">LINKING NEURAL ARCHITECTURE...</p>
    </div>

    <div class="container" id="main-content" style="display: none;">
        <header>
            <div class="header-left">
                <span id="arch-role" style="color: var(--text-secondary); font-size: 1rem; text-transform: uppercase; letter-spacing: 2px;">...</span>
                <h1 id="arch-title">${serviceName} Intelligence</h1>
            </div>
            <div class="controls">
                <div class="live-toggle" id="live-toggle">
                    <span class="live-dot"></span>
                    <span>LIVE UPDATES</span>
                </div>
            </div>
        </header>

        <!-- Vital Signs Row -->
        <div class="stat-grid" id="vital-signs">
            <div class="stat-card" style="animation-delay: 0.1s;">
                <span class="stat-label">Process</span>
                <span class="stat-value" id="val-process">-</span>
            </div>
            <div class="stat-card" style="animation-delay: 0.2s;">
                <span class="stat-label">Database</span>
                <span class="stat-value" id="val-db">-</span>
            </div>
            <div class="stat-card" style="animation-delay: 0.3s;">
                <span class="stat-label">Kafka Bus</span>
                <span class="stat-value" id="val-kafka">-</span>
            </div>
            <div class="stat-card" style="animation-delay: 0.4s;">
                <span class="stat-label">Integrity</span>
                <span class="stat-value" id="val-arch">-</span>
            </div>
        </div>

        <div class="grid">
            <!-- Left: Role & Analogy -->
            <div class="card col-4">
                <span class="analogy-icon" id="analogy-icon">🧩</span>
                <h2 id="analogy-text">Service Persona</h2>
                <div id="safe-zones"></div>
                <div id="danger-zones" style="margin-top: 1.5rem;"></div>
            </div>

            <!-- Right: Blueprint -->
            <div class="card col-8">
                <h2>Blueprint & Evolution</h2>
                <div class="comparison-strip">
                    <div class="comparison-item traditional" id="comp-trad">...</div>
                    <div class="comparison-item clean" id="comp-clean">...</div>
                </div>
                <div id="layers-container" class="grid" style="grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-top: 1.5rem;">
                    <!-- Layers -->
                </div>
            </div>

            <!-- Bottom: Policeman -->
            <div class="card col-12">
                <h2>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                    Architecture Guardian
                </h2>
                <div id="violations-list"></div>
            </div>
        </div>
    </div>

    <script>
        const serviceName = '${serviceName}';
        let isLive = false;
        let refreshInt = null;

        const emojis = { 'Chef': '👨‍🍳', 'Receptionist': '🛎️', 'Security': '🛡️', 'Warehouse': '📦', 'Library': '📚' };

        async function update() {
            try {
                const [explain, health, violations] = await Promise.all([
                    fetch('/__arch/explain?service=' + serviceName).then(r => r.json()),
                    fetch('/__arch/health?service=' + serviceName).then(r => r.json()),
                    fetch('/__arch/violations?service=' + serviceName).then(r => r.json())
                ]);

                if (explain.error) throw new Error(explain.error);

                // 1. Text
                document.getElementById('arch-role').innerText = explain.role;
                document.getElementById('analogy-text').innerText = explain.analogy;
                
                let emoji = '⚙️';
                for(const k in emojis) if((explain.analogy||'').includes(k)) emoji = emojis[k];
                document.getElementById('analogy-icon').innerText = emoji;

                // 2. Evolution
                document.getElementById('comp-trad').innerHTML = '<small style="display:block;margin-bottom:0.5rem;opacity:0.6;">TRADITIONAL</small>' + explain.comparison.traditional;
                document.getElementById('comp-clean').innerHTML = '<small style="display:block;margin-bottom:0.5rem;opacity:0.6;">MAGNUM CLEAN</small>' + explain.comparison.here;

                // 3. Vitals
                const v = health.checks || {};
                const setVal = (id, val) => {
                    const el = document.getElementById(id);
                    el.innerText = val || 'N/A';
                    el.style.color = val === 'UP' || val === 'CLEAN' || val === 'HEALTHY' ? 'var(--success)' : 'var(--danger)';
                };
                setVal('val-process', v.process);
                setVal('val-db', v.db);
                setVal('val-kafka', v.kafka);
                setVal('val-arch', v.architecture);

                // 4. Layers
                document.getElementById('layers-container').innerHTML = (explain.layers||[]).map(l => \`
                    <div class="layer-item">
                        <strong style="display:block;font-size:0.9rem;">\${l.name}</strong>
                        <em style="font-size:0.7rem;color:var(--accent);display:block;margin:0.2rem 0;">\${l.analogy}</em>
                        <p style="font-size:0.75rem;color:var(--text-secondary);line-height:1.3;">\${l.purpose}</p>
                    </div>
                \`).join('');

                // 5. Violations
                const myV = (violations.violations || []).filter(v => v.service === serviceName);
                const vList = document.getElementById('violations-list');
                if (myV.length === 0) {
                    vList.innerHTML = '<div style="color:var(--success);padding:1rem;border:1px dashed var(--glass-border);border-radius:12px;margin-top:1rem;">Everything looks perfect! No policy violations detected.</div>';
                } else {
                    vList.innerHTML = myV.map(v => \`
                        <div class="violation-card">
                            <strong style="color:#fff;">\${v.ruleId}</strong>
                            <p style="font-size:0.9rem;margin:0.4rem 0;">\${v.message}</p>
                            <p style="color:var(--accent);font-size:0.8rem;background:rgba(56,189,248,0.05);padding:0.6rem;border-radius:8px;">💡 \${v.suggestedFix}</p>
                        </div>
                    \`).join('');
                }

                document.getElementById('loading-overlay').style.display = 'none';
                document.getElementById('main-content').style.display = 'block';

            } catch (e) {
                console.error(e);
                document.getElementById('loading-overlay').innerHTML = \`<h1>❌ DESYNC</h1><p>\${e.message}</p><button onclick="location.reload()" style="margin-top:1rem;padding:0.5rem 1rem;">RECONNECT</button>\`;
            }
        }

        document.getElementById('live-toggle').onclick = function() {
            isLive = !isLive;
            this.classList.toggle('active', isLive);
            if(isLive) refreshInt = setInterval(update, 2000);
            else clearInterval(refreshInt);
        };

        update();
    </script>
</body>
</html>
    `;
}
