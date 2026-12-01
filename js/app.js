/* =========================================================================
   游梁式抽油机 · 三维结构与工作原理
   Single-file interactive teaching application (Three.js r159 UMD)
   ========================================================================= */
(function () {
  'use strict';

  /* =======================================================================
     0. 基础工具
     ======================================================================= */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const DEG = Math.PI / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const mod = (n, m) => ((n % m) + m) % m;
  const rad2deg = (r) => r * 180 / Math.PI;

  const QUERY = new URLSearchParams(window.location.search);
  const STILL = QUERY.has('still');

  const prefersReduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =======================================================================
     1. 教学内容数据
     ======================================================================= */
  const PARTS = [
    {
      id: 'overview', index: '00', name: '整机概览', en: 'Beam Pumping Unit',
      eyebrow: 'OVERALL / 教学导览',
      lead: '游梁式抽油机俗称“磕头机”，是油田最常见的有杆抽油设备。电机经带传动、减速箱和曲柄连杆机构，把连续旋转变成游梁的往复摆动，再通过驴头、钢丝绳与光杆驱动井下抽油泵，把原油举升到地面。',
      principles: [
        { label: '能量传递链', text: '电能 → 电机旋转机械能 → 减速增扭 → 曲柄连杆往复 → 游梁摆动 → 光杆直线往复 → 井下举升液体。每一级都承担明确的能量与运动转换任务。' },
        { label: '四连杆机构', text: '曲柄、连杆、游梁与机架共同构成曲柄摇杆机构。曲柄连续旋转时，游梁绕支架轴承往复摆动，并通过前臂放大驴头端的悬点行程。' },
        { label: '平衡与对中', text: '曲柄平衡重用于平衡上下冲程的交变载荷，降低电机峰值功率；驴头圆弧与井口对中，使光杆运动接近竖直，减少井口偏磨。' }
      ],
      specs: [['结构型式', '游梁式'], ['典型冲程', '2.1 – 3.0 m'], ['典型冲次', '6 – 12 min⁻¹']]
    },
    {
      id: 'base', index: '01', name: '底座', en: 'Skid Base',
      eyebrow: 'LOAD PATH / 承载基础',
      lead: '底座是整机的安装基准，把支架、减速箱和电机的载荷汇集后传给基础。它看起来简单，却直接决定抽油机的对中精度、刚度和长期运行稳定性。',
      principles: [
        { label: '载荷传递', text: '底座承受整机自重、悬点交变载荷以及倾覆力矩，通过纵向工字钢梁、横向连接梁和地脚螺栓把载荷传给混凝土基础。' },
        { label: '刚度与稳定', text: '采用工字钢或箱形梁焊接框架，重心低、抗弯抗扭刚度大，可减小运转中的振动和机件附加应力。' },
        { label: '安装找平', text: '底座与基础之间用垫铁找平并预紧地脚螺栓，保证支架、减速箱和电机轴线位置准确，避免附加弯矩与异常磨损。' }
      ],
      specs: [['主体材料', 'Q235B / Q345B'], ['地脚螺栓', 'M24 – M30'], ['安装水平度', '≤ 0.5 mm/m']]
    },
    {
      id: 'frame', index: '02', name: '支架', en: 'Samson Post',
      eyebrow: 'STRUCTURE / 空间桁架',
      lead: '支架是游梁的“肩膀”。A 形钢结构把游梁支点载荷稳稳地传到基础，顶部的轴承座则允许游梁绕水平轴往复摆动。',
      principles: [
        { label: '三角形稳定', text: '两片 A 形斜腿、横撑与斜撑组成空间桁架，利用三角形稳定性以较小截面承受较大的弯矩与剪力。' },
        { label: '轴承布置', text: '顶部游梁轴承座采用双列调心滚子轴承，既能承受径向载荷，又能适应游梁摆动与机架微量变形。' },
        { label: '安全与检修', text: '顶部平台和护栏便于安装、润滑与检修；轴承处设置润滑通道，定期加注锂基润滑脂可延长使用寿命。' }
      ],
      specs: [['结构形式', 'A 形焊接支架'], ['游梁轴承', '双列调心滚子轴承'], ['润滑方式', '锂基润滑脂']]
    },
    {
      id: 'beam', index: '03', name: '游梁', en: 'Walking Beam',
      eyebrow: 'LEVER / 杠杆放大',
      lead: '游梁是整机的核心杠杆。它绕支架轴承摆动，把连杆传来的往复运动转换成驴头端的上下运动，并通过前后臂长度比放大悬点行程。',
      principles: [
        { label: '杠杆放大', text: '游梁以支架轴承为支点，前臂连接驴头、后臂连接连杆。连杆端的往复运动经杠杆放大后，成为驴头端的悬点冲程。' },
        { label: '前后臂比', text: '前臂与后臂长度之比决定悬点载荷与连杆力的分配。设计时需同时校核游梁强度、刚度和整机稳定性。' },
        { label: '箱形截面', text: '游梁多采用箱形焊接截面，抗弯抗扭刚度好；支点附近设置加强板和轴承座，避免应力集中。' }
      ],
      specs: [['截面形式', '箱形焊接梁'], ['主体材料', 'Q345B'], ['摆动角度', '约 ±12°']]
    },
    {
      id: 'horsehead', index: '04', name: '驴头', en: 'Horsehead',
      eyebrow: 'GUIDANCE / 圆弧导向',
      lead: '驴头位于游梁前端，外观像巨大的扇形轮。它的圆弧面负责引导钢丝绳，使光杆在上下冲程中尽量保持竖直，减小井口侧向力和偏磨。',
      principles: [
        { label: '圆弧对中', text: '驴头前缘是以游梁支点为圆心的一段圆弧，使钢丝绳挂点绕支点运动时仍接近竖直，显著减小光杆的侧向摆动。' },
        { label: '载荷承载', text: '驴头承受悬点交变载荷，通过侧板、筋板与圆弧面板把载荷传到游梁前端，焊缝和销轴连接需按疲劳强度设计。' },
        { label: '绳槽与挂点', text: '圆弧面与悬绳器挂点配合，保证光杆居中、冲程平稳；挂点位置也影响悬点载荷和光杆行程。' }
      ],
      specs: [['结构形式', '焊接扇形结构'], ['圆弧半径', '约 6.2 m（模型）'], ['对中要求', '光杆与井口同轴']]
    },
    {
      id: 'crank', index: '05', name: '曲柄与平衡重', en: 'Crank & Counterweight',
      eyebrow: 'BALANCE / 旋转输入',
      lead: '曲柄把减速箱输出轴的旋转运动送入四连杆机构，平衡重则像“储能飞轮”一样在上下冲程之间交换能量，让电机负载更加平稳。',
      principles: [
        { label: '曲柄回转', text: '减速箱输出轴带动曲柄匀速转动，曲柄销驱动连杆，把旋转运动输入四连杆机构，是往复运动的源头。' },
        { label: '冲程调节', text: '曲柄半径决定悬点冲程的大小；通过改变曲柄销安装位置或调整游梁前后臂比，可获得不同的冲程组合。' },
        { label: '平衡节能', text: '上冲程时平衡重向下运动释放势能，帮助下提抽油杆；下冲程时电机提升平衡重储存能量，从而降低峰值功率与减速箱交变扭矩。' }
      ],
      specs: [['平衡方式', '曲柄平衡'], ['调节方式', '曲柄销 / 平衡块'], ['平衡率', '约 80% – 100%']]
    },
    {
      id: 'linkage', index: '06', name: '连杆与横梁', en: 'Connecting Rod',
      eyebrow: 'MOTION / 四连杆',
      lead: '连杆是连接曲柄与游梁的“传力杆”。它把曲柄销的圆周运动传到游梁尾端，与曲柄、游梁、机架共同构成曲柄摇杆机构。',
      principles: [
        { label: '四连杆运动', text: '曲柄、连杆、游梁与机架构成四连杆机构。曲柄旋转一周，游梁完成一次往复摆动，运动规律由各杆长度共同决定。' },
        { label: '拉压交变', text: '连杆主要承受交变拉力和压力，设计时必须校核强度与压杆稳定性，避免在交变载荷下发生疲劳破坏或失稳。' },
        { label: '关节适应', text: '连杆两端采用销轴和关节轴承，允许连杆在空间摆动中微量偏转，减小附加弯矩并方便安装调整。' }
      ],
      specs: [['杆件形式', '圆管 / 工字钢结构'], ['两端连接', '销轴 + 关节轴承'], ['运动机构', '曲柄摇杆机构']]
    },
    {
      id: 'reducer', index: '07', name: '减速箱', en: 'Gear Reducer',
      eyebrow: 'TORQUE / 减速增扭',
      lead: '减速箱是抽油机的“力量放大器”。它把电机约 980 r/min 的高速小扭矩，降为输出轴约 6–12 r/min 的低速大扭矩，驱动曲柄克服悬点载荷。',
      principles: [
        { label: '减速增扭', text: '两级齿轮传动逐级降低转速、放大扭矩。输出扭矩需满足曲柄最大扭矩要求，并留有一定过载裕量。' },
        { label: '齿轮与润滑', text: '常采用斜齿或人字齿传动，啮合平稳、承载能力强；飞溅润滑、油标与呼吸阀保证齿轮和轴承得到充分冷却与润滑。' },
        { label: '箱体刚度', text: '剖分式箱体支撑齿轮轴与轴承，要求轴线平行、中心距准确，箱体刚度不足会引起振动、噪声和齿面偏载。' }
      ],
      specs: [['传动比', '约 25 – 40'], ['输入转速', '约 980 r/min'], ['润滑油', 'N220 工业齿轮油']]
    },
    {
      id: 'motor', index: '08', name: '电机与带传动', en: 'Motor & V-Belt',
      eyebrow: 'POWER / 动力输入',
      lead: '三相异步电机提供整机动力，V 带把动力柔和地送到减速箱。带传动不仅能缓冲吸振，还能在过载时打滑，保护电机和减速箱。',
      principles: [
        { label: '动力输入', text: '三相异步电动机把电能转换为旋转机械能，通过带传动输入减速箱，是整机的动力源与控制对象。' },
        { label: '带传动缓冲', text: 'V 带传动具有缓冲吸振和过载保护能力；电机安装在滑轨上，可移动电机调整皮带张紧力，防止打滑或轴承过载。' },
        { label: '启动与制动', text: '可采用 Y-Δ 启动、软启动或变频调速；停机时制动装置使曲柄可靠停位，便于维护和防止意外转动。' }
      ],
      specs: [['电机功率', '15 – 37 kW'], ['额定电压', '380 V'], ['V 带配置', 'B / C 型 3 – 5 根']]
    },
    {
      id: 'wellhead', index: '09', name: '井口与光杆', en: 'Wellhead & Polished Rod',
      eyebrow: 'INTERFACE / 井口连接',
      lead: '井口是抽油机与油井的接口。驴头通过钢丝绳、悬绳器带动光杆上下运动，盘根盒在光杆运动的同时密封井内压力，防止油气泄漏。',
      principles: [
        { label: '往复传递', text: '驴头经钢丝绳和悬绳器牵引光杆，光杆再通过抽油杆柱带动井下柱塞往复运动，把地面动力传入井下。' },
        { label: '井口密封', text: '盘根盒对往复运动的光杆实现动态密封，既允许光杆上下滑动，又阻止井液和天然气从井口泄漏。' },
        { label: '对中与疲劳', text: '光杆与井口必须同轴，以减小偏磨；抽油杆柱承受交变载荷，需按疲劳强度设计并定期检查杆柱与接箍。' }
      ],
      specs: [['光杆直径', '25 / 28 mm'], ['典型冲程', '2.1 – 3.0 m'], ['密封形式', '盘根盒动态密封']]
    }
  ];

  const PART_BY_ID = Object.fromEntries(PARTS.map(p => [p.id, p]));
  const PART_ORDER = ['wellhead', 'horsehead', 'beam', 'linkage', 'crank', 'reducer', 'motor', 'frame', 'base'];

  const CHAIN_STEPS = [
    { title: '三相异步电机', en: 'MOTOR', meta: '≈ 980 r/min', text: '电能转换为旋转机械能，转子输出高速小扭矩，是整机的动力源。' },
    { title: 'V 带传动', en: 'V-BELT', meta: '缓冲 · 过载保护', text: 'V 带把动力传到减速箱输入轴，可缓冲吸振；过载时打滑，保护电机与减速箱。' },
    { title: '减速箱', en: 'REDUCER', meta: 'i ≈ 25–40', text: '两级齿轮减速，转速降低、扭矩增大，输出轴获得驱动曲柄所需的低速大扭矩。' },
    { title: '曲柄', en: 'CRANK', meta: '旋转运动', text: '曲柄随输出轴匀速转动，曲柄销作圆周运动，为连杆提供连续的运动输入。' },
    { title: '连杆', en: 'CONNECTING ROD', meta: '圆周 → 摆动', text: '连杆把曲柄销的圆周运动传到游梁尾端，转化为游梁绕支点的往复摆动。' },
    { title: '游梁', en: 'WALKING BEAM', meta: '杠杆放大', text: '游梁绕支架轴承摆动，通过前后臂长度比放大驴头端的悬点行程。' },
    { title: '驴头', en: 'HORSEHEAD', meta: '圆弧导向', text: '驴头圆弧面引导钢丝绳，使光杆近似竖直地上下运动，并保证井口对中。' },
    { title: '井口与抽油杆', en: 'WELLHEAD', meta: '直线往复', text: '钢丝绳与悬绳器带动光杆、抽油杆柱和井下柱塞往复运动，实现原油举升。' }
  ];

  const PUMP_PRINCIPLES = [
    { label: '密封工作腔', text: '泵筒与柱塞形成密封工作腔，柱塞与泵筒的配合间隙、密封件状态直接影响泵效与漏失量。' },
    { label: '双阀交替', text: '游动阀装在柱塞内，固定阀装在泵筒底部。上冲程固定阀打开、游动阀关闭；下冲程两阀状态互换，完成吸油与排油。' },
    { label: '影响因素', text: '沉没度、冲程、冲次、泵径、含气量和井液黏度都会影响泵的充满程度与实际排量，需要综合优化。' }
  ];

  /* =======================================================================
     2. DOM 引用与状态
     ======================================================================= */
  const dom = {
    stage: $('#stage'),
    canvas: $('#scene'),
    annotations: $('#annotations'),
    loader: $('#loader'),
    modeName: $('#modeName'),
    modeHint: $('#modeHint'),
    stepHud: $('#stepHud'),
    stepHudTag: $('#stepHudTag'),
    stepHudCount: $('#stepHudCount'),
    stepHudName: $('#stepHudName'),
    stepHudBar: $('#stepHudBar'),
    explodeBtn: $('#explodeBtn'),
    assembleBtn: $('#assembleBtn'),
    chainBtn: $('#chainBtn'),
    pumpBtn: $('#pumpBtn'),
    playBtn: $('#playBtn'),
    resetBtn: $('#resetBtn'),
    labelsBtn: $('#labelsBtn'),
    spinBtn: $('#spinBtn'),
    speedRange: $('#speedRange'),
    speedOut: $('#speedOut'),
    partIndex: $('#partIndex'),
    partEyebrow: $('#partEyebrow'),
    partName: $('#partName'),
    partEn: $('#partEn'),
    partLead: $('#partLead'),
    principleList: $('#principleList'),
    specGrid: $('#specGrid'),
    partGrid: $('#partGrid'),
    spinPartBtn: $('#spinPartBtn'),
    panelScroll: $('#panelScroll'),
    panels: { structure: $('#panel-structure'), chain: $('#panel-chain'), pump: $('#panel-pump') },
    tabs: $$('.tab'),
    liveCrank: $('#liveCrank'),
    liveBeam: $('#liveBeam'),
    liveStroke: $('#liveStroke'),
    liveSpeed: $('#liveSpeed'),
    chainList: $('#chainList'),
    strokeState: $('#strokeState'),
    strokeStateName: $('#strokeStateName'),
    travValve: $('#travValve'),
    standValve: $('#standValve'),
    pumpSvg: $('#pumpSvg'),
    plungerGroup: $('#plungerGroup'),
    travelBall: $('#travelBall'),
    standBall: $('#standBall'),
    oilColumn: $('#oilColumn'),
    flowArrows: $('#flowArrows'),
    strokeArrow: $('#strokeArrow'),
    pumpPrincipleList: $('#pumpPrincipleList'),
    helpModal: $('#helpModal'),
    helpBtn: $('#helpBtn'),
    helpClose: $('#helpClose'),
    helpOk: $('#helpOk'),
    fullBtn: $('#fullBtn'),
    toast: $('#toast')
  };

  const state = {
    mode: 'normal',
    selected: 'overview',
    labels: !STILL,
    autoRotate: !STILL,
    playing: !STILL,
    speed: 9,
    crankAngle: QUERY.has('crank') ? parseFloat(QUERY.get('crank')) : 2.16,
    beamAngle: 0,
    explodeValue: 0,
    explodeAnim: null,
    explodeHudTimer: 0,
    chainActive: 0,
    upstroke: true,
    strokeNorm: 0.56,
    strokeMeters: 1.4,
    spinBoost: 0,
    lastUI: 0,
    lastAnno: 0,
    lastPumpSvg: 0,
    hoverCheck: 0,
    initialized: false
  };

  let toastTimer = null;
  function toast(html, ms) {
    dom.toast.innerHTML = html;
    dom.toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.remove('is-show'), ms || 2800);
  }

  /* =======================================================================
     3. THREE.JS 基础与模型
     ======================================================================= */
  if (!window.THREE) { showFatal('Three.js 资源缺失', '未找到 vendor/three.min.js，请确认文件夹结构完整。'); return; }
  const THREE = window.THREE;

  const PIVOT = new THREE.Vector3(0, 5.6, 0);          // 游梁支点
  const CRANK_CENTER = new THREE.Vector3(3.4, 2.0, 0); // 曲柄/减速箱输出轴中心
  const CRANK_R = 1.0;                                  // 曲柄半径
  const TAIL_A = 5.2;                                   // 游梁尾关节到支点距离
  const LINK_L = 4.0;                                   // 连杆长度
  const HORSE_R = 6.2;                                  // 驴头圆弧半径
  const HORSE_ARC_START = 142 * DEG;
  const HORSE_ARC_END = 218 * DEG;
  const WELL_X = -6.2;                                  // 井口/光杆中心
  const ROD_TOP_BASE = 2.9;                             // 游梁水平时的悬绳器高度
  const Y_AXIS = new THREE.Vector3(0, 1, 0);

  let renderer = null;
  let scene = null;
  let camera = null;
  const groups = {};
  const refs = { pump: {}, wire: {}, gears: {}, crank: {}, beam: {}, linkage: {}, motor: {}, misc: {} };
  let envTexture = null;

  const mats = {};

  function showFatal(title, text) {
    const loader = dom.loader;
    if (!loader) return;
    loader.innerHTML = '<div style="text-align:center;max-width:420px;padding:24px;line-height:1.8">' +
      '<strong style="font-family:serif;font-size:20px">' + title + '</strong><br>' +
      '<span style="color:#7c7264;font-size:13px">' + text + '</span></div>';
  }

  function initThree() {
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: dom.canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch (err) {
      showFatal('无法启动三维渲染', '当前浏览器或显卡不支持 WebGL，请使用较新的 Chrome / Edge 浏览器。');
      throw err;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(35, 1.6, 0.1, 130);
    camera.position.set(13.5, 10.4, 17.6);

    envTexture = makeEnvironment();
    scene.environment = envTexture;

    buildLights();
    buildMaterials();
    buildGround();
    buildBase();
    buildFrame();
    buildBeam();
    buildHorsehead();
    buildCrank();
    buildLinkage();
    buildReducer();
    buildMotor();
    buildWellhead();
    buildWire();
    buildUnderground();

    resizeRenderer();
  }

  /* ---------- 环境贴图：暖色摄影棚 ---------- */
  function makeEnvironment() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    const ctx = c.getContext('2d');
    const grd = ctx.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, '#fff9ef');
    grd.addColorStop(0.28, '#f1e7d7');
    grd.addColorStop(0.52, '#d7cbb9');
    grd.addColorStop(0.72, '#b4a793');
    grd.addColorStop(1, '#71685b');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 1024, 512);
    ctx.save();
    ctx.filter = 'blur(42px)';
    ctx.fillStyle = 'rgba(255,248,232,.98)';
    ctx.beginPath(); ctx.ellipse(300, 120, 240, 70, -0.14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,234,205,.75)';
    ctx.beginPath(); ctx.ellipse(790, 170, 190, 55, 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,250,.55)';
    ctx.beginPath(); ctx.ellipse(540, 55, 360, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(70,58,44,.22)';
    ctx.fillRect(0, 432, 1024, 80);
    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromEquirectangular(tex).texture;
    tex.dispose();
    pmrem.dispose();
    return env;
  }

  function buildLights() {
    const hemi = new THREE.HemisphereLight(0xfff7eb, 0xa09483, 0.72);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1d8, 2.35);
    key.position.set(12, 18, 11);
    key.target.position.set(0, 2.8, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 55;
    key.shadow.camera.left = -15;
    key.shadow.camera.right = 15;
    key.shadow.camera.top = 16;
    key.shadow.camera.bottom = -9;
    key.shadow.bias = -0.00035;
    key.shadow.normalBias = 0.035;
    key.shadow.radius = 3;
    scene.add(key, key.target);
    refs.misc.keyLight = key;

    const fill = new THREE.DirectionalLight(0xcfdddf, 1.0);
    fill.position.set(-13, 8, 7);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xffd7ae, 0.9);
    rim.position.set(-4, 7, -13);
    scene.add(rim);

    const bounce = new THREE.DirectionalLight(0xffe7ce, 0.32);
    bounce.position.set(0, -3, 8);
    scene.add(bounce);
  }

  function buildMaterials() {
    const std = (color, roughness, metalness, extra) => new THREE.MeshStandardMaterial(Object.assign({
      color, roughness, metalness, envMapIntensity: 0.85
    }, extra || {}));

    mats.terra = std(0xaa5b43, 0.58, 0.12);
    mats.terraLight = std(0xbd7055, 0.54, 0.1);
    mats.terraDeep = std(0x83402e, 0.6, 0.15);
    mats.terraDark = std(0x6f3729, 0.64, 0.18);
    mats.black = std(0x1b1d1f, 0.4, 0.58);
    mats.blackSoft = std(0x25282a, 0.72, 0.3);
    mats.blackMatte = std(0x17191b, 0.9, 0.08);
    mats.iron = std(0x3e4244, 0.48, 0.7);
    mats.steel = std(0x9ba1a1, 0.32, 0.82);
    mats.steelDark = std(0x5c6263, 0.4, 0.75);
    mats.silver = std(0xd5d5cd, 0.22, 0.92);
    mats.brass = std(0xc5a25f, 0.34, 0.8);
    mats.rubber = std(0x131516, 0.92, 0.05);
    mats.concrete = std(0xbcb3a3, 0.95, 0.02);
    mats.earth = std(0xa99272, 0.95, 0.01);
    mats.earthDark = std(0x7d6a52, 0.95, 0.01);
    mats.earthLight = std(0xc2ad8a, 0.95, 0.01);
    mats.glass = new THREE.MeshStandardMaterial({
      color: 0xa9c0bf, roughness: 0.08, metalness: 0.6,
      transparent: true, opacity: 0.14, side: THREE.DoubleSide,
      depthWrite: false, envMapIntensity: 1.2
    });
    mats.wire = std(0x4a4a45, 0.5, 0.65);
    mats.oil = new THREE.MeshStandardMaterial({
      color: 0xb9722f, roughness: 0.25, metalness: 0.02,
      transparent: true, opacity: 0.56, depthWrite: false,
      emissive: 0x4c2a0a, emissiveIntensity: 0.25, side: THREE.DoubleSide
    });
    mats.oilBright = new THREE.MeshStandardMaterial({
      color: 0xe1a243, roughness: 0.15, metalness: 0.05,
      emissive: 0x8f5814, emissiveIntensity: 0.55,
      transparent: true, opacity: 0.9
    });
    mats.edge = new THREE.LineBasicMaterial({ color: 0x2d231b, transparent: true, opacity: 0.26 });
    mats.gold = new THREE.MeshBasicMaterial({ color: 0xe3ad55, transparent: true, opacity: 0.96, depthTest: false });
    mats.goldSoft = new THREE.MeshBasicMaterial({ color: 0xe7b666, transparent: true, opacity: 0.25, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
    mats.labelDark = new THREE.MeshBasicMaterial({ color: 0x2a241d });
  }

  /* ---------- 几何工具 ---------- */
  const geoCache = new Map();
  const edgeGeoCache = new Map();

  function roundedGeo(w, h, d, r, bevel) {
    w = Math.max(0.002, w); h = Math.max(0.002, h); d = Math.max(0.002, d);
    r = Math.min(r === undefined ? 0.06 : r, Math.min(w, h) / 2 - 0.001);
    bevel = Math.min(bevel === undefined ? 0.018 : bevel, Math.min(w, h, d) / 5);
    const key = [w.toFixed(4), h.toFixed(4), d.toFixed(4), r.toFixed(4), bevel.toFixed(4)].join('|');
    if (geoCache.has(key)) return geoCache.get(key);
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    const depth = Math.max(0.002, d - 2 * bevel);
    const g = new THREE.ExtrudeGeometry(s, {
      depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel,
      bevelSegments: 2, curveSegments: 5, steps: 1
    });
    g.center();
    geoCache.set(key, g);
    return g;
  }

  function addRounded(parent, w, h, d, r, mat, x, y, z, edges) {
    const m = new THREE.Mesh(roundedGeo(w, h, d, r), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    if (edges) addEdges(m);
    return m;
  }

  function addBox(parent, w, h, d, mat, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addCyl(parent, radiusTop, radiusBottom, height, segments, mat, x, y, z, axis) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments || 24), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true;
    if (axis === 'z') m.rotation.x = Math.PI / 2;
    else if (axis === 'x') m.rotation.z = Math.PI / 2;
    parent.add(m);
    return m;
  }

  function addTorus(parent, radius, tube, mat, x, y, z, axis) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 10, 44), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true;
    if (axis === 'y') m.rotation.x = Math.PI / 2;
    else if (axis === 'x') m.rotation.y = Math.PI / 2;
    parent.add(m);
    return m;
  }

  function addStrut(parent, p1, p2, width, depth, mat, radius) {
    const len = p1.distanceTo(p2);
    const m = new THREE.Mesh(roundedGeo(width, len, depth, radius === undefined ? 0.035 : radius, 0.015), mat);
    m.position.copy(p1).add(p2).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(Y_AXIS, p2.clone().sub(p1).normalize());
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addEdges(mesh, opacity) {
    if (!mesh.geometry) return;
    let geo = edgeGeoCache.get(mesh.geometry.uuid);
    if (!geo) {
      geo = new THREE.EdgesGeometry(mesh.geometry, 32);
      edgeGeoCache.set(mesh.geometry.uuid, geo);
    }
    const mat = opacity === undefined ? mats.edge :
      new THREE.LineBasicMaterial({ color: 0x2d231b, transparent: true, opacity });
    const line = new THREE.LineSegments(geo, mat);
    line.raycast = () => {};
    mesh.add(line);
    return line;
  }

  function addBolt(parent, x, y, z, axis, radius, height, mat) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius || 0.055, radius || 0.055, height || 0.06, 6), mat || mats.iron);
    m.position.set(x, y, z);
    if (axis === 'z') m.rotation.x = Math.PI / 2;
    else if (axis === 'x') m.rotation.z = Math.PI / 2;
    m.castShadow = true;
    parent.add(m);
    return m;
  }

  function addBoltRing(parent, cx, cy, z, radius, count, axis, boltR) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      addBolt(parent, cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, z, axis || 'z', boltR || 0.045, 0.05, mats.iron);
    }
  }

  function extrudeAtOrigin(shape, depth, mat, bevel) {
    bevel = bevel === undefined ? 0.02 : bevel;
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.002, depth - 2 * bevel), bevelEnabled: true,
      bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2,
      curveSegments: 40, steps: 1
    });
    g.computeBoundingBox();
    g.translate(0, 0, -(g.boundingBox.min.z + g.boundingBox.max.z) / 2);
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  function arcBandShape(rOut, rIn, a0, a1) {
    const s = new THREE.Shape();
    s.absarc(0, 0, rOut, a0, a1, false);
    s.absarc(0, 0, rIn, a1, a0, true);
    s.closePath();
    return s;
  }

  function makeTextTexture(title, sub, opts) {
    opts = opts || {};
    const w = 768, h = opts.h || 192;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = opts.bg || '#25221e';
    ctx.fillRect(0, 0, w, h);
    if (opts.border !== false) {
      ctx.strokeStyle = opts.borderColor || 'rgba(229,204,162,.7)';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, w - 20, h - 20);
    }
    ctx.fillStyle = opts.fg || '#efe4d0';
    ctx.font = '600 ' + (opts.titleSize || 58) + 'px "Microsoft YaHei","PingFang SC",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, w / 2, sub ? h * 0.42 : h / 2);
    if (sub) {
      ctx.fillStyle = opts.subColor || '#bfa47a';
      ctx.font = '500 22px "Consolas","Microsoft YaHei",sans-serif';
      ctx.fillText(sub, w / 2, h * 0.72);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function addNamePlate(parent, title, sub, x, y, z, width, height, rotationY) {
    const tex = makeTextTexture(title, sub, { h: 160, titleSize: 48 });
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0.2, envMapIntensity: 0.4 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
    mesh.position.set(x, y, z);
    if (rotationY) mesh.rotation.y = rotationY;
    parent.add(mesh);
    return mesh;
  }

  function markPart(obj, id) {
    obj.traverse((o) => { if (o.isMesh || o.isLineSegments) o.userData.partId = id; });
  }

  function buildGround() {
    const g = new THREE.Group();
    g.name = 'ground';
    groups.ground = g;
    scene.add(g);

    const alpha = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 512;
      const ctx = c.getContext('2d');
      const grd = ctx.createRadialGradient(256, 256, 30, 256, 256, 250);
      grd.addColorStop(0, 'rgba(255,255,255,1)');
      grd.addColorStop(0.42, 'rgba(255,255,255,.98)');
      grd.addColorStop(0.72, 'rgba(255,255,255,.72)');
      grd.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grd; ctx.fillRect(0, 0, 512, 512);
      const t = new THREE.CanvasTexture(c);
      return t;
    })();

    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xece4d6, roughness: 1, metalness: 0,
      transparent: true, alphaMap: alpha, depthWrite: false,
      envMapIntensity: 0.55
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(46, 96), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.renderOrder = 0;
    g.add(floor);

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: 0x4c3e2e, opacity: 0.22 }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.002;
    shadow.receiveShadow = true;
    shadow.renderOrder = 1;
    g.add(shadow);

    // 柔和接触阴影
    const cc = document.createElement('canvas'); cc.width = cc.height = 256;
    const cx = cc.getContext('2d');
    const rad = cx.createRadialGradient(128, 128, 8, 128, 128, 124);
    rad.addColorStop(0, 'rgba(55,44,30,.42)');
    rad.addColorStop(0.45, 'rgba(55,44,30,.2)');
    rad.addColorStop(1, 'rgba(55,44,30,0)');
    cx.fillStyle = rad; cx.fillRect(0, 0, 256, 256);
    const ct = new THREE.CanvasTexture(cc);
    const contact = new THREE.Mesh(new THREE.PlaneGeometry(19, 12), new THREE.MeshBasicMaterial({
      map: ct, transparent: true, depthWrite: false, opacity: 0.62
    }));
    contact.rotation.x = -Math.PI / 2;
    contact.position.set(0.6, 0.008, 0.2);
    contact.renderOrder = 2;
    g.add(contact);

    const ringMat = new THREE.LineDashedMaterial({ color: 0x81725b, transparent: true, opacity: 0.32, dashSize: 0.18, gapSize: 0.16 });
    const ring = (radius, opacity) => {
      const pts = [];
      for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, 0.012, Math.sin(a) * radius));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = opacity === undefined ? ringMat : new THREE.LineDashedMaterial({ color: 0x81725b, transparent: true, opacity, dashSize: 0.2, gapSize: 0.22 });
      const line = new THREE.Line(geo, mat);
      line.computeLineDistances();
      line.renderOrder = 3;
      g.add(line);
      return line;
    };
    ring(8.2, 0.25);
    ring(9.1, 0.13);

    // 刻度
    const tickGeo = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const long = i % 4 === 0;
      const r1 = 9.1, r2 = long ? 9.55 : 9.32;
      tickGeo.push(Math.cos(a) * r1, 0.012, Math.sin(a) * r1);
      tickGeo.push(Math.cos(a) * r2, 0.012, Math.sin(a) * r2);
    }
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.Float32BufferAttribute(tickGeo, 3));
    const ticks = new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: 0x81725b, transparent: true, opacity: 0.22 }));
    ticks.renderOrder = 3;
    g.add(ticks);

    // 中轴线
    const axisPts = [
      new THREE.Vector3(-10.6, 0.012, 0), new THREE.Vector3(10.6, 0.012, 0),
      new THREE.Vector3(0, 0.012, -6.3), new THREE.Vector3(0, 0.012, 6.3)
    ];
    const ag = new THREE.BufferGeometry().setFromPoints(axisPts);
    const axisLines = new THREE.LineSegments(ag, new THREE.LineDashedMaterial({
      color: 0x87765e, transparent: true, opacity: 0.18, dashSize: 0.24, gapSize: 0.28
    }));
    axisLines.computeLineDistances();
    axisLines.renderOrder = 3;
    g.add(axisLines);
  }

  /* ---------- 底座 ---------- */
  function buildBase() {
    const g = new THREE.Group();
    g.name = 'base';
    groups.base = g;
    scene.add(g);

    const xCenter = 1.15, length = 12.5;
    const zs = [-1.62, 1.62];
    zs.forEach((z) => {
      addRounded(g, length, 0.09, 0.46, 0.03, mats.black, xCenter, 0.055, z, true);
      addRounded(g, length - 0.16, 0.25, 0.13, 0.02, mats.blackSoft, xCenter, 0.225, z);
      addRounded(g, length, 0.1, 0.46, 0.03, mats.black, xCenter, 0.4, z, true);
      // 纵向加强筋
      addRounded(g, length - 0.8, 0.09, 0.06, 0.01, mats.iron, xCenter, 0.33, z + (z > 0 ? 0.19 : -0.19));
      // 端部封板
      addRounded(g, 0.15, 0.34, 0.46, 0.02, mats.blackSoft, xCenter - length / 2 + 0.06, 0.22, z);
      addRounded(g, 0.15, 0.34, 0.46, 0.02, mats.blackSoft, xCenter + length / 2 - 0.06, 0.22, z);
      // 地脚螺栓
      [-4.5, -2.8, 5.6, 6.8].forEach((bx) => {
        addBolt(g, bx, 0.44, z, 'y', 0.07, 0.08, mats.brass);
      });
    });

    // 横向连接梁
    [-4.25, -2.3, -0.3, 2.1, 4.4, 6.3].forEach((x) => {
      addRounded(g, 0.18, 0.2, 3.7, 0.025, mats.blackSoft, x, 0.28, 0);
      addBox(g, 0.06, 0.22, 0.5, mats.iron, x, 0.28, -1.62);
      addBox(g, 0.06, 0.22, 0.5, mats.iron, x, 0.28, 1.62);
    });

    // 安装垫板
    addRounded(g, 4.2, 0.08, 2.9, 0.04, mats.black, 0.35, 0.46, 0);
    addRounded(g, 2.15, 0.08, 2.5, 0.04, mats.black, 3.3, 0.465, 0);
    addRounded(g, 2.5, 0.08, 2.8, 0.04, mats.black, 5.55, 0.47, 0);
    addRounded(g, 2.5, 0.08, 1.6, 0.04, mats.black, 4.2, 0.48, 2.7);

    // 底座铭牌
    addNamePlate(g, 'CYJ · 游梁式抽油机', 'BEAM PUMPING UNIT · TEACHING MODEL', 1.2, 0.29, 1.855, 2.15, 0.34);

    // 前部警示踢脚条
    addRounded(g, 6.8, 0.045, 0.025, 0.01, mats.brass, 1.3, 0.46, 1.858);

    markPart(g, 'base');
  }

  /* ---------- A 形支架 + 顶部护栏 ---------- */
  function buildFrame() {
    const g = new THREE.Group();
    g.name = 'frame';
    groups.frame = g;
    scene.add(g);

    const baseY = 0.5;
    const topY = 5.08;
    const zs = [-1.26, 1.26];
    const topFront = new THREE.Vector3(-0.42, topY, 0);
    const topRear = new THREE.Vector3(0.42, topY, 0);

    // 主要 A 形斜腿 + 内侧副腿
    zs.forEach((z) => {
      addStrut(g, new THREE.Vector3(-2.32, baseY, z), new THREE.Vector3(-0.42, topY, z), 0.26, 0.23, mats.black);
      addStrut(g, new THREE.Vector3(2.32, baseY, z), new THREE.Vector3(0.42, topY, z), 0.26, 0.23, mats.black);
      addStrut(g, new THREE.Vector3(-1.62, baseY, z), new THREE.Vector3(-0.18, topY - 0.25, z), 0.11, 0.11, mats.iron);
      addStrut(g, new THREE.Vector3(1.62, baseY, z), new THREE.Vector3(0.18, topY - 0.25, z), 0.11, 0.11, mats.iron);
      // 水平横撑
      [1.25, 2.35, 3.5, 4.4].forEach((y) => {
        const t = (y - baseY) / (topY - baseY);
        const leftX = lerp(-2.32, -0.42, t) + 0.1;
        const rightX = lerp(2.32, 0.42, t) - 0.1;
        addStrut(g, new THREE.Vector3(leftX, y, z), new THREE.Vector3(rightX, y, z), 0.11, 0.13, mats.blackSoft);
      });
      // X 形斜撑
      addStrut(g, new THREE.Vector3(-1.9, 1.3, z), new THREE.Vector3(1.5, 2.7, z), 0.08, 0.1, mats.iron);
      addStrut(g, new THREE.Vector3(1.9, 1.3, z), new THREE.Vector3(-1.5, 2.7, z), 0.08, 0.1, mats.iron);
      addStrut(g, new THREE.Vector3(-1.25, 2.75, z), new THREE.Vector3(1.0, 4.2, z), 0.08, 0.1, mats.iron);
      addStrut(g, new THREE.Vector3(1.25, 2.75, z), new THREE.Vector3(-1.0, 4.2, z), 0.08, 0.1, mats.iron);
      // 地脚板
      addRounded(g, 0.62, 0.08, 0.5, 0.02, mats.iron, -2.32, baseY - 0.01, z);
      addRounded(g, 0.62, 0.08, 0.5, 0.02, mats.iron, 2.32, baseY - 0.01, z);
      addBolt(g, -2.32, baseY + 0.07, z, 'y', 0.055, 0.08, mats.brass);
      addBolt(g, 2.32, baseY + 0.07, z, 'y', 0.055, 0.08, mats.brass);
    });

    // 两片支架之间的空间联系
    [-1.9, -1.0, 0, 1.0, 1.9].forEach((x) => {
      addStrut(g, new THREE.Vector3(x, 0.72, -1.26), new THREE.Vector3(x, 0.72, 1.26), 0.1, 0.1, mats.iron);
    });
    addStrut(g, new THREE.Vector3(-2.0, 2.2, -1.26), new THREE.Vector3(1.8, 2.2, 1.26), 0.075, 0.075, mats.iron);
    addStrut(g, new THREE.Vector3(2.0, 2.2, -1.26), new THREE.Vector3(-1.8, 2.2, 1.26), 0.075, 0.075, mats.iron);
    addStrut(g, new THREE.Vector3(-1.2, 3.5, -1.26), new THREE.Vector3(0.9, 3.5, 1.26), 0.075, 0.075, mats.iron);
    addStrut(g, new THREE.Vector3(1.2, 3.5, -1.26), new THREE.Vector3(-0.9, 3.5, 1.26), 0.075, 0.075, mats.iron);

    // 顶部轴承座
    addRounded(g, 1.45, 0.82, 2.62, 0.11, mats.black, 0, 5.33, 0, true);
    const bearing = addCyl(g, 0.58, 0.58, 2.9, 32, mats.iron, 0, PIVOT.y, 0, 'z');
    addCyl(g, 0.74, 0.74, 0.2, 32, mats.terraDeep, 0, PIVOT.y, 1.38, 'z');
    addCyl(g, 0.74, 0.74, 0.2, 32, mats.terraDeep, 0, PIVOT.y, -1.38, 'z');
    addBoltRing(g, 0, PIVOT.y, 1.5, 0.52, 8, 'z', 0.04);
    addBoltRing(g, 0, PIVOT.y, -1.5, 0.52, 8, 'z', 0.04);
    // 轴承座螺栓
    [-0.52, 0.52].forEach((x) => {
      [-1.12, 1.12].forEach((z) => addBolt(g, x, 5.74, z, 'y', 0.055, 0.08, mats.iron));
    });

    // 检修平台
    addRounded(g, 3.1, 0.08, 2.65, 0.03, mats.blackSoft, 0.1, 4.3, 0);
    for (let i = -5; i <= 5; i++) {
      addBox(g, 0.028, 0.012, 2.45, mats.iron, 0.1 + i * 0.25, 4.347, 0);
    }
    addBox(g, 3.1, 0.035, 0.06, mats.brass, 0.1, 4.35, 1.32);
    addBox(g, 3.1, 0.035, 0.06, mats.brass, 0.1, 4.35, -1.32);

    // 顶部笼式护栏
    const cageY0 = 4.34, cageY1 = 6.98;
    const cageX = [-1.82, 0, 1.82];
    const cageZ = [-1.46, 1.46];
    cageZ.forEach((z) => {
      cageX.forEach((x) => {
        addBox(g, 0.07, cageY1 - cageY0, 0.07, mats.black, x, (cageY0 + cageY1) / 2, z);
      });
      [4.42, 5.12, 6.18, 6.95].forEach((y) => {
        addBox(g, 3.7, 0.06, 0.06, mats.black, 0, y, z);
      });
    });
    [-1.82, 1.82].forEach((x) => {
      [4.42, 5.12, 6.18, 6.95].forEach((y) => {
        addBox(g, 0.06, 0.06, 2.98, mats.black, x, y, 0);
      });
    });
    // 笼架斜撑
    addStrut(g, new THREE.Vector3(-1.82, 4.45, 1.46), new THREE.Vector3(1.82, 6.18, 1.46), 0.05, 0.05, mats.iron);
    addStrut(g, new THREE.Vector3(1.82, 4.45, 1.46), new THREE.Vector3(-1.82, 6.18, 1.46), 0.05, 0.05, mats.iron);
    addStrut(g, new THREE.Vector3(-1.82, 4.45, -1.46), new THREE.Vector3(1.82, 6.18, -1.46), 0.05, 0.05, mats.iron);
    // 护栏踢脚板
    addBox(g, 3.7, 0.12, 0.02, mats.blackSoft, 0, 4.48, 1.49);
    addBox(g, 3.7, 0.12, 0.02, mats.blackSoft, 0, 4.48, -1.49);
    // 小警示牌
    addNamePlate(g, '注意 · 转动部件', 'KEEP CLEAR', -0.75, 5.3, 1.5, 0.8, 0.22);

    // 爬梯
    const ladderZ = -1.62;
    addBox(g, 0.06, 3.9, 0.06, mats.black, 1.2, 2.45, ladderZ);
    addBox(g, 0.06, 3.9, 0.06, mats.black, 1.75, 2.45, ladderZ);
    for (let i = 0; i < 10; i++) {
      addBox(g, 0.55, 0.035, 0.035, mats.iron, 1.475, 0.8 + i * 0.38, ladderZ);
    }

    // 支架底部与底座连接的加强肋
    [-1.9, 1.9].forEach((x) => {
      addRounded(g, 0.55, 0.52, 0.2, 0.03, mats.blackSoft, x, 0.78, 1.26);
      addRounded(g, 0.55, 0.52, 0.2, 0.03, mats.blackSoft, x, 0.78, -1.26);
    });

    markPart(g, 'frame');
  }

  /* ---------- 游梁 ---------- */
  function buildBeam() {
    const g = new THREE.Group();
    g.name = 'beam';
    g.position.copy(PIVOT);
    groups.beam = g;
    scene.add(g);

    // 侧面轮廓
    const s = new THREE.Shape();
    s.moveTo(-6.05, 0.08);
    s.lineTo(-5.88, 0.26);
    s.lineTo(-5.15, 0.36);
    s.lineTo(4.72, 0.34);
    s.quadraticCurveTo(5.2, 0.31, 5.3, 0.05);
    s.lineTo(5.18, -0.2);
    s.quadraticCurveTo(5.05, -0.31, 4.8, -0.31);
    s.lineTo(-5.55, -0.34);
    s.lineTo(-5.95, -0.23);
    s.closePath();
    const beamMesh = extrudeAtOrigin(s, 1.12, mats.terra, 0.035);
    addEdges(beamMesh, 0.22);
    g.add(beamMesh);

    // 顶面轨道
    addRounded(g, 10.4, 0.1, 0.8, 0.035, mats.terraDeep, -0.35, 0.38, 0, true);
    // 前端连接座
    addRounded(g, 1.15, 0.62, 1.58, 0.06, mats.terraDeep, -5.5, 0.02, 0);
    addBoltRing(g, -5.5, 0.08, 0.82, 0.45, 6, 'z', 0.05);
    addBoltRing(g, -5.5, 0.08, -0.82, 0.45, 6, 'z', 0.05);
    // 中央支点加强
    addRounded(g, 3.15, 0.12, 1.28, 0.04, mats.terraDeep, 0.1, 0.37, 0);
    addCyl(g, 0.55, 0.55, 2.36, 28, mats.black, 0, 0, 0, 'z');
    addCyl(g, 0.78, 0.78, 0.2, 28, mats.terraLight, 0, 0, 1.22, 'z');
    addCyl(g, 0.78, 0.78, 0.2, 28, mats.terraLight, 0, 0, -1.22, 'z');
    addBoltRing(g, 0, 0, 1.34, 0.58, 10, 'z', 0.042);
    addBoltRing(g, 0, 0, -1.34, 0.58, 10, 'z', 0.042);
    // 侧面板
    [-0.68, 0.68].forEach((z) => {
      addRounded(g, 6.1, 0.38, 0.07, 0.035, mats.terraLight, 0.35, 0.03, z);
      addRounded(g, 2.2, 0.5, 0.08, 0.03, mats.terraDeep, -3.8, -0.02, z);
      for (let i = -2; i <= 2; i++) addBolt(g, i * 1.15 + 0.35, 0.1, z + 0.045, 'z', 0.035, 0.035, mats.iron);
    });
    // 尾部关节
    addRounded(g, 0.9, 0.62, 1.7, 0.06, mats.terraDeep, 5.05, -0.02, 0);
    addCyl(g, 0.19, 0.19, 3.3, 20, mats.steelDark, TAIL_A, 0, 0, 'z');
    addCyl(g, 0.33, 0.33, 0.18, 20, mats.iron, TAIL_A, 0, 1.7, 'z');
    addCyl(g, 0.33, 0.33, 0.18, 20, mats.iron, TAIL_A, 0, -1.7, 'z');
    // 顶部螺栓
    for (let i = 0; i < 8; i++) {
      addBolt(g, -4.2 + i * 1.3, 0.445, 0, 'y', 0.045, 0.05, mats.iron);
    }

    refs.beam.mesh = g;
    markPart(g, 'beam');
  }

  /* ---------- 驴头 ---------- */
  function buildHorsehead() {
    const g = new THREE.Group();
    g.name = 'horsehead';
    g.position.copy(PIVOT);
    groups.horsehead = g;
    scene.add(g);

    // 外圆弧带
    const rim = extrudeAtOrigin(arcBandShape(HORSE_R, HORSE_R - 1.08, HORSE_ARC_START, HORSE_ARC_END), 1.26, mats.terra, 0.03);
    addEdges(rim, 0.25);
    g.add(rim);

    // 内圈
    const inner = extrudeAtOrigin(arcBandShape(2.18, 1.7, 148 * DEG, 212 * DEG), 0.7, mats.terraDeep, 0.02);
    g.add(inner);

    // 辐射辐条
    [148, 164.5, 181, 197.5, 214].forEach((deg) => {
      const a = deg * DEG;
      const r1 = 0.6, r2 = HORSE_R - 1.1;
      const len = r2 - r1;
      const spoke = addRounded(g, len, 0.17, 0.54, 0.05, mats.terra, Math.cos(a) * (r1 + len / 2), Math.sin(a) * (r1 + len / 2), 0);
      spoke.rotation.z = a;
      addBolt(g, Math.cos(a) * (r2 + 0.28), Math.sin(a) * (r2 + 0.28), 0.66, 'z', 0.04, 0.05, mats.iron);
    });

    // 中心轮毂
    addCyl(g, 0.84, 0.84, 1.42, 32, mats.black, 0, 0, 0, 'z');
    addCyl(g, 1.02, 1.02, 0.18, 32, mats.terraDeep, 0, 0, 0.78, 'z');
    addCyl(g, 1.02, 1.02, 0.18, 32, mats.terraDeep, 0, 0, -0.78, 'z');
    addBoltRing(g, 0, 0, 0.9, 0.7, 10, 'z', 0.045);
    addBoltRing(g, 0, 0, -0.9, 0.7, 10, 'z', 0.045);

    // 绳挂点与吊耳
    addRounded(g, 0.52, 0.7, 1.02, 0.05, mats.iron, -HORSE_R + 0.02, 0.0, 0);
    addRounded(g, 0.3, 0.42, 0.34, 0.03, mats.black, -HORSE_R - 0.14, -0.14, 0);
    addCyl(g, 0.115, 0.115, 0.46, 16, mats.steelDark, -HORSE_R - 0.12, -0.26, 0, 'z');
    addTorus(g, 0.16, 0.045, mats.brass, -HORSE_R - 0.12, -0.48, 0, 'y');

    // 外圈螺栓装饰
    for (let a = 147; a <= 214; a += 6.7) {
      const rad = a * DEG;
      addBolt(g, Math.cos(rad) * (HORSE_R - 0.35), Math.sin(rad) * (HORSE_R - 0.35), 0.67, 'z', 0.038, 0.045, mats.iron);
    }

    // 筋板
    [-0.48, 0.48].forEach((z) => {
      addRounded(g, 1.65, 0.14, 0.08, 0.02, mats.terraDeep, -5.25, 0.2, z);
    });

    refs.horsehead = { attachLocal: new THREE.Vector3(-HORSE_R - 0.1, -0.32, 0) };
    markPart(g, 'horsehead');
  }

  /* ---------- 曲柄、平衡重与制动轮 ---------- */
  function placeBetween(mesh, p1, p2) {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(Y_AXIS, dir.normalize());
    mesh.scale.set(1, len, 1);
    return len;
  }

  function buildCrank() {
    const g = new THREE.Group();
    g.name = 'crank';
    g.position.copy(CRANK_CENTER);
    groups.crank = g;
    scene.add(g);

    // 输出轴
    addCyl(g, 0.22, 0.22, 4.55, 24, mats.steelDark, 0, 0, 0, 'z');
    addCyl(g, 0.3, 0.3, 0.16, 24, mats.iron, 0, 0, 2.26, 'z');

    // 两侧曲柄臂 + 扇形平衡重
    [1.35, -1.35].forEach((z, idx) => {
      const hub = addCyl(g, 0.46, 0.46, 0.34, 28, mats.terraDeep, 0, 0, z, 'z');
      addBoltRing(g, 0, 0, z + 0.18, 0.33, 8, 'z', 0.035);
      const arm = addRounded(g, 1.92, 0.52, 0.28, 0.08, mats.terra, 0.74, 0, z, true);
      arm.rotation.z = 0;
      addRounded(g, 1.5, 0.1, 0.34, 0.03, mats.terraDeep, 0.82, 0.27, z);

      const fan = extrudeAtOrigin(arcBandShape(1.42, 0.44, 96 * DEG, 264 * DEG), 0.3, mats.terra, 0.025);
      fan.position.z = z;
      addEdges(fan, 0.25);
      g.add(fan);
      // 扇形平衡重上的配重螺栓
      [112, 138, 164, 190, 216, 242].forEach((deg) => {
        const a = deg * DEG;
        addBolt(g, Math.cos(a) * 1.15, Math.sin(a) * 1.15, z + (z > 0 ? 0.18 : -0.18), 'z', 0.055, 0.08, mats.steelDark);
      });
      // 平衡重加强槽
      const slot = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.035, 8, 30, 120 * DEG), mats.terraDeep);
      slot.position.set(0, 0, z + (z > 0 ? 0.17 : -0.17));
      slot.rotation.z = 120 * DEG;
      g.add(slot);
    });

    // 曲柄销
    addCyl(g, 0.16, 0.16, 4.2, 24, mats.steel, CRANK_R, 0, 0, 'z');
    [1.62, -1.62].forEach((z) => {
      addCyl(g, 0.29, 0.29, 0.2, 24, mats.iron, CRANK_R, 0, z, 'z');
      addBoltRing(g, CRANK_R, 0, z + (z > 0 ? 0.13 : -0.13), 0.19, 6, 'z', 0.03);
    });
    addCyl(g, 0.24, 0.24, 0.16, 20, mats.brass, CRANK_R, 0, 2.17, 'z');

    // 后侧大辐条轮（平衡/储能轮）
    const fw = new THREE.Group();
    fw.name = 'flywheel';
    fw.position.z = -2.05;
    g.add(fw);
    addTorus(fw, 1.24, 0.085, mats.terra, 0, 0, 0);
    addTorus(fw, 1.05, 0.045, mats.terraDeep, 0, 0, 0.02);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spoke = addRounded(fw, 2.2, 0.1, 0.12, 0.025, mats.terra, 0, 0, 0);
      spoke.rotation.z = a;
      const bolt = addBolt(fw, Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0.05, 'z', 0.045, 0.06, mats.iron);
    }
    addCyl(fw, 0.4, 0.4, 0.26, 24, mats.terraDeep, 0, 0, 0, 'z');
    addCyl(fw, 0.2, 0.2, 0.36, 20, mats.steelDark, 0, 0, 0, 'z');

    // 前侧制动轮
    addCyl(g, 0.62, 0.62, 0.4, 36, mats.black, 0, 0, 2.02, 'z');
    addCyl(g, 0.68, 0.68, 0.08, 36, mats.terraDeep, 0, 0, 2.24, 'z');
    addTorus(g, 0.62, 0.045, mats.terra, 0, 0, 2.28, 'z');
    [0, Math.PI / 2].forEach((a) => {
      addRounded(g, 1.1, 0.06, 0.1, 0.02, mats.iron, Math.cos(a) * 0.2, Math.sin(a) * 0.2, 2.26).rotation.z = a;
    });
    // 制动带
    const brakeBand = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.055, 8, 30, 180 * DEG), mats.blackSoft);
    brakeBand.position.set(0, 0, 2.15);
    brakeBand.rotation.z = Math.PI * 0.5;
    g.add(brakeBand);
    addCyl(g, 0.22, 0.22, 0.16, 16, mats.brass, 0, 0, 2.38, 'z');

    // 曲柄销处润滑点
    addCyl(g, 0.07, 0.07, 0.06, 10, mats.brass, CRANK_R, 0.2, 1.7, 'z');

    refs.crank.group = g;
    refs.crank.arms = [];
    markPart(g, 'crank');
  }

  /* ---------- 连杆与横梁 ---------- */
  function buildLinkage() {
    const g = new THREE.Group();
    g.name = 'linkage';
    groups.linkage = g;
    scene.add(g);

    // 横梁（游梁尾部等强梁）
    const cross = new THREE.Group();
    cross.position.set(TAIL_A, PIVOT.y, 0);
    g.add(cross);
    const bar = addRounded(cross, 0.46, 0.36, 3.52, 0.055, mats.terra, 0, 0, 0, true);
    addRounded(cross, 0.62, 0.26, 0.55, 0.04, mats.terraDeep, 0, 0.02, 1.68);
    addRounded(cross, 0.62, 0.26, 0.55, 0.04, mats.terraDeep, 0, 0.02, -1.68);
    addCyl(cross, 0.22, 0.22, 3.7, 18, mats.steelDark, 0, 0, 0, 'z');
    [1.62, -1.62].forEach((z) => {
      addCyl(cross, 0.3, 0.3, 0.16, 18, mats.iron, 0, 0, z, 'z');
      addBoltRing(cross, 0, 0, z + (z > 0 ? 0.12 : -0.12), 0.2, 6, 'z', 0.03);
    });

    // 两根连杆（单位高度，运行时由 placeBetween 定向）
    const rodGeo = roundedGeo(0.26, 1, 0.2, 0.055, 0.012);
    const rods = [];
    const ends = [];
    [1.62, -1.62].forEach((z) => {
      const rod = new THREE.Mesh(rodGeo, mats.terra);
      rod.castShadow = true; rod.receiveShadow = true;
      g.add(rod);
      rods.push(rod);
      for (let i = 0; i < 2; i++) {
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.195, 18, 14), mats.iron);
        ball.castShadow = true;
        g.add(ball);
        ends.push(ball);
      }
    });

    // 初始摆位，动画第一帧会校正
    const t0 = new THREE.Vector3(TAIL_A, PIVOT.y, 0);
    const k0 = new THREE.Vector3(CRANK_CENTER.x + CRANK_R, CRANK_CENTER.y, 0);
    rods.forEach((rod, i) => {
      const z = i === 0 ? 1.62 : -1.62;
      const a = k0.clone().setZ(z), b = t0.clone().setZ(z);
      placeBetween(rod, a, b);
      ends[i * 2].position.copy(a);
      ends[i * 2 + 1].position.copy(b);
    });

    refs.linkage.cross = cross;
    refs.linkage.bar = bar;
    refs.linkage.rods = rods;
    refs.linkage.ends = ends;
    refs.linkage.topLocal = new THREE.Vector3(TAIL_A, 0, 0);
    markPart(g, 'linkage');
  }

  /* ---------- 减速箱 ---------- */
  function makeGear(radius, teeth, width, bodyMat, toothMat) {
    const grp = new THREE.Group();
    addCyl(grp, radius, radius, width, 32, bodyMat, 0, 0, 0, 'z');
    const toothH = Math.min(0.12, radius * 0.16);
    const toothW = (2 * Math.PI * radius) / teeth * 0.55;
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(toothW, toothH, width * 0.92), toothMat);
      tooth.position.set(Math.cos(a) * (radius + toothH * 0.35), Math.sin(a) * (radius + toothH * 0.35), 0);
      tooth.rotation.z = a;
      tooth.castShadow = true;
      grp.add(tooth);
    }
    // 辐条与中心孔
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.45, radius * 0.16, width * 0.5), bodyMat === mats.steel ? mats.steelDark : mats.iron);
      spoke.rotation.z = a;
      spoke.castShadow = true;
      grp.add(spoke);
    }
    addCyl(grp, radius * 0.3, radius * 0.3, width * 1.4, 20, mats.steelDark, 0, 0, 0, 'z');
    addCyl(grp, radius * 0.16, radius * 0.16, width * 1.55, 16, mats.blackMatte, 0, 0, 0, 'z');
    return grp;
  }

  function buildReducer() {
    const g = new THREE.Group();
    g.name = 'reducer';
    g.position.set(0, 0, 0);
    groups.reducer = g;
    scene.add(g);

    const cx = CRANK_CENTER.x, cy = CRANK_CENTER.y;

    // 底部支座
    addRounded(g, 2.1, 0.12, 1.9, 0.03, mats.blackSoft, cx, 0.53, 0);
    [-0.65, 0.65].forEach((z) => {
      addRounded(g, 2.15, 0.28, 0.36, 0.04, mats.black, cx, 0.68, z);
      addBolt(g, cx - 0.75, 0.84, z, 'y', 0.055, 0.07, mats.iron);
      addBolt(g, cx + 0.75, 0.84, z, 'y', 0.055, 0.07, mats.iron);
    });
    // 支撑座
    [-0.45, 0.45].forEach((x) => {
      addRounded(g, 0.34, 0.5, 1.55, 0.04, mats.blackSoft, cx + x, 0.95, 0);
    });

    // 鼓形箱体
    const drum = addCyl(g, 1.02, 1.02, 1.95, 56, mats.black, cx, cy, 0, 'z');
    addCyl(g, 1.14, 1.14, 0.18, 56, mats.terraDeep, cx, cy, 0.98, 'z');
    addCyl(g, 1.14, 1.14, 0.18, 56, mats.terraDeep, cx, cy, -0.98, 'z');
    addTorus(g, 1.04, 0.05, mats.terra, cx, cy, 0.6, 'z');
    addTorus(g, 1.04, 0.05, mats.terra, cx, cy, -0.6, 'z');
    addTorus(g, 1.05, 0.035, mats.iron, cx, cy, 0.25, 'z');
    addTorus(g, 1.05, 0.035, mats.iron, cx, cy, -0.25, 'z');

    // 前部圆形观察窗
    addCyl(g, 0.69, 0.69, 0.08, 48, mats.terraDeep, cx, cy, 1.06, 'z');
    addTorus(g, 0.61, 0.055, mats.terra, cx, cy, 1.12, 'z');
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.58, 48), mats.glass);
    win.position.set(cx, cy, 1.145);
    win.renderOrder = 5;
    g.add(win);
    addBoltRing(g, cx, cy, 1.09, 0.82, 10, 'z', 0.045);
    // 观察窗文字
    addNamePlate(g, '齿轮减速箱', 'REDUCTION GEARBOX', cx - 0.02, cy + 0.82, 1.07, 0.84, 0.16);

    // 内部齿轮副
    const inGear = makeGear(0.44, 18, 0.3, mats.terra, mats.terraDeep);
    inGear.position.set(2.55, 2.75, 0.18);
    g.add(inGear);
    const outGear = makeGear(0.69, 28, 0.3, mats.iron, mats.steel);
    outGear.position.set(cx, cy, 0.18);
    g.add(outGear);
    refs.gears.input = inGear;
    refs.gears.output = outGear;
    // 输入轴
    addCyl(g, 0.17, 0.17, 2.55, 20, mats.steel, 2.55, 2.75, 0.3, 'z');
    // 输入轴承座（外凸）
    addCyl(g, 0.32, 0.32, 2.2, 28, mats.terraDeep, 2.55, 2.75, 0, 'z');
    addCyl(g, 0.38, 0.38, 0.12, 28, mats.terra, 2.55, 2.75, 1.1, 'z');
    addBoltRing(g, 2.55, 2.75, 1.17, 0.25, 6, 'z', 0.035);
    // 输出轴轴承盖
    addCyl(g, 0.4, 0.4, 0.14, 28, mats.terra, cx, cy, 1.12, 'z');
    addCyl(g, 0.4, 0.4, 0.14, 28, mats.terra, cx, cy, -1.12, 'z');
    addBoltRing(g, cx, cy, 1.2, 0.28, 6, 'z', 0.035);

    // 顶部检查盖与透气帽
    addRounded(g, 1.55, 0.14, 1.14, 0.05, mats.terra, cx, 3.03, 0, true);
    addRounded(g, 0.54, 0.08, 0.38, 0.03, mats.terraDeep, cx + 0.3, 3.11, 0);
    addCyl(g, 0.1, 0.12, 0.16, 14, mats.brass, 2.85, 3.12, 0.22, 'y');
    addCyl(g, 0.16, 0.1, 0.08, 14, mats.iron, 2.85, 3.22, 0.22, 'y');
    // 油标
    addCyl(g, 0.12, 0.12, 0.06, 20, mats.brass, cx + 0.55, 1.22, 1.03, 'z');
    addCyl(g, 0.08, 0.08, 0.075, 20, mats.oilBright, cx + 0.55, 1.22, 1.05, 'z');
    // 侧面加强筋
    [-1, 1].forEach((side) => {
      for (let i = -1; i <= 1; i++) {
        addRounded(g, 0.06, 0.55, 0.5, 0.02, mats.blackSoft, cx - 0.45 + i * 0.45, cy + 0.55, side * 0.78);
      }
    });
    // 吊耳
    addTorus(g, 0.16, 0.045, mats.iron, cx - 0.7, 3.1, 0.4, 'x');

    // 减速箱铭牌
    addNamePlate(g, '两级圆柱齿轮减速器', 'TWO-STAGE GEAR REDUCER', cx, 1.35, 1.06, 0.9, 0.18);

    markPart(g, 'reducer');
  }

  /* ---------- 电机与皮带传动 ---------- */
  function makeBeltCurve(a, ra, b, rb, z) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.hypot(dx, dy);
    const beta = Math.atan2(dy, dx);
    const delta = Math.asin((ra - rb) / d);
    const gammaU = beta - delta;
    const nU = new THREE.Vector2(-Math.sin(gammaU), Math.cos(gammaU));
    const gammaL = beta + delta;
    const nL = new THREE.Vector2(-Math.sin(gammaL), Math.cos(gammaL));
    const au = new THREE.Vector2(a.x + ra * nU.x, a.y + ra * nU.y);
    const bu = new THREE.Vector2(b.x + rb * nU.x, b.y + rb * nU.y);
    const al = new THREE.Vector2(a.x - ra * nL.x, a.y - ra * nL.y);
    const bl = new THREE.Vector2(b.x - rb * nL.x, b.y - rb * nL.y);
    const angles = (pt, c) => Math.atan2(pt.y - c.y, pt.x - c.x);
    let a0 = angles(au, a), a1 = angles(al, a);
    while (a1 < a0) a1 += Math.PI * 2;
    let b0 = angles(bu, b), b1 = angles(bl, b);
    while (b1 > b0) b1 -= Math.PI * 2;
    const pts = [];
    const arcPts = (c, r, start, end, n) => {
      for (let i = 0; i <= n; i++) {
        const ang = start + (end - start) * (i / n);
        pts.push(new THREE.Vector3(c.x + Math.cos(ang) * r, c.y + Math.sin(ang) * r, z));
      }
    };
    const linePts = (p, q, n) => {
      for (let i = 1; i <= n; i++) {
        pts.push(new THREE.Vector3(
          p.x + (q.x - p.x) * (i / n),
          p.y + (q.y - p.y) * (i / n), z
        ));
      }
    };
    arcPts(a, ra, a0, a1, 44);
    linePts(al, bl, 18);
    arcPts(b, rb, b1, b0, 36); // 从下侧绕回上侧（顺时针）
    linePts(bu, au, 18);
    return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.06);
  }

  function buildMotor() {
    const g = new THREE.Group();
    g.name = 'motor';
    groups.motor = g;
    scene.add(g);

    const mx = 5.55, my = 1.35, mz = 3.12;
    // 电机安装滑轨（悬挑于底座一侧）
    addRounded(g, 2.6, 0.12, 1.75, 0.04, mats.blackSoft, mx, 0.55, mz, true);
    addRounded(g, 2.2, 0.1, 0.3, 0.03, mats.terraDeep, mx, 0.62, mz - 0.62);
    addRounded(g, 2.2, 0.1, 0.3, 0.03, mats.terraDeep, mx, 0.62, mz + 0.62);
    // 悬挑支撑
    [4.65, 6.45].forEach((x) => {
      addStrut(g, new THREE.Vector3(x, 0.32, 1.85), new THREE.Vector3(x, 0.58, 2.2), 0.13, 0.13, mats.black);
      addBolt(g, x, 0.67, 1.85, 'y', 0.05, 0.08, mats.iron);
    });

    // 电机机身（轴向 Z）
    addCyl(g, 0.44, 0.44, 1.5, 36, mats.black, mx, my, mz, 'z');
    for (let i = 0; i < 7; i++) {
      addTorus(g, 0.445, 0.025, mats.blackSoft, mx, my, mz - 0.62 + i * 0.2, 'z');
    }
    addCyl(g, 0.49, 0.49, 0.15, 36, mats.terraDeep, mx, my, mz - 0.82, 'z');
    addCyl(g, 0.46, 0.46, 0.18, 36, mats.terraDeep, mx, my, mz + 0.82, 'z');
    addCyl(g, 0.4, 0.4, 0.08, 30, mats.terra, mx, my, mz + 0.93, 'z');
    // 端盖螺栓
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addBolt(g, mx + Math.cos(a) * 0.38, my + Math.sin(a) * 0.38, mz - 0.9, 'z', 0.038, 0.045, mats.iron);
      addBolt(g, mx + Math.cos(a) * 0.36, my + Math.sin(a) * 0.36, mz + 0.93, 'z', 0.035, 0.045, mats.iron);
    }
    // 散热筋
    for (let i = 0; i < 10; i++) {
      const a = -0.9 + i * 0.2;
      addBox(g, 0.05, 0.1, 1.35, mats.blackSoft, mx + Math.cos(a) * 0.43, my + Math.sin(a) * 0.43, mz);
    }
    // 底脚
    [-0.62, 0.62].forEach((z) => {
      addRounded(g, 1.25, 0.2, 0.24, 0.04, mats.black, mx, 0.83, mz + z);
      addBolt(g, mx - 0.42, 0.95, mz + z, 'y', 0.05, 0.07, mats.iron);
      addBolt(g, mx + 0.42, 0.95, mz + z, 'y', 0.05, 0.07, mats.iron);
    });
    // 轴与皮带轮
    addCyl(g, 0.085, 0.085, 0.7, 18, mats.steel, mx, my, mz - 1.12, 'z');
    const pulley = new THREE.Group();
    pulley.position.set(mx, my, 2.3);
    g.add(pulley);
    addCyl(pulley, 0.34, 0.34, 0.3, 28, mats.iron, 0, 0, 0, 'z');
    addCyl(pulley, 0.29, 0.29, 0.32, 28, mats.blackSoft, 0, 0, 0, 'z');
    for (let i = 0; i < 4; i++) {
      const ring = addTorus(pulley, 0.34, 0.018, mats.steel, 0, 0, -0.12 + i * 0.08, 'z');
    }
    addCyl(pulley, 0.1, 0.1, 0.42, 16, mats.steel, 0, 0, 0, 'z');
    refs.motor = { pulley, body: g };

    // 接线盒与电缆
    addRounded(g, 0.55, 0.28, 0.6, 0.04, mats.blackSoft, mx, my + 0.52, mz + 0.1, true);
    addBox(g, 0.48, 0.03, 0.52, mats.iron, mx, my + 0.67, mz + 0.1);
    addCyl(g, 0.06, 0.06, 0.55, 12, mats.rubber, mx + 0.27, my + 0.51, mz - 0.12, 'x');
    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(mx + 0.27, my + 0.52, mz - 0.15),
      new THREE.Vector3(mx + 0.5, my + 0.4, mz - 0.2),
      new THREE.Vector3(mx + 0.72, my - 0.1, mz - 0.15),
      new THREE.Vector3(mx + 0.82, 0.6, mz - 0.2)
    ]);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 24, 0.035, 6, false), mats.rubber);
    cable.castShadow = true;
    g.add(cable);
    addCyl(g, 0.12, 0.12, 0.08, 16, mats.black, mx + 0.82, 0.57, mz - 0.2, 'y');

    // 电机铭牌（面向 +X）
    const rx = mx + 0.445, ry = my + 0.08, rz = mz - 0.05;
    addNamePlate(g, '三相异步电动机', 'Y2-160L-6 · 11 kW', 0, 0, 0, 0.66, 0.16, Math.PI / 2);
    const plate = g.children[g.children.length - 1];
    plate.position.set(rx, ry, rz);
    // 转向箭头
    addTorus(g, 0.09, 0.02, mats.brass, mx + 0.45, my + 0.33, mz - 0.3, 'x');

    // 减速箱输入大皮带轮
    addCyl(g, 0.62, 0.62, 0.34, 36, mats.iron, 2.55, 2.75, 2.3, 'z');
    addCyl(g, 0.56, 0.56, 0.36, 36, mats.blackSoft, 2.55, 2.75, 2.3, 'z');
    for (let i = 0; i < 4; i++) addTorus(g, 0.62, 0.018, mats.steel, 2.55, 2.75, 2.16 + i * 0.09, 'z');
    addCyl(g, 0.16, 0.16, 0.5, 20, mats.steel, 2.55, 2.75, 2.42, 'z');
    addBoltRing(g, 2.55, 2.75, 2.49, 0.4, 8, 'z', 0.04);

    // 两条 V 带
    const a = new THREE.Vector2(2.55, 2.75), b = new THREE.Vector2(mx, my);
    [2.22, 2.37].forEach((z) => {
      const curve = makeBeltCurve(a, 0.62, b, 0.32, z);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 0.036, 6, true), mats.rubber);
      tube.castShadow = true;
      g.add(tube);
    });

    // 皮带轮防护栏（上方两段）
    addStrut(g, new THREE.Vector3(2.25, 3.35, 2.6), new THREE.Vector3(5.9, 2.4, 2.6), 0.06, 0.06, mats.blackSoft);
    addStrut(g, new THREE.Vector3(2.25, 1.0, 2.6), new THREE.Vector3(5.9, 0.72, 2.6), 0.06, 0.06, mats.blackSoft);

    markPart(g, 'motor');
  }

  /* ---------- 井口装置 ---------- */
  function makeGaugeTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f3ecdc';
    ctx.beginPath(); ctx.arc(128, 128, 122, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2a251f'; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = '#4e4639'; ctx.lineWidth = 4;
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI * 0.75 + (i / 20) * Math.PI * 1.5;
      const r1 = i % 5 === 0 ? 86 : 100;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
      ctx.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112);
      ctx.stroke();
    }
    ctx.strokeStyle = '#b7674c'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 + Math.cos(-0.6) * 88, 128 + Math.sin(-0.6) * 88); ctx.stroke();
    ctx.fillStyle = '#2a251f'; ctx.beginPath(); ctx.arc(128, 128, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5f5546'; ctx.font = '600 22px "Microsoft YaHei",sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MPa', 128, 210);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function buildWellhead() {
    const g = new THREE.Group();
    g.name = 'wellhead';
    groups.wellhead = g;
    scene.add(g);

    const x = WELL_X;
    // 混凝土基座
    addCyl(g, 0.92, 0.98, 0.09, 32, mats.concrete, x, 0.045, 0, 'y');
    // 套管头
    addCyl(g, 0.46, 0.48, 0.16, 28, mats.iron, x, 0.17, 0, 'y');
    addCyl(g, 0.38, 0.38, 0.3, 28, mats.steelDark, x, 0.4, 0, 'y');
    addCyl(g, 0.52, 0.52, 0.08, 28, mats.terraDeep, x, 0.57, 0, 'y');
    addBoltRing(g, x, 0, 0, 0, 0, 0); // 占位，不显示
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addBolt(g, x + Math.cos(a) * 0.43, 0.61, Math.sin(a) * 0.43, 'y', 0.04, 0.06, mats.brass);
    }
    // 油管头
    addCyl(g, 0.3, 0.34, 0.26, 24, mats.black, x, 0.73, 0, 'y');
    addCyl(g, 0.42, 0.42, 0.09, 28, mats.iron, x, 0.9, 0, 'y');
    addBoltRing(g, x, 0, 0, 0, 0); // 占位
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addBolt(g, x + Math.cos(a) * 0.33, 0.96, Math.sin(a) * 0.33, 'y', 0.035, 0.05, mats.iron);
    }
    // 盘根盒
    addCyl(g, 0.21, 0.24, 0.46, 24, mats.terraDeep, x, 1.2, 0, 'y');
    addCyl(g, 0.27, 0.27, 0.1, 24, mats.terra, x, 1.45, 0, 'y');
    addCyl(g, 0.17, 0.17, 0.16, 20, mats.iron, x, 1.56, 0, 'y');
    addCyl(g, 0.1, 0.1, 0.12, 16, mats.brass, x, 1.67, 0, 'y');
    addBolt(g, x + 0.24, 1.47, 0, 'y', 0.035, 0.05, mats.iron);
    addBolt(g, x - 0.24, 1.47, 0, 'y', 0.035, 0.05, mats.iron);

    // 出油管线（朝 +Z 引出）
    addCyl(g, 0.11, 0.11, 1.8, 20, mats.iron, x, 0.62, 0.95, 'z');
    addCyl(g, 0.18, 0.18, 0.1, 24, mats.terraDeep, x, 0.62, 0.18, 'z');
    addCyl(g, 0.18, 0.18, 0.1, 24, mats.terraDeep, x, 0.62, 1.85, 'z');
    // 阀门
    addCyl(g, 0.19, 0.19, 0.34, 20, mats.steelDark, x, 0.62, 1.15, 'z');
    addCyl(g, 0.26, 0.26, 0.06, 20, mats.terra, x, 0.62, 1.0, 'z');
    addCyl(g, 0.26, 0.26, 0.06, 20, mats.terra, x, 0.62, 1.3, 'z');
    addCyl(g, 0.04, 0.04, 0.42, 12, mats.steel, x, 0.88, 1.15, 'y');
    addTorus(g, 0.18, 0.032, mats.terraDeep, x, 1.1, 1.15, 'y');
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      addBox(g, 0.34, 0.03, 0.04, mats.terraDeep, x, 1.1, 1.15).rotation.y = a;
    }
    // 压力表
    const gauge = new THREE.Mesh(new THREE.CircleGeometry(0.13, 32), new THREE.MeshBasicMaterial({ map: makeGaugeTexture() }));
    gauge.position.set(x + 0.01, 0.86, 1.15);
    g.add(gauge);
    addCyl(g, 0.155, 0.155, 0.05, 24, mats.brass, x + 0.01, 0.86, 1.13, 'z');
    // 出油口
    addCyl(g, 0.1, 0.1, 0.22, 16, mats.steelDark, x, 0.62, 2.0, 'z');
    addCyl(g, 0.17, 0.17, 0.08, 20, mats.terra, x, 0.62, 2.12, 'z');

    // 光杆（运行时动态）
    addCyl(g, 0.26, 0.28, 0.1, 24, mats.black, x, 0.18, 0, 'y');
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 1, 12), mats.silver);
    rod.castShadow = true;
    rod.position.set(x, 1.6, 0);
    g.add(rod);
    refs.pump.polishedRod = rod;

    // 井口铭牌
    addNamePlate(g, '井口装置', 'WELLHEAD', x, 0.75, 0.42, 0.42, 0.12, 0);
    markPart(g, 'wellhead');
  }

  /* ---------- 钢丝绳与悬绳器 ---------- */
  function buildWire() {
    const g = new THREE.Group();
    g.name = 'wire';
    groups.wire = g;
    scene.add(g);

    const ropeGeo = new THREE.CylinderGeometry(0.03, 0.03, 1, 8);
    const ropes = [];
    [0.22, -0.22].forEach((z) => {
      const m = new THREE.Mesh(ropeGeo, mats.wire);
      m.castShadow = true;
      g.add(m);
      ropes.push(m);
    });

    const carrier = new THREE.Group();
    carrier.position.set(WELL_X, ROD_TOP_BASE - 0.1, 0);
    g.add(carrier);
    addRounded(carrier, 0.58, 0.16, 0.72, 0.035, mats.terra, 0, 0, 0, true);
    addCyl(carrier, 0.12, 0.12, 0.18, 16, mats.steel, 0, 0.13, 0.22, 'z');
    addCyl(carrier, 0.12, 0.12, 0.18, 16, mats.steel, 0, 0.13, -0.22, 'z');
    addCyl(carrier, 0.11, 0.11, 0.16, 14, mats.steelDark, 0, -0.14, 0, 'y');
    // 光杆卡子
    addRounded(carrier, 0.32, 0.2, 0.32, 0.035, mats.iron, 0, -0.24, 0);
    addBolt(carrier, 0.18, -0.24, 0, 'x', 0.045, 0.32, mats.steel);
    addBolt(carrier, -0.18, -0.24, 0, 'x', 0.045, 0.32, mats.steel);

    refs.wire.group = g;
    refs.wire.ropes = ropes;
    refs.wire.carrier = carrier;
    markPart(g, 'wellhead');
  }

  /* ---------- 井下抽油剖面 ---------- */
  function makeStrataTexture() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 1024;
    const ctx = c.getContext('2d');
    // 天空/地面以上
    const sky = ctx.createLinearGradient(0, 0, 0, 170);
    sky.addColorStop(0, '#f6efe2');
    sky.addColorStop(1, '#e8dcc7');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1024, 170);
    // 地层
    const layers = [
      [170, 280, '#c8b28e'], [280, 420, '#b49a73'], [420, 560, '#a28662'],
      [560, 710, '#8c765d'], [710, 820, '#7c6b57'], [820, 940, '#6e6150'], [940, 1024, '#5f5649']
    ];
    layers.forEach(([y0, y1, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, y0, 1024, y1 - y0);
    });
    // 层线
    ctx.strokeStyle = 'rgba(58,48,38,.35)';
    ctx.lineWidth = 3;
    layers.forEach(([y0]) => {
      ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(1024, y0); ctx.stroke();
    });
    // 岩层纹理
    let seed = 21;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 850; i++) {
      const x = rnd() * 1024, y = 175 + rnd() * 845;
      const r = 1 + rnd() * 4;
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,244,220,.14)' : 'rgba(44,36,28,.2)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // 油层
    const oilBand = ctx.createLinearGradient(0, 820, 0, 920);
    oilBand.addColorStop(0, 'rgba(171,120,54,.32)');
    oilBand.addColorStop(0.5, 'rgba(148,98,39,.55)');
    oilBand.addColorStop(1, 'rgba(116,77,34,.3)');
    ctx.fillStyle = oilBand;
    ctx.fillRect(0, 808, 1024, 128);
    for (let i = 0; i < 70; i++) {
      const x = rnd() * 1024, y = 815 + rnd() * 115;
      ctx.fillStyle = 'rgba(224,166,86,' + (0.25 + rnd() * 0.5) + ')';
      ctx.beginPath(); ctx.arc(x, y, 2 + rnd() * 6, 0, Math.PI * 2); ctx.fill();
    }
    // 地面线
    ctx.strokeStyle = 'rgba(255,250,238,.8)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 170); ctx.lineTo(1024, 170); ctx.stroke();
    ctx.strokeStyle = 'rgba(55,45,35,.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 1020, 1020);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function halfCylinder(radius, height, mat, centerY, thickness) {
    const geo = new THREE.CylinderGeometry(radius, radius, height, 36, 1, true, Math.PI / 2, Math.PI);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(0, centerY, 0);
    m.castShadow = false;
    m.receiveShadow = true;
    return m;
  }

  function buildUnderground() {
    const g = new THREE.Group();
    g.name = 'underground';
    g.visible = false;
    g.position.set(WELL_X, 0, 0);
    groups.underground = g;
    scene.add(g);
    const pump = refs.pump;

    // 背景地层
    const back = new THREE.Mesh(
      new THREE.PlaneGeometry(10.6, 8.4),
      new THREE.MeshBasicMaterial({ map: makeStrataTexture() })
    );
    back.position.set(0, -2.7, -3.7);
    g.add(back);
    // 背景远景油层光泽
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 0.9),
      new THREE.MeshBasicMaterial({ color: 0xbf8746, transparent: true, opacity: 0.18, depthWrite: false })
    );
    glow.position.set(0, -5.55, -3.68);
    g.add(glow);

    // 地面切面
    const surfMat = new THREE.MeshStandardMaterial({ color: 0xc3ad8a, roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
    const surf = new THREE.Mesh(new THREE.RingGeometry(0.52, 2.9, 64), surfMat);
    surf.rotation.x = -Math.PI / 2;
    surf.position.y = 0.012;
    g.add(surf);
    addTorus(g, 2.9, 0.03, mats.earthDark, 0, 0.01, 0, 'y');
    addTorus(g, 0.52, 0.022, mats.earthDark, 0, 0.012, 0, 'y');

    // 井筒（半剖）
    const casingMat = new THREE.MeshStandardMaterial({ color: 0x66605a, roughness: 0.5, metalness: 0.65, side: THREE.DoubleSide, envMapIntensity: 0.7 });
    const casing = halfCylinder(0.34, 5.4, casingMat, -2.35);
    g.add(casing);
    addTorus(g, 0.35, 0.035, mats.steelDark, 0, 0.32, 0, 'y');
    addTorus(g, 0.35, 0.035, mats.steelDark, 0, -1.4, 0, 'y');
    addTorus(g, 0.35, 0.035, mats.steelDark, 0, -3.2, 0, 'y');
    addTorus(g, 0.35, 0.035, mats.steelDark, 0, -5.02, 0, 'y');
    // 油层套管射孔
    for (let i = 0; i < 5; i++) {
      addBox(g, 0.18, 0.03, 0.05, mats.blackMatte, -0.27, -4.92 - i * 0.13, 0.12);
      addBox(g, 0.18, 0.03, 0.05, mats.blackMatte, 0.27, -4.92 - i * 0.13, 0.12);
    }

    // 油管（半剖）
    const tubingMat = new THREE.MeshStandardMaterial({ color: 0x8a7e6c, roughness: 0.38, metalness: 0.8, side: THREE.DoubleSide, envMapIntensity: 0.8 });
    const tubing = halfCylinder(0.155, 5.15, tubingMat, -2.42);
    g.add(tubing);
    [-0.5, -1.6, -2.7, -3.8, -4.82].forEach((y) => {
      addCyl(g, 0.19, 0.19, 0.07, 20, mats.brass, 0, y, 0, 'y');
    });
    // 井口连接
    addCyl(g, 0.28, 0.34, 0.3, 24, mats.iron, 0, 0.2, 0, 'y');

    // 抽油杆柱 + 柱塞（整体上下运动）
    const rodGroup = new THREE.Group();
    g.add(rodGroup);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 6.0, 14), mats.steel);
    rod.position.y = -1.4;
    rod.castShadow = true;
    rodGroup.add(rod);
    for (let i = 0; i < 6; i++) {
      addCyl(rodGroup, 0.09, 0.09, 0.09, 14, mats.steelDark, 0, -0.2 - i * 0.95, 0, 'y');
    }
    addCyl(rodGroup, 0.09, 0.09, 0.12, 14, mats.steelDark, 0, 1.55, 0, 'y');

    // 柱塞组件
    const plunger = new THREE.Group();
    plunger.position.y = -4.18;
    rodGroup.add(plunger);
    const plungerShell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.175, 0.52, 28, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xb9b2a2, roughness: 0.28, metalness: 0.85, transparent: true, opacity: 0.5, side: THREE.DoubleSide })
    );
    plunger.add(plungerShell);
    addTorus(plunger, 0.178, 0.024, mats.steel, 0, 0.24, 0, 'y');
    addTorus(plunger, 0.178, 0.024, mats.steel, 0, -0.24, 0, 'y');
    // 游动阀
    addTorus(plunger, 0.105, 0.024, mats.brass, 0, -0.13, 0, 'y');
    const travelBall = new THREE.Mesh(new THREE.SphereGeometry(0.078, 20, 16), mats.steel);
    travelBall.position.set(0, -0.09, 0);
    plunger.add(travelBall);
    [-1, 1].forEach((side) => {
      addCyl(plunger, 0.018, 0.018, 0.34, 8, mats.steelDark, side * 0.09, 0.06, 0, 'y');
    });
    addCyl(rodGroup, 0.07, 0.07, 0.32, 14, mats.steelDark, 0, -3.95, 0, 'y');

    // 泵筒（半剖）
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0x9a9180, roughness: 0.34, metalness: 0.8, side: THREE.DoubleSide });
    const barrel = halfCylinder(0.235, 1.35, barrelMat, -4.45);
    g.add(barrel);
    addTorus(g, 0.245, 0.03, mats.steelDark, 0, -3.78, 0, 'y');
    addTorus(g, 0.245, 0.03, mats.steelDark, 0, -5.1, 0, 'y');
    addCyl(g, 0.24, 0.3, 0.18, 28, mats.steelDark, 0, -5.2, 0, 'y');
    // 固定阀
    addTorus(g, 0.118, 0.025, mats.brass, 0, -5.03, 0, 'y');
    const standBall = new THREE.Mesh(new THREE.SphereGeometry(0.08, 20, 16), mats.steel);
    standBall.position.set(0, -4.95, 0);
    g.add(standBall);
    [-1, 1].forEach((side) => {
      addCyl(g, 0.017, 0.017, 0.24, 8, mats.steelDark, side * 0.085, -4.87, 0, 'y');
    });
    addCyl(g, 0.12, 0.12, 0.03, 20, mats.brass, 0, -4.84, 0, 'y');
    // 泵下尾管与进油筛管
    const tail = halfCylinder(0.15, 0.55, barrelMat, -5.5);
    g.add(tail);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addCyl(g, 0.022, 0.022, 0.12, 8, mats.blackMatte, Math.cos(a) * 0.15, -5.55, Math.sin(a) * 0.15, 'y');
    }

    // 油柱：从泵上方到井口，随冲程变化
    const oilMat = new THREE.MeshStandardMaterial({
      color: 0xc98b3d, roughness: 0.22, metalness: 0.02, transparent: true, opacity: 0.72,
      emissive: 0x6b3b0c, emissiveIntensity: 0.35, depthWrite: false, side: THREE.DoubleSide
    });
    const oilColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 1, 20), oilMat);
    oilColumn.position.set(0, -2.2, 0.02);
    oilColumn.renderOrder = 4;
    g.add(oilColumn);
    // 液面
    const surface = new THREE.Mesh(new THREE.CircleGeometry(0.114, 24), new THREE.MeshStandardMaterial({
      color: 0xe0a34d, roughness: 0.18, metalness: 0.02, emissive: 0x8f5814, emissiveIntensity: 0.5, transparent: true, opacity: 0.85, side: THREE.DoubleSide
    }));
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = 0.1;
    g.add(surface);

    // 上流箭头
    const arrows = new THREE.Group();
    const arrowMat = new THREE.MeshBasicMaterial({ color: 0xf0ba62, transparent: true, opacity: 0.85 });
    [-1.7, -2.7, -3.55].forEach((y) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 12), arrowMat);
      cone.position.set(0.02, y, 0.02);
      arrows.add(cone);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 8), arrowMat);
      stem.position.set(0.02, y - 0.2, 0.02);
      arrows.add(stem);
    });
    g.add(arrows);

    // 油层与油滴
    const reservoir = new THREE.Group();
    g.add(reservoir);
    const rock = addRounded(reservoir, 6.6, 0.8, 2.9, 0.18, mats.earthDark, 0, -5.9, 0.2);
    const oilPool = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.28, 2.5), new THREE.MeshStandardMaterial({
      color: 0x9c6a2d, roughness: 0.22, metalness: 0.02, transparent: true, opacity: 0.55,
      emissive: 0x5b340a, emissiveIntensity: 0.3, depthWrite: false
    }));
    oilPool.position.set(0, -5.8, 0.2);
    reservoir.add(oilPool);
    // 地面小石块
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      addRounded(reservoir, 0.3 + (i % 3) * 0.12, 0.14, 0.22, 0.06, mats.earth, Math.cos(a) * (2.4 + (i % 2) * 0.5), -5.44, Math.sin(a) * 1.1 + 0.1);
    }
    const dots = [];
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xe9b35c, transparent: true, opacity: 0.8 });
    for (let i = 0; i < 12; i++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035 + (i % 3) * 0.012, 8, 6), dotMat);
      const ang = (i / 12) * Math.PI * 2;
      const rad = 0.8 + (i % 4) * 0.5;
      dot.position.set(Math.cos(ang) * rad, -5.65 + (i % 3) * 0.12, Math.sin(ang) * 0.6 + 0.25);
      dot.userData = { base: dot.position.clone(), speed: 0.4 + (i % 5) * 0.1, phase: i * 0.7 };
      reservoir.add(dot);
      dots.push(dot);
    }

    // 采出液流箭头（井口至管线）
    pump.group = g;
    pump.rodGroup = rodGroup;
    pump.plunger = plunger;
    pump.travelBall = travelBall;
    pump.standBall = standBall;
    pump.oilColumn = oilColumn;
    pump.oilSurface = surface;
    pump.arrows = arrows;
    pump.oilDots = dots;
    pump.reservoir = reservoir;
    pump.backdrop = back;
    pump.casing = casing;
    pump.tubing = tubing;
    pump.surface = surf;
  }

  function resizeRenderer() {
    if (!renderer || !dom.stage) return;
    const w = Math.max(2, dom.stage.clientWidth);
    const h = Math.max(2, dom.stage.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // 窄屏（手机竖屏/窄窗口）旋转到爆炸视图时，保证整个爆炸布局仍在画面内。
    if (state.initialized && camera.aspect < 1.2 && (state.exploded || state.explodeValue > 0.02)) {
      const fitRadius = CAM_VIEWS.exploded.radius * clamp(1.12 / camera.aspect, 1, 1.32);
      cam.dRadius = Math.max(cam.dRadius, fitRadius);
    }
    // 跨响应式断点时标注字号/是否显示英文会变化，重新量取尺寸。
    if (state.initialized) annoItems.forEach((item) => { item.w = 0; item.h = 0; });
  }

  /* =======================================================================
     4. 相机与轨道控制（轻量实现，无外部依赖）
     ======================================================================= */
  const cam = {
    target: new THREE.Vector3(0.3, 3.75, 0),
    theta: 0.67, phi: 1.16, radius: 23.0,
    dTarget: new THREE.Vector3(0.3, 3.75, 0),
    dTheta: 0.67, dPhi: 1.16, dRadius: 23.0,
    minRadius: 7.5, maxRadius: 64,
    dragging: false,
    dragMode: null,
    lastX: 0, lastY: 0,
    moved: 0,
    pointers: new Map(),
    pinchDist: 0,
    pinchMidX: 0, pinchMidY: 0,
    flyUntil: 0,
    spinUntil: 0,
    spinSpeed: 0,
    hoverLock: false
  };

  const CAM_VIEWS = {
    overview: { target: [0.2, 3.45, 0], radius: 25.6, theta: 0.64, phi: 1.13 },
    exploded: { target: [1.2, 4.7, 0], radius: 43.0, theta: 0.34, phi: 1.06 },
    chain: { target: [0.4, 3.2, 0.4], radius: 23.0, theta: 0.76, phi: 1.12 },
    pump: { target: [-5.0, -1.55, 0], radius: 17.2, theta: 0.5, phi: 1.29 }
  };

  const PART_VIEWS = {
    overview: null,
    base: { radius: 18.0, theta: 0.6, phi: 1.27 },
    frame: { radius: 16.0, theta: 0.7, phi: 1.2 },
    beam: { radius: 16.5, theta: 0.69, phi: 1.18 },
    horsehead: { radius: 13.5, theta: 0.58, phi: 1.2 },
    crank: { radius: 13.0, theta: 0.86, phi: 1.24 },
    linkage: { radius: 14.0, theta: 0.8, phi: 1.2 },
    reducer: { radius: 13.0, theta: 0.98, phi: 1.24 },
    motor: { radius: 12.5, theta: 0.86, phi: 1.27 },
    wellhead: { radius: 12.0, theta: 0.6, phi: 1.22 }
  };

  const PART_GROUPS = {
    base: () => groups.base,
    frame: () => groups.frame,
    beam: () => groups.beam,
    horsehead: () => groups.horsehead,
    crank: () => groups.crank,
    linkage: () => groups.linkage,
    reducer: () => groups.reducer,
    motor: () => groups.motor,
    wellhead: () => groups.wellhead
  };

  function applyCamView(view, instant) {
    if (!view) return;
    const now = performance.now();
    cam.dTarget.set(view.target[0], view.target[1], view.target[2]);
    let radius = view.radius;
    // 爆炸视图横向跨度大，窄屏（手机竖屏）自动后退，避免零件被裁切。
    if (view === CAM_VIEWS.exploded && camera && camera.aspect < 1.2) {
      radius *= clamp(1.12 / camera.aspect, 1, 1.32);
    }
    cam.dRadius = clamp(radius, cam.minRadius, cam.maxRadius);
    cam.dTheta = view.theta;
    cam.dPhi = clamp(view.phi, 0.16, 1.48);
    cam.flyUntil = now + 1100;
    if (instant) {
      cam.target.copy(cam.dTarget);
      cam.radius = cam.dRadius;
      cam.theta = cam.dTheta;
      cam.phi = cam.dPhi;
    }
  }

  function focusPartView(id, instant) {
    if (!id || id === 'overview' || !PART_GROUPS[id]) {
      applyCamView(CAM_VIEWS.overview, instant);
      return;
    }
    const view = PART_VIEWS[id] || PART_VIEWS.overview;
    const group = PART_GROUPS[id]();
    const box = new THREE.Box3();
    if (group) {
      group.updateWorldMatrix(true, true);
      box.setFromObject(group);
    }
    const center = box.isEmpty() ? new THREE.Vector3(0, 3, 0) : box.getCenter(new THREE.Vector3());
    const size = box.isEmpty() ? 4 : box.getSize(new THREE.Vector3()).length();
    applyCamView({
      target: [center.x, center.y, center.z],
      radius: Math.max(view.radius, size * 1.06),
      theta: view.theta,
      phi: view.phi
    }, instant);
  }

  function updateCamera(dt, now) {
    if (!camera) return;
    if (state.autoRotate && !cam.dragging && now > cam.flyUntil) {
      cam.dTheta += 0.055 * dt;
    }
    if (now < cam.spinUntil) {
      cam.dTheta += cam.spinSpeed * dt;
    }
    const k = 1 - Math.exp(-Math.max(0.001, dt) * 7.2);
    cam.theta += (cam.dTheta - cam.theta) * k;
    cam.phi += (cam.dPhi - cam.phi) * k;
    cam.radius += (cam.dRadius - cam.radius) * k;
    cam.target.lerp(cam.dTarget, k);
    cam.phi = clamp(cam.phi, 0.16, 1.48);
    cam.radius = clamp(cam.radius, cam.minRadius, cam.maxRadius);
    cam.target.y = clamp(cam.target.y, -7.4, 8.5);
    const sp = Math.sin(cam.phi);
    camera.position.set(
      cam.target.x + cam.radius * sp * Math.sin(cam.theta),
      cam.target.y + cam.radius * Math.cos(cam.phi),
      cam.target.z + cam.radius * sp * Math.cos(cam.theta)
    );
    camera.lookAt(cam.target);
  }

  /* ---------- 相机交互 ---------- */
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let downButton = 0;
  let pointerDownAt = 0;

  function stageRect() {
    return dom.stage.getBoundingClientRect();
  }

  function panCamera(dx, dy) {
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    camera.getWorldDirection(right);
    right.cross(camera.up).normalize();
    up.copy(camera.up).normalize();
    const scale = cam.radius * 0.00135;
    cam.dTarget.addScaledVector(right, -dx * scale);
    cam.dTarget.addScaledVector(up, dy * scale);
    cam.dTarget.y = clamp(cam.dTarget.y, -7.4, 8.5);
    cam.dTheta = Math.atan2(
      camera.position.x - cam.dTarget.x,
      camera.position.z - cam.dTarget.z
    );
  }

  function handlePointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 1 && e.button !== 2) return;
    if (e.target !== dom.canvas) return;
    try { dom.canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    cam.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (cam.pointers.size === 1) {
      cam.dragging = true;
      cam.dragMode = (e.button === 2 || e.button === 1 || e.shiftKey) ? 'pan' : 'orbit';
      cam.lastX = e.clientX;
      cam.lastY = e.clientY;
      cam.moved = 0;
      downButton = e.button;
      pointerDownAt = performance.now();
      dom.canvas.classList.add('is-grabbing');
    } else if (cam.pointers.size === 2) {
      const pts = Array.from(cam.pointers.values());
      cam.dragMode = 'pinch';
      cam.pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      cam.pinchMidX = (pts[0].x + pts[1].x) / 2;
      cam.pinchMidY = (pts[0].y + pts[1].y) / 2;
      cam.lastX = cam.pinchMidX;
      cam.lastY = cam.pinchMidY;
    }
    e.preventDefault();
  }

  function handlePointerMove(e) {
    if (!cam.pointers.has(e.pointerId)) return;
    cam.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (cam.dragMode === 'pinch' && cam.pointers.size >= 2) {
      const pts = Array.from(cam.pointers.values()).slice(0, 2);
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      const mx = (pts[0].x + pts[1].x) / 2;
      const my = (pts[0].y + pts[1].y) / 2;
      cam.dRadius = clamp(cam.dRadius * (cam.pinchDist / dist), cam.minRadius, cam.maxRadius);
      panCamera(mx - cam.lastX, my - cam.lastY);
      cam.pinchDist = dist;
      cam.lastX = mx;
      cam.lastY = my;
      cam.moved += 6;
      return;
    }
    if (!cam.dragging) return;
    const dx = e.clientX - cam.lastX;
    const dy = e.clientY - cam.lastY;
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
    cam.moved += Math.abs(dx) + Math.abs(dy);
    if (cam.dragMode === 'pan') {
      panCamera(dx, dy);
    } else {
      cam.dTheta -= dx * 0.0052;
      cam.dPhi -= dy * 0.0045;
      cam.dPhi = clamp(cam.dPhi, 0.16, 1.48);
      cam.flyUntil = 0;
    }
  }

  function endPointer(e) {
    if (!cam.pointers.has(e.pointerId)) return;
    cam.pointers.delete(e.pointerId);
    if (cam.pointers.size === 0) {
      const wasClick = cam.moved < 7 && cam.dragMode === 'orbit' && downButton === 0 &&
        performance.now() - pointerDownAt < 520;
      cam.dragging = false;
      cam.dragMode = null;
      dom.canvas.classList.remove('is-grabbing');
      if (wasClick) handleCanvasClick(e);
    } else if (cam.pointers.size === 1) {
      const p = Array.from(cam.pointers.values())[0];
      cam.dragMode = 'orbit';
      cam.lastX = p.x;
      cam.lastY = p.y;
    }
  }

  function handleWheel(e) {
    e.preventDefault();
    const factor = Math.exp(clamp(e.deltaY, -180, 180) * 0.00135);
    cam.dRadius = clamp(cam.dRadius * factor, cam.minRadius, cam.maxRadius);
    cam.flyUntil = 0;
  }

  function handleCanvasClick(e) {
    if (!renderer || !camera) return;
    const rect = stageRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const matches = raycaster.intersectObjects(scene.children, true);
    for (let i = 0; i < matches.length; i++) {
      let obj = matches[i].object;
      while (obj && !obj.userData.partId) obj = obj.parent;
      if (obj && obj.userData.partId) {
        selectPart(obj.userData.partId, true);
        return;
      }
    }
  }

  function bindCameraControls() {
    dom.canvas.addEventListener('pointerdown', handlePointerDown);
    dom.canvas.addEventListener('pointermove', handlePointerMove);
    dom.canvas.addEventListener('pointerup', endPointer);
    dom.canvas.addEventListener('pointercancel', endPointer);
    dom.canvas.addEventListener('wheel', handleWheel, { passive: false });
    dom.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    dom.canvas.addEventListener('dblclick', (e) => {
      if (e.target !== dom.canvas) return;
      selectPart('overview', false);
      if (state.mode === 'normal' && !state.exploded) applyCamView(CAM_VIEWS.overview);
    });
    window.addEventListener('resize', resizeRenderer);
    if (window.ResizeObserver && dom.stage) {
      const ro = new ResizeObserver(() => resizeRenderer());
      ro.observe(dom.stage);
      refs.misc.stageObserver = ro;
    }
  }

  function startPartSpin(turns, seconds) {
    cam.spinUntil = performance.now() + seconds * 1000;
    cam.spinSpeed = (Math.PI * 2 * (turns || 1.2)) / (seconds || 4.2);
  }

  /* =====================================================================
     Runtime state · 四连杆机构 · 拆装 · 标注 · 传动流
     ===================================================================== */

  const WIRE_LEN = 2.48;
  const TOTAL_PARTS = 9;

  // 拆解偏移（部件 home position 之外的世界位移）
  const EXPLODE_OFFSETS = {
    wellhead: [-2.5, 0.06, 1.2],
    horsehead: [-4.9, 4.35, 0.45],
    beam: [0, 3.85, 0.15],
    linkage: [2.5, 3.2, 1.4],
    crank: [4.9, 0.5, 1.8],
    reducer: [1.4, -0.2, -2.2],
    motor: [7.4, 0.28, 0.9],
    frame: [-2.8, 0.42, -2.5],
    base: [0, 0.05, 0.2]
  };

  const EXPLODE_SIDES = {
    wellhead: 'left', horsehead: 'left', beam: 'right', linkage: 'right',
    crank: 'right', reducer: 'left', motor: 'right', frame: 'left', base: 'left'
  };

  Object.assign(state, {
    beamAngle: 0,
    strokeNorm: 0.28,
    strokeMeters: 0.7,
    upstroke: true,
    exploded: false,
    excursing: false,
    freezePhi: null,
    flowPhase: 0,
    chainTimer: 0,
    annoSig: '',
    uiMode: '',
    modeFlash: 0,
    hudHideAt: 0
  });

  const _tmp = {
    v1: new THREE.Vector3(),
    v2: new THREE.Vector3(),
    v3: new THREE.Vector3(),
    box: new THREE.Box3(),
    attach: new THREE.Vector3(-6.2, 5.0, 0),
    pin: new THREE.Vector3(),
    tail: new THREE.Vector3(),
    carrier: new THREE.Vector3()
  };

  /* ---------- 四连杆机构 ---------- */

  /* 由曲柄转角解出游梁摆角（游梁尾部关节连续分支） */
  function solveBeamAngle(phi, prevTheta) {
    const kx = CRANK_CENTER.x + CRANK_R * Math.cos(phi);
    const ky = CRANK_CENTER.y + CRANK_R * Math.sin(phi);
    const dx = kx - PIVOT.x;
    const dy = ky - PIVOT.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 0.0001;
    const beta = Math.atan2(dy, dx);
    const cosA = clamp((TAIL_A * TAIL_A + d * d - LINK_L * LINK_L) / (2 * TAIL_A * d), -1, 1);
    const alpha = Math.acos(cosA);
    const c1 = beta - alpha;
    const c2 = beta + alpha;
    if (prevTheta === null || prevTheta === undefined) return c2;
    const diff = (a, b) => Math.abs(((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    return diff(c1, prevTheta) < diff(c2, prevTheta) ? c1 : c2;
  }

  function horseheadAttach(theta, out) {
    const lx = refs.horsehead.attachLocal.x;
    const ly = refs.horsehead.attachLocal.y;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    return (out || new THREE.Vector3()).set(
      PIVOT.x + lx * cos - ly * sin,
      PIVOT.y + lx * sin + ly * cos,
      0
    );
  }

  function getStrokeLimits() {
    if (state.strokeLimits) return state.strokeLimits;
    let min = Infinity;
    let max = -Infinity;
    let prev = null;
    for (let i = 0; i <= 720; i++) {
      const phi = (i / 720) * Math.PI * 2;
      prev = solveBeamAngle(phi, prev);
      const y = horseheadAttach(prev, _tmp.v3).y;
      if (y < min) min = y;
      if (y > max) max = y;
    }
    state.strokeLimits = { min, max, range: Math.max(0.001, max - min) };
    return state.strokeLimits;
  }

  function currentPin(out) {
    return (out || new THREE.Vector3()).set(
      CRANK_CENTER.x + CRANK_R * Math.cos(state.crankAngle),
      CRANK_CENTER.y + CRANK_R * Math.sin(state.crankAngle),
      0
    );
  }

  function currentTail(out, theta) {
    const t = theta === undefined ? state.beamAngle : theta;
    return (out || new THREE.Vector3()).set(
      PIVOT.x + TAIL_A * Math.cos(t),
      PIVOT.y + TAIL_A * Math.sin(t),
      0
    );
  }

  /* 把单位高度（Y 向）的圆柱/杆件摆到两点之间 */
  function placeBetweenDynamic(mesh, p1, p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dz = p2.z - p1.z;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.0001;
    mesh.position.set((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, (p1.z + p2.z) / 2);
    mesh.quaternion.setFromUnitVectors(Y_AXIS, _tmp.v1.set(dx / len, dy / len, dz / len));
    mesh.scale.set(1, len, 1);
  }

  function updateMechanism() {
    const phi = state.crankAngle;
    const theta = solveBeamAngle(phi, state.beamAngle || 0);
    state.beamAngle = theta;

    // 游梁 / 驴头同轴摆动；曲柄 / 减速箱齿轮 / 电机带轮联动
    if (groups.beam) groups.beam.rotation.z = theta;
    if (groups.horsehead) groups.horsehead.rotation.z = theta;
    if (groups.crank) groups.crank.rotation.z = phi;
    if (refs.gears.output) refs.gears.output.rotation.z = phi;
    if (refs.gears.input) refs.gears.input.rotation.z = -phi * (0.69 / 0.44);
    if (refs.motor.pulley) refs.motor.pulley.rotation.z = -phi * (0.62 / 0.34);

    // 横梁 + 连杆
    const tail = currentTail(_tmp.tail, theta);
    if (refs.linkage.cross) {
      refs.linkage.cross.position.set(tail.x, tail.y, 0);
      refs.linkage.cross.rotation.z = theta;
    }
    const pin = currentPin(_tmp.pin);
    if (refs.linkage.rods) {
      refs.linkage.rods.forEach((rod, i) => {
        const z = i === 0 ? 1.62 : -1.62;
        const a = _tmp.v1.set(pin.x, pin.y, z);
        const b = _tmp.v2.set(tail.x, tail.y, z);
        placeBetweenDynamic(rod, a, b);
        if (refs.linkage.ends) {
          refs.linkage.ends[i * 2].position.copy(a);
          refs.linkage.ends[i * 2 + 1].position.copy(b);
        }
      });
    }

    // 钢丝绳挂点、悬绳器、光杆
    const attach = horseheadAttach(theta, _tmp.attach);
    const carrierY = attach.y - WIRE_LEN;
    _tmp.carrier.set(WELL_X, carrierY, 0);
    if (refs.wire.carrier) refs.wire.carrier.position.set(WELL_X, carrierY, 0);
    if (refs.wire.ropes) {
      refs.wire.ropes.forEach((rope, i) => {
        const z = i === 0 ? 0.22 : -0.22;
        placeBetweenDynamic(
          rope,
          _tmp.v1.set(attach.x, attach.y, z),
          _tmp.v2.set(WELL_X, carrierY + 0.12, z)
        );
      });
    }
    if (refs.pump.polishedRod) {
      const top = carrierY - 0.31;
      const bottom = 0.16;
      refs.pump.polishedRod.position.y = (top + bottom) / 2;
      refs.pump.polishedRod.scale.y = Math.max(0.2, top - bottom);
    }

    // 冲程归一化
    const limits = getStrokeLimits();
    const norm = clamp((attach.y - limits.min) / limits.range, 0, 1);
    const prev = state.strokeNorm;
    if (Math.abs(norm - prev) > 0.0006) state.upstroke = norm > prev;
    state.strokeNorm = norm;
    state.strokeMeters = norm * 2.5;

    // 井下杆柱 / 柱塞同步
    const pump = refs.pump;
    if (pump.rodGroup) pump.rodGroup.position.y = -0.7 + norm * 1.4;
    if (pump.travelBall) {
      pump.travelBall.position.y = state.upstroke ? -0.11 : -0.015;
    }
    if (pump.standBall) {
      pump.standBall.position.y = state.upstroke ? -4.88 : -4.95;
    }
    if (pump.arrows) {
      pump.arrows.visible = state.mode === 'pump';
      pump.arrows.position.y = Math.sin(performance.now() * 0.0022) * 0.04;
      const alpha = state.upstroke ? 0.92 : 0.18;
      pump.arrows.children.forEach((child) => {
        if (child.material) child.material.opacity = alpha;
      });
    }
    if (pump.oilSurface) {
      pump.oilSurface.position.y = 0.1 + norm * 0.03;
    }
    if (pump.oilColumn) {
      const h = 2.35;
      pump.oilColumn.scale.y = h;
      pump.oilColumn.position.y = -1.72;
    }
  }

  /* ---------- 拆装 ---------- */

  function captureHomePositions() {
    Object.keys(PART_GROUPS).forEach((id) => {
      const g = PART_GROUPS[id]();
      if (g && !g.userData.home) g.userData.home = g.position.clone();
    });
    if (groups.wire && !groups.wire.userData.home) {
      groups.wire.userData.home = groups.wire.position.clone();
    }
  }

  function applyExplosionProgress(p) {
    state.explodeValue = p;
    const progress = clamp(p, 0, 1);
    PART_ORDER.forEach((id, index) => {
      const g = PART_GROUPS[id]();
      if (!g) return;
      const home = g.userData.home || g.position.clone();
      const local = clamp((progress - index * 0.042) / 0.72, 0, 1);
      const e = easeInOut(local);
      const off = EXPLODE_OFFSETS[id] || [0, 0, 0];
      g.position.set(
        home.x + off[0] * e,
        home.y + off[1] * e,
        home.z + off[2] * e
      );
    });
    if (groups.wire) groups.wire.visible = progress < 0.03 && state.mode !== 'pump';
    if (groups.underground) groups.underground.visible = state.mode === 'pump';
  }

  function explosionStepInfo(p) {
    const step = Math.min(TOTAL_PARTS - 1, Math.floor(clamp(p, 0, 0.999) * TOTAL_PARTS));
    const id = PART_ORDER[Math.min(step, PART_ORDER.length - 1)];
    return { step, id, part: PART_BY_ID[id] };
  }

  function showHud(tag) {
    if (!dom.stepHud) return;
    dom.stepHud.hidden = false;
    if (dom.stepHudTag) dom.stepHudTag.textContent = tag;
    state.hudHideAt = 0;
  }

  function hideHud() {
    if (dom.stepHud) dom.stepHud.hidden = true;
    state.hudHideAt = 0;
  }

  function updateHud(p, assembling) {
    if (!dom.stepHud || dom.stepHud.hidden) return;
    const info = explosionStepInfo(p);
    if (dom.stepHudCount) {
      dom.stepHudCount.textContent = String(info.step + 1).padStart(2, '0') + ' / ' + String(TOTAL_PARTS).padStart(2, '0');
    }
    if (dom.stepHudName) dom.stepHudName.textContent = info.part ? info.part.name : '';
    if (dom.stepHudTag) dom.stepHudTag.textContent = assembling ? '组装过程' : '拆解过程';
    if (dom.stepHudBar) dom.stepHudBar.style.width = Math.round(clamp(p, 0, 1) * 100) + '%';
  }

  function startExplode(target) {
    if (state.explodeAnim) return;
    if (state.mode !== 'normal') setMode('normal', { silent: true, keepCamera: true });
    const from = state.explodeValue;
    if (Math.abs(from - target) < 0.004) return;
    state.freezePhi = state.crankAngle;
    state.playing = true;
    syncPlayButton();
    state.exploding = true;
    state.assembling = target === 0;
    state.explodeAnim = { from, to: target, t: 0, dur: 2.3 };
    showHud(target === 1 ? '拆解过程' : '组装过程');
    applyCamView(target > 0.5 ? CAM_VIEWS.exploded : CAM_VIEWS.overview);
    toast(target === 1 ? '按“井口 → 驴头 → 游梁…”顺序拆解整机' : '按“底座 → 支架 → 游梁…”顺序复位整机');
  }

  function updateExplosion(dt) {
    if (!state.explodeAnim) {
      if (state.hudHideAt && performance.now() > state.hudHideAt) hideHud();
      return;
    }
    if (!state.playing) return;
    const anim = state.explodeAnim;
    anim.t = Math.min(1, anim.t + dt / anim.dur);
    const p = anim.from + (anim.to - anim.from) * anim.t;
    applyExplosionProgress(p);
    updateHud(p, anim.to < 0.5);
    state.exploded = p > 0.5;
    if (anim.t >= 1) {
      state.explodeAnim = null;
      state.exploding = false;
      state.exploded = anim.to > 0.5;
      state.hudHideAt = performance.now() + 1600;
      if (!state.exploded) {
        applyExplosionProgress(0);
        if (state.labels) applyCamView(CAM_VIEWS.overview);
        state.playing = true;
        syncPlayButton();
      } else {
        state.playing = false;
        syncPlayButton();
      }
    }
  }

  /* ---------- 3D 标注 ---------- */

  const normalAnnoDefs = [
    { no: '01', name: '驴头', en: 'HORSEHEAD', key: 'horsehead', side: 'left', dy: -4 },
    { no: '02', name: '游梁', en: 'WALKING BEAM', key: 'beam', side: 'right', dy: -26 },
    { no: '03', name: '支架', en: 'SAMSON POST', key: 'frame', side: 'left', dy: 4 },
    { no: '04', name: '曲柄', en: 'CRANK', key: 'crank', side: 'right', dy: 26 },
    { no: '05', name: '连杆', en: 'PITMAN', key: 'linkage', side: 'right', dy: 2 },
    { no: '06', name: '减速箱', en: 'GEAR REDUCER', key: 'reducer', side: 'left', dy: -18 },
    { no: '07', name: '电机', en: 'MOTOR', key: 'motor', side: 'right', dy: 10 },
    { no: '08', name: '井口', en: 'WELLHEAD', key: 'wellhead', side: 'left', dy: 2 },
    { no: '09', name: '底座', en: 'SKID BASE', key: 'base', side: 'left', dy: 18 }
  ];

  const normalAnchors = {
    horsehead: () => localWorld(groups.horsehead, -4.95, 3.55, 0.42),
    beam: () => localWorld(groups.beam, -2.5, 0.42, 0.62),
    frame: () => localWorld(groups.frame, -1.28, 3.55, 1.32),
    crank: () => {
      const pin = currentPin(_tmp.v2);
      return pin.clone().setZ(1.98);
    },
    linkage: () => {
      return currentPin(_tmp.v2).lerp(currentTail(_tmp.v3, state.beamAngle), 0.5).setZ(1.62);
    },
    reducer: () => new THREE.Vector3(3.4, 3.3, 1.1),
    motor: () => new THREE.Vector3(5.55, 1.85, 3.7),
    wellhead: () => new THREE.Vector3(WELL_X, 1.9, 0.45),
    base: () => new THREE.Vector3(0.9, 0.38, 1.95)
  };

  const chainAnnoDefs = [
    { no: '01', name: '电动机', en: 'ELECTRIC MOTOR', side: 'right', dy: 12 },
    { no: '02', name: 'V 带传动', en: 'V-BELT DRIVE', side: 'left', dy: 18 },
    { no: '03', name: '减速箱', en: 'REDUCTION GEARBOX', side: 'left', dy: -10 },
    { no: '04', name: '曲柄', en: 'CRANK', side: 'right', dy: 26 },
    { no: '05', name: '连杆', en: 'PITMAN', side: 'right', dy: 4 },
    { no: '06', name: '游梁', en: 'WALKING BEAM', side: 'right', dy: -30 },
    { no: '07', name: '驴头与钢丝绳', en: 'HORSEHEAD + WIRELINE', side: 'left', dy: -16 },
    { no: '08', name: '井口光杆', en: 'POLISHED ROD', side: 'left', dy: 16 }
  ];

  function chainAnchorsList() {
    const pin = currentPin(new THREE.Vector3());
    const tail = currentTail(new THREE.Vector3(), state.beamAngle);
    const attach = horseheadAttach(state.beamAngle, new THREE.Vector3());
    return [
      new THREE.Vector3(5.55, 1.65, 3.35),
      new THREE.Vector3(4.15, 2.08, 2.35),
      new THREE.Vector3(3.4, 2.85, 0.55),
      pin.clone().setZ(1.95),
      pin.clone().lerp(tail, 0.5).setZ(1.62),
      localWorld(groups.beam, -1.6, 0.44, 0.05),
      attach.clone().add(new THREE.Vector3(0, 0.1, 0)),
      new THREE.Vector3(WELL_X, 1.45, 0.5)
    ];
  }

  const pumpAnnoDefs = [
    { no: '01', name: '光杆', en: 'POLISHED ROD', side: 'right', dy: -8 },
    { no: '02', name: '游动阀', en: 'TRAVELING VALVE', side: 'left', dy: -2 },
    { no: '03', name: '固定阀', en: 'STANDING VALVE', side: 'left', dy: 34 },
    { no: '04', name: '抽油泵筒', en: 'PUMP BARREL', side: 'right', dy: -24 },
    { no: '05', name: '油层', en: 'OIL RESERVOIR', side: 'right', dy: 20 }
  ];

  const pumpAnchors = {
    rod: () => pumpWorld(0, 0.7, 0.18),
    travel: () => pumpBallWorld(refs.pump.travelBall),
    stand: () => pumpBallWorld(refs.pump.standBall),
    barrel: () => pumpWorld(0, -4.42, 0.3),
    reservoir: () => pumpWorld(0, -5.75, 0.8)
  };

  let annoItems = [];
  const explodeLocalAnchors = new Map();
  const stageTopEl = document.querySelector('.stage__top');

  function localWorld(obj, x, y, z) {
    if (!obj) return new THREE.Vector3();
    obj.updateWorldMatrix(true, false);
    return obj.localToWorld(new THREE.Vector3(x, y, z));
  }

  function pumpWorld(x, y, z) {
    const g = groups.underground;
    if (!g) return new THREE.Vector3();
    g.updateWorldMatrix(true, false);
    return g.localToWorld(new THREE.Vector3(x, y, z));
  }

  function pumpBallWorld(mesh) {
    if (!mesh) return pumpWorld(0, -2, 0);
    mesh.updateWorldMatrix(true, false);
    return mesh.getWorldPosition(new THREE.Vector3());
  }

  function explodeAnchor(id) {
    const g = PART_GROUPS[id]();
    if (!g) return new THREE.Vector3(0, 3, 0);
    g.updateWorldMatrix(true, false);
    // 首次取包围盒中心，换算到部件局部坐标；之后只做矩阵变换。
    // 这样拆装动画中标注每帧都精确跟随零件，又不必每帧遍历整棵零件树。
    if (!explodeLocalAnchors.has(id)) {
      _tmp.box.setFromObject(g);
      const center = _tmp.box.isEmpty() ? new THREE.Vector3(0, 3, 0) : _tmp.box.getCenter(new THREE.Vector3());
      explodeLocalAnchors.set(id, g.worldToLocal(center.clone()));
    }
    return g.localToWorld(explodeLocalAnchors.get(id).clone());
  }

  function createAnno(def, cls) {
    const el = document.createElement('div');
    el.className = 'anno ' + cls;
    const dot = document.createElement('span');
    dot.className = 'anno__dot';
    const text = document.createElement('span');
    text.className = 'anno__text';
    if (def.no) {
      const no = document.createElement('span');
      no.className = 'anno__no';
      no.textContent = def.no;
      text.appendChild(no);
    }
    text.appendChild(document.createTextNode(def.name));
    if (def.en) {
      const small = document.createElement('small');
      small.textContent = def.en;
      text.appendChild(small);
    }
    el.appendChild(dot);
    el.appendChild(text);
    dom.annotations.appendChild(el);

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('class', 'anno-line');
    line.setAttribute('x1', '0'); line.setAttribute('y1', '0');
    line.setAttribute('x2', '0'); line.setAttribute('y2', '0');
    const svg = dom.annotations.querySelector('.anno-lines');
    if (svg) svg.appendChild(line);

    return { el, anchor: null, step: def.step, dot, textEl: text, line, def, w: 0, h: 0 };
  }

  function rebuildAnnotations() {
    if (!dom.annotations) return;
    const mode = state.mode;
    // 拆装一开始就切换为随零件移动的爆炸标注，直到完全复位。
    const explodedView = state.explodeValue > 0.02 || !!state.explodeAnim;
    const sig = [mode, state.labels, explodedView].join('|');
    if (sig === state.annoSig) return;
    state.annoSig = sig;
    dom.annotations.innerHTML = '';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'anno-lines');
    dom.annotations.appendChild(svg);
    annoItems = [];
    if (!state.labels) return;

    if (mode === 'chain') {
      chainAnnoDefs.forEach((def, i) => {
        const item = createAnno(def, 'anno--path');
        item.step = i;
        annoItems.push(item);
      });
    } else if (mode === 'pump') {
      pumpAnnoDefs.forEach((def) => {
        const item = createAnno(def, 'anno--pump');
        const key = def.en === 'POLISHED ROD' ? 'rod' : def.en === 'TRAVELING VALVE' ? 'travel' : def.en === 'STANDING VALVE' ? 'stand' : def.en === 'PUMP BARREL' ? 'barrel' : 'reservoir';
        item.anchor = pumpAnchors[key];
        annoItems.push(item);
      });
    } else if (explodedView) {
      PART_ORDER.forEach((id, i) => {
        const part = PART_BY_ID[id];
        const item = createAnno(
          { no: String(i + 1).padStart(2, '0'), name: part.name, en: part.en, side: EXPLODE_SIDES[id] || 'right', dy: 0 },
          'anno--explode'
        );
        item.anchor = () => explodeAnchor(id);
        annoItems.push(item);
      });
    } else {
      normalAnnoDefs.forEach((def) => {
        const item = createAnno(def, '');
        item.anchor = normalAnchors[def.key];
        annoItems.push(item);
      });
    }
  }

  const _project = new THREE.Vector3();

  function updateAnnotations(now) {
    rebuildAnnotations();
    if (!annoItems.length) return;
    if (!state.labels) {
      annoItems.forEach((item) => {
        item.el.classList.remove('is-visible');
        if (item.line) item.line.classList.remove('is-visible');
      });
      return;
    }
    if (now - (state.lastAnno || 0) < 32) return;
    state.lastAnno = now;
    camera.updateMatrixWorld();
    const rect = dom.annotations.getBoundingClientRect();
    const W = rect.width;
    const H = rect.height;
    const reserved = [];
    function addReserved(el, pad) {
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        reserved.push({
          l: r.left - rect.left - pad,
          t: r.top - rect.top - pad,
          r: r.right - rect.left + pad,
          b: r.bottom - rect.top + pad
        });
      }
    }
    addReserved(stageTopEl, 6);
    addReserved(dom.stepHud, 10);
    const offsets = state.mode === 'chain' ? chainAnchorsList() : null;

    const order = annoItems.map((item, index) => ({ item, index }));
    if (state.mode === 'chain') {
      order.sort((a, b) => (a.index === state.chainActive ? -1 : 0) - (b.index === state.chainActive ? -1 : 0));
    }

    const placed = [];
    const explodedView = state.explodeValue > 0.02 || !!state.explodeAnim;
    const gap = state.mode === 'chain' ? 22 : explodedView ? 28 : 18;

    function hideItem(item) {
      item.el.classList.remove('is-visible');
      if (item.line) item.line.classList.remove('is-visible');
    }

    order.forEach(({ item, index }) => {
      let p = null;
      if (state.mode === 'chain') p = offsets[index];
      else if (state.mode === 'pump') {
        if (index === 0) p = pumpAnchors.rod();
        else if (index === 1) p = pumpAnchors.travel();
        else if (index === 2) p = pumpAnchors.stand();
        else if (index === 3) p = pumpAnchors.barrel();
        else p = pumpAnchors.reservoir();
      } else if (item.anchor) {
        p = item.anchor();
      }
      if (!p) { hideItem(item); return; }

      _project.copy(p).project(camera);
      if (_project.z > 1 || _project.z < -1) { hideItem(item); return; }
      const x = (_project.x * 0.5 + 0.5) * W;
      const y = (-_project.y * 0.5 + 0.5) * H;
      if (x < 18 || x > W - 18 || y < 18 || y > H - 18) { hideItem(item); return; }

      if (!item.w) {
        item.w = item.textEl.offsetWidth || 0;
        item.h = item.textEl.offsetHeight || 0;
      }
      const w = item.w || 150;
      const h = item.h || 22;
      const def = item.def || {};
      const preferredSide = def.side || (x > W * 0.58 ? 'left' : 'right');
      const sides = preferredSide === 'left' ? ['left', 'right'] : ['right', 'left'];
      const baseDy = def.dy || 0;
      const dyCandidates = [baseDy, 0, baseDy - 28, baseDy + 28, -56, 56, baseDy - 62, baseDy + 62, -92, 92, baseDy - 128, baseDy + 128];
      let chosen = null;

      for (let s = 0; s < sides.length && !chosen; s++) {
        for (let d = 0; d < dyCandidates.length; d++) {
          const side = sides[s];
          const dy = dyCandidates[d];
          const lx = side === 'left' ? x - gap - w : x + gap;
          const box = { l: lx, r: lx + w, t: y + dy - h / 2, b: y + dy + h / 2 };
          if (box.l < 8 || box.r > W - 8 || box.t < 6 || box.b > H - 76) continue;
          if (reserved.some((q) => !(box.r < q.l || box.l > q.r || box.b < q.t || box.t > q.b))) continue;
          const hit = placed.some((q) =>
            !(box.r + 5 < q.l || box.l - 5 > q.r || box.b + 4 < q.t || box.t - 4 > q.b)
          );
          if (!hit) {
            chosen = { side, dy, box };
            break;
          }
        }
      }

      if (!chosen) { hideItem(item); return; }

      item.el.classList.toggle('anno--left', chosen.side === 'left');
      item.el.style.left = x.toFixed(1) + 'px';
      item.el.style.top = y.toFixed(1) + 'px';
      item.el.style.setProperty('--dx', gap + 'px');
      item.el.style.setProperty('--dy', chosen.dy.toFixed(1) + 'px');
      item.el.classList.add('is-visible');
      placed.push(chosen.box);

      if (item.line) {
        const ex = chosen.side === 'left' ? x - gap : x + gap;
        item.line.setAttribute('x1', x.toFixed(1));
        item.line.setAttribute('y1', y.toFixed(1));
        item.line.setAttribute('x2', ex.toFixed(1));
        item.line.setAttribute('y2', (y + chosen.dy).toFixed(1));
        item.line.classList.add('is-visible');
      }
    });

    if (state.mode === 'chain') {
      annoItems.forEach((item, i) => {
        item.el.classList.toggle('is-active', i === state.chainActive);
        if (item.line) item.line.classList.toggle('is-active', i === state.chainActive);
      });
    }
  }

  function setChainActive(index) {
    state.chainActive = index;
    if (dom.chainList) {
      Array.from(dom.chainList.children).forEach((el, i) => el.classList.toggle('is-active', i === index));
    }
    annoItems.forEach((item) => {
      if (item.step !== undefined) {
        item.el.classList.toggle('is-active', item.step === index);
        if (item.line) item.line.classList.toggle('is-active', item.step === index);
      }
    });
    state.chainTimer = 0;
  }

  /* ---------- 传动路径 ---------- */

  let flow = null;

  function makeFlowGlow() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,238,190,1)');
    grd.addColorStop(0.25, 'rgba(255,198,100,0.72)');
    grd.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const FLOW_SEGMENTS = 44;
  const FLOW_KEYS = 8;

  function buildFlowPath() {
    const g = new THREE.Group();
    g.name = 'flow';
    g.visible = false;
    scene.add(g);

    const segGeo = new THREE.CylinderGeometry(0.028, 0.028, 1, 6, 1, true);
    const segments = [];
    for (let i = 0; i < FLOW_SEGMENTS; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffc974, transparent: true, opacity: 0.72,
        depthTest: false, depthWrite: false
      });
      const m = new THREE.Mesh(segGeo, mat);
      m.frustumCulled = false;
      m.renderOrder = 7;
      g.add(m);
      segments.push(m);
    }

    const glowTex = makeFlowGlow();
    const markers = [];
    for (let i = 0; i < FLOW_KEYS; i++) {
      const mat = new THREE.SpriteMaterial({
        map: glowTex, color: 0xffdda0, transparent: true, opacity: 0.9,
        depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending
      });
      const sp = new THREE.Sprite(mat);
      sp.scale.setScalar(0.72);
      sp.renderOrder = 10;
      g.add(sp);
      markers.push(sp);
    }

    const particles = [];
    const pGeo = new THREE.SphereGeometry(0.07, 10, 8);
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xffefc2 : 0xffc266,
        transparent: true,
        opacity: 0.95,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const m = new THREE.Mesh(pGeo, mat);
      m.frustumCulled = false;
      m.renderOrder = 9;
      g.add(m);
      particles.push(m);
    }
    flow = { group: g, segments, markers, particles, curve: null };
  }

  function chainPathNodes() {
    const pin = currentPin(new THREE.Vector3());
    const tail = currentTail(new THREE.Vector3(), state.beamAngle);
    const attach = horseheadAttach(state.beamAngle, new THREE.Vector3());
    return [
      new THREE.Vector3(5.55, 1.55, 3.35),
      new THREE.Vector3(4.25, 2.06, 2.8),
      new THREE.Vector3(3.4, 2.82, 1.4),
      pin.clone().setZ(2.1),
      pin.clone().lerp(tail, 0.5).setZ(1.9),
      localWorld(groups.beam, -1.6, 0.6, 1.0),
      attach.clone().setZ(0.9),
      new THREE.Vector3(WELL_X, 1.55, 0.9)
    ];
  }

  const _flowDir = new THREE.Vector3();
  const _flowMid = new THREE.Vector3();
  const _flowPoints = [];

  function updateFlow(dt) {
    if (!flow || !flow.group.visible) return;
    const nodes = chainPathNodes();
    const curve = new THREE.CatmullRomCurve3(nodes, false, 'catmullrom', 0.3);
    const pts = curve.getPoints(FLOW_SEGMENTS);
    _flowPoints.length = 0;
    pts.forEach((p) => _flowPoints.push(p));

    flow.segments.forEach((m, i) => {
      const a = _flowPoints[i];
      const b = _flowPoints[i + 1];
      if (!a || !b) { m.visible = false; return; }
      m.visible = true;
      _flowDir.subVectors(b, a);
      const len = _flowDir.length() * 1.0;
      _flowMid.addVectors(a, b).multiplyScalar(0.5);
      m.position.copy(_flowMid);
      m.quaternion.setFromUnitVectors(Y_AXIS, _flowDir.normalize());
      m.scale.set(1, Math.max(0.05, len), 1);
    });

    const now = performance.now();
    flow.markers.forEach((sp, j) => {
      const node = nodes[j];
      if (!node) { sp.visible = false; return; }
      sp.visible = true;
      sp.position.copy(node);
      const pulse = 0.7 + 0.2 * Math.sin(now * 0.003 + j * 0.8);
      sp.scale.setScalar(pulse);
    });

    state.flowPhase = (state.flowPhase + dt * 0.08) % 1;
    flow.particles.forEach((m, i) => {
      const t = (state.flowPhase + i / flow.particles.length) % 1;
      const p = curve.getPoint(t);
      m.position.copy(p);
      const s = 0.7 + 0.5 * Math.sin(t * Math.PI);
      m.scale.setScalar(s);
    });
  }

  /* ---------- 井下剖面补充动画 ---------- */
  function updateUnderground(now) {
    if (!refs.pump || !refs.pump.group) return;
    const t = now * 0.001;
    refs.pump.group.rotation.z = 0;
    if (refs.pump.oilDots) {
      refs.pump.oilDots.forEach((dot) => {
        const base = dot.userData.base;
        const ph = dot.userData.phase;
        const sp = dot.userData.speed;
        dot.position.x = base.x + Math.sin(t * sp + ph) * 0.08;
        dot.position.z = base.z + Math.cos(t * sp * 0.8 + ph) * 0.06;
        dot.position.y = base.y + Math.sin(t * sp * 1.6 + ph) * 0.035;
      });
    }
  }

  /* ---------- 右侧泵 SVG 联动 ---------- */
  function updatePumpPanel(now) {
    const isPumpPanel = state.mode === 'pump' || (dom.panels && !dom.panels.pump.hidden);
    if (!isPumpPanel) return;
    if (now - (state.lastPumpSvg || 0) < 50) return;
    state.lastPumpSvg = now;
    const norm = state.strokeNorm;
    if (dom.plungerGroup) {
      const dy = (0.5 - norm) * 26;
      dom.plungerGroup.setAttribute('transform', 'translate(0 ' + dy.toFixed(2) + ')');
    }
    if (dom.travelBall) dom.travelBall.setAttribute('cy', state.upstroke ? '148' : '143.5');
    if (dom.standBall) dom.standBall.setAttribute('cy', state.upstroke ? '198.2' : '203');
    if (dom.flowArrows) {
      dom.flowArrows.setAttribute('opacity', state.upstroke ? '0.95' : '0.16');
      dom.flowArrows.setAttribute('transform', 'translate(' + (state.upstroke ? Math.sin(now * 0.004) * 2 : 0).toFixed(1) + ' 0)');
    }
    if (dom.strokeArrow) {
      dom.strokeArrow.setAttribute('transform', state.upstroke ? 'rotate(180 86 148)' : 'rotate(0 86 148)');
    }
    if (dom.strokeStateName) dom.strokeStateName.textContent = state.upstroke ? '上冲程' : '下冲程';
    if (dom.strokeState) {
      dom.strokeState.classList.toggle('is-up', state.upstroke);
      dom.strokeState.classList.toggle('is-down', !state.upstroke);
    }
    if (dom.travValve) {
      const open = !state.upstroke;
      dom.travValve.classList.toggle('is-open', open);
      dom.travValve.classList.toggle('is-closed', !open);
      const strong = dom.travValve.querySelector('strong');
      if (strong) strong.textContent = open ? '打开' : '关闭';
    }
    if (dom.standValve) {
      const open = state.upstroke;
      dom.standValve.classList.toggle('is-open', open);
      dom.standValve.classList.toggle('is-closed', !open);
      const strong = dom.standValve.querySelector('strong');
      if (strong) strong.textContent = open ? '打开' : '关闭';
    }
  }

  /* =====================================================================
     UI 渲染 · 模式切换 · 事件 · 主循环
     ===================================================================== */

  const MODE_COPY = {
    normal: ['整机装配', '9 个部件 · 点击模型可聚焦'],
    chain: ['电机传导路径', '8 级传动 · 金色粒子显示功率流'],
    pump: ['井下抽油剖面', '上下冲程 · 泵阀状态实时联动']
  };

  const _box = new THREE.Box3();
  const _boxSize = new THREE.Vector3();
  const _boxCenter = new THREE.Vector3();
  let selectBox = null;
  let lastFrame = 0;

  function escHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  /* ---------- 右侧结构原理 ---------- */

  function renderPartPanel(part) {
    if (!part) part = PART_BY_ID.overview;
    if (dom.partIndex) dom.partIndex.textContent = part.index;
    if (dom.partEyebrow) dom.partEyebrow.textContent = part.eyebrow;
    if (dom.partName) {
      dom.partName.innerHTML = '';
      dom.partName.appendChild(document.createTextNode(part.name + ' '));
      const en = document.createElement('span');
      en.id = 'partEn';
      en.textContent = part.en;
      dom.partName.appendChild(en);
      dom.partEn = en;
    }
    if (dom.partLead) dom.partLead.textContent = part.lead;
    if (dom.principleList) {
      dom.principleList.innerHTML = part.principles.map((p, i) =>
        '<div class="principle">' +
          '<span class="principle__no">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<div><h3>' + escHtml(p.label) + '</h3><p>' + escHtml(p.text) + '</p></div>' +
        '</div>'
      ).join('');
    }
    if (dom.specGrid) {
      dom.specGrid.innerHTML = part.specs.map((s) =>
        '<div class="spec"><span>' + escHtml(s[0]) + '</span><strong>' + escHtml(s[1]) + '</strong></div>'
      ).join('');
    }
    if (dom.panelScroll && state.uiPanel === 'structure') dom.panelScroll.scrollTop = 0;
    syncPartButtons();
    updateModeHint();
  }

  function buildPartGrid() {
    if (!dom.partGrid) return;
    dom.partGrid.innerHTML = '';
    PARTS.forEach((part) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'part-chip';
      btn.dataset.part = part.id;
      btn.title = part.name + ' · ' + part.en;
      const no = document.createElement('b');
      no.textContent = part.index;
      const span = document.createElement('span');
      span.textContent = part.name;
      btn.appendChild(no);
      btn.appendChild(span);
      btn.addEventListener('click', () => selectPart(part.id, true));
      dom.partGrid.appendChild(btn);
    });
  }

  function syncPartButtons() {
    if (!dom.partGrid) return;
    Array.from(dom.partGrid.querySelectorAll('.part-chip')).forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.part === state.selected);
    });
  }

  function renderChainList() {
    if (!dom.chainList) return;
    dom.chainList.innerHTML = CHAIN_STEPS.map((step, i) =>
      '<li class="chain-item' + (i === 0 ? ' is-active' : '') + '" data-step="' + i + '">' +
        '<span class="chain-item__no">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div>' +
          '<h3>' + escHtml(step.title) + '<em>' + escHtml(step.en) + '</em></h3>' +
          '<p>' + escHtml(step.text) + '</p>' +
          '<div class="chain-item__meta">' + escHtml(step.meta) + '</div>' +
        '</div>' +
      '</li>'
    ).join('');
  }

  function renderPumpPrinciples() {
    if (!dom.pumpPrincipleList) return;
    dom.pumpPrincipleList.innerHTML = PUMP_PRINCIPLES.map((p, i) =>
      '<div class="principle">' +
        '<span class="principle__no">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div><h3>' + escHtml(p.label) + '</h3><p>' + escHtml(p.text) + '</p></div>' +
      '</div>'
    ).join('');
  }

  /* ---------- 场景可见性 / 模式 ---------- */

  function syncSceneVisibility() {
    const pump = state.mode === 'pump';
    ['base', 'frame', 'beam', 'horsehead', 'crank', 'linkage', 'reducer', 'motor', 'ground'].forEach((id) => {
      if (groups[id]) groups[id].visible = !pump;
    });
    if (groups.wellhead) groups.wellhead.visible = true;
    if (groups.wire) groups.wire.visible = !pump && !state.exploded && state.explodeValue < 0.03;
    if (groups.underground) groups.underground.visible = pump;
    if (refs.pump.polishedRod) refs.pump.polishedRod.visible = !pump;
    if (flow) flow.group.visible = state.mode === 'chain';
    if (selectBox) selectBox.visible = false;
  }

  function setPanel(name) {
    state.uiPanel = name;
    if (dom.panels) {
      Object.keys(dom.panels).forEach((key) => {
        dom.panels[key].hidden = key !== name;
        dom.panels[key].classList.toggle('is-active', key === name);
      });
    }
    dom.tabs.forEach((tab) => {
      const active = tab.dataset.panel === name;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (dom.panelScroll) dom.panelScroll.scrollTop = 0;
  }

  function updateModeHint() {
    if (!dom.modeHint) return;
    if (state.mode === 'chain') {
      dom.modeHint.textContent = MODE_COPY.chain[1];
    } else if (state.mode === 'pump') {
      dom.modeHint.textContent = MODE_COPY.pump[1];
    } else if (state.selected !== 'overview' && PART_BY_ID[state.selected]) {
      dom.modeHint.textContent = PART_BY_ID[state.selected].name + ' · 结构原理已同步至右侧';
    } else {
      dom.modeHint.textContent = MODE_COPY.normal[1];
    }
  }

  function updateModeUI() {
    if (dom.modeName) dom.modeName.textContent = MODE_COPY[state.mode][0];
    updateModeHint();
    if (dom.chainBtn) dom.chainBtn.classList.toggle('is-active', state.mode === 'chain');
    if (dom.pumpBtn) dom.pumpBtn.classList.toggle('is-active', state.mode === 'pump');
    if (dom.explodeBtn) dom.explodeBtn.classList.toggle('is-busy', !!state.explodeAnim && state.explodeAnim.to > 0.5);
    if (dom.assembleBtn) dom.assembleBtn.classList.toggle('is-busy', !!state.explodeAnim && state.explodeAnim.to < 0.5);
    dom.tabs.forEach((tab) => {
      const active = tab.dataset.panel === (state.mode === 'pump' ? 'pump' : state.mode === 'chain' ? 'chain' : 'structure');
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function setMode(mode, opts) {
    opts = opts || {};
    if (!MODE_COPY[mode]) mode = 'normal';
    if (mode === state.mode && !opts.force) {
      updateModeUI();
      if (mode === 'chain') setChainActive(0);
      return;
    }
    if (mode !== 'normal') {
      // 进入演示模式前先收回拆解状态
      state.explodeAnim = null;
      state.exploding = false;
      state.exploded = false;
      if (state.explodeValue > 0.001) applyExplosionProgress(0);
      hideHud();
    }
    state.mode = mode;
    syncSceneVisibility();
    if (mode === 'normal') {
      setPanel('structure');
      if (!opts.keepCamera) applyCamView(CAM_VIEWS.overview, opts.instant);
    } else if (mode === 'chain') {
      setPanel('chain');
      state.flowPhase = 0;
      state.chainTimer = 0;
      setChainActive(0);
      if (!opts.keepCamera) applyCamView(CAM_VIEWS.chain, opts.instant);
    } else {
      setPanel('pump');
      state.lastPumpSvg = 0;
      if (!opts.keepCamera) applyCamView(CAM_VIEWS.pump, opts.instant);
    }
    state.annoSig = '';
    updateModeUI();
    if (!opts.silent) {
      const msg = mode === 'chain'
        ? '电机传导模式：观察由电能到井口举升的 8 级能量与运动转换'
        : mode === 'pump'
          ? '井下抽油模式：观察柱塞、游动阀、固定阀与油流'
          : '已返回整机装配视图';
      toast(msg);
    }
  }

  /* ---------- 部件选择 ---------- */

  function selectPart(id, focus, instant) {
    if (!PART_BY_ID[id]) return;
    if (state.mode !== 'normal') {
      setMode('normal', { silent: true, keepCamera: true });
    }
    state.selected = id;
    renderPartPanel(PART_BY_ID[id]);
    if (focus) focusPartView(id, !!instant);
    updateSelectionBox(performance.now(), true);
  }

  function ensureSelectBox() {
    if (selectBox || !scene) return;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const edges = new THREE.EdgesGeometry(geo);
    const mat = new THREE.LineBasicMaterial({
      color: 0xb7674c, transparent: true, opacity: 0.75, depthTest: false
    });
    selectBox = new THREE.LineSegments(edges, mat);
    selectBox.renderOrder = 30;
    selectBox.raycast = function () {};
    scene.add(selectBox);
  }

  function updateSelectionBox(now, force) {
    ensureSelectBox();
    if (!selectBox) return;
    const id = state.selected;
    const group = id !== 'overview' && PART_GROUPS[id] ? PART_GROUPS[id]() : null;
    if (!group || state.mode !== 'normal') {
      selectBox.visible = false;
      return;
    }
    group.updateWorldMatrix(true, true);
    _box.setFromObject(group);
    if (_box.isEmpty()) {
      selectBox.visible = false;
      return;
    }
    _box.getCenter(_boxCenter);
    _box.getSize(_boxSize);
    selectBox.position.copy(_boxCenter);
    selectBox.scale.set(
      Math.max(0.35, _boxSize.x + 0.1),
      Math.max(0.35, _boxSize.y + 0.1),
      Math.max(0.35, _boxSize.z + 0.1)
    );
    selectBox.material.opacity = 0.5 + 0.22 * Math.sin(now * 0.0045);
    selectBox.visible = true;
  }

  /* ---------- 按钮状态 ---------- */

  function syncPlayButton() {
    if (!dom.playBtn) return;
    const pause = dom.playBtn.querySelector('.ico-pause');
    const play = dom.playBtn.querySelector('.ico-play');
    if (pause) pause.hidden = !state.playing;
    if (play) play.hidden = state.playing;
    dom.playBtn.classList.toggle('is-on', state.playing);
    dom.playBtn.setAttribute('aria-label', state.playing ? '暂停动画' : '播放动画');
  }

  function syncChipButton(btn, on) {
    if (!btn) return;
    btn.classList.toggle('is-on', !!on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function togglePlay() {
    if (state.explodeAnim) {
      state.playing = !state.playing;
      syncPlayButton();
      toast(state.playing ? '继续拆装演示' : '拆装演示已暂停');
      return;
    }
    if (state.exploded) {
      toast('机构已在拆解状态冻结，请先“组装演示”复位');
      return;
    }
    state.playing = !state.playing;
    syncPlayButton();
    if (!state.playing) toast('动画已暂停');
  }

  function toggleLabels() {
    state.labels = !state.labels;
    syncChipButton(dom.labelsBtn, state.labels);
    state.annoSig = '';
    if (!state.labels && dom.annotations) {
      dom.annotations.innerHTML = '';
      annoItems = [];
    }
  }

  function toggleSpin() {
    state.autoRotate = !state.autoRotate;
    syncChipButton(dom.spinBtn, state.autoRotate);
  }

  function resetAll() {
    state.explodeAnim = null;
    state.exploding = false;
    state.exploded = false;
    applyExplosionProgress(0);
    hideHud();
    state.selected = 'overview';
    state.crankAngle = 2.16;
    state.beamAngle = 0;
    state.playing = true;
    state.autoRotate = true;
    state.labels = true;
    state.speed = 9;
    if (dom.speedRange) dom.speedRange.value = '9';
    if (dom.speedOut) dom.speedOut.textContent = '9 min⁻¹';
    syncChipButton(dom.labelsBtn, true);
    syncChipButton(dom.spinBtn, true);
    syncPlayButton();
    state.mode = 'normal';
    setMode('normal', { force: true, silent: true, instant: true });
    renderPartPanel(PART_BY_ID.overview);
    updateMechanism();
    setChainActive(0);
    applyCamView(CAM_VIEWS.overview, false);
    toast('已复位：整机装配视图 · 自动环绕 · 正常运行');
  }

  /* ---------- 帮助 / 全屏 ---------- */

  function openHelp() {
    if (!dom.helpModal) return;
    dom.helpModal.hidden = false;
    if (dom.helpOk) dom.helpOk.focus();
  }

  function closeHelp() {
    if (!dom.helpModal) return;
    dom.helpModal.hidden = true;
  }

  function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      }
    } catch (err) {
      toast('当前浏览器不支持全屏演示');
    }
  }

  /* ---------- 实时数值 ---------- */

  function updateLiveUI(now) {
    if (now - (state.lastUI || 0) < 90) return;
    state.lastUI = now;
    const crank = ((rad2deg(state.crankAngle) % 360) + 360) % 360;
    if (dom.liveCrank) dom.liveCrank.textContent = crank.toFixed(0) + '°';
    if (dom.liveBeam) dom.liveBeam.textContent = rad2deg(state.beamAngle).toFixed(1) + '°';
    if (dom.liveStroke) dom.liveStroke.textContent = state.strokeMeters.toFixed(2) + ' m';
    if (dom.liveSpeed) dom.liveSpeed.textContent = state.speed.toFixed(1) + ' min⁻¹';
    if (state.mode === 'chain' && state.playing && !state.explodeAnim) {
      state.chainTimer += 0.09;
      if (state.chainTimer > 2.5) setChainActive((state.chainActive + 1) % CHAIN_STEPS.length);
    }
  }

  /* ---------- 初始化与事件 ---------- */

  function initUI() {
    buildPartGrid();
    renderChainList();
    renderPumpPrinciples();
    renderPartPanel(PART_BY_ID[state.selected] || PART_BY_ID.overview);
    if (dom.speedRange) {
      dom.speedRange.value = String(state.speed);
      dom.speedOut.textContent = state.speed + ' min⁻¹';
    }
    syncChipButton(dom.labelsBtn, state.labels);
    syncChipButton(dom.spinBtn, state.autoRotate);
    syncPlayButton();
    state.uiPanel = 'structure';
  }

  function bindUIEvents() {
    if (dom.explodeBtn) {
      dom.explodeBtn.addEventListener('click', () => {
        if (state.explodeAnim) return;
        if (state.exploded || state.explodeValue > 0.99) {
          toast('已处于拆解状态，点击“组装演示”可反向复位');
          return;
        }
        startExplode(1);
      });
    }
    if (dom.assembleBtn) {
      dom.assembleBtn.addEventListener('click', () => {
        if (state.explodeAnim) return;
        if (!state.exploded && state.explodeValue < 0.01) {
          toast('当前已是装配状态，可先点击“拆解演示”');
          return;
        }
        startExplode(0);
      });
    }
    if (dom.chainBtn) {
      dom.chainBtn.addEventListener('click', () => {
        setMode(state.mode === 'chain' ? 'normal' : 'chain');
      });
    }
    if (dom.pumpBtn) {
      dom.pumpBtn.addEventListener('click', () => {
        setMode(state.mode === 'pump' ? 'normal' : 'pump');
      });
    }
    if (dom.playBtn) dom.playBtn.addEventListener('click', togglePlay);
    if (dom.resetBtn) dom.resetBtn.addEventListener('click', resetAll);
    if (dom.labelsBtn) dom.labelsBtn.addEventListener('click', toggleLabels);
    if (dom.spinBtn) dom.spinBtn.addEventListener('click', toggleSpin);
    if (dom.spinPartBtn) {
      dom.spinPartBtn.addEventListener('click', () => {
        const part = PART_BY_ID[state.selected];
        startPartSpin(1.4, 4.2);
        toast('环绕查看：' + (part ? part.name : '整机'));
      });
    }
    if (dom.speedRange) {
      dom.speedRange.addEventListener('input', () => {
        state.speed = clamp(parseFloat(dom.speedRange.value) || 9, 5, 15);
        if (dom.speedOut) dom.speedOut.textContent = state.speed + ' min⁻¹';
      });
    }
    if (dom.chainList) {
      dom.chainList.addEventListener('click', (e) => {
        const item = e.target.closest('.chain-item');
        if (!item) return;
        setChainActive(parseInt(item.dataset.step, 10) || 0);
      });
    }
    dom.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const panel = tab.dataset.panel;
        if (panel === 'structure') setMode('normal');
        else setMode(panel);
      });
    });
    if (dom.helpBtn) dom.helpBtn.addEventListener('click', openHelp);
    if (dom.helpClose) dom.helpClose.addEventListener('click', closeHelp);
    if (dom.helpOk) dom.helpOk.addEventListener('click', closeHelp);
    if (dom.helpModal) {
      dom.helpModal.addEventListener('click', (e) => {
        if (e.target.matches('[data-close="help"]')) closeHelp();
      });
    }
    if (dom.fullBtn) dom.fullBtn.addEventListener('click', toggleFullscreen);

    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName ? e.target.tagName : '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'Escape') {
        if (dom.helpModal && !dom.helpModal.hidden) {
          closeHelp();
        } else {
          setMode('normal', { silent: true });
          selectPart('overview', false);
        }
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === 'e') { e.preventDefault(); if (!state.explodeAnim && !state.exploded) startExplode(1); }
      else if (key === 'a') { e.preventDefault(); if (!state.explodeAnim && state.exploded) startExplode(0); }
      else if (key === 't') { e.preventDefault(); setMode(state.mode === 'chain' ? 'normal' : 'chain'); }
      else if (key === 'u') { e.preventDefault(); setMode(state.mode === 'pump' ? 'normal' : 'pump'); }
      else if (key === 'l') { e.preventDefault(); toggleLabels(); }
      else if (key === 'r') { e.preventDefault(); resetAll(); }
      else if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    });
  }

  /* ---------- 主循环 ---------- */

  function animate(now) {
    requestAnimationFrame(animate);
    if (!renderer) return;
    const dt = Math.min(0.065, lastFrame ? Math.max(0.001, (now - lastFrame) / 1000) : 0.016);
    lastFrame = now;

    if (state.playing && !state.exploded && !state.explodeAnim) {
      state.crankAngle += (Math.PI * 2 * state.speed / 60) * dt;
      if (state.crankAngle > Math.PI * 4) state.crankAngle -= Math.PI * 2;
    }

    updateMechanism();
    updateExplosion(dt);
    updateUnderground(now);
    updateFlow(state.playing ? dt : 0);
    updateCamera(dt, now);
    updateLiveUI(now);
    updatePumpPanel(now);
    updateAnnotations(now);
    updateSelectionBox(now);
    renderer.render(scene, camera);
  }

  /* ---------- 启动 ---------- */

  function boot() {
    if (state.initialized) return;
    try {
      initThree();
      captureHomePositions();
      getStrokeLimits();
      state.beamAngle = 0;
      updateMechanism();
      buildFlowPath();
      if (QUERY.get('labels') === '1') state.labels = true;
    if (QUERY.get('labels') === '0') state.labels = false;
    if (QUERY.get('spin') === '0') state.autoRotate = false;
    initUI();
      bindCameraControls();
      bindUIEvents();
      syncSceneVisibility();
      setMode('normal', { force: true, silent: true, instant: true });
      setChainActive(0);

      const qMode = (QUERY.get('mode') || QUERY.get('view') || '').toLowerCase();
      if (qMode === 'chain') {
        setMode('chain', { silent: true, instant: true });
      } else if (qMode === 'pump') {
        setMode('pump', { silent: true, instant: true });
      } else if (qMode === 'exploded' || qMode === 'explode') {
        applyExplosionProgress(1);
        state.exploded = true;
        syncSceneVisibility();
        applyCamView(CAM_VIEWS.exploded, true);
        showHud('拆解过程');
        updateHud(1, false);
        if (state.explodeValue >= 1) state.hudHideAt = 0;
        state.playing = false;
        syncPlayButton();
      } else {
        applyCamView(CAM_VIEWS.overview, true);
      }

      const qPart = QUERY.get('part');
      if (qPart && PART_BY_ID[qPart]) {
        selectPart(qPart, QUERY.has('focus'), true);
      } else {
        renderPartPanel(PART_BY_ID.overview);
      }

      if (QUERY.has('crank')) {
        updateMechanism();
      }
      updateModeUI();
      resizeRenderer();
      state.initialized = true;
      window.__pumpDemo = {
        state, setMode, selectPart, startExplode, applyExplosionProgress,
        setChainActive, resetAll, groups, camera, renderer, cam, CAM_VIEWS, applyCamView,
        startPartSpin, setPanel, focusPartView, EXPLODE_OFFSETS
      };
      if (dom.loader) {
        setTimeout(() => dom.loader.classList.add('is-done'), 430);
      }
      requestAnimationFrame(animate);
    } catch (err) {
      console.error('[抽油机演示] 初始化失败', err);
      showFatal('三维场景初始化失败', (err && err.message) ? err.message : '请刷新页面或更换现代浏览器重试。');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
