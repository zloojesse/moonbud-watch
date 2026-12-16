/* Original paper-cut cast. Place this <g> at the ground contact point, then scale as needed. */
(() => {
  'use strict';
  const ink = '#151932', indigo = '#464370', sea = '#58d8c8', amber = '#ffb760', gold = '#fff0bc';
  const P = (d,f='none',s='',w=1) => `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`;
  const E = (x,y,rx,ry,f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
  const G = (body, cls='', attrs='') => `<g${cls ? ` class="${cls}"` : ''}${attrs ? ' '+attrs : ''}>${body}</g>`;
  const T = (x,y,body) => G(body,'',`transform="translate(${x} ${y})"`);
  const dot = (x,y,r,f) => E(x,y,r,r,f);
  const outline = (d,f,w=2.5) => P(d,f,ink,w);
  const line = (d,s,w=1.15) => P(d,'none',s,w);
  const diamond = (x,y,n,f) => P(`M${x} ${y-n}l${n*.7} ${n} ${-n*.7} ${n} ${-n*.7} ${-n}Z`,f);
  const moon = (x,y,s,f) => G(P('M4-10C-7-11-11-2-7 5Q-2 13 7 7C0 8-5 0 4-10Z',f),'',`transform="translate(${x} ${y}) scale(${s})"`);
  const rigs = {
    // All points are in forward-facing coordinates before keeper mirroring.
    // hand = palm/prop attachment point, elbow = bend, back = elbow & opposite hand.
    walk:  {hand:[43,-59], elbow:[25,-76], back:[[ -33,-91],[-51,-71]], head:-3, dy:0},
    reach: {hand:[78,-82], elbow:[48,-88], back:[[ -32,-88],[-40,-65]], head:5, dy:0},
    look:  {hand:[25,-62], elbow:[46,-67], back:[[ -37,-84],[-42,-67]], head:-9, dy:0},
    kneel: {hand:[70,-64], elbow:[48,-72], back:[[ -27,-72],[-2,-30]], head:10, dy:27},
    lift:  {hand:[70,-121],elbow:[45,-84], back:[[ -25,-78],[42,-109]], head:-8, dy:0}
  };
  let sequence=0;
  const css = `<style>
  .fc-cast *{transform-box:view-box}
  .fc-torso{animation:fc-breathe 4.7s ease-in-out infinite}
  .fc-walk .fc-torso{animation:fc-step 1.52s ease-in-out infinite}
  .fc-keeper .fc-torso{animation-delay:-.34s}
  .fc-reach .fc-torso,.fc-kneel .fc-torso,.fc-lift .fc-torso{animation:none}
  .fc-chest,.fc-coat,.fc-tail,.fc-tip,.fc-head,.fc-eye,.fc-boot{transform-origin:var(--fc-o)}
  .fc-chest{animation:fc-chest 4.7s ease-in-out infinite}
  .fc-head{animation:fc-nod 6s ease-in-out infinite}
  .fc-reach .fc-head{animation-name:fc-focus}
  .fc-look .fc-head{animation-name:fc-look}
  .fc-kneel .fc-head{animation-name:fc-focus}
  .fc-lift .fc-head{animation-name:fc-look}
  .fc-eye{animation:fc-blink 6s linear infinite}
  .fc-keeper .fc-eye{animation-delay:-.9s}
  .fc-kneel .fc-eye{animation-delay:-1.6s}
  .fc-tail{animation:fc-tail 3.2s ease-in-out infinite}
  .fc-tip{animation:fc-tip 2.6s ease-in-out infinite}
  .fc-coat{animation:fc-hem 4.3s ease-in-out infinite}
  .fc-keeper .fc-tail,.fc-keeper .fc-coat{animation-delay:-.84s}
  .fc-walk .fc-boot{animation:fc-pace 1.52s ease-in-out infinite}
  .fc-walk .fc-boot-far{animation-delay:-.76s}
  .fc-walk .fc-arm-front,.fc-walk .fc-arm-back,.fc-look .fc-arm-front{transform-origin:var(--fc-o)}
  .fc-walk .fc-arm-front,.fc-walk .fc-arm-back{animation:fc-swing 1.52s ease-in-out infinite}
  .fc-walk .fc-arm-back{animation-delay:-.76s}
  .fc-look .fc-arm-front{animation:fc-relax 6s ease-in-out infinite}
  .fc-flex{animation:fc-flex 6s ease-in-out infinite}
  @keyframes fc-flex{0%,100%{d:var(--fc-flex)}32%,84%{d:var(--fc-set)}}
  @keyframes fc-breathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.7px)}}
  @keyframes fc-step{0%,50%,100%{transform:translateY(-1px)}25%,75%{transform:translateY(-3.7px)}}
  @keyframes fc-chest{0%,100%{transform:scaleX(1)}49%{transform:scaleX(1.025)}}
  @keyframes fc-nod{0%,100%{transform:rotate(0)}34%{transform:rotate(2deg)}66%{transform:rotate(-1deg)}}
  @keyframes fc-focus{0%,100%{transform:rotate(0)}31%,57%{transform:rotate(3.2deg) translateX(1px)}}
  @keyframes fc-look{0%,100%{transform:rotate(1deg)}37%,58%{transform:rotate(-4deg) translateX(1px)}}
  @keyframes fc-blink{0%,18%,22%,73%,77%,100%{transform:scaleY(1)}20%,75%{transform:scaleY(.07)}}
  @keyframes fc-tail{0%,100%{transform:rotate(0)}40%{transform:rotate(8deg)}78%{transform:rotate(-5deg)}}
  @keyframes fc-tip{0%,100%{transform:skewY(0)}50%{transform:skewY(-8deg)}}
  @keyframes fc-hem{0%,100%{transform:skewX(0)}45%{transform:skewX(-2.4deg)}}
  @keyframes fc-pace{0%,100%{transform:translateX(-11px) rotate(-7deg)}45%{transform:translateX(11px) rotate(9deg)}70%{transform:translate(3px,-7px) rotate(-5deg)}}
  @keyframes fc-swing{0%,100%{transform:rotate(10deg)}50%{transform:rotate(-12deg)}}
  @keyframes fc-relax{0%,100%{transform:rotate(0)}34%,68%{transform:rotate(4deg)}}
  @media(prefers-reduced-motion:reduce){.fc-cast,.fc-cast *{animation:none!important}}
  </style>`;
  const pivot = (x,y) => `style="--fc-o:${x}px ${y}px"`;
  function colors(k,id) {
    const specs = {
      cloth:k?['#759892','#316467','#253749']:['#77749b',indigo,'#252945'],
      fold:k?['#396c70','#294751','#192837']:['#55557d','#363457','#24243b'],
      hood:k?['#9db4a2','#547e80','#263b4c']:['#62668f','#383e64','#242640'],
      skin:k?['#eac29a','#c89079','#9a6775']:['#ffe2b0','#edb38c','#b87578'],
      trim:k?['#d0ede1','#6ab9a9','#347b7e']:['#ffe3ae','#ed8662','#9e444f'],
      hair:k?['#e0dbc7','#a8b7ad','#6e8590']:['#886063','#583c4d','#322c47'],
      metal:[gold,amber,'#aa6050']
    };
    const defs = Object.entries(specs).map(([name,stops])=>`<linearGradient id="${id}-${name}" x1="12%" y1="4%" x2="87%" y2="100%">${stops.map((c,i)=>`<stop offset="${i*50}%" stop-color="${c}"/>`).join('')}</linearGradient>`).join('');
    return {defs:`<defs>${defs}<pattern id="${id}-paper" width="13" height="11" patternUnits="userSpaceOnUse"><path d="M2 1h1m6 6h2M2 9h.5" stroke="#fff0bc" opacity=".15" stroke-width=".55"/><path d="M7 3h1.4" stroke="#151932" opacity=".25" stroke-width=".7"/></pattern></defs>`, g:n=>`url(#${id}-${n})`, edge:k?'#91c9b8':'#edc38d', seam:k?'#539891':'#8b7ca3', k};
  }
  function boots(q,pose) {
    const bend=pose==='kneel';
    const leg = (far) => {
      const d = bend
        ? (far?'M-19-42Q-30-26-37-12L-23-5Q-12-15-7-34Z':'M-8-37Q10-50 26-39Q40-34 31-19L21-8 8-15 14-27Q1-21-11-19Z')
        : (far?'M-26-35Q-30-23-26-13L-29-5-13-4-7-29Z':'M3-34Q17-34 23-28L17-17 16-6-1-5-4-16Z');
      const shoe = bend
        ? (far?'M-39-15Q-26-18-22-12L-20-6-12-6Q-9-4-10-1Q-28 1-40-2Q-43-5-39-15Z':'M8-16Q18-20 28-13L27-8Q41-8 42-4L41-1 9-1Q5-6 8-16Z')
        : (far?'M-31-13Q-22-15-13-12L-12-9Q0-8 0-3L-2-1-30-1Q-34-4-31-13Z':'M-3-15Q8-16 17-12L18-8Q30-8 31-4L29-1-2-1Q-6-5-3-15Z');
      const welt = bend?(far?'M-39-4Q-27-2-13-3':'M10-4H39'):(far?'M-30-4H-3':'M-2-4H28');
      return G(outline(d,q.g(far?'fold':'cloth'),2)+outline(shoe,far?'#292b41':q.g('hair'),2)+line(welt,q.edge,.9),'fc-boot'+(far?' fc-boot-far':''),pivot(far?-18:8,-26));
    };
    return leg(true)+leg(false);
  }
  function coat(q,pose) {
    const lower=pose==='kneel';
    const body=lower?'M-17-121Q0-125 17-115Q27-94 19-74Q12-63 29-58Q21-52 3-52Q-27-52-49-57Q-42-77-31-104Q-26-116-17-121Z':
    'M-20-122Q-1-127 17-115Q23-104 26-91Q17-76 24-59Q29-42 41-29Q26-22 7-25Q-17-22-49-31Q-36-49-34-68Q-32-101-20-122Z';
    return G(outline(body,q.g('cloth'),3)+P(body,q.g('paper'))+
      P(lower?'M-23-109Q-22-73-42-58L-24-56Q-10-71-14-100Z':'M-25-111Q-20-82-38-36Q-23-29-12-30Q-1-61-12-94Z',q.g('fold'))+
      P(lower?'M8-98Q-3-75 7-58Q11-57 17-57Q6-66 15-94Z':'M15-101Q5-72 13-49Q18-37 24-28L8-30Q-4-49 0-69Z',q.g('fold'))+
      line(lower?'M-46-59Q-23-54-1-55Q14-54 24-58':'M-45-33Q-22-26 0-29Q23-25 37-31',q.edge,1.7)+
      line(lower?'M-44-62Q-25-57-15-59M-10-60Q4-58 12-60':'M-44-36Q-29-30-15-32M-8-32Q12-32 31-33',q.seam,1)+
      (lower?'':line('M-20-109Q-22-86-29-69M-27-61l-8 19M12-81Q16-58 23-45M-9-64Q-9-44-13-37',q.seam,1.15))+
      line('M-25-108Q-5-97 20-101M-21-104Q-5-94 19-97',q.edge,1)+
      [[-15,-99],[-13,-89],[-11,-79]].map(([x,y])=>dot(x,y,2.0,q.edge)+dot(x+.2,y+.7,.65,ink)).join('')+
      (lower?'':[-32,-25,-18].map((x,i)=>diamond(x,-36+i,2.1,q.edge)).join('')),
      'fc-coat',pivot(-10,-116));
  }
  function tail(q) {
    const d='M-12-118C-35-123-42-105-65-110Q-60-100-73-91Q-48-86-36-99Q-25-109-11-107Z';
    return G(outline(d,q.g('trim'),2.2)+P(d,q.g('paper'))+
      P('M-67-94Q-48-89-39-99Q-27-113-14-112Q-27-117-40-105Q-54-94-67-94Z',q.k?'#347371':'#a84751')+
      line('M-65-91Q-49-89-36-103Q-23-117-13-114',q.edge,1)+
      G(line('M-68-91l-8 1m11 1l-8 3m11-2l-6 4m9-5l-4 5',q.edge,1.4)+
        diamond(-59,-96,2.4,q.edge)+diamond(-52,-99,1.5,q.edge),'fc-tip',pivot(-56,-98)),
      'fc-tail',pivot(-15,-115));
  }
  function arm(q, s, e, h, mode, far) {
    const u = (a,b) => {const x=b[0]-a[0],y=b[1]-a[1], l=Math.hypot(x,y)||1; return [x/l,y/l];};
    const v1=u(e,h);
    const pos=(a,v,r,l=0)=>[a[0]-v[1]*r+v[0]*l,a[1]+v[0]*r+v[1]*l];
    const str=a=>a.map(n=>+n.toFixed(2)).join(' ');
    const wrist=pos(h,v1,0,-6);
    const c=pos(wrist,v1,-5), d=pos(wrist,v1,5);
    // Pull the elbow in before extending, without shifting the palm attachment.
    const shape=(bend)=>{
      const v0=u(s,bend), vb=u(bend,h), v2=u([0,0],[v0[0]+vb[0],v0[1]+vb[1]]);
      const a=pos(s,v0,-10,-2), b=pos(bend,v2,-8), f=pos(bend,v2,8), j=pos(s,v0,10,-1);
      return [
        `M${str(a)} Q${str(pos(s,v0,-13,10))} ${str(b)} Q${str(pos(bend,vb,-8,8))} ${str(c)} L${str(d)} Q${str(pos(bend,vb,8,7))} ${str(f)} Q${str(pos(s,v0,12,6))} ${str(j)} Q${str(pos(s,v0,0,-8))} ${str(a)}Z`,
        `M${str(pos(s,v0,-4,8))} Q${str(pos(bend,v2,-5))} ${str(pos(wrist,v1,-2,-5))}`
      ];
    };
    const [sleeve, seam]=shape(e);
    const [flexed, flexSeam]=shape([e[0]-5,e[1]+(mode==='lift'?8:6)]);
    const flex = (path,base,alternate) => (!far && (mode==='reach'||mode==='lift'||mode==='kneel'))
      ? path.replace('<path ', `<path class="fc-flex" style="--fc-set:path('${base}');--fc-flex:path('${alternate}')" `) : path;
    const cuff=`M${str(pos(c,v1,0,-5))} L${str(pos(d,v1,0,-5))} ${str(d)} ${str(c)}Z`;
    const open=mode==='reach'||mode==='lift'||mode==='kneel';
    const hand = open
      ? 'M-8-4Q-6-6-2-4L4-4Q8-4 9-2Q9-1 6-.5L4 0 9 .2Q11 1 9 2L5 3Q7 4 4 5L-1 6Q-5 6-8 3Z'
      : 'M-8-4Q-5-6-2-4Q1-6 5-4Q9-1 6 4Q1 7-4 4L-8 3Z';
    const angle=Math.atan2(v1[1],v1[0])*180/Math.PI;
    return G(flex(outline(sleeve,q.g(far?'fold':'cloth'),2.25),sleeve,flexed)+
      flex(P(sleeve,q.g('paper')),sleeve,flexed)+flex(line(seam,q.seam,1.25),seam,flexSeam)+
      G(outline(hand,q.g('skin'),1.45)+line(open?'M-2-2Q1-2 3 0M-1 2Q1 3 4 3':'M0-3Q4-1 2 1L-1 1',q.k?'#9e6e68':'#ae7276',.9),'',`transform="translate(${str(h)}) rotate(${angle})"`)+
      P(cuff,q.g('trim'),ink,1)+line(`M${str(pos(c,v1,0,-3))} L${str(pos(d,v1,0,-3))}`,q.edge,.9),
      far?'fc-arm-back':'fc-arm-front',pivot(...s));
  }
  function eye(q, x,y,size,pose) {
    const pupil=pose==='look'||pose==='lift' ? [1.8,-.9] : pose==='kneel' ? [1.7,.8] : [2,.1];
    return T(x,y,G(G(
      P('M-6.8.4Q-3-5 2-4Q5-3.8 6.1-.2Q3.4 4.6-1.3 4.1Q-5 3.4-6.8.4Z','#fff2d0')+
      E(pupil[0],pupil[1],2.8,3.5,q.k?'#2c6663':'#764653')+E(pupil[0]+.5,pupil[1],1.6,2.8,ink)+dot(pupil[0]+1,pupil[1]-1.2,.88,'#fff9de')+
      line('M-7 .4Q-3-5 2-4Q5-3.9 6.3-.3M-5.8-.9l-2.5-1',q.k?'#423841':'#422c42',1.55)+line('M-2 4.1Q.5 4.8 3.2 3.5','#a66c70',.7),
      'fc-eye',pivot(0,0)),'',`transform="scale(${size} ${size*(q.k ? .72 : 1)})"`));
  }
  function head(q,pose) {
    const hood=q.k?'M-48-144Q-50-172-34-190Q-18-207 5-201Q30-197 38-177L38-150Q38-129 12-115L-26-116Q-42-126-48-144Z':
      'M-49-153Q-46-178-24-186Q-9-190 1-204Q21-200 34-184Q45-169 42-148Q44-135 31-122Q16-109-7-113Q-39-115-52-132Q-47-141-49-153Z';
    const opening=q.k?'M-29-158Q-29-178-10-185Q8-190 27-176Q36-168 34-151Q34-133 22-125Q-3-114-22-132Z':
      'M-31-153Q-27-176-7-185Q12-193 29-178Q39-169 38-152Q42-138 28-128Q7-114-14-125Q-29-135-31-153Z';
    const face=q.k?'M-22-153Q-24-172-10-178Q7-185 21-175Q28-168 27-159L35-153Q39-148 32-146L28-146Q30-137 24-131Q15-120 0-124Q-14-126-19-137Q-25-137-26-145Z':
      'M-24-151Q-26-171-9-179Q9-187 24-173Q31-166 29-157L35-151Q38-147 31-145L29-144Q29-136 22-130Q12-120-1-124Q-17-128-21-139Q-27-136-30-142Q-34-149-29-153Z';
    const hair=q.k?'M-25-154Q-22-164-24-169Q-14-184 3-185Q21-183 26-173Q13-178 6-174Q-2-173-8-167Q-9-176-11-174Q-18-167-16-156L-18-143-22-147Q-25-152-25-154Z':
      'M-28-150Q-31-166-17-179Q-2-191 14-182Q23-180 28-170Q21-172 14-174Q12-167 2-163Q6-169 5-171Q-3-159-17-156Q-18-150-20-144L-23-145-22-153Z';
    const rim=q.k?'M-44-151Q-46-179-24-194Q-8-205 11-197Q30-191 35-176':'M-47-153Q-43-174-22-183Q-4-190 2-201Q25-194 34-179';
    const lips=q.k?'M13-139Q18-141 24-139':'M13-137Q18-135 24-139';
    const brows=pose==='kneel'?'M-6-158Q-2-161 4-160M14-160Q20-164 25-160':pose==='look'?'M-7-159Q-1-164 5-162M14-162Q20-166 26-163':'M-6-160Q-1-163 5-161M14-161Q21-165 26-162';
    return G(outline(hood,q.g('hood'),3)+P(hood,q.g('paper'))+
      P(q.k?'M-46-145Q-41-169-33-172Q-39-146-26-129Q-33-129-41-133Z':'M-48-148Q-45-164-32-171Q-41-151-33-136Q-39-130-32-123Q-47-127-49-134Z',q.g('fold'))+
      line(rim,q.edge,1.45)+line(q.k?'M-42-146Q-42-175-22-189':'M-43-150Q-42-166-25-177',q.seam,1.35)+
      outline(opening,'#26243b',2.6)+line(opening,q.edge,.75)+
      outline(face,q.g('skin'),1.9)+
      P('M-28-147Q-26-152-22-145Q-27-149-27-143Z','#ab6c74')+
      E(6,-145,5.5,2.8,q.k?'#c5897a':'#e99b88')+E(25.4,-147,3.8,1.7,q.k?'#b77b73':'#ef9e86')+
      line('M26-153Q28-150 32-150M29-146h2','#ac7173',.9)+
      outline(hair,q.g('hair'),1.35)+
      line(q.k?'M-22-166Q-16-179-3-181M-17-169Q-11-179 2-180M4-179Q15-180 21-176':'M-24-160Q-24-173-9-180M-18-161Q-9-166-5-176M-4-165Q4-174 9-176M11-175Q20-177 24-172',q.k?'#e0dbc7':'#bd8277',1)+
      (q.k?outline('M-18-145Q-10-143-6-137Q0-139 5-135Q10-144 16-142Q10-137 12-135Q19-133 26-139Q27-132 19-123Q11-115 5-116Q-8-119-17-129Q-20-136-18-145Z',q.g('hair'),1.35)+line('M-13-139Q-9-127 4-121M-10-136Q-4-126 8-121M5-131Q8-126 13-124M20-134l-3 6','#d8d6c2',.9):P('M-31-141Q-26-135-21-137Q-22-131-15-129Q-23-127-30-132Z',q.g('hair')))+
      line(brows,q.k?'#6e5960':'#633f50',1.55)+
      eye(q,-1,-153,.88,pose)+eye(q,20,-154,.72,pose)+
      (q.k?line('M-8-150l2 3m31-5l1 2M-8-145q3 2 7 2','#a87370',.8):dot(7,-145,.72,'#c17b76')+dot(10,-145.4,.55,'#c17b76')+dot(4,-146,.5,'#c17b76'))+
      (pose==='lift'&&!q.k?outline('M14-138Q18-135 23-139Q20-131 15-135Z','#8f4758',.7):line(lips,'#8e4e5c',1.35))+
      line('M16-132q2 .2 3-1.1','#f1c59a',.8)+
      (q.k ? dot(-25,-145,2.3,q.edge)+line('M-25-144q-4 6 1 8',q.g('metal'),1.4) : diamond(-31,-169,2.2,q.edge)+diamond(-36,-161,1.6,q.edge)+dot(-39,-155,.8,q.edge)),
    'fc-head',pivot(-7,-128));
  }
  function collar(q) {
    const d=q.k?'M-28-126Q-12-122 7-127L25-125 27-114Q13-104-9-105Q-23-107-33-115Z':
      'M-27-128Q-7-117 10-121Q19-123 29-126L30-115Q22-106 2-105Q-21-104-35-114Z';
    return G(outline(d,q.g('trim'),2.25)+P(d,q.g('paper'))+
      line('M-30-116Q-10-107 13-112L25-117M-24-122Q-15-116-4-116',q.edge,1.1)+
      (q.k ? outline('M9-123Q15-126 22-121L20-111 14-108 8-114Z',q.g('metal'),1.2)+diamond(15,-117,3,'#387575')+dot(15.4,-118,.9,sea) :
       outline('M7-122Q19-132 25-121Q30-113 21-109Q12-106 7-113Z','#493a4d',1.5)+moon(17,-117,.76,q.g('metal'))+dot(21,-119,1,gold)),
    'fc-chest',pivot(0,-115));
  }
  function filmCast(who, pose) {
    const k=who==='keeper', key=Object.hasOwn(rigs,pose)?pose:'look', r=rigs[key], dy=r.dy;
    const q=colors(k,`fc-${++sequence}`);
    const shoulder=[18,-108+dy], farShoulder=[-22,-106+dy];
    const hood=G(head(q,key),'',`transform="translate(${dy?7:0} 0) rotate(${r.head} -7 -128)"`);
    const near=arm(q,shoulder,r.elbow,r.hand,key,false);
    const far=arm(q,farShoulder,...r.back,key,true);
    const top=T(0,dy,tail(q)+G(coat(q,key),'fc-chest',pivot(-7,-72))+hood+collar(q));
    // In lift, the second arm crosses the chest, rather than disappearing under the coat.
    const body=boots(q,key)+G((key==='lift'?'':far)+top+(key==='lift'?far:'')+near,'fc-torso');
    return G(css+q.defs+G(body,'',k?'transform="scale(-1 1)"':''),`fc-cast fc-${k?'keeper':'hero'} fc-${key}`);
  }
  filmCast.anchor = (who,pose) => {
    const key=Object.hasOwn(rigs,pose)?pose:'look', r=rigs[key], sign=who==='keeper'?-1:1;
    return {x:sign*r.hand[0],y:r.hand[1],rearX:sign*r.back[1][0],rearY:r.back[1][1]};
  };
  window.filmCast=filmCast;
})();
