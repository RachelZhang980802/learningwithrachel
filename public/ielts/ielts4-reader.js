const base='/ielts/books/cambridge-4/pages/page-';
const max=178;
let current=1;
const $=selector=>document.querySelector(selector);
const page=n=>`${base}${String(n).padStart(3,'0')}.jpg`;
// Test 1 answer hotspots. Coordinates are normalized to the original PDF page.
const answers=[
[1,11,'shopping / variety of shopping',[.40,.575,.48,.035]],[2,11,'guided tours',[.37,.615,.48,.035]],[3,11,'more than 12 / over 12',[.58,.68,.27,.035]],[4,11,'notice board',[.49,.79,.30,.035]],
[5,12,'13th February',[.30,.275,.26,.035]],[6,12,'Tower of London',[.70,.315,.25,.035]],[7,12,'Bristol',[.08,.355,.28,.035]],[8,12,'American Museum',[.70,.42,.25,.035]],[9,12,'student newspaper',[.18,.49,.33,.035]],[10,12,'Yentob',[.58,.49,.30,.035]],
[11,13,'coal; firewood',[.34,.315,.55,.035]],[12,13,'local craftsmen',[.33,.37,.37,.035]],[13,13,'160',[.28,.425,.28,.035]],
[14,14,'Woodside',[.36,.89,.30,.035]],[15,14,'Ticket Office',[.62,.78,.25,.035]],[16,14,'Gift Shop',[.35,.78,.25,.035]],[17,14,'(main) Workshop',[.57,.22,.28,.045]],[18,14,'Showroom',[.72,.43,.25,.045]],[19,14,'Cafe',[.35,.55,.25,.045]],[20,14,'cottages',[.27,.56,.28,.075]],
[21,15,'A',[.06,.34,.86,.04]],[22,15,'C',[.06,.45,.86,.04]],[23,16,'E',[.28,.50,.45,.04]],[24,16,'B',[.28,.54,.45,.04]],[25,16,'G',[.28,.58,.45,.04]],[26,16,'F',[.28,.62,.45,.04]],[27,16,'C',[.28,.66,.45,.04]],[28,17,'D',[.29,.285,.38,.04]],[29,17,'A',[.53,.33,.38,.04]],[30,17,'B',[.12,.49,.34,.04]],
[31,18,'cities; environment',[.31,.285,.54,.04]],[32,18,'windy',[.42,.355,.45,.04]],[33,18,'humid',[.41,.395,.45,.04]],[34,18,'shady / shaded',[.20,.475,.55,.04]],[35,18,'dangerous',[.20,.555,.55,.04]],[36,18,'leaves',[.44,.65,.45,.04]],[37,18,'ground',[.42,.71,.45,.04]],[38,18,'considerably reduce / decrease / filter',[.18,.73,.62,.04]],[39,18,'low',[.13,.81,.55,.04]],[40,18,'space / room',[.50,.87,.40,.04]],
[41,21,'FALSE',[.08,.245,.82,.035]],[42,21,'FALSE',[.08,.285,.82,.035]],[43,21,'TRUE',[.08,.323,.82,.035]],[44,21,'TRUE',[.08,.382,.82,.035]],[45,21,'FALSE',[.08,.44,.82,.035]],[46,21,'NOT GIVEN',[.08,.50,.82,.035]],[47,21,'TRUE',[.08,.56,.82,.035]],[48,21,'NOT GIVEN',[.08,.62,.82,.035]],
[49,22,'M',[.10,.23,.80,.035]],[50,22,'E',[.10,.267,.80,.035]],[51,22,'G',[.10,.327,.80,.035]],[52,22,'P',[.10,.365,.80,.035]],[53,22,'J',[.10,.405,.80,.035]],[54,23,'B',[.18,.13,.70,.045]],
[55,26,'taste buds',[.74,.30,.20,.04]],[56,26,'baleen / the baleen whales',[.24,.405,.62,.04]],[57,26,'forward; downward',[.55,.46,.36,.06]],[58,26,'freshwater dolphin(s)',[.25,.505,.62,.04]],[59,26,'water / the water',[.62,.545,.28,.04]],[60,26,'lower frequencies / the lower frequencies',[.61,.685,.30,.04]],
[61,27,'touch / sense of touch',[.18,.20,.65,.035]],[62,27,'freshwater dolphin(s)',[.18,.24,.65,.035]],[63,27,'airborne flying fish',[.18,.28,.65,.035]],[64,27,'clear water(s) / clear open water(s)',[.18,.32,.65,.035]],[65,27,'acoustic sense / the acoustic sense',[.18,.36,.65,.035]],
[66,30,'C',[.08,.135,.82,.035]],[67,30,'C',[.08,.25,.82,.035]],[68,30,'A',[.08,.365,.82,.035]],[69,30,'E',[.24,.76,.55,.035]],[70,30,'C',[.42,.76,.42,.035]],[71,31,'pairs',[.51,.20,.35,.035]],[72,31,'shapes',[.58,.23,.30,.035]],[73,31,'sighted',[.08,.285,.40,.035]],[74,31,'sighted',[.27,.32,.48,.035]],[75,31,'deep',[.58,.32,.30,.035]],[76,31,'blind',[.23,.35,.48,.035]],[77,31,'similar',[.58,.35,.30,.035]],[78,31,'B',[.20,.66,.70,.045]]
].map(([number,pdfPage,answer,box])=>({number,pdfPage,answer,box}));
const $answer=$('#answer-popover');
let openHotspot;
function closeAnswer(){if(openHotspot){openHotspot.classList.remove('is-open');openHotspot.querySelector('.inline-answer')?.remove()}openHotspot=null;$answer.hidden=true}
function showAnswer(hotspot,item){if(openHotspot===hotspot){closeAnswer();return}if(openHotspot)openHotspot.classList.remove('is-open');openHotspot=hotspot;hotspot.classList.add('is-open');const inline=document.createElement('span');inline.className='inline-answer';inline.textContent=item.answer;hotspot.replaceChildren(inline);$('#answer-label').textContent=`Question ${item.number}`;$('#answer-text').textContent=item.answer;$answer.hidden=false}
function decorate(shell,pdfPage){
  shell.querySelector('.answer-layer')?.remove();
  const layer=document.createElement('div');layer.className='answer-layer';
  answers.filter(item=>item.pdfPage===pdfPage).forEach(item=>{const [x,y,w,h]=item.box;const hotspot=document.createElement('button');hotspot.type='button';hotspot.className='answer-hotspot';hotspot.setAttribute('aria-label',`Question ${item.number}, click to show answer`);hotspot.title=`Question ${item.number}`;Object.assign(hotspot.style,{left:`${x*100}%`,top:`${y*100}%`,width:`${w*100}%`,height:`${h*100}%`});hotspot.addEventListener('click',event=>{event.stopPropagation();showAnswer(hotspot,item)});layer.append(hotspot)});shell.append(layer)
}
function render(){
  closeAnswer();current=Math.max(1,Math.min(max,Math.round(Number(current)||1)));
  $('#left').src=page(current);$('#left').alt=`Cambridge IELTS 4 original PDF page ${current}`;decorate($('#left-page'),current);
  const right=current+1;const hasRight=right<=max;$('#right-page').hidden=!hasRight;
  if(hasRight){$('#right').src=page(right);$('#right').alt=`Cambridge IELTS 4 original PDF page ${right}`;decorate($('#right-page'),right)}else{$('#right').removeAttribute('src');$('#right-page').querySelector('.answer-layer')?.remove()}
  $('#page').value=current;$('#prev').disabled=current===1;$('#next').disabled=current>=max;
}
function move(delta){current+=delta;render()}
$('#prev').addEventListener('click',()=>move(-2));$('#next').addEventListener('click',()=>move(2));$('#go').addEventListener('click',()=>{current=Number($('#page').value)||1;render()});$('#page').addEventListener('keydown',event=>{if(event.key==='Enter'){current=Number(event.currentTarget.value)||1;render()}});$('#answer-close').addEventListener('click',closeAnswer);document.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')move(-2);if(event.key==='ArrowRight')move(2);if(event.key==='Escape')closeAnswer()});
render();
