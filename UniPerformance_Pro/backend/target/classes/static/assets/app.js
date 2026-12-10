
const API_BASE = "/api";
const semester=localStorage.getItem('uniSemester')==='2'?2:1;
document.documentElement.dataset.theme=localStorage.getItem('uniTheme')==='dark'?'dark':'light';
function changeSemester(v){localStorage.setItem('uniSemester',v);location.reload();}
function toggleTheme(){const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;localStorage.setItem('uniTheme',t);}

const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function csrf(){return (await fetch("/api/csrf")).json();}
async function logout(){const t=await csrf(); const f=document.createElement("form");f.method="POST";f.action="/logout";const i=document.createElement("input");i.type="hidden";i.name=t.parameterName;i.value=t.token;f.append(i);document.body.append(f);f.submit();}

const page = location.pathname.split("/").pop() || "index.html";

const demo = {
    teachers: [
        {id:1,name:"Aigerim N.",email:"aigerim@univ.kz",department:"Ақпараттық жүйелер",courses:3},
        {id:2,name:"Marat B.",email:"marat@univ.kz",department:"Бағдарламалау",courses:4},
        {id:3,name:"Dana R.",email:"dana@univ.kz",department:"Математика",courses:2}
    ],
    courses: [
        {id:1,name:"Деректер қоры",code:"DB-301",credits:5,teacher:"Aigerim N."},
        {id:2,name:"Java бағдарламалау",code:"JAVA-204",credits:6,teacher:"Marat B."},
        {id:3,name:"Математикалық модельдеу",code:"MATH-210",credits:4,teacher:"Dana R."}
    ]
};

const routes = [
    ["Dashboard","index.html","▦"],
    ["Студенттер","students.html","♙"],
    ["Оқытушылар","teachers.html","♧"],
    ["Пәндер","courses.html","▤"],
    ["Бағалар","grades.html","✎"],
    ["Аналитика","analytics.html","◫"],
    ["Есептер","reports.html","▧"],
    ["Калькулятор","calculator.html","∑"], ["Ескертулер","alerts.html","!"], ["Профиль","profile.html","◉"]
];

const titles = {
    "index.html":"Dashboard",
    "students.html":"Студенттер",
    "teachers.html":"Оқытушылар",
    "courses.html":"Пәндер",
    "grades.html":"Бағалар",
    "analytics.html":"Академиялық аналитика",
    "reports.html":"Есептер",
    "calculator.html":"Баға калькуляторы", "alerts.html":"Ақылды ескертулер", "profile.html":"Жеке кабинет"
};

// API сұранысы
async function api(url, options = {}) {
    const t = options.method && options.method !== "GET" ? await csrf() : null;
    const response = await fetch(API_BASE + url + (/^\/(grades|exams)(\/|$)/.test(url)?(url.includes("?")?"&":"?")+"semester="+semester:""), {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(t ? {[t.headerName]:t.token} : {}),
            ...(options.headers || {})
        }
    });

    if(response.redirected && response.url.includes("login.html")){location.href="/login.html";throw new Error("Қайта кіріңіз");}
    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Сервер қатесі: " + response.status);
    }

    if (response.status === 204) return null;

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

async function loadStudents() {
    return await api("/students");
}

async function loadGrades() {
    return await api("/grades");
}

async function loadCourses() {
    return await api("/courses");
}

async function loadTeachers() {
    return await api("/teachers");
}

// Беттің негізгі құрылымы
function shell(content) {
    document.body.innerHTML = `
    <div class="app">
        <aside class="sidebar">
            <div class="brand">
                <div class="brandmark university-logo"><img src="assets/university-logo.png" alt="БҚАТУ"></div>
                <div>
                    <strong>Zhangir Khan University</strong>
                    <small>ACADEMIC PORTAL</small>
                </div>
            </div>

            <div class="navlabel">WORKSPACE</div>

            <nav class="nav">
                ${routes.map(([n,u,i]) =>
                    `<a class="${page===u?'active':''}" href="${u}">
                        <span class="ico">${i}</span>${n}
                    </a>`
                ).join("")}
            </nav>

            <div class="sidebottom">
                <b>Academic year 2026–27</b>
                Оқу үлгерімін басқару<br>
                <span style="color:var(--green)">● Online</span>
            </div>
        </aside>

        <main class="main">
            <div class="topbar">
                <div class="crumb">Zhangir Khan University / ${titles[page] || ""}</div>
                <div class="topright">
                    <select aria-label="Семестр" onchange="changeSemester(this.value)"><option value="1" ${semester===1?'selected':''}>1-семестр</option><option value="2" ${semester===2?'selected':''}>2-семестр</option></select><button class="btn secondary" onclick="toggleTheme()">☀ / ☾</button><a class="btn secondary" href="alerts.html" aria-label="Ескертулер">🔔 <span id="alertCount">…</span></a>
                    <button class="btn secondary" onclick="logout()">Шығу</button><a class="account-link" href="profile.html"><span class="avatar" id="headerAvatar">A</span><span id="headerName"></span></a>
                </div>
            </div>

            ${content}

            <div class="footer">
                © 2026 Zhangir Khan University · Academic Portal
            </div>
        </main>
    </div>`;
    refreshHeader();
}

function stat(label,num,icon,trend) {
    return `
    <div class="card">
        <div class="stathead">
            <span>${label}</span>
            <span class="staticon">${icon}</span>
        </div>
        <div class="statnum">${num}</div>
        <div class="trend">${trend}</div>
    </div>`;
}

function table(headers, rows) {
    return `
    <div class="tablewrap">
        <table>
            <thead>
                <tr>${headers.map(x=>`<th>${x}</th>`).join("")}</tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>
    </div>`;
}

function person(name,sub) {
    return `
    <div class="person">
        <div class="miniavatar">
            ${String(name || "?").split(" ").map(x=>x[0]).slice(0,2).join("")}
        </div>
        <div>
            <b>${name || "—"}</b>
            <div class="muted" style="font-size:10px">${sub || ""}</div>
        </div>
    </div>`;
}

// DASHBOARD
function dashboard(){return `<div class="hero"><div><div class="eyebrow">Zhangir Khan University • 2026–2027</div><h1>Академиялық бақылау орталығы</h1><p>Студенттердің оқу үлгерімін бір жерден басқарыңыз.</p><a class="btn" href="grades.html">Журналды ашу</a></div><div class="heroart">15<span>оқу аптасы</span></div></div><div class="grid stats">${stat("Студенттер","—","♙","Тіркелген")}${stat("Оқытушылар","—","♧","Оқытушылар құрамы")}${stat("Пәндер","—","▤","Оқу бағдарламасы")}${stat("Орташа GPA","—","◈","4.0 шкаласы")}</div><div class="grid cols"><section class="card"><h2>Үздік студенттер</h2><div id="topStudents">Жүктелуде...</div></section><section class="card"><h2>GPA үлестірімі</h2><div id="gpaChart"></div><h2>Жылдам әрекеттер</h2><div class="quick"><a href="students.html">+ Студент</a><a href="courses.html">+ Пән</a><a href="teachers.html">+ Оқытушы</a></div></section></div>`;}
async function loadTopStudents(){try{const [ss,tt,cc]=await Promise.all([loadStudents(),loadTeachers(),loadCourses()]);const avg=ss.length?ss.reduce((a,b)=>a+Number(b.gpa||0),0)/ss.length:0;document.querySelectorAll('.statnum').forEach((e,i)=>e.textContent=[ss.length,tt.length,cc.length,avg.toFixed(2)][i]);document.getElementById('topStudents').innerHTML=table(['Студент','Топ','GPA'],ss.slice().sort((a,b)=>b.gpa-a.gpa).slice(0,5).map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.groupName)}</td><td>${Number(x.gpa||0).toFixed(2)}</td></tr>`).join(''));document.getElementById('gpaChart').innerHTML=[0,1,2,3].map(n=>{const count=ss.filter(x=>Math.min(3,Math.floor(Number(x.gpa||0)))===n).length;return `<div class="metric">${n}–${n+1}<div class="track"><div style="width:${ss.length?count/ss.length*100:0}%"></div></div>${count}</div>`;}).join('');}catch(e){document.getElementById('topStudents').textContent=e.message;}}
// СТУДЕНТТЕР
async function showStudents() {
    try {
        const students = await loadStudents();

        const content = `
        <h1>Студенттер</h1>
        <div class="sub">Студенттер базасын басқару</div>

        <div class="toolbar">
            <input class="search" id="search" placeholder="Студент іздеу...">
            <button class="btn" onclick="showStudentForm()">+ Студент қосу</button>
        </div>

        <section class="card">
            <div class="tablewrap">
                <table>
                    <thead>
                        <tr>
                            <th>Студент</th>
                            <th>Email</th>
                            <th>Тобы</th>
                            <th>GPA</th>
                            <th>Статус</th>
                            <th>Әрекет</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${students.map(s=>`
                            <tr>
                                <td>${esc(s.name)}</td>
                                <td>${esc(s.email)}</td>
                                <td>${esc(s.groupName || "—")}</td>
                                <td>${Number(s.gpa || 0).toFixed(2)}</td>
                                <td>${esc(s.status || "Белсенді")}</td>
                                <td>
                                    <button class="btn secondary"
                                        onclick="editStudent(${s.id})">Өзгерту</button>
                                    <button class="btn secondary"
                                        onclick="deleteStudent(${s.id})">Өшіру</button>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        </section>`;

        shell(content);
        activateSearch();

    } catch(error) {
        shell(`<h1>Студенттер</h1><section class="card">Қате: ${error.message}</section>`);
    }
}

function showStudentForm(student = null) {
    const content = `
    <h1>${student ? "Студентті өзгерту" : "Жаңа студент қосу"}</h1>

    <section class="card">
        <form id="studentForm">
            <div class="field">
                <label>Аты-жөні</label>
                <input id="studentName" value="${student?.name || ""}" required>
            </div>

            <div class="field">
                <label>Email</label>
                <input id="studentEmail" type="email" value="${student?.email || ""}" required>
            </div>

            <div class="field">
                <label>Тобы</label>
                <input id="studentGroup" value="${student?.groupName || ""}" required>
            </div>

            <div class="field">
                <label>Статус</label>
                <select id="studentStatus">
                    <option>Белсенді</option>
                    <option>Ескерту</option>
                    <option>Белсенді емес</option>
                </select>
            </div>

            <button class="btn" type="submit">Сақтау</button>
            <button class="btn secondary" type="button" onclick="showStudents()">Артқа</button>
        </form>
    </section>`;

    shell(content);

    document.getElementById("studentForm").addEventListener("submit", async e => {
        e.preventDefault();

        const data = {
            name: document.getElementById("studentName").value.trim(),
            email: document.getElementById("studentEmail").value.trim(),
            groupName: document.getElementById("studentGroup").value.trim(),
            status: document.getElementById("studentStatus").value,
            gpa: student?.gpa || 0
        };

        try {
            await api(student ? `/students/${student.id}` : "/students", {
                method: student ? "PUT" : "POST",
                body: JSON.stringify(data)
            });

            alert("Студент сақталды!");
            showStudents();

        } catch(error) {
            alert("Сақтау қатесі: " + error.message);
        }
    });
}

async function editStudent(id) {
    try {
        const students = await loadStudents();
        const student = students.find(s=>s.id===id);
        if (student) showStudentForm(student);
    } catch(error) {
        alert(error.message);
    }
}

async function deleteStudent(id) {
    if (!confirm("Студентті өшіргіңіз келе ме?")) return;

    try {
        await api(`/students/${id}`, {method:"DELETE"});
        alert("Студент өшірілді!");
        showStudents();
    } catch(error) {
        alert("Өшіру қатесі: " + error.message);
    }
}


// ПӘНДЕР
async function showCourses(){try{const [cs,ts]=await Promise.all([loadCourses(),loadTeachers()]);shell(`<h1>Пәндер</h1><div class="sub">Оқу бағдарламасын басқару</div><div class="toolbar"><input class="search" id="search" placeholder="Пән іздеу"><button class="btn" onclick="addCourseForm()">+ Пән қосу</button></div><section class="card">${table(['Пән','Код','Кредит','Оқытушы'],cs.map(c=>`<tr><td>${esc(c.name)}</td><td>${esc(c.code)}</td><td>${esc(c.credits)}</td><td>${esc(ts.find(t=>t.id===c.teacherId)?.name||'—')}</td></tr>`).join(''))}</section>`);activateSearch();}catch(e){shell(`<p>${esc(e.message)}</p>`);}}
async function showTeachers(){try{const [ts,cs]=await Promise.all([loadTeachers(),loadCourses()]);shell(`<h1>Оқытушылар</h1><div class="sub">Оқытушылар құрамын басқару</div><div class="toolbar"><input class="search" id="search" placeholder="Оқытушы іздеу"><button class="btn" onclick="addTeacherForm()">+ Оқытушы қосу</button></div><section class="card">${table(['Аты-жөні','Email','Кафедра','Пән саны'],ts.map(t=>`<tr><td>${esc(t.name)}</td><td>${esc(t.email)}</td><td>${esc(t.department)}</td><td>${cs.filter(c=>c.teacherId===t.id).length}</td></tr>`).join(''))}</section>`);activateSearch();}catch(e){shell(`<p>${esc(e.message)}</p>`);}}
function entryForm(title,fields,save,back){shell(`<h1>${title}</h1><section class="card"><form id="entry"><div class="formgrid">${fields}</div><div class="toolbar"><button type="button" class="btn secondary" id="cancel">Бас тарту</button><button class="btn">Сақтау</button></div><p id="entryError" role="alert"></p></form></section>`);document.getElementById('cancel').onclick=back;document.getElementById('entry').onsubmit=async e=>{e.preventDefault();const btn=e.target.querySelector('button[type=submit],button:not([type])');btn.disabled=true;try{await save(Object.fromEntries(new FormData(e.target)));await back();}catch(err){document.getElementById('entryError').textContent=err.message;btn.disabled=false;}};}
function field(label,name,type='text',extra=''){return `<div class="field"><label for="${name}">${label}</label><input id="${name}" name="${name}" type="${type}" required ${extra}></div>`;}
async function addCourseForm(){try{const ts=await loadTeachers();if(!ts.length){alert('Алдымен оқытушы қосыңыз');return showTeachers();}entryForm('Жаңа пән',field('Пән атауы','name')+field('Пән коды','code')+field('Кредит','credits','number','min="1" max="60"')+`<div class="field"><label>Оқытушы</label><select name="teacherId" required>${ts.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></div>`,d=>api('/courses',{method:'POST',body:JSON.stringify({...d,credits:Number(d.credits),teacherId:Number(d.teacherId)})}),showCourses);}catch(e){alert(e.message);}}
function addTeacherForm(){entryForm('Жаңа оқытушы',field('Аты-жөні','name')+field('Email','email','email')+field('Кафедра','department'),d=>api('/teachers',{method:'POST',body:JSON.stringify({...d,courses:'0'})}),showTeachers);}
// БАҒАЛАР — 15 апта, 5 рейтинг
let journalContext = null;
const ratingRows = (rows,n) => rows.filter(g=>g.weekNumber!=null && g.weekNumber>=(n-1)*3+1 && g.weekNumber<=n*3);
function ratingMean(rows){const scores=rows.filter(g=>g.score!=null).map(g=>Number(g.score));return scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length*100)/100:null;}
async function showGrades(){
 journalContext=null;
 try{
 const [grades,students,courses,exams]=await Promise.all([loadGrades(),loadStudents(),loadCourses(),api("/exams")]);
 const pairs=new Map(); grades.forEach(g=>{const k=g.studentId+':'+g.courseId;if(!pairs.has(k))pairs.set(k,[]);pairs.get(k).push(g);});
 const rows=[...pairs.values()].map(gs=>{const g=gs[0],st=students.find(s=>s.id===g.studentId),c=courses.find(c=>c.id===g.courseId);const rs=[1,2,3,4,5].map(n=>ratingMean(ratingRows(gs,n)));const avg=rs.every(x=>x!==null)?Math.round(rs.reduce((a,b)=>a+b,0)/5*100)/100:'—';const exam=exams.find(e=>Number(e.studentId)===Number(g.studentId)&&Number(e.courseId)===Number(g.courseId))?.score;const final=finalScore(avg,exam);return `<tr><td>${esc(st?.name||'—')}</td><td>${esc(st?.groupName||'—')}</td><td>${esc(c?.name||'—')}</td>${rs.map(x=>`<td>${x??'—'}</td>`).join('')}<td>${avg}</td><td>${exam??'—'}</td><td>${final??'—'}</td><td><button class="btn secondary" onclick="openJournal(${Number(g.studentId)},${Number(g.courseId)},1)">Қарау</button></td></tr>`;}).join('');
 shell(`<h1>Электрондық журнал</h1><div class="sub">15 апта · 5 рейтинг · Журналдың жаңа нұсқасы</div><div class="toolbar"><input class="search" id="search" placeholder="Студент, топ немесе пән"><button class="btn" onclick="showGradeForm()">+ Баға енгізу</button></div><section class="card">${table(['Студент','Топ','Пән','Р1','Р2','Р3','Р4','Р5','Жалпы рейтинг','Емтихан','Қорытынды','Әрекет'],rows)}</section>`);activateSearch();
 }catch(e){shell(`<p>Қате: ${esc(e.message)}</p>`);}
}
async function openJournal(sid,cid,n=1){
 journalContext={sid,cid,n};
 try{const [all,students,courses,r,exams]=await Promise.all([loadGrades(),loadStudents(),loadCourses(),api(`/grades/ratings/${sid}/${cid}`),api("/exams")]);const exam=exams.find(e=>Number(e.studentId)===sid&&Number(e.courseId)===cid)?.score;const gs=all.filter(g=>g.studentId===sid&&g.courseId===cid);const rows=n===0?gs.filter(g=>g.weekNumber==null):ratingRows(gs,n);rows.sort((a,b)=>(a.weekNumber??0)-(b.weekNumber??0)||(a.lessonNumber??0)-(b.lessonNumber??0));
 shell(`<div class="toolbar"><button class="btn secondary" onclick="showGrades()">← Журналға қайту</button></div><h1>${esc(students.find(s=>s.id===sid)?.name)} — ${esc(courses.find(c=>c.id===cid)?.name)}</h1><section class="card"><div class="rating-grid">${[1,2,3,4,5].map(i=>`<button class="rating-tile" aria-expanded="${i===n}" onclick="openJournal(${sid},${cid},${i})"><span>Р${i} · ${(i-1)*3+1}–${i*3} апта</span><strong>${r['R'+i]??'—'}</strong></button>`).join('')}</div><form id="examForm" onsubmit="saveExam(event,${sid},${cid},${n})"><label for="examScore">Емтихан бағасы (0–100)</label> <input id="examScore" type="number" min="0" max="100" step="1" required value="${exam??''}" ${exam!=null?'disabled':''}> ${exam!=null?'🔒 Сақталған':'<button class="btn" type="submit">Емтиханды сақтау</button>'}</form><p>Қорытынды (70% + 30%): <strong>${finalScore(r.semesterAverage,exam)??'—'}</strong></p><p>Орташа: ${r.semesterAverage??'—'} · Допуск: ${esc(r.admission)}</p>${gs.some(g=>g.weekNumber==null)?`<button class="btn secondary" onclick="openJournal(${sid},${cid},0)">Бұрынғы бағалар</button>`:''}</section><section class="card"><div class="toolbar"><h2>${n?'Р'+n+' — сабақ бағалары':'Бұрынғы бағалар'}</h2>${n?'<button class="btn" onclick="showGradeForm()">+ Баға қосу</button>':''}</div>${rows.length?table(['Апта','Сабақ','Күні','Балл','Әрекет'],rows.map(g=>`<tr><td>${g.weekNumber??'—'}</td><td>${g.lessonNumber??'—'}</td><td>${esc(g.gradeDate)}</td><td>${g.score??'—'}</td><td>${g.score!=null?'🔒 Сақталған':(g.weekNumber!=null&&g.lessonNumber!=null?`<input id="inlineScore${g.id}" type="number" min="0" max="100" step="1" required style="width:85px"><button class="btn" onclick="saveInlineGrade(${g.id})">Сақтау</button>`:'—')}</td></tr>`).join('')):'<p>Бағалар әлі енгізілмеген.</p>'}</section>`);
 }catch(e){shell(`<p>${esc(e.message)}</p><button class="btn" onclick="showGrades()">Артқа</button>`);}
}
function returnJournal(){return journalContext?openJournal(journalContext.sid,journalContext.cid,journalContext.n):showGrades();}
async function showGradeForm(existing=null){
    if(existing?.score!=null){alert("Сақталған баға өзгертілмейді");return;}
    try{
        const [students,courses]=await Promise.all([loadStudents(),loadCourses()]);
        shell(`<h1>${existing?"Бағаны өзгерту":"Сабақ бағасын енгізу"}</h1><section class="card"><form id="gradeForm">
        <div class="field"><label>Студент</label><select id="gradeStudent" required>${students.map(s=>`<option value="${s.id}" ${(existing?.studentId??journalContext?.sid)===s.id?"selected":""}>${esc(s.name)}</option>`).join("")}</select></div>
        <div class="field"><label>Пән</label><select id="gradeCourse" required>${courses.map(c=>`<option value="${c.id}" ${(existing?.courseId??journalContext?.cid)===c.id?"selected":""}>${esc(c.name)}</option>`).join("")}</select></div>
        <div class="field"><label>Апта (1–15)</label><input id="gradeWeek" type="number" min="1" max="15" required value="${existing?.weekNumber??(journalContext?.n? (journalContext.n-1)*3+1:1)}"></div>
        <div class="field"><label>Сабақ нөмірі</label><input id="gradeLesson" type="number" min="1" required value="${existing?.lessonNumber??1}"></div>
        <div class="field"><label>Сабақ күні</label><input id="gradeDate" type="date" required value="${existing?.gradeDate||new Date().toLocaleDateString('en-CA')}"></div>
        <div class="field"><label>Балл (0–100)</label><input id="gradeScore" type="number" min="0" max="100" required value="${existing?.score??""}"></div>
        <button class="btn" type="submit">Сақтау</button><button class="btn secondary" type="button" onclick="returnJournal()">Артқа</button></form></section>`);
        document.getElementById("gradeForm").addEventListener("submit",async e=>{
            e.preventDefault();
            const body={studentId:+document.getElementById("gradeStudent").value,courseId:+document.getElementById("gradeCourse").value,
            weekNumber:+document.getElementById("gradeWeek").value,lessonNumber:+document.getElementById("gradeLesson").value,
            gradeDate:document.getElementById("gradeDate").value,score:+document.getElementById("gradeScore").value};
            if(!confirm("Сақталған бағаны кейін өзгерту мүмкін емес. Сақтайсыз ба?"))return;
            try{await api(existing?`/grades/${existing.id}`:"/grades",{method:existing?"PUT":"POST",body:JSON.stringify({...body,semester})});returnJournal();}
            catch(err){alert("Сақтау қатесі: "+err.message);}
        });
    }catch(e){alert(e.message);}
}
async function saveInlineGrade(id){
 const input=document.getElementById('inlineScore'+id);
 if(!input || input.value.trim()==='' || !input.checkValidity()){alert('0–100 аралығында бүтін балл енгізіңіз');return;}
 if(!confirm("Бағаны біржола сақтайсыз ба?"))return;
 const score=Number(input.value); input.disabled=true;
 try{
  const g=(await loadGrades()).find(x=>x.id===id);
  if(!g)throw new Error('Баға табылмады');
  await api('/grades/'+id,{method:'PUT',body:JSON.stringify({studentId:g.studentId,courseId:g.courseId,weekNumber:g.weekNumber,lessonNumber:g.lessonNumber,gradeDate:g.gradeDate,score,semester:g.semester??semester})});
  await returnJournal();
 }catch(e){input.disabled=false;alert('Сақтау қатесі: '+e.message);}
}
async function editGrade(id){
    try{const grades=await loadGrades();const grade=grades.find(g=>g.id===id);if(grade)showGradeForm(grade);}
    catch(e){alert(e.message);}
}
async function deleteGrade(id){
    if(!confirm("Бағаны өшіру керек пе?"))return;
    try{await api(`/grades/${id}`,{method:"DELETE"});returnJournal();}catch(e){alert(e.message);}
}

// ІЗДЕУ
function activateSearch() {
    const search = document.getElementById("search");
    if (!search) return;

    search.addEventListener("input", e=>{
        const value = e.target.value.toLowerCase();

        document.querySelectorAll("tbody tr").forEach(row=>{
            row.style.display = row.innerText.toLowerCase().includes(value)
                ? ""
                : "none";
        });
    });
}

// АНАЛИТИКА
function analytics() {
    return `
    <h1>Академиялық аналитика</h1>
    <div class="grid stats">
        ${stat("Орташа GPA","3.45","◈","Академиялық көрсеткіш")}
        ${stat("Өту көрсеткіші","92.4%","✓","Жалпы нәтиже")}
        ${stat("Үздік студенттер","186","★","Жоғары үлгерім")}
        ${stat("Қайта тапсыру","7.6%","↻","Қосымша бақылау")}
    </div>`;
}

// ЕСЕПТЕР

// ЕСЕПТЕР
async function showReports() {
    try {
        const [students, courses, grades] = await Promise.all([
            loadStudents(),
            loadCourses(),
            loadGrades()
        ]);

        const average = grades.length
            ? (grades.reduce((sum, g) => sum + Number(g.score || 0), 0) / grades.length).toFixed(2)
            : "0.00";

        const excellent = grades.filter(g => Number(g.score) >= 90).length;
        const low = grades.filter(g => Number(g.score) < 50).length;

        shell(`
            <h1>Есептер</h1>
            <div class="sub">Университеттің оқу үлгерімі бойынша есептері</div>

            <div class="stats">
                <div class="card">
                    <h3>Студенттер саны</h3>
                    <h2>${students.length}</h2>
                </div>

                <div class="card">
                    <h3>Пәндер саны</h3>
                    <h2>${courses.length}</h2>
                </div>

                <div class="card">
                    <h3>Бағалар саны</h3>
                    <h2>${grades.length}</h2>
                </div>

                <div class="card">
                    <h3>Орташа балл</h3>
                    <h2>${average}</h2>
                </div>
            </div>

            <section class="card">
                <h2>Оқу үлгерімі туралы есеп</h2>

                ${table(
                    ["Көрсеткіш", "Нәтиже"],
                    `
                        <tr><td>Жоғары нәтиже (90–100)</td><td>${excellent}</td></tr>
                        <tr><td>Төмен нәтиже (50-ден төмен)</td><td>${low}</td></tr>
                        <tr><td>Жалпы бағалар саны</td><td>${grades.length}</td></tr>
                        <tr><td>Студенттер саны</td><td>${students.length}</td></tr>
                        <tr><td>Оқу пәндері саны</td><td>${courses.length}</td></tr>
                    `
                )}

                <button onclick="window.print()">Есепті басып шығару</button>
            </section>
        `);

    } catch (error) {
        shell(`
            <h1>Есептер</h1>
            <section class="card">Қате: ${error.message}</section>
        `);
    }
}


// ПРОФИЛЬ

// ЖЕКЕ КАБИНЕТ
function avatarMarkup(photo,name){return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(photo||'')?`<img src="${esc(photo)}" alt="Профиль фотосы">`:esc((name||'A').trim().charAt(0).toUpperCase());}
function paintHeader(p){const a=document.getElementById('headerAvatar'),n=document.getElementById('headerName');if(a)a.innerHTML=avatarMarkup(p.photo,p.name);if(n)n.textContent=p.name||'';}
async function refreshHeader(){api('/profile').then(paintHeader).catch(()=>{});try{const alerts=await collectAlerts();const el=document.getElementById('alertCount');if(el)el.textContent=alerts.length;}catch(e){const el=document.getElementById('alertCount');if(el)el.textContent='!';}}
async function showProfile(){
 try{const [p,account]=await Promise.all([api('/profile'),api('/account')]);let photo=p.photo||'';
 shell(`<h1>Жеке кабинет</h1><p class="sub">Жеке ақпарат пен фотосуретті басқару</p><div class="profile-layout"><section class="card profile-summary"><div class="profile-avatar" id="profileAvatar">${avatarMarkup(photo,p.name)}</div><h2 id="profileDisplay">${esc(p.name)}</h2><p class="sub">Әкімші · Zhangir Khan University</p><label class="btn secondary" for="photoFile">Фото таңдау</label><input id="photoFile" type="file" accept="image/png,image/jpeg,image/webp" hidden><button class="btn secondary" id="removePhoto">Фотоны өшіру</button><p class="sub">PNG, JPEG, WebP · 1 МБ дейін</p></section><section class="card"><h2>Жеке мәліметтер</h2><form id="profileForm"><div class="field"><label for="profileName">Аты-жөні</label><input id="profileName" required maxlength="120" value="${esc(p.name)}"></div><div class="field"><label for="profileEmail">Email</label><input id="profileEmail" type="email" maxlength="254" value="${esc(p.email)}"></div><button class="btn" id="profileSave">Өзгерістерді сақтау</button><p id="profileStatus" role="status"></p></form></section></div><section class="card" style="margin-top:20px"><h2>Аккаунт қауіпсіздігі</h2><form id="accountForm"><div class="field"><label for="accountName">Логин</label><input id="accountName" autocomplete="username" required pattern="[A-Za-z0-9_.-]{3,50}" value="${esc(account.username)}"></div><div class="field"><label for="oldPassword">Қазіргі құпиясөз</label><input id="oldPassword" type="password" autocomplete="current-password" required></div><div class="field"><label for="newPassword">Жаңа құпиясөз (кемінде 12 таңба)</label><input id="newPassword" type="password" autocomplete="new-password" minlength="12"><small>Тек логинді өзгертсеңіз, бос қалдырыңыз.</small></div><div class="field"><label for="confirmPassword">Жаңа құпиясөзді қайталау</label><input id="confirmPassword" type="password" autocomplete="new-password"></div><button class="btn" id="accountSave">Логин мен құпиясөзді сақтау</button><p id="accountStatus" role="status"></p></form></section>`);
 const $=id=>document.getElementById(id),preview=()=>{$('profileAvatar').innerHTML=avatarMarkup(photo,$('profileName').value);$('profileDisplay').textContent=$('profileName').value;};$('profileName').oninput=preview;$('photoFile').onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>1048576||!['image/png','image/jpeg','image/webp'].includes(f.type)){$('profileStatus').textContent='Фото форматы немесе көлемі жарамсыз';e.target.value='';return;}const r=new FileReader();$('profileSave').disabled=true;r.onload=()=>{photo=r.result;preview();$('profileSave').disabled=false;};r.onerror=()=>{$('profileSave').disabled=false;$('profileStatus').textContent='Фото оқу қатесі';};r.readAsDataURL(f);};$('removePhoto').onclick=()=>{photo='';$('photoFile').value='';preview();};$('profileForm').onsubmit=async e=>{e.preventDefault();$('profileSave').disabled=true;try{const saved=await api('/profile',{method:'PUT',body:JSON.stringify({name:$('profileName').value.trim(),email:$('profileEmail').value,photo})});paintHeader(saved);$('profileStatus').textContent='Өзгерістер сақталды';}catch(err){$('profileStatus').textContent='Сақтау қатесі: '+err.message;}finally{$('profileSave').disabled=false;}};
 $('accountForm').onsubmit=async e=>{e.preventDefault();const status=$('accountStatus'),button=$('accountSave');if($('newPassword').value!==$('confirmPassword').value){status.textContent='Құпиясөздер сәйкес емес';return;}button.disabled=true;try{const t=await csrf();const r=await fetch('/api/account',{method:'PUT',headers:{'Content-Type':'application/json',[t.headerName]:t.token},body:JSON.stringify({username:$('accountName').value,currentPassword:$('oldPassword').value,newPassword:$('newPassword').value,confirmPassword:$('confirmPassword').value})});if(r.redirected){location.href='/login.html';return;}if(!r.ok){status.textContent=({400:'Логин немесе жаңа құпиясөз талапқа сай емес',403:'Қазіргі құпиясөз қате немесе сессия аяқталған',409:'Бұл логин бос емес'})[r.status]||'Сақтау қатесі';return;}alert('Өзгерістер сақталды. Жаңа деректермен кіріңіз.');location.href='/login.html';}catch(err){status.textContent='Серверге қосылу қатесі';}finally{button.disabled=false;}};
 }catch(e){shell(`<p>${esc(e.message)}</p>`);}
}
function showCalculator(){shell(`<h1>Баға калькуляторы</h1><p class="sub">${semester}-семестр · Рейтинг 70% + емтихан 30%</p><div class="profile-layout"><section class="card"><h2>Балл енгізу</h2><div class="formgrid">${[['Рейтинг','calcR',80],['Емтихан','calcE',90],['Қалаған баға','calcT',85]].map(([label,id,v])=>`<div class="field"><label for="${id}">${label}</label><input id="${id}" type="number" min="0" max="100" step="0.01" value="${v}" required></div>`).join('')}</div><button class="btn" id="calcGo">Есептеу</button></section><section class="card"><h2>Қорытынды балл</h2><div class="calc-big" id="calcResult"></div><p id="calcParts"></p><div class="track"><div id="calcBar"></div></div><p id="calcNeed" role="status"></p></section></div>`);const $=id=>document.getElementById(id);const inputs=['calcR','calcE','calcT'].map($);const update=()=>{if(inputs.some(i=>!i.checkValidity())){$('calcResult').textContent='—';$('calcNeed').textContent='0–100 балл енгізіңіз';$('calcParts').textContent='';$('calcBar').style.width='0%';return;}const [r,e,t]=inputs.map(i=>+i.value);const need=Math.max(0,Math.ceil((t-r*.7)/.3-1e-8));$('calcResult').textContent=finalScore(r,e);$('calcParts').textContent=`Рейтинг: ${(r*.7).toFixed(2)} + емтихан: ${(e*.3).toFixed(2)}`;$('calcBar').style.width=finalScore(r,e)+'%';$('calcNeed').textContent=need>100?'Мақсатқа жету мүмкін емес':'Қажетті емтихан балы: '+need;};inputs.forEach(i=>i.addEventListener('input',update));$('calcGo').onclick=update;update();}
async function collectAlerts(){const [gs,ss,cs]=await Promise.all([loadGrades(),loadStudents(),loadCourses()]);const pairs=new Map();gs.forEach(g=>{const k=g.studentId+':'+g.courseId;if(!pairs.has(k))pairs.set(k,[]);pairs.get(k).push(g);});const out=[];for(const v of pairs.values()){const g=v[0],rs=[1,2,3,4,5].map(n=>ratingMean(ratingRows(v,n))),weeks=new Set(v.filter(x=>x.weekNumber!=null&&x.score!=null).map(x=>x.weekNumber));const max=Math.max(0,...weeks);const missing=Array.from({length:max},(_,i)=>i+1).filter(w=>!weeks.has(w));const notes=[];if(rs.some(r=>r!==null&&r<50))notes.push(['low','50-ден төмен рейтинг']);if(rs.some((r,i)=>i>0&&r!==null&&rs[i-1]!==null&&r<rs[i-1]))notes.push(['mid','Рейтинг төмендеген']);if(missing.length)notes.push(['mid','Бағасы жоқ апталар: '+missing.join(', ')]);for(const [level,note] of notes)out.push({level,note,name:ss.find(s=>s.id===g.studentId)?.name||'—',course:cs.find(c=>c.id===g.courseId)?.name||'—'});}return out;}
async function showAlerts(){shell(`<h1>Ақылды ескертулер</h1><p class="sub">${semester}-семестр · 50 балл — ақпараттық шек, ресми допуск ережесі емес</p><section class="card" id="alertPanel">Жүктелуде...</section>`);try{const rows=await collectAlerts();const el=document.getElementById('alertPanel');if(!el)return;el.innerHTML=`<div class="alert-summary"><strong>${rows.length} ескерту</strong><span>${rows.filter(x=>x.level==='low').length} төмен рейтинг</span></div>${rows.length?table(['Студент','Пән','Ескерту'],rows.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.course)}</td><td><span class="score ${x.level}">${esc(x.note)}</span></td></tr>`).join('')):'<p>Тіркелген бағалар бойынша ескерту жоқ.</p>'}<p class="sub">Тек бағасы бар студент–пән жұптары тексеріледі. Болашақ апталар есептелмейді. Допуск ережесі бапталмаған.</p>`;}catch(e){document.getElementById('alertPanel').textContent='Жүктеу қатесі: '+e.message;}}

// БЕТТЕРДІ ІСКЕ ҚОСУ
if (page === "login.html") {
 document.body.innerHTML=`<div class="login"><div class="loginbox"><div class="brandmark university-logo"><img src="assets/university-logo.png" alt="БҚАТУ"></div><h1>Zhangir Khan University</h1><p class="sub">Zhangir Khan University • Жеке кабинетке кіру</p><form action="/login" method="POST" id="loginForm"><div class="field"><label>Логин</label><input name="username" autocomplete="username" required></div><div class="field"><label>Құпиясөз</label><input name="password" type="password" autocomplete="current-password" required></div><button class="btn" disabled>Кіру</button><p id="loginError" role="alert"></p></form></div></div>`;
 if(location.search.includes('error'))document.getElementById('loginError').textContent='Логин немесе құпиясөз қате';
 csrf().then(t=>{const f=document.getElementById('loginForm');const i=document.createElement('input');i.type='hidden';i.name=t.parameterName;i.value=t.token;f.append(i);f.querySelector('button').disabled=false;}).catch(()=>document.getElementById('loginError').textContent='Серверге қосылу қатесі');
} else if (page === "index.html") {
    shell(dashboard());
    loadTopStudents();
} else if (page === "students.html") {
    showStudents();
} else if (page === "grades.html") {
    showGrades();
} else if (page === "courses.html") {
    showCourses();
} else if (page === "teachers.html") {
    showTeachers();
} else if (page === "analytics.html") {
    shell(analytics());
} else if (page === "reports.html") {
    showReports();
} else if (page === "calculator.html") {
    showCalculator();
} else if (page === "alerts.html") {
    showAlerts();
} else if (page === "profile.html") {
    showProfile();
} else {
    shell(dashboard());
}




// Sorting: delegated click handler, including dynamically loaded tables.
const sortState = new WeakMap();
function markSortable(){
 document.querySelectorAll('table thead th').forEach(h=>{
 if(h.dataset.sortLabel || /Әрекет|Действия/i.test(h.textContent)) return;
 h.dataset.sortLabel=h.textContent.trim(); h.textContent=h.dataset.sortLabel+' ↕';
 h.style.cursor='pointer'; h.tabIndex=0; h.setAttribute('aria-sort','none');
 });
}
function sortColumn(h){
 const t=h.closest('table'), i=h.cellIndex, old=sortState.get(t), d=old?.i===i?-old.d:1;
 sortState.set(t,{i,d});
 const value=c=>(c?.querySelector('input,select')?.value ?? c?.textContent ?? '').trim();
 const missing=v=>!v||v==='—'||v==='-';
 const num=v=>/^[+-]?\d+(?:[.,]\d+)?$/.test(v);
 for(const b of t.tBodies){
 const rows=Array.from(b.rows); if(rows.some(r=>r.cells.length!==h.parentElement.cells.length))continue;
 rows.sort((a,b)=>{const x=value(a.cells[i]),y=value(b.cells[i]); if(missing(x)||missing(y))return Number(missing(x))-Number(missing(y)); return d*(num(x)&&num(y)?Number(x.replace(',','.'))-Number(y.replace(',','.')):x.localeCompare(y,'kk',{numeric:true,sensitivity:'base'}));});
 rows.forEach(r=>b.appendChild(r));
 }
 t.querySelectorAll('th[data-sort-label]').forEach(k=>{k.textContent=k.dataset.sortLabel+' '+(k===h?(d===1?'↑':'↓'):'↕');k.setAttribute('aria-sort',k===h?(d===1?'ascending':'descending'):'none');});
}
document.addEventListener('click',e=>{const h=e.target.closest('th[data-sort-label]');if(h)sortColumn(h);});
document.addEventListener('keydown',e=>{const h=e.target.closest('th[data-sort-label]');if(h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();sortColumn(h);}});
new MutationObserver(markSortable).observe(document.body,{childList:true,subtree:true});markSortable();

function finalScore(r,e){return r==null||r==='—'||e==null?null:Math.round((Number(r)*0.7+Number(e)*0.3)*100)/100;}
async function saveExam(event,sid,cid,n){event.preventDefault();const input=document.getElementById('examScore');if(!input.reportValidity()||input.disabled||!confirm('Емтихан бағасын біржола сақтайсыз ба?'))return;try{await api(`/exams/${sid}/${cid}`,{method:'PUT',body:JSON.stringify({score:Number(input.value)})});await openJournal(sid,cid,n);}catch(e){alert(e.message);}}
