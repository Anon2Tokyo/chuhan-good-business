(() => {
  const icons = {
    outage:'<path d="M4 6H2v12h2m16-12h2v12h-2M13 2l-7 11h5l-1 9 8-12h-6z"/>',
    rage:'<circle cx="12" cy="12" r="10"/><path d="M6 8l4 2m8-2-4 2M9 17q3-4 6 0M9 11v1m6-1v1"/>',
    // 火烧连营（烈焰）
    nuclear:'<path d="M12 2c2.5 3.2 5 5.4 5 9.2A5 5 0 1 1 7 11.2c0-1.6.7-3.3 1.7-4.6.3 1.5 1.1 2.4 2 2.9-.4-2.5.4-5.2 1.3-7.5z" fill="currentColor" fill-opacity=".22"/><path d="M12 2c2.5 3.2 5 5.4 5 9.2A5 5 0 1 1 7 11.2c0-1.6.7-3.3 1.7-4.6.3 1.5 1.1 2.4 2 2.9-.4-2.5.4-5.2 1.3-7.5z"/><path d="M4 21h16M7 18h10"/>',
    // 墨家总闸（机关齿轮）
    pulse:'<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9l2.1 2.1m10 10 2.1 2.1m0-14.2-2.1 2.1m-10 10-2.1 2.1"/><circle cx="12" cy="12" r="7.5" stroke-dasharray="3 2"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    motor:'<path d="M4 17h12l4-6-3-4-4 2-3-3-4 5v6z" fill="currentColor" fill-opacity=".18"/><path d="M3 19h18M6 15l4-5 3 2 4-4 3 3-3 5"/>',
    depotTruck:'<path d="M3 14h14V7a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v7zm14-2h4l1 3h-5"/><circle cx="7" cy="17.5" r="2.6"/><circle cx="14.5" cy="17.5" r="2.6"/>',
    pallet:'<path d="M2 20h20M4 11h7v7H4zm9 0h7v7h-7zM8.5 3h7v8h-7zM7.5 11v3m9-3v3M12 3v3"/>',
    accord:'<path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h6M16 16l2 2"/>',
    vault:'<circle cx="12" cy="12" r="9"/><rect x="9.2" y="9.2" width="5.6" height="5.6" fill="currentColor" fill-opacity=".24"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2"/>',
    rack:'<path d="M3 4v16M21 4v16M3 10h18M3 17h18M7 10V5h4v5m2 0V5h4v5M6 17v-5h12v5"/>',
    bunker:'<path d="M2 20h20M4 20V9h3v2h3V9h4v2h3V9h3v11M9 20v-5a3 3 0 0 1 6 0v5"/>',
    handset:'<path d="M5 4h14v16H5zM9 4v16M15 4v16M5 9h14M5 15h14"/>',
    balance:'<path d="M2 18h20M4 14l5-5 4 3 7-8m-5 0h5v5"/>',
    casualty:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z"/>',
    advance:'<path d="M3 12h18m-7-7 7 7-7 7M3 5v14"/>',
    brand:'<rect x="4" y="4" width="34" height="34" rx="5" stroke="currentColor" stroke-width="2.5"/><path d="M13 15h16M21 10v22M13 22h16M15 29h12" stroke="currentColor" stroke-width="2.5"/>',
    // 西楚霸王战旗：黑底绛赤镶鎏金边 + 古风「楚」篆印
    eastFlag:'<g stroke="none">'+
      '<rect width="72" height="48" fill="#1e1010"/>'+
      '<path fill="#9e241d" d="M0 0h72v48H0z"/>'+
      '<path fill="#221011" d="M0 0h72v9H0zm0 39h72v9H0z"/>'+
      '<path fill="#d8a24a" d="M0 9h72v2H0zm0 28h72v2H0z"/>'+
      '<circle cx="36" cy="24" r="14" fill="#1c0d0e" stroke="#e5b35d" stroke-width="2"/>'+
      '<text x="36" y="30" text-anchor="middle" fill="#f7d68d" font-size="18" font-weight="900" font-family="Songti SC,Noto Serif SC,SimSun,serif">楚</text>'+
    '</g>',
    // 汉王赤帝战旗（高对比玄青底 + 金框 + 古风「汉」印，确保与西楚瞬间区分）
    westFlag:'<g stroke="none">'+
      '<rect width="72" height="48" fill="#112233"/>'+
      '<path fill="#1f4e78" d="M0 0h72v48H0z"/>'+
      '<path fill="#10253a" d="M0 0h72v9H0zm0 39h72v9H0z"/>'+
      '<path fill="#dfb160" d="M0 9h72v2H0zm0 28h72v2H0z"/>'+
      '<circle cx="36" cy="24" r="14" fill="#0d1e2f" stroke="#7fc5ff" stroke-width="2"/>'+
      '<text x="36" y="30" text-anchor="middle" fill="#e6f4ff" font-size="18" font-weight="900" font-family="Songti SC,Noto Serif SC,SimSun,serif">汉</text>'+
    '</g>',
    plus:'<path d="M5 12h14M12 5v14"/>',
    minus:'<path d="M5 12h14"/>',
    // 古铜钱
    cash:'<circle cx="12" cy="12" r="9"/><rect x="9" y="9" width="6" height="6"/>',
    // 秦汉篷盖辎重马车（40x24 viewBox）
    truck:'<g fill="currentColor" stroke="none">'+
      '<path d="M4 13V7c0-3.5 3.5-5.5 9.5-5.5S23 3.5 23 7v6z"/>'+
      '<path fill="#18120e" opacity=".4" d="M9 3h1.8v10H9zm7 0h1.8v10H16z"/>'+
      '<rect x="2" y="13" width="24" height="3.2" rx="1"/>'+
      '<path d="M25 14h11l2-2.2-1.2-1.4-2.3 1.8H25z"/>'+
      '<circle cx="33.5" cy="8.5" r="2.1"/>'+
      '<path d="M30 11.5h5.5l1.5 3h-6.5z"/>'+
      '<g fill="none" stroke="currentColor" stroke-width="2.1">'+
        '<circle cx="8.5" cy="18.2" r="4"/>'+
        '<circle cx="20.5" cy="18.2" r="4"/>'+
      '</g>'+
      '<circle cx="8.5" cy="18.2" r="1.2"/>'+
      '<circle cx="20.5" cy="18.2" r="1.2"/>'+
    '</g>',
    timer:'<circle cx="12" cy="14" r="8.3"/><path d="M9 1.8h6M12 2v3M18.5 7.8l2-2M12 14V9.3m0 4.7 3 1.6"/>',
    sun:'<circle cx="12" cy="12" r="4.9"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.2 2.2m11.2 11.2 2.2 2.2M4.2 19.8l2.2-2.2M17.6 6.4l2.2-2.2"/>',
    moon:'<path d="M20.8 14.1A9 9 0 0 1 10 3.3 9 9 0 1 0 20.8 14.1Z"/><path d="M17 3v5m-2.5-2.5h5"/>',
    pause:'<path d="M5 4h5v16H5zm9 0h5v16h-5z" stroke="none" fill="currentColor"/>',
    play:'<path fill="currentColor" stroke="none" d="M6 3v18l15-9z"/>',
    sound:'<path d="M2 9h4l5-4v14l-5-4H2zM15 8a5.9 5.9 0 0 1 0 8m3-11a9.9 9.9 0 0 1 0 14"/>',
    mute:'<path d="M2 9h4l5-4v14l-5-4H2zM16 9l6 6m0-6-6 6"/>',
    help:'<circle cx="12" cy="12" r="9.3"/><path d="M9.4 9a2.7 2.7 0 1 1 4 2.4c-1 .6-1.4 1.1-1.4 2.2m0 3h.01"/>',
    full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
    box:'<path d="M2.8 7 12 2l9.2 5v10L12 22l-9.2-5zM3 7l9 5 9-5M12 12v10M7.5 4.6l9 5v4"/>',
    target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.8"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>',
    // 假传军报（鸣金退兵折箭）
    recall:'<path stroke="none" fill="currentColor" d="M1 12 10 4v5h2c8 0 11 6 11 13-2.8-4.7-6.5-7-11-7h-2v5Z"/><path stroke-width="2" d="M15 2q5 .7 7 6m-7-2q1.9.2 3 2.5"/>',
    upgrade:'<path fill="currentColor" stroke="none" d="M2 8.3 12 2l10 6.3v5L12 7 2 13.3zm0 8L12 10l10 6.3v5L12 15 2 21.3z"/>',
    // 竹简军报
    radio:'<path d="M5 4h14v16H5z"/><path d="M9 4v16M15 4v16M3 8h18M3 16h18"/>',
    // 激励视频（卷轴播放图标）
    video:'<rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path fill="currentColor" stroke="none" d="M10 8.5v7l6-3.5z"/>',
    check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
    close:'<path d="m5 5 14 14M19 5 5 19"/>',
    speed:'<path d="M3 19a10 10 0 1 1 18 0H3zm9-5 5-6M5 12h1m12 0h1M12 6v1"/><circle cx="12" cy="14" r="1.5"/>',
    shield:'<path d="M12 2 3 5v6q0 7 9 11 9-4 9-11V5zM12 7v9M8 11.5h8"/>',
    warning:'<path d="M12 2 1.5 21h21zM12 8.5v5.2m0 3.1v.1"/>',
    reset:'<path d="M3 4v6h6M3.4 9.6A9 9 0 1 1 4 16"/>',
    arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
    star:'<path d="m12 2 3 6.3 7 1.2-5 5 1 7-6-3.3-6 3.3 1-7-5-5L9 8.3z"/>',
  };
  window.icon = (name) =>
    '<svg aria-hidden="true" viewBox="0 0 ' +
    (name==='truck'?'40 24':name.endsWith('Flag')?'72 48':name==='brand'?'42 42':'24 24') +
    '" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
    icons[name] +
    '</svg>';
  document.querySelectorAll('[data-icon]').forEach((e) => (e.innerHTML = window.icon(e.dataset.icon)));
})();
