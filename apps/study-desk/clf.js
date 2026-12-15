const clfKey = 'dgversal-clf-c02-v1';
const guideUrl = 'https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/';
const serviceGroups = [0,5,10,15,20,25,29];
const appendix = {title:'Additional services', sections:serviceGroups.slice(0,-1).map((start,i)=>{
  const items=clfServices.slice(start,serviceGroups[i+1]);
  return [items[0][0],items[0][1]+' through '+items.at(-1)[1],items.map(x=>x[1]+' · '+x[2]).join('\n\n')];
})};
const course = [...clfChapters,appendix];
const state = {screen:'overview',chapter:0,positions:{},read:{},attempts:{},scores:{}};
try { const saved=JSON.parse(localStorage.getItem(clfKey)); if(saved?.attempts && saved?.read) Object.assign(state,saved); } catch {}
function persistClf(){try{localStorage.setItem(clfKey,JSON.stringify(state))}catch{statusBox.textContent='Browser storage is unavailable. Keep this page open to retain this session.'}}
function shuffle(items){
 const copy=[...items];
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy;
}
const servicePrompts = [
 'A new startup wants to investigate AWS credits and startup guidance.',
 'An order event needs to reach a target only when its attributes match a rule.',
 'Contractors need one streamed Windows application without an entire desktop.',
 'An analyst wants to query CSV files in S3 using SQL without creating a database server.',
 'A frontend team wants a managed way to host and deliver its web app.',
 'A mobile application needs a managed GraphQL endpoint.',
 'Thousands of independent simulation jobs must wait for available compute.',
 'An administrator needs an AWS CLI terminal directly inside the browser.',
 'A mobile team wants to reproduce an issue on a real hosted phone.',
 'A processing workflow must branch after validation and retry a failed step.',
 'Several AWS services require a common backup retention policy.',
 'A consumer app needs end-user registration and sign-in.',
 'Customer calls need queues, routing and agent workflows.',
 'A migration must copy a source database while continuing to capture changes.',
 'Linux instances in multiple zones need a shared NFS mount.',
 'A data team needs managed clusters for Apache Spark.',
 'An analyst needs a catalog and a managed ETL job for lake data.',
 'Operations wants findings about vulnerable packages on supported compute.',
 'A fleet of sensors must publish telemetry to a managed cloud message endpoint.',
 'A factory gateway must process device messages while offline.',
 'Which historical service in the guide connected buyers with independent AWS experts?',
 'Several applications must consume a live stream of sensor records.',
 'A compliance team needs to discover sensitive data inside S3 objects.',
 'A company wants AWS to assist with ongoing operations for its infrastructure.',
 'A fraud analyst traverses connections between accounts and transactions.',
 'A worker should retrieve jobs from a buffer even when the producer has gone offline.',
 'Which book-era product addressed enterprise file sharing and collaboration?',
 'New hires need a complete hosted desktop they can access remotely.',
 'A developer needs a trace of a single request through several services.'
];
const serviceCards=clfServices.map(([,name,description],i)=>[name,servicePrompts[i],description]);
const appendixFinal=[
 [1,'A startup asks where to find AWS startup credits and technical resources. Which program fits?','AWS Activate'],
 [5,'A help desk needs to follow a slow request across several services. Which tool traces the request?','AWS X-Ray'],
 [7,'Several Linux hosts need a shared NFS file system. What should they mount?','Amazon EFS'],
 [8,'A company must replicate ongoing database changes during a migration. Which service fits?','AWS DMS'],
 [10,'A workflow needs branching and retries across multiple tasks. Which service coordinates the states?','AWS Step Functions']
];
// Related answer choices make later questions require finer distinctions.
const comparisonGroups = [
 [[0,1,2,3],[7,8,9,6],[10,11,12,4]],
 [[0,1,4,5,6],[2,3,5,6],[7,8],[9,10,11],[13,14]],
 [[2,3,4,5],[6,7],[8,9],[10,11,12,13,14]],
 [[0,1,5,9],[2,3,4],[6,7,9,10],[8,9,10],[11,12,13]],
 [[0,2,3,4,5],[1,4,5],[6,7],[8,12],[9,10,11],[13,14]],
 [[1,2],[3,4,0],[5,6,7,8],[7,9,10],[11,12,13,14]],
 [[1,2,11],[3,4],[5,6,7,8],[9,10,12,13,14]],
 [[0,1,5],[2,3,4,7],[5,6,7],[8,9,10,12],[11,12,14]],
 [[0,1,5],[2,3,4],[6,7],[8,9],[10,11,12,13,14]],
 [[0,1,2],[3,6,7,8],[4,5,10,11,12],[9,13,14]],
 [[0,1,2,3],[4,5,6,7,8],[9,10,11,12],[13,14]],
 [[0,1,2,3,4,5],[6,4],[7,8,9],[10,11,12,13,14]],
 [[1,9,21,25],[2,26,27],[3,15,16],[4,5,11],[6,15],[7,8],[10,13,14],[17,22,28],[18,19,21],[0,20,23],[12,24]]
];
function quizTargets(id, previous){
 if(id==='final'){
   return clfChapters.flatMap((chapter,i)=>chapter.final.map(([original,answer],j)=>{
     const extra=j===4 && appendixFinal.find(row=>row[0]===i);
     return {chapter:extra?12:i,answer:extra?extra[2]:answer,prompts:[extra?extra[1]:original,finalScenarios[i][j]]};
   }));
 }
 const i=Number(id), cards=i===12?serviceCards:course[i].cards;
 // Keep the same 15 appendix objectives across retakes, including older saved quizzes.
 const answers=i===12 && previous ? previous.items.map(item=>item.correct) : shuffle(cards.map(card=>card[0])).slice(0,15);
 return answers.map(answer=>({chapter:i,answer,prompts:quizScenarios[i][answer]}));
}
function newAttempt(id){
 const previous=state.attempts[id];
 // Older finals used today's version A prompts. Resume them intact and start retakes on B.
 const version=previous ? 1-(previous.version ?? 0) : 0;
 const ranked=shuffle(quizTargets(id,previous)).map(target=>{
   const cards=target.chapter===12?serviceCards:course[target.chapter].cards;
   const index=cards.findIndex(card=>card[0]===target.answer);
   const related=new Set(comparisonGroups[target.chapter].filter(group=>group.includes(index)).flat());
   related.delete(index);
   return {target,cards,index,related};
 }).sort((a,b)=>a.related.size-b.related.size);
 const items=ranked.map(({target,cards,index,related},n)=>{
   const others=cards.filter((_,i)=>i!==index).map(card=>card[0]);
   const near=shuffle([...related].map(i=>cards[i][0]));
   // Move from broad recognition to choosing among several plausible alternatives.
   const tier=Math.floor(3*n/ranked.length);
   const preferred=near.slice(0,[0,1,3][tier]);
   const rest=shuffle(others.filter(name=>!preferred.includes(name)));
   const options=shuffle([target.answer,...preferred,...rest.slice(0,3-preferred.length)]);
   return {prompt:target.prompts[version],correct:target.answer,why:cards[index][2],topic:course[target.chapter].title,options};
 });
 return {version,items,answers:[],index:0,finished:false};
}
const readCount=i=>course[i].sections.filter((_,j)=>state.read[i+'-'+j]).length;
const readAll=i=>readCount(i)===course[i].sections.length;
const finalReady=()=>course.every((_,i)=>readAll(i)&&state.scores[i]);
const button=(label,action,cls='')=>'<button class="'+cls+'" data-clf="'+action+'">'+esc(label)+'</button>';
const label=i=>i===12?'Appendix B':'Chapter '+(i+1);
function bookReader(page, label, chapter = 'intro'){
 return '<details class="book-reader" data-pdf-page="'+page+'" data-chapter="'+chapter+'"><summary>'+esc(label)+'</summary></details>';
}
document.addEventListener('toggle',event=>{
 const panel=event.target;
 if(!panel.matches?.('.book-reader') || !panel.open || panel.querySelector('iframe'))return;
 const frame=document.createElement('iframe');
 frame.title='AWS Cloud Practitioner study guide';
 const page=panel.dataset.pdfPage;
 if(location.protocol==='file:'){
   const hint=document.createElement('p');
   hint.textContent='Serve Study Desk over local HTTP to open the chapter reader.';
   if(!panel.querySelector('p')) panel.append(hint);
   return;
 }
 frame.src='reader.html?'+new URLSearchParams({chapter:panel.dataset.chapter,page,zoom:s.pdfZoom});
 panel.append(frame);
},true);
function overview(){
 const completed=course.filter((_,i)=>state.scores[i]).length;
 const rows=course.map((chapter,i)=>{
  const score=state.scores[i],attempt=state.attempts[i];
  const detail=score?'Last quiz '+score.last+'/15 · best '+score.best+'/15':attempt?'Quiz in progress':readCount(i)+' / '+chapter.sections.length+' sections studied';
  return '<div class="row"><div><small>'+label(i)+' · '+detail+'</small><strong>'+esc(chapter.title)+'</strong></div><div class="actions">'+button(score?'Review':readCount(i)||attempt?'Resume':'Study','chapter:'+i)+quizButton(String(i))+'</div></div>';
 }).join('');
 return '<h1>AWS exam prep</h1><p class="sub">AWS Certified Cloud Practitioner · CLF-C02</p><section class="hero"><div><span class="tag">BOOK LEARNING PATH</span><h2>Cloud Practitioner</h2><p>Study one section, check your understanding, then return when you’re ready.</p></div><div><strong>'+completed+' / 13 quizzes completed</strong><progress value="'+completed+'" max="13" aria-label="Completed quizzes"></progress></div></section><section class="card"><h2>Your study guide</h2><p>Ben Piper and David Clinton, second edition. Page references use the printed numbers in your PDF. Use the introduction and assessment test for orientation. Appendix A explains the book’s own review questions.</p>'+bookReader(25,'Read the introduction and assessment')+rows+'</section><section class="card"><h2>Final practice quiz</h2><p>60 mixed questions. Finish each reading and its quiz, including Appendix B, to unlock the final.</p>'+ (finalReady()?quizButton('final'):'<p class="meta">Locked · '+(13-completed)+' quizzes remaining · '+course.filter((_,i)=>!readAll(i)).length+' readings remaining</p>')+'</section>'+examResources()+'<section class="card"><h2>Related practice</h2><div class="row"><strong>Understand shared responsibility</strong><button data-action="open-2">Open lesson</button></div></section>';
}
function examResources(){
 return '<details class="card"><summary>Exam objectives and current AWS references</summary><p>Use the official task statements alongside the book. Check these topics when reviewing each domain.</p><ul><li>Cloud concepts · Chapters 1, 4 and 12. Review cloud economics, the six Well-Architected pillars, adoption and migration. AWS CAF groups organizational readiness into business, people, governance, platform, security and operations perspectives. Compare rehosting an existing workload with replatforming it on a managed service.</li><li>Security and compliance · Chapters 4–6. Practice shared responsibility, access management, governance, audit evidence and security resources. Compare Identity Center for workforce access with Cognito for application users.</li><li>Cloud technology and services · Chapters 4 and 6–12, Appendix B. Map deployment methods, infrastructure, compute, database, network, storage, AI, analytics and integration services to workloads. Compare SNS fan-out with SQS buffering and EKS orchestration with Fargate compute.</li><li>Billing, pricing and support · Chapters 2, 3, 6 and 7. Practice purchasing models, cost management and technical resources. Compare a predeployment estimate with actual usage reports and budget alerts.</li></ul><p><a href="'+guideUrl+'">Official exam guide</a> · <a href="https://aws.amazon.com/free/">Current Free Tier</a> · <a href="https://aws.amazon.com/premiumsupport/plans/">Current support plans</a> · <a href="https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html">Current in-scope service list</a></p></details>';
}
function quizButton(id){
 const attempt=state.attempts[id],score=state.scores[id];
 if(attempt?.finished)return button('View results','quiz:'+id,'primary')+' '+button('Retake quiz','start:'+id);
 return button(attempt?'Resume quiz':score?'Retake quiz':'Start quiz',(attempt?'quiz:':'start:')+id,'primary');
}
function reading(){
 const i=state.chapter,ch=course[i],j=state.positions[i]||0,[page,title,body]=ch.sections[j];
 const marked=state.read[i+'-'+j];
 const nextReading=marked
   ? (j<ch.sections.length-1 ? button('Next section','section:'+(j+1)) : button('Back to all chapters','overview'))
   : button('Mark studied'+(j<ch.sections.length-1?' and continue':''),'mark','primary');
 const confirmation=readAll(i)?'<p class="feedback" role="status">Reading complete. All sections are marked as studied.</p>':'';
 const list=ch.sections.map(([p,t],n)=>'<button class="choice" '+(n===j?'aria-current="step" ':'')+'data-clf="section:'+n+'">'+(state.read[i+'-'+n]?'✓ ':'')+esc(t)+' · p. '+p+'</button>').join('');
 return button('All chapters','overview')+'<h1>'+esc(ch.title)+'</h1><p class="sub">'+label(i)+' · '+readCount(i)+' of '+ch.sections.length+' sections studied</p><section class="card"><small>SECTION '+(j+1)+' / '+ch.sections.length+' · BOOK PAGE '+page+'</small><h2>'+esc(title)+'</h2><p class="study-text">'+esc(body)+'</p>'+bookReader(Number(page)+38,'Read the guide · page '+page,i)+'<div class="actions">'+(j?button('Previous section','section:'+(j-1)):'')+nextReading+confirmation+'</div></section><details class="card"><summary>Section list</summary>'+list+'</details><section class="card"><h2>'+label(i)+' quiz</h2><p>15 questions · One answer per question. Review the explanation before moving on.</p>'+quizButton(String(i))+'</section>';
}
function questionChapter(question){
 // Earlier final quizzes saved the appendix label instead of its course title.
 return question.topic==='Appendix B'?12:course.findIndex(ch=>ch.title===question.topic);
}
function answerFeedback(q,answer){
 const concepts=reviewConcepts[questionChapter(q)] ?? {};
 const right=answer===q.correct, correctCue=concepts[q.correct]?.[1], chosenCue=concepts[answer]?.[1];
 const distinction=!right && chosenCue
   ? `<p><strong>Your choice · ${esc(answer)}</strong><br>This choice fits a question about ${esc(chosenCue)}.</p>` : '';
 const clue=correctCue?` The deciding requirement here is ${esc(correctCue)}.`:'';
 return `<div class="feedback quiz-${right?'correct':'incorrect'}" role="status"><strong>${right?'Correct':'Incorrect'}</strong>${distinction}<p><strong>${right?'Your answer':'Correct answer'} · ${esc(q.correct)}</strong><br>${esc(q.why)}${clue}</p></div>`;
}
function recap(missed){
 const sections=new Map();
 for(const q of missed){
   const chapter=questionChapter(q), section=reviewConcepts[chapter]?.[q.correct]?.[0];
   if(section===undefined) continue;
   const key=chapter+':'+section;
   if(!sections.has(key)) sections.set(key,{chapter,section,terms:new Set(),count:0});
   const group=sections.get(key);
   group.terms.add(q.correct);
   group.count++;
 }
 if(!sections.size) return '';
 const rows=[...sections.values()].sort((a,b)=>b.count-a.count || a.chapter-b.chapter || a.section-b.section).map(group=>{
   const [page,title]=course[group.chapter].sections[group.section];
   return `<article class="entry"><small>${label(group.chapter)} · p. ${esc(page)}</small><strong>${esc(title)}</strong><p>Revisit ${[...group.terms].map(esc).join(', ')}.</p>${button('Read section','recap:'+group.chapter+':'+group.section)}</article>`;
 });
 return '<section class="card"><h2>What to recap</h2>'+rows.join('')+'</section>';
}
function assessment(){
 const id=state.quiz,a=state.attempts[id],title=id==='final'?'Final practice quiz':label(Number(id))+' quiz';
 const versionLabel=Number.isInteger(a.version)?' · Version '+['A','B'][a.version]:'';
 const nav=button(id==='final'?'Course outline':'Back to reading',id==='final'?'overview':'chapter:'+id);
 if(a.finished){
 const score=state.scores[id],missed=a.items.filter((q,n)=>q.correct!==a.answers[n]);
 return nav+'<h1>'+title+versionLabel+'</h1><section class="card"><h2>'+score.last+' / '+a.items.length+' correct</h2><p>Best score · '+score.best+' / '+a.items.length+'</p>'+button('Course outline','overview','primary')+' '+button('Retake quiz','start:'+id)+'<p class="meta">Retakes alternate between two question sets covering the same answers.</p></section>'+recap(missed)+'<section class="card"><h2>Review missed questions</h2>'+(missed.length?missed.map(q=>'<article class="entry"><small>'+esc(q.topic)+'</small><strong>'+esc(q.prompt)+'</strong>'+answerFeedback(q,a.answers[a.items.indexOf(q)])+'</article>').join(''):'<p>You answered every question correctly.</p>')+'</section>';
 }
 const n=a.index,q=a.items[n],answer=a.answers[n];
 return nav+'<h1>'+title+versionLabel+'</h1><p class="sub">Question '+(n+1)+' of '+a.items.length+' · Answers saved in this browser</p><section class="card"><h2>'+esc(q.prompt)+'</h2>'+q.options.map((opt,k)=>'<button class="choice" data-clf="pick:'+k+'" '+(answer?'disabled':'')+'>'+esc(opt)+(answer===opt?' · Your answer':'')+'</button>').join('')+(answer?answerFeedback(q,answer)+button(n===a.items.length-1?'Finish and see score':'Next question','next','primary'):'')+'</section>';
}
function renderClf(){app.innerHTML='<p class="meta" style="margin-top:18px"><button data-view="path">My Path</button> / <a href="roadmap.html">Certification Roadmap</a> / AWS exam prep</p>'+statusSelect('aws','AWS Exam Prep')+(state.screen==='reading'?reading():state.screen==='quiz'?assessment():overview())}
function handleClf(action){
 const [type,arg,section]=action.split(':'),i=state.chapter;
 if(type==='recap'){
   state.chapter=Number(arg);
   state.positions[state.chapter]=Number(section);
   state.screen='reading';
 }
 if(type==='overview')state.screen='overview';
 if(type==='chapter'){state.chapter=Number(arg);state.screen='reading'}
 if(type==='section')state.positions[i]=Number(arg);
 if(type==='mark'){
  const j=state.positions[i]||0, sections=course[i].sections;
  state.read[i+'-'+j]=true;
  const firstUnread=sections.findIndex((_,n)=>!state.read[i+'-'+n]);
  if(firstUnread!==-1) state.positions[i]=j+1<sections.length?j+1:firstUnread;
 }
 if(type==='quiz'||type==='start'){
  if(arg==='final' && !finalReady())return;
  if(arg!=='final') state.chapter=Number(arg);
  if(type==='start')state.attempts[arg]=newAttempt(arg);
  state.quiz=arg;state.screen='quiz';
 }
 if(type==='pick'||type==='next'){
  const a=state.attempts[state.quiz],n=a.index;
  if(a.finished)return;
  if(type==='pick' && a.answers[n]===undefined)a.answers[n]=a.items[n].options[Number(arg)];
  if(type==='next' && a.answers[n]!==undefined){
   if(n<a.items.length-1)a.index++;
   else{a.finished=true;const score=a.items.filter((q,k)=>q.correct===a.answers[k]).length;
    state.scores[state.quiz]={last:score,best:Math.max(score,state.scores[state.quiz]?.best||0)}}
  }
 }
 persistClf();renderClf();if(type!=='pick')window.scrollTo(0,0);
}
