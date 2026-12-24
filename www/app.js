(function () {
  const STORAGE_KEY = "edu_platform_upgraded_v1";
  const data = window.EDU_DATA;

  const defaultState = {
    view: "home",
    grade: "all",
    subject: "all",
    search: "",
    activeLessonId: null,
    activeLabId: "projectile",
    theme: "dark",
    completed: [],
    favorites: [],
    notes: {},
    quizAnswers: {}
  };

  let state = loadState();

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return Object.assign({}, defaultState, saved, {
        view: "home",
        activeLessonId: null
      });
    } catch {
      return Object.assign({}, defaultState);
    }
  }

  function saveState() {
    try {
      const toSave = {
        theme: state.theme,
        completed: state.completed,
        favorites: state.favorites,
        notes: state.notes,
        quizAnswers: state.quizAnswers
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {}
    updateProgressUI();
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function subjectInfo(id) {
    return data.subjects.find(s => s.id === id) || { name: id, icon: "📘" };
  }

  function filteredLessons() {
    const q = state.search.trim().toLowerCase();
    return data.lessons.filter(l => {
      if (state.grade !== "all" && String(l.grade) !== String(state.grade)) return false;
      if (state.subject !== "all" && l.subject !== state.subject) return false;
      if (!q) return true;
      return (l.title + " " + l.summary + " " + l.formula + " " + subjectInfo(l.subject).name).toLowerCase().includes(q);
    });
  }

  function filteredQuizzes() {
    const q = state.search.trim().toLowerCase();
    return data.quizzes.filter(item => {
      if (state.grade !== "all" && String(item.grade) !== String(state.grade)) return false;
      if (!q) return true;
      return (item.question + " " + item.explain).toLowerCase().includes(q);
    });
  }

  function filteredVocab() {
    const q = state.search.trim().toLowerCase();
    return data.vocab.filter(v => {
      if (!q) return true;
      return (v.word + " " + v.ar + " " + v.example).toLowerCase().includes(q);
    });
  }

  function updateProgressUI() {
    const total = data.lessons.length;
    const done = state.completed.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    document.getElementById("sidebarProgressText").textContent = pct + "%";
    document.getElementById("sidebarProgressFill").style.width = pct + "%";
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const btn = document.getElementById("themeToggle");
    btn.textContent = state.theme === "dark" ? "☀️ الوضع الفاتح" : "🌙 الوضع الداكن";
  }

  function speak(text, lang) {
    if (!("speechSynthesis" in window)) {
      toast("ميزة النطق غير مدعومة في هذا المتصفح");
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang || "en-GB";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }

  function setView(view, opts) {
    state.view = view;
    if (opts && opts.lessonId !== undefined) state.activeLessonId = opts.lessonId;
    else state.activeLessonId = null;
    if (opts && opts.labId) state.activeLabId = opts.labId;
    document.querySelectorAll(".nav-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.view === view);
    });
    document.getElementById("sidebar").classList.remove("open");
    render();
  }

  function toggleComplete(id) {
    const idx = state.completed.indexOf(id);
    if (idx >= 0) {
      state.completed.splice(idx, 1);
      toast("تم إلغاء تحديد الدرس كمكتمل");
    } else {
      state.completed.push(id);
      toast("أحسنت! تم إكمال الدرس");
    }
    saveState();
    render();
  }

  function toggleFavorite(id) {
    const idx = state.favorites.indexOf(id);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      toast("تمت الإزالة من المفضلة");
    } else {
      state.favorites.push(id);
      toast("تمت الإضافة إلى المفضلة ⭐");
    }
    saveState();
    render();
  }

  function lessonCardHtml(l) {
    const s = subjectInfo(l.subject);
    const isDone = state.completed.includes(l.id);
    const isFav = state.favorites.includes(l.id);
    return `
      <article class="card">
        <div class="card-meta">
          <span class="pill grade">الصف ${l.grade}</span>
          <span class="pill">${s.icon} ${s.name}</span>
          <span class="pill">⏱ ${l.duration}</span>
          ${isDone ? '<span class="pill done">✓ مكتمل</span>' : ""}
        </div>
        <h3>${l.title}</h3>
        <p>${l.summary}</p>
        <div class="card-actions">
          <button class="btn primary" data-open-lesson="${l.id}">فتح الدرس</button>
          <button class="btn ${isFav ? "accent" : ""}" data-fav="${l.id}">${isFav ? "★ مفضل" : "☆ حفظ"}</button>
        </div>
      </article>
    `;
  }

  function renderHome(container) {
    const lessons = filteredLessons();
    const answeredCount = Object.keys(state.quizAnswers).length;
    const correctCount = data.quizzes.filter(q => state.quizAnswers[q.id] === q.answer).length;
    container.innerHTML = `
      <div class="hero">
        <h2>مرحباً بك في المنصة التعليمية المطوّرة</h2>
        <p>تعلّم بدون إنترنت عبر دروس منظّمة للصفوف من الخامس إلى الثاني عشر، مع مختبرات تفاعلية، اختبارات فورية، ومفردات إنجليزية مدعومة بالنطق الصوتي — بدون تسجيل أو أكواد تفعيل.</p>
        <div class="hero-actions">
          <button class="btn primary" id="heroCurriculum">📚 تصفّح الدروس</button>
          <button class="btn accent" id="heroLabs">🔬 فتح المختبرات التفاعلية</button>
          <button class="btn" id="heroQuizzes">✅ ابدأ اختباراً سريعاً</button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card"><div class="stat-label">الدروس المتاحة</div><div class="stat-value">${data.lessons.length}</div></div>
        <div class="stat-card"><div class="stat-label">الدروس المكتملة</div><div class="stat-value">${state.completed.length}</div></div>
        <div class="stat-card"><div class="stat-label">المختبرات التفاعلية</div><div class="stat-value">4</div></div>
        <div class="stat-card"><div class="stat-label">نتيجة الاختبارات</div><div class="stat-value">${answeredCount ? correctCount + "/" + answeredCount : "—"}</div></div>
      </div>

      <div class="section-head">
        <h2>أحدث الدروس المقترحة</h2>
        <button class="btn" id="viewAllLessons">عرض الكل ←</button>
      </div>
      <div class="grid">
        ${lessons.slice(0, 6).map(lessonCardHtml).join("") || '<div class="empty-state">لا توجد دروس مطابقة لبحثك.</div>'}
      </div>
    `;
    container.querySelector("#heroCurriculum").onclick = () => setView("curriculum");
    container.querySelector("#heroLabs").onclick = () => setView("labs");
    container.querySelector("#heroQuizzes").onclick = () => setView("quizzes");
    container.querySelector("#viewAllLessons").onclick = () => setView("curriculum");
    bindCardActions(container);
  }

  function renderCurriculum(container) {
    if (state.activeLessonId) {
      const l = data.lessons.find(x => x.id === state.activeLessonId);
      if (!l) { state.activeLessonId = null; renderCurriculum(container); return; }
      const s = subjectInfo(l.subject);
      const isDone = state.completed.includes(l.id);
      const isFav = state.favorites.includes(l.id);
      const note = state.notes[l.id] || "";
      container.innerHTML = `
        <div class="section-head">
          <button class="btn" id="backToList">→ العودة إلى الدروس</button>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn ${isFav ? "accent" : ""}" id="lessonFav">${isFav ? "★ في المفضلة" : "☆ إضافة للمفضلة"}</button>
            <button class="btn ${isDone ? "accent" : "primary"}" id="lessonComplete">${isDone ? "✓ مكتمل" : "تحديد كمكتمل"}</button>
          </div>
        </div>
        <div class="lesson-view">
          <div class="card-meta">
            <span class="pill grade">الصف ${l.grade}</span>
            <span class="pill">${s.icon} ${s.name}</span>
            <span class="pill">⏱ ${l.duration}</span>
          </div>
          <h2 style="margin:0">${l.title}</h2>
          <p style="margin:0;color:var(--text-muted)">${l.summary}</p>
          <div>
            <h3>أهم الأفكار</h3>
            <ul style="margin:0;padding-right:20px;">
              ${l.points.map(p => `<li style="margin-bottom:6px">${p}</li>`).join("")}
            </ul>
          </div>
          ${l.formula ? `<div class="formula-box">${l.formula}</div>` : ""}
          ${l.example ? `
            <div class="example-box">
              <strong>مثال محلول:</strong> ${l.example.problem}<br/>
              <span style="color:var(--text-muted)"><strong>الحل:</strong> ${l.example.solution}</span>
            </div>
          ` : ""}
          ${l.labId ? `<div><button class="btn accent" id="openRelatedLab">🔬 تجربة المختبر التفاعلي لهذا الدرس</button></div>` : ""}
          <div>
            <h3 style="margin-bottom:8px">ملاحظاتي الشخصية (تحفظ محلياً)</h3>
            <textarea class="note-area" id="lessonNote" placeholder="اكتب ملخصاً أو أسئلة لمراجعتها لاحقاً...">${note}</textarea>
            <div style="margin-top:8px"><button class="btn primary" id="saveNote">💾 حفظ الملاحظة</button></div>
          </div>
        </div>
      `;
      container.querySelector("#backToList").onclick = () => { state.activeLessonId = null; render(); };
      container.querySelector("#lessonFav").onclick = () => toggleFavorite(l.id);
      container.querySelector("#lessonComplete").onclick = () => toggleComplete(l.id);
      const labBtn = container.querySelector("#openRelatedLab");
      if (labBtn) labBtn.onclick = () => setView("labs", { labId: l.labId });
      container.querySelector("#saveNote").onclick = () => {
        state.notes[l.id] = container.querySelector("#lessonNote").value.trim();
        saveState();
        toast("تم حفظ الملاحظة محلياً");
      };
      return;
    }

    const lessons = filteredLessons();
    container.innerHTML = `
      <div class="section-head">
        <h2>المناهج والدروس (${lessons.length})</h2>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn ${state.subject === "all" ? "primary" : ""}" data-subj="all">الكل</button>
          ${data.subjects.map(s => `<button class="btn ${state.subject === s.id ? "primary" : ""}" data-subj="${s.id}">${s.icon} ${s.name}</button>`).join("")}
        </div>
      </div>
      <div class="grid">
        ${lessons.map(lessonCardHtml).join("") || '<div class="empty-state">لا توجد دروس مطابقة للتصفية الحالية.</div>'}
      </div>
    `;
    container.querySelectorAll("[data-subj]").forEach(btn => {
      btn.onclick = () => { state.subject = btn.dataset.subj; render(); };
    });
    bindCardActions(container);
  }

  function renderLabs(container) {
    const labs = [
      { id: "projectile", label: "🚀 حركة المقذوفات" },
      { id: "ohm", label: "⚡ قانون أوم والدائرة" },
      { id: "atom", label: "⚛️ نموذج بور للذرة" },
      { id: "grapher", label: "📈 راسم الدالة التربيعية" }
    ];
    container.innerHTML = `
      <div class="section-head">
        <h2>المختبرات التفاعلية</h2>
      </div>
      <div class="lab-panel">
        <div class="lab-tabs">
          ${labs.map(l => `<button class="btn ${state.activeLabId === l.id ? "primary" : ""}" data-lab="${l.id}">${l.label}</button>`).join("")}
        </div>
        <div id="labBody"></div>
      </div>
    `;
    container.querySelectorAll("[data-lab]").forEach(btn => {
      btn.onclick = () => { state.activeLabId = btn.dataset.lab; renderLabs(container); };
    });
    window.EDU_LABS.renderLab(container.querySelector("#labBody"), state.activeLabId);
  }

  function renderQuizzes(container) {
    const items = filteredQuizzes();
    const answered = items.filter(q => state.quizAnswers[q.id] !== undefined).length;
    const score = items.filter(q => state.quizAnswers[q.id] === q.answer).length;
    container.innerHTML = `
      <div class="section-head">
        <h2>الاختبارات السريعة</h2>
        <div style="display:flex;gap:10px;align-items:center;">
          <span class="pill done">النتيجة: ${score} / ${answered || items.length}</span>
          <button class="btn danger" id="resetQuiz">إعادة تعيين الإجابات</button>
        </div>
      </div>
      ${items.map((q, idx) => {
        const picked = state.quizAnswers[q.id];
        return `
          <div class="quiz-card">
            <div class="card-meta" style="margin-bottom:8px">
              <span class="pill grade">الصف ${q.grade}</span>
              <span class="pill">${subjectInfo(q.subject).icon} ${subjectInfo(q.subject).name}</span>
            </div>
            <strong>${idx + 1}. ${q.question}</strong>
            <div class="quiz-options">
              ${q.options.map((opt, oi) => {
                let cls = "quiz-opt";
                if (picked !== undefined) {
                  if (oi === q.answer) cls += " correct";
                  else if (oi === picked) cls += " wrong";
                }
                return `<button class="${cls}" data-qid="${q.id}" data-oi="${oi}">${opt}</button>`;
              }).join("")}
            </div>
            ${picked !== undefined ? `<div class="quiz-explain">💡 ${q.explain}</div>` : ""}
          </div>
        `;
      }).join("") || '<div class="empty-state">لا توجد أسئلة مطابقة للتصفية الحالية.</div>'}
    `;
    container.querySelector("#resetQuiz").onclick = () => {
      state.quizAnswers = {};
      saveState();
      render();
      toast("تم مسح إجابات الاختبار");
    };
    container.querySelectorAll(".quiz-opt").forEach(btn => {
      btn.onclick = () => {
        state.quizAnswers[btn.dataset.qid] = Number(btn.dataset.oi);
        saveState();
        render();
      };
    });
  }

  function renderVocab(container) {
    const items = filteredVocab();
    container.innerHTML = `
      <div class="section-head">
        <h2>المفردات العلمية والنطق (${items.length})</h2>
      </div>
      <div class="grid">
        ${items.map(v => `
          <article class="card">
            <div class="card-meta"><span class="pill grade">${v.pos}</span></div>
            <h3 dir="ltr" style="text-align:right">${v.word}</h3>
            <p><strong style="color:var(--accent)">${v.ar}</strong></p>
            <p dir="ltr" style="text-align:right;font-size:13px">${v.example}</p>
            <div class="card-actions">
              <button class="btn primary" data-speak="${v.word}">🔊 نطق الكلمة</button>
              <button class="btn" data-speak="${v.example}">▶ قراءة المثال</button>
            </div>
          </article>
        `).join("") || '<div class="empty-state">لا توجد مفردات مطابقة.</div>'}
      </div>
    `;
    container.querySelectorAll("[data-speak]").forEach(btn => {
      btn.onclick = () => speak(btn.dataset.speak, "en-GB");
    });
  }

  function renderFavorites(container) {
    const favLessons = data.lessons.filter(l => state.favorites.includes(l.id));
    const noteEntries = Object.entries(state.notes).filter(([, txt]) => txt && txt.trim());
    container.innerHTML = `
      <div class="section-head"><h2>المفضلة (${favLessons.length})</h2></div>
      <div class="grid" style="margin-bottom:24px">
        ${favLessons.map(lessonCardHtml).join("") || '<div class="empty-state">لم تضف أي دروس إلى المفضلة بعد.</div>'}
      </div>
      <div class="section-head"><h2>ملاحظاتي المحفوظة (${noteEntries.length})</h2></div>
      <div class="grid">
        ${noteEntries.map(([id, txt]) => {
          const l = data.lessons.find(x => x.id === id);
          return `
            <article class="card">
              <h3>${l ? l.title : id}</h3>
              <p style="white-space:pre-wrap">${txt}</p>
              <div class="card-actions">
                ${l ? `<button class="btn primary" data-open-lesson="${l.id}">فتح الدرس</button>` : ""}
              </div>
            </article>
          `;
        }).join("") || '<div class="empty-state">لا توجد ملاحظات محفوظة حتى الآن.</div>'}
      </div>
    `;
    bindCardActions(container);
  }

  function bindCardActions(container) {
    container.querySelectorAll("[data-open-lesson]").forEach(btn => {
      btn.onclick = () => setView("curriculum", { lessonId: btn.dataset.openLesson });
    });
    container.querySelectorAll("[data-fav]").forEach(btn => {
      btn.onclick = () => toggleFavorite(btn.dataset.fav);
    });
  }

  function render() {
    const container = document.getElementById("viewContainer");
    if (state.view === "home") renderHome(container);
    else if (state.view === "curriculum") renderCurriculum(container);
    else if (state.view === "labs") renderLabs(container);
    else if (state.view === "quizzes") renderQuizzes(container);
    else if (state.view === "vocab") renderVocab(container);
    else if (state.view === "favorites") renderFavorites(container);
  }

  // Init
  const gradeSelect = document.getElementById("gradeFilter");
  data.grades.forEach(g => {
    const opt = document.createElement("option");
    opt.value = String(g);
    opt.textContent = "الصف " + g;
    gradeSelect.appendChild(opt);
  });
  gradeSelect.onchange = () => { state.grade = gradeSelect.value; render(); };

  document.getElementById("globalSearch").oninput = e => {
    state.search = e.target.value;
    if (state.view === "home" || state.view === "labs" || state.view === "favorites") {
      if (state.search.trim().length > 0 && state.view !== "curriculum") {
        setView("curriculum");
        return;
      }
    }
    render();
  };

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.onclick = () => setView(btn.dataset.view);
  });

  document.getElementById("themeToggle").onclick = () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
    saveState();
  };

  document.getElementById("menuToggle").onclick = () => {
    document.getElementById("sidebar").classList.toggle("open");
  };

  applyTheme();
  updateProgressUI();
  render();
})();
