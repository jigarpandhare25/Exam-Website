/* Lightweight SPA behavior for ExamPro demo */
(() => {
  const state = {
    role: 'student',
    questions: [],
    exam: { order: [], answers: {}, current: 0, start: null, durationSec: 5*60, violations:0 }
  }

  // Elements
  const roleEl = document.getElementById('role')
  const goDash = document.getElementById('goDashboard')
  const home = document.getElementById('home')
  const dashboard = document.getElementById('dashboard')
  const dashTitle = document.getElementById('dashTitle')
  const dashContent = document.getElementById('dashContent')
  const backHome = document.getElementById('backHome')
  const tryDemo = document.getElementById('tryDemo')
  const viewFeatures = document.getElementById('viewFeatures')
  const openAdmin = document.getElementById('openAdmin')

  const examSection = document.getElementById('exam')
  const totalQs = document.getElementById('totalQs')
  const timeLeft = document.getElementById('timeLeft')
  const violations = document.getElementById('violations')
  const questionArea = document.getElementById('questionArea')
  const prevQ = document.getElementById('prevQ')
  const nextQ = document.getElementById('nextQ')
  const submitExam = document.getElementById('submitExam')

  const results = document.getElementById('results')
  const scoreSummary = document.getElementById('scoreSummary')
  const chartEl = document.getElementById('chartBreakdown')
  const backToDash = document.getElementById('backToDash')
  const themeToggle = document.getElementById('themeToggle')
  const badgesArea = document.createElement('div')
  badgesArea.className = 'badges'

  const adminPanel = document.getElementById('adminPanel')
  const qForm = document.getElementById('qForm')
  const qList = document.getElementById('qList')
  const qText = document.getElementById('qText')
  const o0 = document.getElementById('o0')
  const o1 = document.getElementById('o1')
  const o2 = document.getElementById('o2')
  const o3 = document.getElementById('o3')
  const correct = document.getElementById('correct')
  const moduleIn = document.getElementById('module')
  const chapterIn = document.getElementById('chapter')
  const difficulty = document.getElementById('difficulty')
  const clearForm = document.getElementById('clearForm')
  const adminBack = document.getElementById('adminBack')

  // simple router
  function show(section){
    [home,dashboard,examSection,results,adminPanel].forEach(s=>s.classList.add('hidden'))
    section.classList.remove('hidden')
  }

  function loadQuestions(){
    fetch('data/questions.json').then(r=>r.json()).then(data=>{
      state.questions = data;
      renderQList();
    }).catch(e=>{
      console.error('Failed to load questions',e)
      state.questions = [];
    })
  }

  // theme handling
  function applyTheme(theme){
    const root = document.documentElement
    if(theme === 'dark') root.classList.add('dark'); else root.classList.remove('dark')
    localStorage.setItem('exampro_theme', theme)
    themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙'
  }
  const savedTheme = localStorage.getItem('exampro_theme') || 'light'
  applyTheme(savedTheme)
  themeToggle.onclick = ()=>{ applyTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark') }

  // role dashboard content
  function openDashboard(){
    state.role = roleEl.value
    dashTitle.textContent = state.role[0].toUpperCase()+state.role.slice(1)+" Dashboard"
    dashContent.innerHTML = ''
    openAdmin.classList.add('hidden')
    if(state.role === 'student'){
      const btn = document.createElement('button'); btn.textContent='Start Practice Exam'; btn.onclick=()=>startExam({count:10,difficulty:'medium'});
      dashContent.appendChild(btn)
      // recent analytics sample
      const stat = document.createElement('div'); stat.innerHTML=`<strong>Last score:</strong> 82%`;
      dashContent.appendChild(stat)
    } else if(state.role === 'teacher'){
      const btn = document.createElement('button'); btn.textContent='Create Test (auto select)'; btn.onclick=()=>startExam({count:20});
      dashContent.appendChild(btn)
      dashContent.appendChild(Object.assign(document.createElement('div'),{textContent:'Class average: 78%'}))
    } else if(state.role === 'admin'){
      const btn = document.createElement('button'); btn.textContent='Open Admin Panel'; btn.onclick=()=>{ show(adminPanel); }
      dashContent.appendChild(btn)
      openAdmin.classList.remove('hidden')
    } else if(state.role === 'parent'){
      dashContent.appendChild(Object.assign(document.createElement('div'),{textContent:'Child progress: 3 tests taken, avg 79%'}))
    }
    show(dashboard)
  }

  function startExam(opts){
    // basic automatic selection: filter by difficulty if set, then random pick
    const pool = state.questions.filter(q => !opts.difficulty || q.difficulty === opts.difficulty)
    const count = Math.min(opts.count || 10, pool.length)
    const shuffled = pool.sort(()=>Math.random()-0.5).slice(0,count)
    state.exam.order = shuffled.map(q=>q.id)
    state.exam.answers = {}
    state.exam.current = 0
    state.exam.start = Date.now()
    state.exam.durationSec = (opts.durationSec || 5*60)
    state.exam.violations = 0
    totalQs.textContent = state.exam.order.length
    violations.textContent = '0'
    renderQuestion()
    show(examSection)
    startTimer()
    enableSecurityMeasures()
  }

  let timerInterval = null
  function startTimer(){
    clearInterval(timerInterval)
    timerInterval = setInterval(()=>{
      const elapsed = Math.floor((Date.now()-state.exam.start)/1000)
      const left = Math.max(0, state.exam.durationSec - elapsed)
      const m = String(Math.floor(left/60)).padStart(2,'0')
      const s = String(left%60).padStart(2,'0')
      timeLeft.textContent = `${m}:${s}`
      if(left<=0){ clearInterval(timerInterval); submitExam.click(); }
    },1000)
  }

  function getCurrentQuestion(){
    const qid = state.exam.order[state.exam.current]
    return state.questions.find(q=>q.id===qid)
  }

  function renderQuestion(){
    const q = getCurrentQuestion()
    if(!q){ questionArea.innerHTML='<em>No question</em>'; return }
    questionArea.innerHTML = ''
    const qt = document.createElement('div'); qt.className='qtext'; qt.textContent = q.text; questionArea.appendChild(qt)
    // render image if present
    if(q.image){ const img = document.createElement('img'); img.src = q.image; img.alt = q.imageAlt || 'question image'; img.style.maxWidth='100%'; img.style.borderRadius='8px'; questionArea.appendChild(img) }
    const opts = [q.options[0],q.options[1],q.options[2],q.options[3]]
    const list = document.createElement('div'); list.className='opts'
    opts.forEach((opt,i)=>{
      if(!opt) return
      const btn = document.createElement('button')
      btn.type='button'
      btn.className='opt-btn'
      btn.textContent = opt
      btn.setAttribute('role','radio')
      btn.setAttribute('aria-pressed', (state.exam.answers[q.id] == i) ? 'true' : 'false')
      btn.onclick = ()=>{
        state.exam.answers[q.id] = i
        // update visual state
        Array.from(list.children).forEach((c,idx)=>c.setAttribute('aria-pressed', String(idx===i)))
      }
      // keyboard support: Enter or Space to select
      btn.onkeydown = (e)=>{ if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click() } }
      list.appendChild(btn)
    })
    questionArea.appendChild(list)
    // update progress and chips
    const qIndex = state.exam.current + 1
    document.getElementById('qIndex').textContent = qIndex
    document.getElementById('totalQs').textContent = state.exam.order.length
    document.getElementById('qProgressBar').style.width = Math.round((qIndex/state.exam.order.length)*100) + '%'
    document.getElementById('chipDifficulty').textContent = q.difficulty ? q.difficulty.charAt(0).toUpperCase()+q.difficulty.slice(1) : '—'
    // render math if any (KaTeX auto-render runs once on load, call again for dynamic content)
    if(window.renderMathInElement){ try{ window.renderMathInElement(questionArea, {delimiters:[{left:'$$', right:'$$', display:true},{left:'$', right:'$', display:false}]}) }catch(e){} }
    // animate question
    questionArea.classList.add('fade-in')
    setTimeout(()=>questionArea.classList.remove('fade-in'),380)
  }

  prevQ.onclick = ()=>{ if(state.exam.current>0){ state.exam.current--; renderQuestion() } }
  nextQ.onclick = ()=>{ if(state.exam.current < state.exam.order.length-1){ state.exam.current++; renderQuestion() } }
  submitExam.onclick = ()=>{
    clearInterval(timerInterval)
    disableSecurityMeasures()
    const answers = state.exam.answers
    let correctCount = 0
    const breakdown = {easy:0,medium:0,hard:0}
    state.exam.order.forEach(qid=>{
      const q = state.questions.find(x=>x.id===qid)
      if(!q) return
      if(answers[qid] == q.correct) correctCount++
      breakdown[q.difficulty] = (breakdown[q.difficulty]||0)+1
    })
    const score = Math.round(100 * correctCount / state.exam.order.length)
    scoreSummary.innerHTML = `<p>Score: <strong>${score}%</strong> (${correctCount}/${state.exam.order.length})</p><p>Focus violations: ${state.exam.violations}</p>`
    renderChart(breakdown)
    // award a badge for completion
    awardBadge('Completed Test')
    show(results)
  }

  // badges (simple gamification stored in localStorage)
  function awardBadge(name){
    const key = 'exampro_badges'
    const existing = JSON.parse(localStorage.getItem(key) || '[]')
    if(!existing.includes(name)){
      existing.push(name)
      localStorage.setItem(key, JSON.stringify(existing))
    }
    renderBadges()
  }
  function renderBadges(){
    const key = 'exampro_badges'
    const existing = JSON.parse(localStorage.getItem(key) || '[]')
    badgesArea.innerHTML = ''
    existing.forEach(b=>{ const el = document.createElement('div'); el.className='badge earned'; el.textContent = b; badgesArea.appendChild(el) })
  }
  renderBadges()
  // attach badges to the student dashboard area when opened

  function renderChart(breakdown){
    const labels = Object.keys(breakdown)
    const data = Object.values(breakdown)
    new Chart(chartEl,{type:'pie',data:{labels,datasets:[{data,backgroundColor:['#9be7ff','#ffd59e','#ff9ebc']}]}})
  }

  backToDash.onclick = ()=>{ show(dashboard) }
  backHome.onclick = ()=>{ show(home) }

  // Admin question bank
  function renderQList(){
    qList.innerHTML = ''
    state.questions.forEach(q=>{
      const el = document.createElement('div'); el.className='qitem'
      el.innerHTML = `<div><strong>${q.id}.</strong> ${q.text}</div>`
      const edit = document.createElement('button'); edit.textContent='Edit'; edit.onclick=()=>loadToForm(q.id)
      const del = document.createElement('button'); del.textContent='Delete'; del.onclick=()=>{ if(confirm('Delete?')){ state.questions = state.questions.filter(x=>x.id!==q.id); persistQuestions(); renderQList() } }
      el.appendChild(edit); el.appendChild(del)
      qList.appendChild(el)
    })
  }

  function loadToForm(id){
    const q = state.questions.find(x=>x.id===id)
    if(!q) return
    qText.value = q.text
    o0.value = q.options[0] || ''
    o1.value = q.options[1] || ''
    o2.value = q.options[2] || ''
    o3.value = q.options[3] || ''
    correct.value = q.correct
    moduleIn.value = q.module || ''
    chapterIn.value = q.chapter || ''
    difficulty.value = q.difficulty || 'medium'
    qForm.dataset.editId = id
  }

  function persistQuestions(){
    // demo persistence: save to localStorage (since no backend in this demo)
    try{ localStorage.setItem('exampro_questions', JSON.stringify(state.questions)) }catch(e){ console.warn('localStorage failed',e) }
  }

  qForm.onsubmit = (e)=>{
    e.preventDefault()
    const payload = {
      id: qForm.dataset.editId || ('q'+(Date.now()%100000)),
      text: qText.value.trim(),
      options: [o0.value,o1.value,o2.value,o3.value].map(s=>s?String(s).trim():null),
      correct: Number(correct.value),
      module: moduleIn.value.trim(),
      chapter: chapterIn.value.trim(),
      difficulty: difficulty.value
    }
    const idx = state.questions.findIndex(x=>x.id===payload.id)
    if(idx>=0) state.questions[idx] = payload; else state.questions.push(payload)
    persistQuestions(); renderQList(); qForm.reset(); delete qForm.dataset.editId
  }
  clearForm.onclick = ()=>{ qForm.reset(); delete qForm.dataset.editId }
  adminBack.onclick = ()=>{ show(dashboard) }

  // Demo persistence override with localStorage data
  function hydrateFromLocal(){
    try{
      const raw = localStorage.getItem('exampro_questions')
      if(raw) state.questions = JSON.parse(raw)
    }catch(e){ }
    renderQList()
  }

  // Simple security features for demo (client-side only)
  let blurHandler = null
  function enableSecurityMeasures(){
    // block right click and keyboard shortcuts commonly used for copy/print
    document.addEventListener('contextmenu', ctxBlock)
    document.addEventListener('keydown', keyBlock)
    blurHandler = ()=>{ state.exam.violations++; violations.textContent = state.exam.violations }
    window.addEventListener('blur', blurHandler)
    // detect copy via selection
    document.addEventListener('copy', copyBlock)
  }
  function disableSecurityMeasures(){
    document.removeEventListener('contextmenu', ctxBlock)
    document.removeEventListener('keydown', keyBlock)
    window.removeEventListener('blur', blurHandler)
    document.removeEventListener('copy', copyBlock)
    blurHandler = null
  }
  function ctxBlock(e){ e.preventDefault() }
  function keyBlock(e){ if((e.ctrlKey||e.metaKey) && ['p','c','s','u'].includes(e.key.toLowerCase())) e.preventDefault() }
  function copyBlock(e){ e.preventDefault(); alert('Copying disabled during exam') }

  // load sample questions and then hydrate local
  loadQuestions()
  // if admin modifies, keep local copy
  setTimeout(hydrateFromLocal,500)

  // wire actions
  goDash.onclick = openDashboard
  tryDemo.onclick = ()=>{ roleEl.value='student'; openDashboard(); startExam({count:10}) }
  viewFeatures && (viewFeatures.onclick = ()=>{ window.scrollTo({top: document.querySelector('.card').offsetTop-20, behavior:'smooth'}) })
  openAdmin.onclick = ()=>{ show(adminPanel) }

  // quick contract note for future: inputs: question bank, actions; outputs: exam flow, analytics; error modes: empty bank, timer
})();
