/* Scenario guide for the public field illustrations. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const tabs = [...document.querySelectorAll('[data-scenario]')];
  const panel = $('#scenario-panel');
  const pins = [...panel.querySelectorAll('[data-field-pin]')];
  const illustrations = [...panel.querySelectorAll('[data-field-art]')];
  if ('IntersectionObserver' in window) {
    const preload = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        for (const art of illustrations) art.loading = 'eager';
        preload.disconnect();
      }
    }, {rootMargin: '300px'});
    preload.observe(panel);
  }
  const legend = [...$('#field-legend').children];
  const link = $('#scenario-link');
  const scenarios = {
    geometry: {
      kicker: '01 / TUNNEL GEOMETRY', title: ['沿扫描方向，','读出巷道轮廓。'],
      description: '从车顶雷达向前选取一个角度范围，观察哪些回波落在巷壁上，再回到对应的点云帧查看距离分布。',
      input: '激光 XYZ 点云、独立的毫米波回波', output: '方向选区、距离统计、对应源帧',
      status: '已有点云与测距界面', label: '体验定向测距', href: '#workspace', demo: 'direction',
      legend: [['band','雷达扇区'],['points','断面回波'],['axis','车头 +X']]
    },
    people: {
      kicker: '02 / HUMAN–VEHICLE SPACE', title: ['以铲运车为原点，','观察人员方位。'],
      description: '在图中对照车头方向与人员预设位置。进入工作台后，可结合车体坐标和同一时刻的视频候选框复核相对方位。',
      input: '车体坐标预设、摄像头 YOLOv8m 候选', output: '相对方位、候选画面、人工复核线索',
      status: '已有人员检测 · 定位待验证', label: '探索车辆空间', href: '#workspace', demo: 'vehicle',
      legend: [['person','人员预设'],['line','方位投影'],['axis','车头 +X']]
    },
    environment: {
      kicker: '03 / ENVIRONMENTAL RESEARCH', title: ['从颗粒条件出发，','比较点云变化。'],
      description: '侧巷标出了规划的采样位置。研究将结合粒径分布与 Mie 光学条件，对照相同观测方向下的原始点云和处理结果。',
      input: '既有 Mie 仿真、规划中的颗粒测量', output: '环境条件、点云基线、方案对比',
      status: '颗粒测量待接入', label: '了解环境研究', href: '#research',
      legend: [['sample','规划采样点'],['dust','颗粒示意'],['axis','车头 +X']]
    }
  };

  function selectScenario(key, focusTab = false) {
    const scene = scenarios[key];
    for (const tab of tabs) {
      const selected = tab.dataset.scenario === key;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focusTab) tab.focus();
    }
    for (const pin of pins) pin.setAttribute('aria-pressed', String(pin.dataset.fieldPin === key));
    for (const art of illustrations) art.hidden = art.dataset.fieldArt !== key;
    panel.dataset.field = key;
    panel.setAttribute('aria-labelledby', 'scenario-' + key);
    $('#scenario-title').replaceChildren(scene.title[0], document.createElement('br'), scene.title[1]);
    for (const field of ['kicker','description','input','output','status']) {
      $('#scenario-' + field).textContent = scene[field];
    }
    for (const [index, [symbol, text]] of scene.legend.entries()) {
      legend[index].firstElementChild.dataset.symbol = symbol;
      legend[index].lastChild.textContent = text;
    }
    link.href = scene.href;
    link.querySelector('span').textContent = scene.label;
    if (scene.demo) link.dataset.demoTarget = scene.demo;
    else delete link.dataset.demoTarget;
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => selectScenario(tab.dataset.scenario));
    tab.addEventListener('keydown', event => {
      let next;
      switch (event.key) {
        case 'ArrowRight': next = (index + 1) % tabs.length; break;
        case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      selectScenario(tabs[next].dataset.scenario, true);
    });
  }
  for (const pin of pins) pin.addEventListener('click', () => selectScenario(pin.dataset.fieldPin));
  panel.querySelector('.field-pins').hidden = false;
  link.addEventListener('click', () => {
    if (link.dataset.demoTarget) document.getElementById('view-' + link.dataset.demoTarget)?.click();
  });
  selectScenario('geometry');
  tabs[0].parentElement.hidden = false;

  const answers = [...document.querySelectorAll('.faq-list details')];
  for (const answer of answers) answer.addEventListener('toggle', () => {
    if (answer.open) for (const other of answers) if (other !== answer) other.open = false;
  });
  const menu = $('.menu-toggle');
  menu.addEventListener('click', () => {
    if (menu.getAttribute('aria-expanded') === 'true') $('#navigation a').focus();
  });
  $('#navigation').addEventListener('keydown', event => { if (event.key === 'Escape') menu.focus(); });
})();
