
/* Экран тренировки: одно упражнение на весь экран, кольцо и шкала прогресса. */
const wkText={
 ru:{exit:'← Выйти',menu:'Действия',ex:'Упражнение',of:'из',technique:'Техника',done:'Подход выполнен',cardioDone:'Отметить выполненным',
 cardioStart:'Запустить таймер',next:'Следующее упражнение →',finish:'Завершить тренировку',complete:'🏁 Упражнение пройдено',
 toFinish:'🏁 До финиша ещё',whole:'Вся тренировка',left:'🏁 ещё',passed:'Пройдено упражнений:',setsWord:'подходов',
 weight:'Вес, кг',weight2:'Второй вес, кг',assist:'Помощь, кг',reps:'Повторы',secs:'Секунды',warmup:'Разминка',set:'Подход',
 target:'Цель',last:'В прошлый раз:',logged:'записан',undo:'Отменить',undoLast:'Отменить последний подход',
 list:'Список и порядок упражнений',change:'Изменить вес',replace:'Заменить упражнение',restore:'Вернуть основное упражнение',
 superset:'Объединить в суперсет',unsuperset:'Разорвать суперсет',minimize:'Свернуть на главную',close:'Закрыть',
 up:'Переместить выше',down:'Переместить ниже',prev:'Предыдущее упражнение',nextEx:'Следующее упражнение',
 bodyweight:'Без веса',then:'Дальше:',superWith:'⚡ Суперсет с:',more:'Пора увеличить вес на',less:'Пора уменьшить помощь на',
 exitConfirm:'Выйти из тренировки? Отмеченные подходы не сохранятся.',optional:'по желанию',min:'мин',kg:'кг'},
 en:{exit:'← Exit',menu:'Actions',ex:'Exercise',of:'of',technique:'Technique',done:'Set done',cardioDone:'Mark as done',
 cardioStart:'Start timer',next:'Next exercise →',finish:'Finish workout',complete:'🏁 Exercise complete',
 toFinish:'🏁 To the finish:',whole:'Whole workout',left:'🏁 left:',passed:'Exercises completed:',setsWord:'sets',
 weight:'Weight, kg',weight2:'Second weight, kg',assist:'Assistance, kg',reps:'Reps',secs:'Seconds',warmup:'Warm-up',set:'Set',
 target:'Target',last:'Last time:',logged:'logged',undo:'Undo',undoLast:'Undo last set',
 list:'Exercise list and order',change:'Change weight',replace:'Replace exercise',restore:'Return to main exercise',
 superset:'Make a superset',unsuperset:'Break superset',minimize:'Go to home screen',close:'Close',
 up:'Move up',down:'Move down',prev:'Previous exercise',nextEx:'Next exercise',
 bodyweight:'Bodyweight',then:'Next:',superWith:'⚡ Superset with:',more:'Time to add',less:'Time to reduce assistance by',
 exitConfirm:'Exit the workout? Logged sets will not be saved.',optional:'optional',min:'min',kg:'kg'}
};
const wkT=k=>wkText[currentLanguage==='en'?'en':'ru'][k];
function wkSets(n){
 if(currentLanguage==='en')return n+(n===1?' set':' sets');
 const a=n%10,b=n%100;
 return n+' подход'+(a===1&&b!==11?'':a>=2&&a<=4&&(b<12||b>14)?'а':'ов');
}
const wkExercise=i=>getActiveExercise(workouts[currentWorkout].exercises[i],i);
const wkAssisted=ex=>/гравитрон/i.test(ex.name);
// Номера подходов: -1 разминка, дальше 0..sets-1.
const wkSetIds=ex=>[...(ex.warmupSets?[-1]:[]),...Array.from({length:ex.sets},(_,i)=>i)];
const wkDone=i=>wkSetIds(wkExercise(i)).filter(s=>completedSets[`${i}-${s}`]).length;
const wkLeft=i=>wkSetIds(wkExercise(i)).length-wkDone(i);
const wkSetName=s=>s<0?wkT('warmup'):wkT('set')+' '+(s+1);
function wkExKey(i){
 const key=`${currentWorkout}-${i}`,alt=selectedAlternatives[key];
 return alt===undefined?key:`${key}-alt-${alt}`;
}
function wkReps(i,s,ex){
 const key=`${i}-${s}-reps`;
 if(repsData[key]===undefined){
  const previous=s>0?repsData[`${i}-${s-1}-reps`]:undefined;
  repsData[key]=previous??(s<0?ex.warmupReps:Math.floor((ex.targetReps[0]+ex.targetReps[1])/2));
 }
 return repsData[key];
}
function wkLastTime(i,s){
 const key=wkExKey(i);
 for(const item of getWorkoutHistory()){
  const sets=item.log?.[key];
  if(!Array.isArray(sets))continue;
  const found=sets.find(x=>x.set===s)||(s<0?null:[...sets].reverse().find(x=>x.set>=0));
  if(found&&Number.isFinite(found.reps))return found;
 }
 return null;
}
const wkKg=n=>Math.abs(n)+' '+wkT('kg');
function wkSetText(ex,entry){
 const reps=entry.reps+(ex.isTime?(currentLanguage==='en'?' sec':' сек'):'');
 if(ex.type==='bodyweight'||!Number.isFinite(entry.weight))return reps;
 return wkKg(entry.weight)+(ex.isDual&&Number.isFinite(entry.weight2)?' + '+wkKg(entry.weight2):'')+' × '+reps;
}
function wkRing(total,done,current,big,small){
 const step=100/total,gap=total>1?1.2:0;
 const arcs=Array.from({length:total},(_,n)=>`<circle cx="135" cy="135" r="117" pathLength="100" class="${n<done?'done':n===current?'now':''}" stroke-dasharray="${step-gap} ${100-step+gap}" stroke-dashoffset="${-(n*step+gap/2)}"/>`).join('');
 const box=gcEl('div','wk-ring');
 box.innerHTML=`<svg viewBox="0 0 270 270" aria-hidden="true"><g transform="rotate(-90 135 135)">${arcs}</g></svg>`;
 const inner=gcEl('div','wk-ring-in');inner.append(gcEl('strong','',big),gcEl('span','',small));box.append(inner);
 return box;
}
function wkButton(cls,text,action,label){
 const b=gcEl('button',cls,text);b.type='button';b.onclick=action;if(label)b.setAttribute('aria-label',label);return b;
}
function wkStepper(label,value,minus,plus){
 const box=gcEl('div','wk-box'),row=gcEl('div','wk-row');
 row.append(minus?wkButton('wk-pm','−',minus,label+' −'):gcEl('span','wk-pm-gap'),gcEl('strong','',String(value)),
  plus?wkButton('wk-pm','+',plus,label+' +'):gcEl('span','wk-pm-gap'));
 box.append(gcEl('small','',label),row);return box;
}
function wkAdjustWeight(i,which,dir){
 const ex=wkExercise(i),w=getExerciseWeight(currentWorkout,i),values=[w.weight,w.weight2];
 const value=values[which]||0,sign=value<0||(!value&&wkAssisted(ex))?-1:1;
 values[which]=sign*Math.min(1000,Math.max(0,Math.round((Math.abs(value)+dir*(ex.weightStep||2.5))*100)/100));
 updateExerciseWeight(currentWorkout,i,values[0],values[1]);
 wkRender();saveDraft();
}
function wkSetRepsValue(i,s,value){repsData[`${i}-${s}-reps`]=Math.max(0,value);wkRender();saveDraft()}
function wkFocus(i){focusIndex=i;wkRender();saveDraft();window.scrollTo(0,0)}
function wkStep(dir){
 const order=exerciseOrder[currentWorkout],pos=order.indexOf(focusIndex)+dir;
 if(pos>=0&&pos<order.length)wkFocus(order[pos]);
}
// Следующее незаконченное упражнение после текущего, по кругу.
function wkNextOpen(){
 const order=exerciseOrder[currentWorkout],pos=order.indexOf(focusIndex);
 return [...order.slice(pos+1),...order.slice(0,pos)].find(i=>wkLeft(i)>0);
}

let wkToastTimer=null;
function wkHideToast(){clearTimeout(wkToastTimer);const t=document.getElementById('wkToast');if(t)t.hidden=true}
function wkShowToast(i,s){
 const toast=document.getElementById('wkToast'),button=toast.querySelector('button');
 toast.querySelector('span').textContent=`✓ ${wkSetName(s)} ${wkT('logged')}`;
 button.textContent=wkT('undo');button.onclick=()=>wkUndo(i,s);
 clearTimeout(wkToastTimer);toast.hidden=false;wkToastTimer=setTimeout(wkHideToast,6000);
}
function wkUndo(i,s){
 delete completedSets[`${i}-${s}`];delete setLog[`${i}-${s}`];
 wkHideToast();stopRestTimer();wkFocus(i);
}
function wkLog(i,s){
 const ex=wkExercise(i),key=`${i}-${s}`,entry={exercise:wkExKey(i),set:s};
 if(ex.type!=='cardio'){
  entry.reps=wkReps(i,s,ex);
  if(ex.type!=='bodyweight'){
   const w=getExerciseWeight(currentWorkout,i);
   entry.weight=s<0?ex.warmupWeight:w.weight;entry.weight2=ex.isDual?w.weight2:null;
   entry.assisted=wkAssisted(ex);
  }
 }
 completedSets[key]=true;setLog[key]=entry;
 stopRestTimer();
 const partner=supersets[i],anyLeft=exerciseOrder[currentWorkout].some(n=>wkLeft(n)>0);
 if(partner!==undefined&&wkLeft(partner)>0)focusIndex=partner;
 wkRender();saveDraft();
 if(ex.type!=='cardio'){
  if(anyLeft){startRestTimer(partner!==undefined);wkRestNext()}
  wkShowToast(i,s);
 }
}
function wkRestNext(){
 const i=wkLeft(focusIndex)>0?focusIndex:wkNextOpen(),line=document.getElementById('restNext');
 if(i===undefined){line.textContent='';return}
 const ex=wkExercise(i),s=wkSetIds(ex).find(n=>!completedSets[`${i}-${n}`]);
 line.textContent=`${wkT('then')} ${i===focusIndex&&wkLeft(focusIndex)>0?wkSetName(s).toLowerCase():getExerciseName(ex)}`;
}

function wkSheet(title,build){
 document.getElementById('wkSheet')?.remove();
 const modal=gcEl('div','superset-modal active wk-sheet'),pane=gcEl('div','superset-modal-content');
 modal.id='wkSheet';pane.append(gcEl('h3','',title));
 build(pane,()=>modal.remove());
 pane.append(wkButton('wk-item wk-close',wkT('close'),()=>modal.remove()));
 modal.append(pane);document.body.append(modal);gcDialog(modal);
}
function wkTechnique(i){
 const ex=wkExercise(i),en=currentLanguage==='en';
 wkSheet(getExerciseName(ex),pane=>{
  [['technique',t('technique')],['footPosition',t('footPosition')],['focus',t('focus')],['note','💡']].forEach(([field,label])=>{
   const text=en?ex[field+'En']||ex[field]:ex[field];
   if(!text)return;
   const p=gcEl('p','');p.append(gcEl('strong','',label+' '),text);pane.append(p);
  });
 });
}
function wkHasNotes(ex){return ['technique','footPosition','focus','note'].some(f=>ex[f])}
function wkMenu(){
 if(!currentWorkout)return;
 const i=focusIndex,base=workouts[currentWorkout].exercises[i],ex=wkExercise(i);
 const last=[...wkSetIds(ex)].reverse().find(s=>completedSets[`${i}-${s}`]);
 wkSheet(getExerciseName(ex),(pane,close)=>{
  const add=(label,action)=>pane.append(wkButton('wk-item',label,()=>{close();action()}));
  add(wkT('list'),wkList);
  if(last!==undefined)add(wkT('undoLast'),()=>wkUndo(i,last));
  if(ex.type!=='cardio'&&ex.type!=='bodyweight')add(wkT('change'),()=>openWeightModal(i,ex));
  if(base.alternatives?.length){
   if(selectedAlternatives[`${currentWorkout}-${i}`]!==undefined)add(wkT('restore'),()=>clearAlternative(i));
   else add(wkT('replace'),()=>openAlternativeModal(i,base));
  }
  if(ex.type!=='cardio'){
   if(supersets[i]!==undefined)add(wkT('unsuperset'),()=>breakSuperset(i));
   else add(wkT('superset'),()=>openSupersetModal(i,ex));
  }
  add(wkT('finish'),finishWorkout);
  add(wkT('minimize'),()=>showScreen('mainScreen'));
 });
}
function wkList(){
 wkSheet(wkT('list'),(pane,close)=>{
  const groups=gcGroups();
  exerciseOrder[currentWorkout].forEach((i,n)=>{
   const ex=wkExercise(i),total=wkSetIds(ex).length,row=gcEl('div','wk-list-row'),pos=groups.findIndex(g=>g.includes(i));
   const name=wkButton('wk-item'+(i===focusIndex?' wk-here':''),'',()=>{close();wkFocus(i)});
   name.append(gcEl('span','',`${n+1}. ${getExerciseName(ex)}${supersets[i]!==undefined?' ⚡':''}`),
    gcEl('small','',`${wkDone(i)}/${total}${ex.optional?' · '+wkT('optional'):''}`));
   const up=wkButton('wk-pm','↑',()=>{gcMove(i,-1);wkList()},wkT('up')),down=wkButton('wk-pm','↓',()=>{gcMove(i,1);wkList()},wkT('down'));
   up.disabled=pos===0;down.disabled=pos===groups.length-1;
   row.append(name,up,down);pane.append(row);
  });
 });
}

// Заменяет прежний список карточек: вызывается логикой тренировки после любых изменений.
function renderExercises(workout){
 if(!workout||!currentWorkout)return;
 exerciseOrder[currentWorkout]??=workout.exercises.map((_,i)=>i);
 const order=exerciseOrder[currentWorkout];
 if(!order.includes(focusIndex))focusIndex=order.find(i=>wkLeft(i)>0)??order[0];
 wkRender();saveDraft();
 document.dispatchEvent(new Event('gc:render'));
}
function wkRender(){
 const root=document.getElementById('exercisesList'),order=exerciseOrder[currentWorkout];
 const i=focusIndex,ex=wkExercise(i),ids=wkSetIds(ex),done=wkDone(i),total=ids.length;
 const s=ids.find(n=>!completedSets[`${i}-${n}`]);
 root.replaceChildren();
 document.getElementById('backBtn').textContent=wkT('exit');
 document.getElementById('wkMenu').setAttribute('aria-label',wkT('menu'));
 document.getElementById('restAddBtn').textContent=currentLanguage==='en'?'+15 sec':'+15 сек';
 document.getElementById('restStopBtn').textContent=currentLanguage==='en'?'Skip':'Пропустить';

 const nav=gcEl('div','wk-nav');
 const prev=wkButton('wk-arrow','‹',()=>wkStep(-1),wkT('prev')),next=wkButton('wk-arrow','›',()=>wkStep(1),wkT('nextEx'));
 prev.disabled=order.indexOf(i)===0;next.disabled=order.indexOf(i)===order.length-1;
 nav.append(prev,wkButton('wk-count',`${wkT('ex')} ${order.indexOf(i)+1} ${wkT('of')} ${order.length}`,wkList),next);
 root.append(nav,gcEl('h1','wk-title',getExerciseName(ex)));
 const meta=gcEl('div','wk-meta');
 if(ex.targetReps)meta.append(gcEl('span','',`${wkT('target')}: ${[...new Set(ex.targetReps)].join('–')}`));
 if(ex.optional)meta.append(gcEl('span','',wkT('optional')));
 if(wkHasNotes(ex))meta.append(wkButton('wk-link',wkT('technique'),()=>wkTechnique(i)));
 root.append(meta);
 if(supersets[i]!==undefined)root.append(gcEl('div','wk-super',`${wkT('superWith')} ${getExerciseName(wkExercise(supersets[i]))}`));

 root.append(wkRing(total,done,s===undefined?-1:done,Math.round(done/total*100)+'%',`${done} ${wkT('of')} ${total} ${currentLanguage==='en'?'sets':total===1?'подхода':'подходов'}`));
 root.append(gcEl('div','wk-fin',s===undefined?wkT('complete'):`${wkT('toFinish')} ${wkSets(total-done)}`));

 const allTotal=order.reduce((n,x)=>n+wkSetIds(wkExercise(x)).length,0),allDone=order.reduce((n,x)=>n+wkDone(x),0);
 const card=wkButton('wk-card','',wkList);
 const head=gcEl('span','wk-lab');head.append(gcEl('span','',wkT('whole')),gcEl('span','',`${wkT('left')} ${wkSets(allTotal-allDone)}`));
 const big=gcEl('span','wk-big',Math.round(allDone/allTotal*100)+'%');big.append(gcEl('small','',`${allDone} ${wkT('of')} ${allTotal}`));
 const bar=gcEl('span','wk-bar');
 order.forEach(x=>{
  const u=gcEl('u',x===i?'here':''),fill=gcEl('i');fill.style.width=wkDone(x)/wkSetIds(wkExercise(x)).length*100+'%';
  u.append(fill);bar.append(u);
 });
 card.append(head,big,bar,gcEl('span','wk-note',`${wkT('passed')} ${order.filter(x=>!wkLeft(x)).length} ${wkT('of')} ${order.length}`));
 root.append(card,gcEl('div','wk-grow'));

 if(shouldIncreaseWeight(i))root.append(gcEl('div','wk-hint',`${wkAssisted(ex)?wkT('less'):wkT('more')} ${ex.weightStep} ${wkT('kg')}`));
 if(s===undefined){
  const open=wkNextOpen();
  root.append(open===undefined?wkButton('wk-main',wkT('finish'),finishWorkout):wkButton('wk-main',wkT('next'),()=>wkFocus(open)));
  return;
 }
 if(ex.type==='cardio'){
  root.append(wkButton('wk-second',`${wkT('cardioStart')} · ${Math.round(ex.duration/60)} ${wkT('min')}`,()=>{wkHideToast();startCardioTimer(ex.duration)}),
   wkButton('wk-main',wkT('cardioDone'),()=>wkLog(i,s)));
  return;
 }
 const controls=gcEl('div','wk-controls'+(ex.isDual?' wk-dual':''));
 if(ex.type!=='bodyweight'){
  const w=getExerciseWeight(currentWorkout,i);
  const values=s<0?[ex.warmupWeight]:[w.weight,...(ex.isDual&&w.weight2!==null?[w.weight2]:[])];
  values.forEach((value,n)=>controls.append(wkStepper(n?wkT('weight2'):wkAssisted(ex)?wkT('assist'):wkT('weight'),Math.abs(value||0),
   s<0?null:()=>wkAdjustWeight(i,n,-1),s<0?null:()=>wkAdjustWeight(i,n,1))));
 }
 const reps=wkReps(i,s,ex),by=ex.isTime?5:1;
 controls.append(wkStepper(ex.isTime?wkT('secs'):wkT('reps'),reps,()=>wkSetRepsValue(i,s,reps-by),()=>wkSetRepsValue(i,s,reps+by)));
 const last=wkLastTime(i,s);
 root.append(controls,gcEl('div','wk-last',wkSetName(s)+(last?` · ${wkT('last')} ${wkSetText(ex,last)}`:'')),wkButton('wk-main',wkT('done'),()=>wkLog(i,s)));
}

function updateMainTimer(){
 const h=Math.floor(mainTimerSeconds/3600),m=Math.floor(mainTimerSeconds%3600/60),s=mainTimerSeconds%60;
 document.getElementById('mainTimer').textContent=(h?h+':':'')+pad(m)+':'+pad(s);
}
// Полоса на панели отдыха: доля оставшегося времени.
let wkRestTotal=1;
const wkBaseStartRest=startRestTimer,wkBaseUpdateRest=updateRestTimer,wkBaseCardio=startCardioTimer;
startRestTimer=function(inSuperset){wkRestTotal=inSuperset?20:60;document.getElementById('restTimer').classList.remove('wk-cardio');wkBaseStartRest(inSuperset)};
startCardioTimer=function(duration){wkBaseCardio(duration);document.getElementById('restTimer').classList.add('wk-cardio')};
updateRestTimer=function(){
 wkBaseUpdateRest();
 wkRestTotal=Math.max(wkRestTotal,restSeconds);
 document.getElementById('restLine').style.width=restSeconds/wkRestTotal*100+'%';
};

document.addEventListener('DOMContentLoaded',()=>{
 document.getElementById('wkMenu').onclick=wkMenu;
 let start=null;
 const screen=document.getElementById('workoutScreen');
 screen.addEventListener('touchstart',e=>{start=e.touches.length===1&&!e.target.closest('.rest-timer')?e.touches[0]:null},{passive:true});
 screen.addEventListener('touchend',e=>{
  if(!start||!currentWorkout)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  start=null;
  if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy))wkStep(dx<0?1:-1);
 },{passive:true});
});
