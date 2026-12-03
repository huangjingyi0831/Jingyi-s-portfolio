import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ArrowDown, ArrowUpRight, Mail, Menu, X} from 'lucide-react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import './styles.css';
import FaultyTerminal from './FaultyTerminal';
const PixelTrail=React.lazy(()=>import('./PixelTrail'));
import BorderGlow from './BorderGlow';

const categories = [
  {id:'game',title:'Game Design',count:'02',image:'/assets/portfolio/directory-game.jpg'},
  {id:'brand',title:'Brand Design',count:'02',image:'/assets/portfolio/directory-brand-composite.jpg'},
  {id:'layout',title:'Layout Design',count:'04',image:'/assets/portfolio/directory-layout.jpg'},
  {id:'illustration',title:'Illustration Design',count:'01',image:'/assets/portfolio/directory-illustration.jpg'},
  {id:'other',title:'Other Design Work',count:'01',image:'/assets/portfolio/page-72.jpg'},
];

const projects = [
  {id:'01',anchor:'game',title:'“人类情感源于何处”游戏设计 Hi，Toad',en:'GAME DESIGN / EXPERIENCE',year:'2025',image:'/assets/portfolio/page-34.jpg',category:'Game Design',detail:'以情绪来源为叙事核心的互动游戏设计，通过角色、场景、动画与界面共同构建完整的体验世界。'},
  {id:'02',detailKey:'yellow',title:'The Yellow Sea｜海洋环保交互绘本',en:'GAME DESIGN / EXPERIENCE',year:'2025',image:'/assets/portfolio/project-yellow-sea.png',category:'GAME DESIGN',detail:'以海洋污染为议题，将绘本叙事、角色动画与触控反馈结合，让环境议题转化为可阅读、可参与的互动体验。'},
  {id:'03',detailKey:'02',anchor:'brand',title:'“步绿”辰山植物园活动品牌',en:'BRAND IDENTITY / PUBLIC SPACE',year:'2025',image:'/assets/portfolio/project-bulv-cover.webp',category:'Brand Design',detail:'围绕植物、步行与公共参与建立活动品牌系统，并延展至包装、导视和现场传播触点。'},
  {id:'04',detailKey:'03',title:'“不劈山了”华山系列文旅项目',en:'BRAND STRATEGY / IP / UI',year:'2025',image:'/assets/portfolio/page-17.jpg',category:'Brand Design',detail:'以华山文化为基础的文旅品牌提案，涵盖品牌策略、视觉识别、IP叙事与数字界面。'},
  {id:'05',detailKey:'04',anchor:'layout',title:'Echo from the edge of the earth',en:'EDITORIAL / VIDEO DESIGN',year:'2024',image:'/assets/portfolio/page-47.jpg',category:'Layout Design',detail:'通过书籍结构、材料实验与动态影像讨论边界、回声与信息在时间中的传播。'},
  {id:'06',detailKey:'05',title:'Follow the curb',en:'BOOK DESIGN / MATERIAL STUDY',year:'2024',image:'/assets/portfolio/page-55.jpg',category:'Layout Design',detail:'一项关于阅读路径与材料触感的书籍实验，用页面运动引导读者重新感知内容节奏。'},
  {id:'07',detailKey:'06',title:'《深港之间》',en:'PUBLIC COMMUNICATION / BOOK',year:'2024',image:'/assets/portfolio/page-59.jpg',category:'Layout Design',detail:'聚焦深港跨境学生经验的公共传播项目，以编辑设计组织口述资料与城市观察。'},
  {id:'08',detailKey:'07',anchor:'illustration',title:'Visual Story',en:'ILLUSTRATION / VISUAL STORY',year:'2024',image:'/assets/portfolio/page-66.jpg',category:'Illustration Design',detail:'以高密度构图、鲜明色彩和角色关系呈现当代城市生活中的情绪与视觉叙事。'},
  {id:'09',anchor:'other',title:'Commercial & Other Works',en:'CAMPAIGN / DIGITAL / EVENT',year:'2025',image:'/assets/portfolio/page-72.jpg',category:'Other Design Work',detail:'集合商业传播、数字内容与活动视觉等跨媒介实践，呈现从概念到落地的执行能力。'},
];

const detailNarratives = {
  'yellow': [
    ['PROJECT BACKGROUND','被污染的“黄色海洋”','项目以海洋污染为议题，将古人眼中孕育生命的海洋与当代被垃圾侵扰的海洋并置。我们希望借小章鱼的遭遇，引导读者重新思考消费、废弃物与海洋生态之间的关系，并让环境议题从知识说明转化为可以亲身参与的互动故事。'],
    ['CHARACTER DESIGN','用色彩埋下故事伏笔','橘黄色让小章鱼在蓝绿色海底中成为明确的视觉中心；贯穿全篇的小虾既是伙伴，也是推动翻页与场景跳转的交互按钮。我们借用虾熟后变色的规律，让它在故事不同阶段呈现不同颜色，以细微变化预示叙事结局。'],
    ['STORY & STORYBOARD','由小虾牵引的海底旅程','故事从平静海底展开，经由相遇、追逐、污染入侵与巨大旋涡逐步升级。分镜以小章鱼的视角串联连续场景，并让小虾反复出现，承担视线引导和交互提示，使儿童能够自然理解故事方向。'],
    ['OPENING SCENE','从一场午睡醒来','小章鱼正在海床上睡觉，一只小虾来到身边，将它从梦中唤醒。柔软的曲线、明亮的水色和轻缓运动建立友好基调，让读者先与角色建立情感连接，再跟随它们进入海洋深处。'],
    ['POLLUTION CRISIS','被废弃物吞没的海洋','随着旅程深入，海草逐渐稀疏，塑料袋、瓶罐与生活垃圾不断涌入画面。旋涡把废弃物卷向海底，也将小章鱼和小虾推入失控的环境；从清澈到混乱的色彩与运动变化，让污染后果变得直观可感。'],
    ['NARRATIVE ENDING','海洋最终回到餐桌','巨大的旋涡仿佛一张嘴，将垃圾与海洋生物一并吞下。故事最终切换到人的餐桌：海洋接受的一切，仍可能通过食物链回到人类自身。这个带有反转意味的结尾，把环保议题从遥远的海底重新带回日常生活。'],
    ['INTERACTION DESIGN','让触摸推动叙事','项目将阅读动作转化为探索机制：点击小虾进入下一段情节，触碰角色触发动画反馈，并通过中英切换适配不同阅读情境。交互提示被融入角色和场景，而不是额外覆盖在画面上，保持绘本体验的连贯性。'],
    ['UNITY PROTOTYPE','从绘本画面到可玩原型','我们在 Unity 中完成场景切换、角色动画、触控反馈与页面跳转，并在平板设备上持续测试点击范围、反馈速度和阅读节奏。原型验证了插画、动画与交互之间的协同，也让儿童能够通过操作主动推进故事。'],
    ['OUTCOME & REFLECTION','用互动唤起海洋意识','最终成果是一套融合绘本叙事、角色设计与数字交互的海洋环保体验。团队在协作中完成从调研、脚本、插画到原型开发的完整流程，并尝试以温和而具有冲击力的方式，让读者理解：人类给予海洋的一切，终会以另一种形式回到我们身边。'],
  ],
  '01': [
    ['RESEARCH & BACKGROUND','选题与背景','项目以“人类情感源于何处”为核心命题，从生理机制与哲学思考两条路径展开研究，并以《柳林风声》和《蛤蟆先生去看心理医生》为叙事灵感。游戏面向全年龄玩家，尤其关注情感表达困难、抑郁或焦虑倾向的人群，希望将复杂的心理知识转化为可感知、可参与的体验。'],
    ['CHARACTER SYSTEM','人物设定','蛤蟆先生曾外向活跃，却在接连受挫后陷入情绪低谷；苍鹭医生以温和、理性的方式引导他理解情绪；獾代表父辈权威与成长压力。不同颜色的“情绪幽灵”则将压抑、愤怒等抽象心理状态转化为可辨识的视觉角色。'],
    ['GAME STRUCTURE','游戏框架','项目将科普游戏与经典阅读结合，以蛤蟆先生的心理咨询经历为主线，在“大脑地图”中组织双线叙事：一条追溯杏仁核、下丘脑与前额叶等生理机制，另一条通过现实事件与咨询对话学习识别、表达和管理情绪。'],
    ['CORE MECHANICS','情绪地图与核心机制','玩家在灰度世界中探索不同脑区，通过地图行进、对话选择、场景解锁与图鉴收集理解情绪来源。压抑会让幽灵阻断道路并改变环境；恰当表达则恢复色彩、打开新的路径。双结局强调：现实未必只有捷径，但每一次选择都会导向不同的心理结果。'],
    ['NARRATIVE EXPERIENCE','三幕式情绪旅程','三幕叙事从蛤蟆先生决定接受咨询开始，经历杏仁核的恐惧、下丘脑的本能反应与前额叶的理性调节。玩家在反复遭遇情绪幽灵时，可选择继续压抑或真实表达；场景由黑白逐步恢复色彩，让心理变化成为可见的游戏反馈。'],
    ['HEALING & OUTCOME','疗愈、成长与成果','旅程最终指向“人可以选择管理情绪，而非把自己置于受害者的位置”。当玩家理解并接纳情绪，地图恢复原本色彩，蛤蟆先生完成自我疗愈；隐藏结局进一步提醒玩家，心理咨询建立在自愿与协作之上。项目最终形成完整游戏原型、角色与场景系统及主题宣传海报。'],
  ],
  '02': [
    ['RESEARCH & CONTEXT','从城市健康趋势到植物园新场景','在生态文明建设、“轻养生”与“公园二十分钟”等趋势推动下，人们正以新的健康态度回归自然。与此同时，科学素质与亲子科普需求持续增长，消费也从物质拥有转向精神体验。面对近五年中国植物园的快速发展，我们希望探索一种更年轻、更多元的方式，让植物园自然地走进城市生活。'],
    ['SITE & OPPORTUNITY','为什么选择辰山植物园','辰山植物园兼具政策、生态与活动资源优势：由矿坑完成生态修复的矿坑花园，以及奇妙夜、夏令营和音乐会等内容，都为品牌提供了独特基础。实地调研发现，园区导视与告示缺少统一视觉，科普活动也供不应求；这让我们明确了以系统化视觉、开放式科普和情感体验重新连接游客与园区的机会。'],
    ['BRAND STRATEGY','“步绿”：连接城市与自然','“步绿”不止是一个可以买卖的生态集市，也是一场其乐融融的森林运动会，更是一座连接城市与自然的桥梁。品牌以“城市森林、绿色与科普”为核心价值，聚焦儿童与年轻人，以“步绿丛丛，其乐融融”为口号，让人与人、人与自然、自然与城市在轻松参与中重新建立连结。'],
    ['VISUAL IDENTITY','在速度与安心之间 Run Around','品牌设想在园区铺设一条串联主题集市的环形跑道，游客可以自由散步或奔跑。Logo 与标准字融合尖角和顿角，在飞驰的动势中保留自然带来的安定感；英文名 Run Around 既指环园奔跑，也邀请人们回过头发现身边的美好。植物绿与跑道橙构成标准色，建立清新、活泼且易识别的视觉基调。'],
    ['WAYFINDING & EXPERIENCE','让探索、导视与科普形成系统','我们以线条、色块、花与叶重构辰山植物园的标识导向系统，并延展出细分导视、简化地图、不同路口适用的路牌与灵活安装的卫生间标识。导览册加入集章机制；半透明科普装置让主题色与真实植物叠合。统一的视觉语言帮助游客在不同季节中清晰行动，也让知识自然融入游园过程。'],
    ['IP & PACKAGING','把一株自然带回日常','品牌将园区鸟瞰轮廓转化为张开四肢奔跑的松鼠 IP，并以彩铅插画串联松鼠、植物与活动跑道。包装鼓励游客领养易养护的绿萝和多肉：绿萝盒以单张牛皮纸折叠、无需胶粘，卡扣抓手兼顾移动与展示；多肉盒采用对开或背对背结构、镂空提手与扣底，并用松树元素统一系列，在环保、便携与趣味之间取得平衡。'],
  ],
  '03': [['PROJECT OVERVIEW','以华山文化与当代旅行体验为核心，构建“不劈山了”系列文旅项目。'],['BRAND CONCEPT','以年轻化语气重述山岳文化，让传统地标形成可传播的新鲜身份。'],['IP CHARACTER','通过角色与故事线降低文化理解门槛，建立更具情感的品牌入口。'],['MERCHANDISE','把核心视觉延展至纪念品与旅行触点，形成可持续扩展的产品系统。'],['DIGITAL JOURNEY','移动端界面串联路线、任务与信息，让品牌融入完整游览过程。'],['UI SYSTEM','以清晰的信息层级和一致组件语言承载导览、内容与互动功能。']],
  '04': [['EDITORIAL OVERVIEW','围绕地球边缘、回声与信息传播展开的实验性书籍与影像设计。'],['RESEARCH MAP','将研究材料重新编辑为可阅读的视觉路径，建立内容之间的关联。'],['PAGE RHYTHM','通过尺度、留白与图像节奏，制造从宏观观察到局部细节的切换。'],['MATERIAL STUDY','纸张、装订与透明材料共同参与叙事，使阅读成为一种空间体验。'],['SPREAD SYSTEM','跨页结构让图像与文字在连续翻阅中形成回声式呼应。'],['FINAL OBJECT','成品将编辑、材料和影像语言整合为一个具有触感的研究档案。']],
  '05': [['BOOK OVERVIEW','以阅读路径和页面边界为线索，探索书籍作为时间媒介的可能。'],['STRUCTURE','折页、切口与装订方式引导视线移动，使翻阅动作成为内容的一部分。'],['TYPOGRAPHY','文字层级随页面节奏变化，形成克制但具有方向感的信息系统。'],['LIGHT & SHADOW','纸张在光线中的展开状态，为静态书籍加入连续的空间变化。'],['MATERIAL DETAIL','材料触感与局部结构强化阅读过程中的停顿、转折和发现。'],['FINAL SEQUENCE','最终序列连接内容与动作，让读者沿着页面边缘完成一次探索。']],
  '06': [['PROJECT OVERVIEW','《深港之间》记录跨境学生的城市经验，以编辑设计组织真实声音。'],['ORAL ARCHIVE','访谈、照片和现场材料共同构成多视角的口述历史档案。'],['PUBLICATION SYSTEM','书籍以清晰章节和色彩编码区分人物、地点与时间线。'],['PHYSICAL OBJECT','实体装帧回应移动与边界主题，让出版物兼具档案与传播属性。'],['CONTENT JOURNEY','读者在个人叙述与城市观察之间往返，逐步理解跨境生活。'],['PUBLIC COMMUNICATION','项目最终延展为可展示、可讨论、可继续补充的公共传播载体。']],
  '07': [['VISUAL STORY','以高密度构图记录城市日常中的人物关系与情绪碰撞。'],['CHARACTER STUDY','夸张比例和动作语言让每个人物拥有鲜明、可辨识的性格。'],['COLOR SYSTEM','高饱和色彩与冷暖对比共同组织画面重心和观看节奏。'],['NARRATIVE FRAME','多个瞬间被压缩进同一画面，形成开放式的连续故事。'],['DETAIL LANGUAGE','物件、服饰和表情细节为场景加入幽默与生活观察。'],['FINAL SERIES','系列插画在统一语言中保持变化，形成可扩展的视觉叙事。']],
  '08': [['DAILY ENCOUNTERS','从日常相遇中提取人物、动作与物件，建立编辑插画档案。'],['OBSERVATION','以快速观察捕捉普通时刻中微妙的关系和戏剧性。'],['COMPOSITION','人物群组、留白与裁切共同形成杂志式的页面张力。'],['COLOR & MOOD','不同色组对应不同情境，使系列保持连贯又富有变化。'],['EDITORIAL USE','画面可适配专题、封面与跨页，在传播环境中保持辨识度。'],['SERIES ARCHIVE','持续积累的图像成为关于城市生活和个人感受的视觉记录。']],
  '09': [['SELECTED WORK','集合商业传播、数字内容与活动视觉中的代表性实践。'],['CAMPAIGN','从核心概念出发建立主视觉，并适配多种传播尺寸与媒介。'],['DIGITAL CONTENT','面向社交媒体和线上触点，以快速、清晰的视觉节奏传递信息。'],['EVENT VISUAL','将平面语言延展到现场空间，保持品牌体验的一致性。']],
};

const detailImageSets = {
  '07': Array.from({length:6},(_,index)=>`/assets/details/visual-story-v2-${index+1}.webp`),
  '09': Array.from({length:6},(_,index)=>`/assets/details/other-work-v2-${index+1}.webp`),
};

const getDetailSlides = project => {const key=project.detailKey||project.id;const imageKey=key==='02'?'bulu':key;const extension=key==='01'||key==='02'?'webp':key==='yellow'?'png':'jpg';const narratives=detailImageSets[key]?detailImageSets[key].map((_,index)=>detailNarratives[key][Math.min(index,detailNarratives[key].length-1)]):detailNarratives[key];return narratives.map((item,index)=>({
  label:item[0], title:item.length>2?item[1]:null, copy:item.length>2?item[2]:item[1], image:detailImageSets[key]?.[index]||`/assets/details/${imageKey}-${index+1}.${extension}`,
}));};

const strengths=[
  ['01','视觉系统','从策略、概念到完整视觉语言，让品牌在多触点中保持清晰与一致。','VISUAL SYSTEM'],
  ['02','叙事设计','把复杂信息整理成可感知、可阅读、能引发共鸣的视觉叙事。','STORYTELLING'],
  ['03','跨媒介执行','覆盖品牌、书籍、社交媒体与数字产品，兼顾审美表达与真实落地。','MULTI-MEDIA'],
  ['04','协作与推进','在高频项目中快速沟通、持续迭代，把创意转化为可靠的交付结果。','DELIVERY'],
];

function App(){
 const [open,setOpen]=useState(false); const [loaded,setLoaded]=useState(false); const [effectsReady,setEffectsReady]=useState(false); const [scrolled,setScrolled]=useState(false); const [activeProject,setActiveProject]=useState(null); const [detailIndex,setDetailIndex]=useState(0); const [detailPreviousIndex,setDetailPreviousIndex]=useState(null); const [detailDirection,setDetailDirection]=useState(1); const [detailDragX,setDetailDragX]=useState(0); const [detailHoverX,setDetailHoverX]=useState(0); const [detailDragging,setDetailDragging]=useState(false);
 const page=useRef(null);
 const rail=useRef(null);
 const projectsScroll=useRef(null);
 const detailWheelLock=useRef(false);
 const detailDragStart=useRef(0);
 const detailDraggingRef=useRef(false);
 const detailHoverLock=useRef(false);
 const detailTransitionTimer=useRef(null);
 const detailWheelGesture=useRef(false);
 const detailWheelEndTimer=useRef(null);
 const showProject=p=>{setDetailIndex(0);setDetailPreviousIndex(null);setDetailDirection(1);setActiveProject(p)};
 const returnToDirectory=()=>{
   setActiveProject(null);
   window.requestAnimationFrame(()=>{
     window.history.pushState(null,'','#directory');
     document.getElementById('directory')?.scrollIntoView({behavior:'smooth'});
   });
 };
 const jumpToCategory=(event,categoryId)=>{
   event.preventDefault();
   const targetIndex=projects.findIndex(project=>project.anchor===categoryId);
   const section=projectsScroll.current;
   if(targetIndex<0||!section)return;
   ScrollTrigger.refresh();
   const sectionTop=window.scrollY+section.getBoundingClientRect().top;
   const scrollRange=Math.max(0,section.offsetHeight-window.innerHeight);
   const timelineProgress=targetIndex/projects.length;
   window.history.pushState(null,'',`#${categoryId}`);
   window.scrollTo({top:sectionTop+scrollRange*timelineProgress,behavior:'smooth'});
 };
 const moveDetail=direction=>{
   if(!activeProject||detailWheelLock.current)return;
   const lastIndex=getDetailSlides(activeProject).length-1;
   const next=Math.max(0,Math.min(lastIndex,detailIndex+direction));
   if(next===detailIndex)return;
   detailWheelLock.current=true; setDetailPreviousIndex(detailIndex); setDetailDirection(direction); setDetailIndex(next);
   window.clearTimeout(detailTransitionTimer.current);
   detailTransitionTimer.current=window.setTimeout(()=>setDetailPreviousIndex(null),1650);
   window.setTimeout(()=>{detailWheelLock.current=false},1280);
 };
 const startDetailDrag=e=>{if(e.pointerType==='mouse'||e.target.closest('button'))return;detailDragStart.current=e.clientX;detailDraggingRef.current=true;setDetailDragging(true);e.currentTarget.setPointerCapture?.(e.pointerId)};
 const dragDetail=e=>{if(!detailDraggingRef.current)return;setDetailDragX(Math.max(-180,Math.min(180,e.clientX-detailDragStart.current)))};
 const endDetailDrag=e=>{
   if(!detailDraggingRef.current)return;
   const distance=e.clientX-detailDragStart.current;
   detailDraggingRef.current=false;setDetailDragging(false);setDetailDragX(0);
   if(Math.abs(distance)>58)moveDetail(distance<0?1:-1);
 };
 const followDetailMouse=e=>{
   if(detailDraggingRef.current)return;
   const rect=e.currentTarget.getBoundingClientRect();
   const position=(e.clientX-rect.left)/rect.width;
   setDetailHoverX((position-.5)*36);
   if(detailHoverLock.current)return;
   const direction=position>.88?1:position<.12?-1:0;
   if(!direction)return;
   detailHoverLock.current=true;moveDetail(direction);
   window.setTimeout(()=>{detailHoverLock.current=false},1150);
 };
 const leaveDetailMouse=()=>setDetailHoverX(0);
 const handleDetailWheel=e=>{
   const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
   window.clearTimeout(detailWheelEndTimer.current);
   detailWheelEndTimer.current=window.setTimeout(()=>{detailWheelGesture.current=false},650);
   if(Math.abs(delta)<=12||detailWheelGesture.current)return;
   detailWheelGesture.current=true;moveDetail(delta>0?1:-1);
 };
 useEffect(()=>{
   setLoaded(true);
   let scrollFrame=0;
   const handleScroll=()=>{if(scrollFrame)return;scrollFrame=window.requestAnimationFrame(()=>{scrollFrame=0;const next=window.scrollY>=window.innerHeight*.82;setScrolled(current=>current===next?current:next)})};
   handleScroll(); window.addEventListener('scroll',handleScroll,{passive:true});
   return()=>{window.removeEventListener('scroll',handleScroll);window.cancelAnimationFrame(scrollFrame)};
 },[]);
 useEffect(()=>{
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   let fallbackTimer=0;let idleHandle=0;
   const enableEffects=()=>setEffectsReady(true);
   if('requestIdleCallback' in window)idleHandle=window.requestIdleCallback(enableEffects,{timeout:2200});
   else fallbackTimer=window.setTimeout(enableEffects,1200);
   return()=>{window.clearTimeout(fallbackTimer);if(idleHandle)window.cancelIdleCallback(idleHandle)};
 },[]);
 useEffect(()=>{
   if(!activeProject)return;
   const close=e=>{if(e.key==='Escape')setActiveProject(null);if(e.key==='ArrowDown'||e.key==='ArrowRight')moveDetail(1);if(e.key==='ArrowUp'||e.key==='ArrowLeft')moveDetail(-1)};
   document.body.classList.add('project-detail-open');
   window.addEventListener('keydown',close);
   return()=>{document.body.classList.remove('project-detail-open');window.removeEventListener('keydown',close)};
 },[activeProject,detailIndex]);
 useLayoutEffect(()=>{
   gsap.registerPlugin(ScrollTrigger);
   const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(reduce) return;
   document.documentElement.classList.add('motion-ready');
   const ctx=gsap.context(()=>{
     const opening=gsap.timeline({defaults:{ease:'power4.out'}});
     opening
       .set('.hero-title h1',{clipPath:'inset(0 0 100% 0)',y:120,scaleX:.72,transformOrigin:'left center'})
       .set(['.hero-title .eyebrow','.hero-intro','.hero-statement','.hero-bottom','.hero-index'],{opacity:0,y:34})
       .set('.hero-ghost',{opacity:0,scaleX:.76,transformOrigin:'left center'})
       .to('.opening-curtain-panel:first-child',{scaleY:0,duration:1.45,transformOrigin:'top',ease:'expo.inOut'},.15)
       .to('.opening-curtain-panel:last-child',{scaleY:0,duration:1.55,transformOrigin:'bottom',ease:'expo.inOut'},.25)
       .to('.hero-ghost',{opacity:1,scaleX:1,duration:1.8,ease:'expo.out'},.72)
       .to('.hero-title h1',{clipPath:'inset(0 0 0% 0)',y:0,scaleX:1,duration:1.65,ease:'expo.out'},.82)
       .to('.hero-title .eyebrow',{opacity:1,y:0,duration:.9},1.18)
       .to(['.hero-intro','.hero-statement'],{opacity:1,y:0,duration:1.1,stagger:.16},1.32)
       .to(['.hero-bottom','.hero-index'],{opacity:1,y:0,duration:1},1.58)
       .set('.opening-curtain',{display:'none'});

     gsap.utils.toArray('.about-copy h2,.directory-title h2,.strength-head h2,.contact-copy h2').forEach(title=>{
       gsap.from(title,{scrollTrigger:{trigger:title,start:'top 90%',toggleActions:'play none none reverse',invalidateOnRefresh:true},clipPath:'inset(0 0 100% 0)',y:145,scaleX:.64,transformOrigin:'left center',duration:1.65,ease:'expo.out'});
     });
     [
       ['.about-records > div','.about-grid'],
       ['.category-card','.category-rail']
     ].forEach(([items,trigger])=>{
       gsap.from(items,{scrollTrigger:{trigger,start:'top 84%',toggleActions:'play none none reverse',invalidateOnRefresh:true},y:125,opacity:0,clipPath:'inset(28% 0 0 0)',duration:1.5,stagger:.16,ease:'power4.out'});
     });
     gsap.from('.strength-grid article',{scrollTrigger:{trigger:'.strength-head',start:'top 84%',toggleActions:'play none none reverse',invalidateOnRefresh:true},y:115,clipPath:'inset(30% 0 0 0)',duration:1.5,stagger:.16,ease:'power4.out'});
     gsap.utils.toArray('.category-card img').forEach(image=>{
       gsap.from(image,{scrollTrigger:{trigger:image,start:'top 90%',toggleActions:'play none none reverse',invalidateOnRefresh:true},clipPath:'inset(100% 0 0 0)',duration:1.55,ease:'expo.inOut'});
     });
     gsap.utils.toArray('.category-card img').forEach(image=>{
       gsap.fromTo(image,{scale:1.1,yPercent:-4},{scale:1.1,yPercent:4,ease:'none',scrollTrigger:{trigger:image,start:'top bottom',end:'bottom top',scrub:1.25,invalidateOnRefresh:true}});
     });
     gsap.from('.portrait img',{scrollTrigger:{trigger:'.about-grid',start:'top 82%',toggleActions:'play none none reverse',invalidateOnRefresh:true},y:125,scale:.88,opacity:0,duration:1.7,ease:'expo.out'});
     gsap.from('.about-thumbs img',{scrollTrigger:{trigger:'.about-grid',start:'top 76%',toggleActions:'play none none reverse',invalidateOnRefresh:true},x:90,opacity:0,duration:1.3,stagger:.16,ease:'power4.out'});
     gsap.fromTo('.work-intro .work-heading h2',{backgroundPosition:'50% 0%'},{backgroundPosition:'50% 100%',ease:'none',scrollTrigger:{trigger:'.work-intro',start:'top bottom',end:'bottom top',scrub:.65,invalidateOnRefresh:true}});
     gsap.fromTo('.work-intro-note',{x:110,opacity:0},{x:0,opacity:1,duration:1.15,ease:'power3.out',scrollTrigger:{trigger:'.work-intro',start:'top 72%',toggleActions:'play none none reverse'}});
     const projectCards=gsap.utils.toArray('.project');
     if(projectCards.length){
       gsap.set(projectCards,{position:'absolute',inset:0,yPercent:100,opacity:1,visibility:'visible',zIndex:2,force3D:true});
       gsap.set(projectCards[0],{yPercent:0});
       const projectMetas=projectCards.map(card=>card.querySelector('.project-meta'));
       gsap.set(projectMetas,{y:44,autoAlpha:0});
       gsap.set(projectMetas[0],{y:0,autoAlpha:1});
       const projectSequence=gsap.timeline({
         scrollTrigger:{trigger:'.projects-scroll',start:'top top',end:'bottom bottom',scrub:.7,invalidateOnRefresh:true}
       });
       projectCards.slice(1).forEach((card,index)=>{
         const previous=projectCards[index];
         const segment=index;
         const transitionAt=segment+.12;
         projectSequence
           .to({}, {duration:.12},segment)
           .to(previous.querySelector('.project-meta'),{y:-44,autoAlpha:0,duration:.18,ease:'power2.in'},transitionAt)
           .to(previous,{yPercent:-100,duration:.7,ease:'power2.inOut',force3D:true},transitionAt)
           .to(card,{yPercent:0,duration:.7,ease:'power2.inOut',force3D:true},transitionAt)
           .to(card.querySelector('.project-meta'),{y:0,autoAlpha:1,duration:.22,ease:'power3.out'},segment+.62)
           .to({}, {duration:.18},segment+.82);
       });
       const lastIndex=projectCards.length-1;
       projectSequence.to({}, {duration:1},lastIndex);
     }
     gsap.fromTo('.strength-head p',{x:80},{x:-20,ease:'none',scrollTrigger:{trigger:'.strengths',start:'top bottom',end:'bottom top',scrub:1.4,invalidateOnRefresh:true}});
     gsap.utils.toArray('.strength-grid article').forEach((card,index)=>{
       gsap.fromTo(card.querySelector('i'),{x:-18-index*3,rotate:-35},{x:8,rotate:0,ease:'none',scrollTrigger:{trigger:card,start:'top bottom',end:'bottom 22%',scrub:1.1}});
     });
     gsap.fromTo('.contact-orb',{xPercent:18,scale:.82},{xPercent:-8,scale:1.14,ease:'none',scrollTrigger:{trigger:'.contact',start:'top bottom',end:'bottom bottom',scrub:1.6,invalidateOnRefresh:true}});
     gsap.fromTo('.contact-copy>a',{x:90},{x:0,ease:'none',scrollTrigger:{trigger:'.contact',start:'top 80%',end:'center 48%',scrub:1.15,invalidateOnRefresh:true}});
   },page);
   const refreshMotion=()=>ScrollTrigger.refresh();
   const refreshTimer=window.setTimeout(refreshMotion,900);
   window.addEventListener('load',refreshMotion);
   document.fonts?.ready.then(refreshMotion);
   return()=>{window.clearTimeout(refreshTimer);window.removeEventListener('load',refreshMotion);ctx.revert();document.documentElement.classList.remove('motion-ready')};
 },[]);
 const moveRail=(direction)=>rail.current?.scrollBy({left:direction*rail.current.clientWidth*.72,behavior:'smooth'});
 return <main ref={page} className={loaded?'loaded':''}>
    {effectsReady&&<React.Suspense fallback={null}><PixelTrail gridSize={36} trailSize={0.07} maxAge={260} interpolate={2.4} color="#63EA8E" gooeyFilter={{id:'portfolio-pixel-goo',strength:2}}/></React.Suspense>}
    <div className="opening-curtain" aria-hidden="true"><span className="opening-curtain-panel"/><span className="opening-curtain-panel"/></div>
    <header className={`nav shell ${scrolled?'nav-fixed':'nav-top'}`}>
      <a className="mark" href="#top"><span>JY</span><i>®</i></a>
      <nav><a href="#about">About</a><a href="#directory">Index</a><a href="#work">Work</a></nav>
      <a className="contact-pill" href="mailto:2291293020@qq.com">Contact <ArrowUpRight size={16}/></a>
      <button className="menu" onClick={()=>setOpen(!open)} aria-label="菜单">{open?<X/>:<Menu/>}</button>
    </header>
    {open&&<div className="mobile-nav"><a href="#about" onClick={()=>setOpen(false)}>关于</a><a href="#work" onClick={()=>setOpen(false)}>项目</a><a href="#strengths" onClick={()=>setOpen(false)}>能力</a></div>}
  <section className="hero" id="top">
    <div className="hero-media"><video autoPlay muted loop playsInline preload="metadata" poster="/assets/portfolio/page-34.jpg" aria-label="黄婧奕作品集动态背景"><source src="/assets/hero-reel-v2.mp4" type="video/mp4"/></video></div>
    <FaultyTerminal className="hero-terminal" scale={2.1} gridMul={[2,1]} digitSize={2} timeScale={0.7} scanlineIntensity={1} glitchAmount={1} flickerAmount={1} noiseAmp={1} curvature={0.07} tint="#63EA8E" mouseReact mouseStrength={0.4} brightness={0.3}/>
    <div className="noise"/><div className="hero-shade"/>
    <div className="hero-ghost">PORTFOLIO</div>
    <div className="hero-content shell">
      <div className="hero-title"><p className="eyebrow">VISUAL DESIGNER</p><h1><span>HUANG</span><em>JINGYI</em></h1></div>
      <div className="hero-intro"><small>ABOUT / 01</small><p>Visual designer creating thoughtful identities, narratives and digital experiences.</p><a href="#about">READ MORE</a></div>
      <div className="hero-statement"><span>PORTFOLIO · 2026</span><p>MAKING IDEAS VISIBLE.</p></div>
      <div className="hero-bottom"><p>Based between Shanghai and London.<br/>Available for selected collaborations.</p><a href="#about" aria-label="查看个人介绍"><ArrowDown/></a></div>
    </div>
    <div className="hero-index">SCROLL DOWN <b>↓</b></div>
  </section>

  <section className="about shell section" id="about">
   <FaultyTerminal className="about-terminal" scale={2.4} gridMul={[2,1]} digitSize={2} timeScale={0.42} scanlineIntensity={0.72} glitchAmount={0.6} flickerAmount={0.52} noiseAmp={0.85} curvature={0.04} tint="#63EA8E" mouseReact mouseStrength={0.32} pageLoadAnimation={false} brightness={0.34}/>
   <div className="section-kicker"><span>02</span><p>PROFILE / 个人经历</p></div>
   <BorderGlow className="about-glow" animated edgeSensitivity={24} glowColor="140 77 65" backgroundColor="rgba(8,9,8,.56)" borderRadius={0} glowRadius={28} glowIntensity={0.9} coneSpread={20} colors={['#63EA8E','#D9FFE5','#1C7540']} fillOpacity={0.16}>
   <div className="about-grid">
    <div className="portrait"><img src="/assets/profile-cutout.png" alt="黄婧奕个人照片" loading="lazy" decoding="async"/><span>HUANG JINGYI · 2027 FALL</span></div>
    <div className="about-copy">
      <div className="about-topline"><small>ABOUT THE DESIGNER</small><small>SHANGHAI / LONDON</small></div>
      <p className="about-summary">VISUAL DESIGNER WORKING ACROSS BRAND IDENTITY, EDITORIAL SYSTEMS, ILLUSTRATION AND DIGITAL EXPERIENCES. HER PRACTICE TURNS RESEARCH AND COMPLEX INFORMATION INTO DISTINCT, HUMAN-CENTRED VISUAL NARRATIVES.</p>
      <div className="about-records"><div><small>EDUCATION</small><b>Shanghai Jiao Tong University<br/>Visual Communication Design</b><b>Royal College of Art<br/>Information Experience Design MA</b></div><div><small>INTERNSHIP</small><b>Auntea Jenny · Overseas Visual Design</b><b>RX Global · Marketing Design</b><b>Shanghai News · Editorial Design</b></div><div><small>CONTACT</small><a href="mailto:2291293020@qq.com">2291293020@qq.com</a><a href="tel:+8618917162233">+86 189 1716 2233</a></div></div>
      <div className="about-thumbs"><img src="/assets/portfolio/about-toad.webp" alt="Hi Toad game design work" loading="lazy" decoding="async"/><img src="/assets/portfolio/about-park.webp" alt="Country park brand design work" loading="lazy" decoding="async"/><img src="/assets/portfolio/about-echo.webp" alt="Echo editorial design work" loading="lazy" decoding="async"/></div>
      <h2>ABOUT ME</h2>
    </div>
   </div>
   </BorderGlow>
   <div className="stats"><div><b>15<sup>+</sup></b><span>商业视觉项目</span></div><div><b>2,000<sup>+</sup></b><span>活动触达人群</span></div><div><b>400<sup>+</sup></b><span>内容运营增长</span></div><div><b>04</b><span>核心设计领域</span></div></div>
  </section>

  <section className="directory section" id="directory">
   <div className="shell directory-head"><div className="section-kicker light"><span>03</span><p>PROJECT DIRECTORY / 项目目录</p></div><div className="directory-title"><h2>Explore<br/><i>the Work</i></h2><div className="rail-controls"><button onClick={()=>moveRail(-1)} aria-label="向前浏览">←</button><button onClick={()=>moveRail(1)} aria-label="向后浏览">→</button></div></div></div>
   <div className="category-rail" ref={rail}>{categories.map((c,i)=><a className="category-card" href={`#${c.id}`} onClick={event=>jumpToCategory(event,c.id)} key={c.id}><img src={c.image} alt={c.title} loading="lazy" decoding="async"/><div className="card-mask"/><small>0{i+1} / {c.count} PROJECTS</small><h3><span>•</span> {c.title}</h3><b><ArrowUpRight/></b></a>)}</div>
  </section>

  <section className="work section" id="work"><div className="work-intro">
   <div className="shell work-intro-content"><div className="section-kicker light"><span>04</span><p>ALL PROJECTS / 全部项目</p></div>
    <p className="work-intro-note">Game · Brand · Layout · Illustration · Other<br/>A growing archive of visual experiments and applied design.</p>
    <div className="work-heading"><h2>All<br/><i>Projects</i></h2></div>
   </div>
  </div><div className="projects-scroll" ref={projectsScroll} style={{height:`${projects.length*115}vh`}}><div className="projects-sticky-stage"><div className="projects-window">{projects.map(p=><article className="project" id={p.anchor} key={p.id}><div className="project-cover"><div className="project-image"><img src={p.image} alt={p.title || p.category} loading="lazy" decoding="async"/></div><div className="project-meta"><div><small>{p.id} / {p.en}</small>{p.title&&<h3>{p.title}</h3>}<p>{p.category}</p></div><div className="project-actions">{p.year!=='2024'&&<b>{p.year}</b>}<button type="button" onClick={()=>showProject(p)}>VIEW PROJECT <ArrowUpRight size={17}/></button></div></div></div></article>)}</div></div></div></section>

  <section className="strengths shell section" id="strengths">
   <div className="section-kicker"><span>05</span><p>CAPABILITIES / 个人优势</p></div>
   <div className="strength-head"><h2>BEYOND<br/>AESTHETICS</h2><p>以系统思维构建设计，<br/>以审美判断建立差异。</p></div>
   <div className="strength-grid">{strengths.map(s=><article key={s[0]}><div><small>{s[0]}</small><span>{s[3]}</span></div><h3>{s[1]}</h3><p>{s[2]}</p><i>↗</i></article>)}</div>
  </section>

  <footer className="contact" id="contact"><FaultyTerminal className="contact-terminal" scale={1.8} gridMul={[2,1]} digitSize={2} timeScale={0.58} scanlineIntensity={0.85} glitchAmount={1} flickerAmount={0.85} noiseAmp={1} curvature={0.05} tint="#63EA8E" mouseReact mouseStrength={0.5} brightness={0.24}/><div className="contact-orb"/><div className="shell contact-inner"><div className="section-kicker light"><span>06</span><p>LET'S CREATE SOMETHING</p></div><div className="contact-copy"><p>有一个想法，或者只是想聊聊？</p><h2>LET'S MAKE<br/><i>IT VISIBLE.</i></h2><a href="mailto:2291293020@qq.com"><Mail/> 2291293020@qq.com <ArrowUpRight/></a></div><div className="footer-line"><span>HUANG JINGYI © 2026</span><span>VISUAL DESIGNER · SHANGHAI / LONDON</span><a href="#top">BACK TO TOP ↑</a></div></div></footer>
  {activeProject&&<button className="detail-index" type="button" onClick={returnToDirectory}>INDEX / 目录</button>}
  {activeProject&&(()=>{const slides=getDetailSlides(activeProject);const total=slides.length;const slide=slides[detailIndex];const previous=detailPreviousIndex!==null?slides[detailPreviousIndex]:null;return <div className="project-detail" role="dialog" aria-modal="true" aria-label={`${activeProject.title} 项目详情`} onMouseDown={e=>e.target===e.currentTarget&&setActiveProject(null)}><article onWheel={handleDetailWheel}><button className="detail-close" type="button" onClick={()=>setActiveProject(null)} aria-label="关闭项目详情"><X/></button><div className={`detail-visual ${detailDragging?'is-dragging':''}`} onMouseMove={followDetailMouse} onMouseLeave={leaveDetailMouse} onPointerDown={startDetailDrag} onPointerMove={dragDetail} onPointerUp={endDetailDrag} onPointerCancel={endDetailDrag}><div className="detail-drag-layer" style={{transform:`translateX(${detailDragging?detailDragX:detailHoverX}px)`,opacity:1-Math.min(Math.abs(detailDragX)/360,.42)}}>{previous&&<div className={`detail-slide detail-slide-exit ${detailDirection<0?'is-back':''}`} key={`previous-${activeProject.id}-${detailPreviousIndex}`}><img src={previous.image} draggable="false" decoding="async" alt="" aria-hidden="true"/></div>}<div className={`detail-slide detail-slide-enter ${detailDirection<0?'is-back':''}`} key={`${activeProject.id}-${detailIndex}`}><img src={slide.image} draggable="false" decoding="async" alt={`${activeProject.title} ${detailIndex+1}`}/></div></div><div className="detail-progress"><span>{String(detailIndex+1).padStart(2,'0')} / {String(total).padStart(2,'0')}</span><div>{slides.map((_,i)=><i className={i===detailIndex?'active':''} key={i}/>)}</div></div><div className="detail-nav"><button type="button" onClick={()=>moveDetail(-1)} disabled={detailIndex===0} aria-label="上一页">←</button><button type="button" onClick={()=>moveDetail(1)} disabled={detailIndex===total-1} aria-label="下一页">→</button></div><span className="detail-drag-hint">MOVE ↔</span></div><div className="detail-copy"><div className="detail-copy-page" key={`copy-${activeProject.id}-${detailIndex}`}><small>{activeProject.id} / {activeProject.en} · {slide.label}</small><h2>{slide.title||(activeProject.id==='01'?<>Hi, Toad<br/>游戏设计</>:activeProject.title)}</h2><h3>{slide.label}</h3><p>{slide.copy}</p></div><div className="detail-footer"><span>{activeProject.category}</span><span>MOVE OR SCROLL · {String(detailIndex+1).padStart(2,'0')}/{String(total).padStart(2,'0')}</span></div></div></article></div>})()}
 </main>
}
createRoot(document.getElementById('root')).render(<App/>);
