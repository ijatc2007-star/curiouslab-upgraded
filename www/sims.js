window.EDU_LABS = {
  renderLab(container, labId) {
    if (labId === "ohm") this.renderOhm(container);
    else if (labId === "atom") this.renderAtom(container);
    else if (labId === "grapher") this.renderGrapher(container);
    else this.renderProjectile(container);
  },

  renderProjectile(container) {
    container.innerHTML = `
      <div class="lab-controls">
        <div class="control-item">
          <label><span>السرعة الابتدائية (v₀)</span><strong id="vVal">28 m/s</strong></label>
          <input id="vRange" type="range" min="10" max="50" value="28" />
        </div>
        <div class="control-item">
          <label><span>زاوية الإطلاق (θ)</span><strong id="aVal">45°</strong></label>
          <input id="aRange" type="range" min="10" max="80" value="45" />
        </div>
      </div>
      <canvas class="sim-canvas" id="simCanvas" width="820" height="360"></canvas>
      <div class="readout-row" id="readoutRow"></div>
    `;
    const canvas = container.querySelector("#simCanvas");
    const ctx = canvas.getContext("2d");
    const vRange = container.querySelector("#vRange");
    const aRange = container.querySelector("#aRange");
    const g = 9.8;

    const draw = () => {
      const v0 = Number(vRange.value);
      const deg = Number(aRange.value);
      const rad = deg * Math.PI / 180;
      container.querySelector("#vVal").textContent = v0 + " m/s";
      container.querySelector("#aVal").textContent = deg + "°";

      const totalT = (2 * v0 * Math.sin(rad)) / g;
      const maxH = (v0 * v0 * Math.sin(rad) * Math.sin(rad)) / (2 * g);
      const range = (v0 * v0 * Math.sin(2 * rad)) / g;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const padL = 48, padB = 38, padT = 24, padR = 24;
      const plotW = canvas.width - padL - padR;
      const plotH = canvas.height - padT - padB;
      const maxX = 270;
      const maxY = 140;

      // Grid
      ctx.strokeStyle = "rgba(148,163,184,0.18)";
      ctx.lineWidth = 1;
      for (let x = 0; x <= maxX; x += 30) {
        const px = padL + (x / maxX) * plotW;
        ctx.beginPath(); ctx.moveTo(px, padT); ctx.lineTo(px, padT + plotH); ctx.stroke();
      }
      for (let y = 0; y <= maxY; y += 20) {
        const py = padT + plotH - (y / maxY) * plotH;
        ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(padL + plotW, py); ctx.stroke();
      }

      // Axes
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, padT + plotH);
      ctx.lineTo(padL + plotW, padT + plotH);
      ctx.stroke();

      // Trajectory
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      const steps = 120;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * totalT;
        const x = v0 * Math.cos(rad) * t;
        const y = v0 * Math.sin(rad) * t - 0.5 * g * t * t;
        const px = padL + (x / maxX) * plotW;
        const py = padT + plotH - (y / maxY) * plotH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Peak marker
      const peakX = padL + ((range / 2) / maxX) * plotW;
      const peakY = padT + plotH - (maxH / maxY) * plotH;
      ctx.fillStyle = "#34d399";
      ctx.beginPath(); ctx.arc(peakX, peakY, 6, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "13px Segoe UI";
      ctx.fillText("أقصى ارتفاع: " + maxH.toFixed(1) + " m", peakX - 55, Math.max(18, peakY - 12));

      container.querySelector("#readoutRow").innerHTML = `
        <div class="readout">المدى الأفقي: <strong>${range.toFixed(1)} m</strong></div>
        <div class="readout">أقصى ارتفاع: <strong>${maxH.toFixed(1)} m</strong></div>
        <div class="readout">زمن التحليق: <strong>${totalT.toFixed(2)} s</strong></div>
      `;
    };
    vRange.oninput = draw;
    aRange.oninput = draw;
    draw();
  },

  renderOhm(container) {
    container.innerHTML = `
      <div class="lab-controls">
        <div class="control-item">
          <label><span>فرق الجهد (V)</span><strong id="vOhmVal">12 V</strong></label>
          <input id="vOhm" type="range" min="1" max="24" value="12" />
        </div>
        <div class="control-item">
          <label><span>المقاومة (R)</span><strong id="rOhmVal">6 Ω</strong></label>
          <input id="rOhm" type="range" min="1" max="24" value="6" />
        </div>
      </div>
      <canvas class="sim-canvas" id="ohmCanvas" width="820" height="360"></canvas>
      <div class="readout-row" id="ohmReadout"></div>
    `;
    const canvas = container.querySelector("#ohmCanvas");
    const ctx = canvas.getContext("2d");
    const vIn = container.querySelector("#vOhm");
    const rIn = container.querySelector("#rOhm");

    const draw = () => {
      const V = Number(vIn.value);
      const R = Number(rIn.value);
      const I = V / R;
      const P = V * I;
      container.querySelector("#vOhmVal").textContent = V + " V";
      container.querySelector("#rOhmVal").textContent = R + " Ω";

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Circuit loop
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.strokeRect(180, 75, 460, 210);

      // Battery block
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(150, 145, 60, 70);
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(160, 165); ctx.lineTo(200, 165); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(170, 195); ctx.lineTo(190, 195); ctx.stroke();
      ctx.fillStyle = "#34d399";
      ctx.font = "bold 15px Segoe UI";
      ctx.fillText(V + " V", 105, 185);

      // Resistor block
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 3;
      ctx.fillRect(350, 52, 120, 46);
      ctx.strokeRect(350, 52, 120, 46);
      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 16px Segoe UI";
      ctx.fillText("R = " + R + " Ω", 374, 81);

      // Bulb glow based on power
      const intensity = Math.min(1, P / 60);
      ctx.beginPath();
      ctx.arc(640, 180, 34, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(251, 191, 36, ${0.15 + intensity * 0.8})`;
      ctx.fill();
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 16px Segoe UI";
      ctx.fillText("I = " + I.toFixed(2) + " A →", 355, 315);

      container.querySelector("#ohmReadout").innerHTML = `
        <div class="readout">شدة التيار (I = V/R): <strong>${I.toFixed(2)} A</strong></div>
        <div class="readout">القدرة (P = V×I): <strong>${P.toFixed(1)} W</strong></div>
      `;
    };
    vIn.oninput = draw;
    rIn.oninput = draw;
    draw();
  },

  renderAtom(container) {
    container.innerHTML = `
      <div class="lab-controls">
        <div class="control-item">
          <label><span>العدد الذري (Z)</span><strong id="zVal">11 (Na)</strong></label>
          <input id="zRange" type="range" min="1" max="20" value="11" />
        </div>
      </div>
      <canvas class="sim-canvas" id="atomCanvas" width="820" height="360"></canvas>
      <div class="readout-row" id="atomReadout"></div>
    `;
    const symbols = ["", "H","He","Li","Be","B","C","N","O","F","Ne","Na","Mg","Al","Si","P","S","Cl","Ar","K","Ca"];
    const names = ["","هيدروجين","هيليوم","ليثيوم","بيريليوم","بورون","كربون","نيتروجين","أكسجين","فلور","نيون","صوديوم","ماغنيسيوم","ألمنيوم","سيليكون","فوسفور","كبريت","كلور","أرجون","بوتاسيوم","كالسيوم"];
    const canvas = container.querySelector("#atomCanvas");
    const ctx = canvas.getContext("2d");
    const zRange = container.querySelector("#zRange");

    const draw = () => {
      const z = Number(zRange.value);
      container.querySelector("#zVal").textContent = `${z} (${symbols[z]})`;
      const caps = [2, 8, 8, 2];
      const shells = [];
      let rem = z;
      for (let i = 0; i < caps.length && rem > 0; i++) {
        const take = Math.min(rem, caps[i]);
        shells.push(take);
        rem -= take;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2, cy = canvas.height / 2;

      // Nucleus
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fillStyle = "#f97316";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px Segoe UI";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(symbols[z], cx, cy);

      shells.forEach((count, idx) => {
        const r = 56 + idx * 36;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(56,189,248,0.45)";
        ctx.lineWidth = 2;
        ctx.stroke();

        for (let e = 0; e < count; e++) {
          const ang = (e / count) * Math.PI * 2 - Math.PI / 2;
          const ex = cx + r * Math.cos(ang);
          const ey = cy + r * Math.sin(ang);
          ctx.beginPath();
          ctx.arc(ex, ey, 6, 0, Math.PI * 2);
          ctx.fillStyle = "#34d399";
          ctx.fill();
        }
      });

      ctx.textAlign = "start";
      ctx.textBaseline = "alphabetic";
      container.querySelector("#atomReadout").innerHTML = `
        <div class="readout">العنصر: <strong>${names[z]} (${symbols[z]})</strong></div>
        <div class="readout">التوزيع الإلكتروني: <strong>(${shells.join(", ")})</strong></div>
        <div class="readout">عدد المستويات: <strong>${shells.length}</strong></div>
      `;
    };
    zRange.oninput = draw;
    draw();
  },

  renderGrapher(container) {
    container.innerHTML = `
      <div class="lab-controls">
        <div class="control-item">
          <label><span>المعامل (a)</span><strong id="gaVal">1</strong></label>
          <input id="ga" type="range" min="-3" max="3" step="0.5" value="1" />
        </div>
        <div class="control-item">
          <label><span>المعامل (b)</span><strong id="gbVal">0</strong></label>
          <input id="gb" type="range" min="-6" max="6" step="1" value="0" />
        </div>
        <div class="control-item">
          <label><span>المعامل (c)</span><strong id="gcVal">-2</strong></label>
          <input id="gc" type="range" min="-6" max="6" step="1" value="-2" />
        </div>
      </div>
      <canvas class="sim-canvas" id="graphCanvas" width="820" height="360"></canvas>
      <div class="readout-row" id="graphReadout"></div>
    `;
    const canvas = container.querySelector("#graphCanvas");
    const ctx = canvas.getContext("2d");
    const ga = container.querySelector("#ga");
    const gb = container.querySelector("#gb");
    const gc = container.querySelector("#gc");

    const draw = () => {
      const a = Number(ga.value), b = Number(gb.value), c = Number(gc.value);
      container.querySelector("#gaVal").textContent = a;
      container.querySelector("#gbVal").textContent = b;
      container.querySelector("#gcVal").textContent = c;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2, cy = canvas.height / 2;
      const sx = 34, sy = 22;

      ctx.strokeStyle = "rgba(148,163,184,0.16)";
      ctx.lineWidth = 1;
      for (let x = -12; x <= 12; x++) {
        ctx.beginPath(); ctx.moveTo(cx + x * sx, 0); ctx.lineTo(cx + x * sx, canvas.height); ctx.stroke();
      }
      for (let y = -8; y <= 8; y++) {
        ctx.beginPath(); ctx.moveTo(0, cy - y * sy); ctx.lineTo(canvas.width, cy - y * sy); ctx.stroke();
      }

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(canvas.width, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, canvas.height); ctx.stroke();

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      let started = false;
      for (let px = 0; px <= canvas.width; px += 2) {
        const x = (px - cx) / sx;
        const y = a * x * x + b * x + c;
        const py = cy - y * sy;
        if (py >= -50 && py <= canvas.height + 50) {
          if (!started) { ctx.moveTo(px, py); started = true; }
          else ctx.lineTo(px, py);
        }
      }
      ctx.stroke();

      const disc = b * b - 4 * a * c;
      const rootsText = a === 0
        ? (b === 0 ? "دالة ثابتة" : `x = ${(-c / b).toFixed(2)}`)
        : disc > 0
          ? `${((-b + Math.sqrt(disc)) / (2 * a)).toFixed(2)} , ${((-b - Math.sqrt(disc)) / (2 * a)).toFixed(2)}`
          : disc === 0
            ? `${(-b / (2 * a)).toFixed(2)}`
            : "لا توجد جذور حقيقية";

      container.querySelector("#graphReadout").innerHTML = `
        <div class="readout" dir="ltr"><strong>y = ${a}x² + (${b})x + (${c})</strong></div>
        <div class="readout">المميز (Δ): <strong>${disc.toFixed(1)}</strong></div>
        <div class="readout">الجذور: <strong>${rootsText}</strong></div>
      `;
    };
    ga.oninput = draw;
    gb.oninput = draw;
    gc.oninput = draw;
    draw();
  }
};
