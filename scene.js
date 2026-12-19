// 建立浮島公園的 Three.js 場景並回傳互動控制方法。
function createIslandScene() {
  // 建立場景容器。
  const scene = new THREE.Scene();
  // 設定天空與背景為清爽的淡藍色。
  scene.background = new THREE.Color(0xb9e8f4);
  // 建立具有透視效果的攝影機。
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 300);
  // 將攝影機由右上方斜向下看向場景中央。
  camera.position.set(30, 34, 38);
  // 建立抗鋸齒的 WebGL 繪圖器。
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  // 設定繪圖器大小與像素比例。
  renderer.setSize(window.innerWidth, window.innerHeight);
  // 限制像素比例以維持效能與柔和邊緣。
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  // 啟用柔和陰影。
  renderer.shadowMap.enabled = true;
  // 使用柔和的 PCF 陰影過濾。
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // 設定較自然的色彩輸出。
  renderer.outputEncoding = THREE.sRGBEncoding;
  // 設定陰影使用的環境色彩與色調映射。
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  // 設定色調映射的曝光值。
  renderer.toneMappingExposure = 0.9;
  // 將 Three.js 畫布加入網頁。
  document.body.appendChild(renderer.domElement);
  // 設定 Three.js 畫布的圖層與定位。
  renderer.domElement.style.position = "fixed";
  // 將場景畫布貼齊視窗左側。
  renderer.domElement.style.left = "0";
  // 將場景畫布貼齊視窗上方。
  renderer.domElement.style.top = "0";
  // 將場景畫布放在 p5.js 提示文字下方。
  renderer.domElement.style.zIndex = "0";
  // 建立環境光以照亮陰影中的物件。
  const ambient = new THREE.HemisphereLight(0xeafaff, 0x7d8d85, 0.85);
  // 將環境光加入場景。
  scene.add(ambient);
  // 建立帶有柔和陰影的主光源。
  const sunlight = new THREE.DirectionalLight(0xfff4d8, 1.55);
  // 將太陽光放在場景左上方。
  sunlight.position.set(-18, 30, 16);
  // 啟用主光源陰影。
  sunlight.castShadow = true;
  // 設定陰影貼圖品質。
  sunlight.shadow.mapSize.set(2048, 2048);
  // 設定陰影攝影機的左側範圍。
  sunlight.shadow.camera.left = -38;
  // 設定陰影攝影機的右側範圍。
  sunlight.shadow.camera.right = 38;
  // 設定陰影攝影機的上側範圍。
  sunlight.shadow.camera.top = 38;
  // 設定陰影攝影機的下側範圍。
  sunlight.shadow.camera.bottom = -38;
  // 設定陰影柔和度。
  sunlight.shadow.radius = 5;
  // 將主光源加入場景。
  scene.add(sunlight);
  // 建立常用材質的簡易工廠。
  const material = (color, roughness) => new THREE.MeshStandardMaterial({ color: color, roughness: roughness === undefined ? 0.82 : roughness });
  // 建立立方體並設定陰影屬性。
  const addBox = (parent, size, color, position, options) => {
    // 建立帶有標準材質的方塊網格。
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material(color));
    // 設定方塊的世界位置。
    mesh.position.set(position[0], position[1], position[2]);
    // 設定方塊是否投射陰影。
    mesh.castShadow = !options || options.castShadow !== false;
    // 設定方塊是否接收陰影。
    mesh.receiveShadow = !options || options.receiveShadow !== false;
    // 將方塊加入指定父物件。
    parent.add(mesh);
    // 回傳網格供後續調整。
    return mesh;
  // 結束方塊建立工具。
  };
  // 建立圓柱並設定位置與陰影屬性。
  const addCylinder = (parent, radiusTop, radiusBottom, height, color, position, sides) => {
    // 建立低多邊形圓柱網格。
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, sides || 8), material(color));
    // 設定圓柱的世界位置。
    mesh.position.set(position[0], position[1], position[2]);
    // 開啟圓柱投射陰影。
    mesh.castShadow = true;
    // 開啟圓柱接收陰影。
    mesh.receiveShadow = true;
    // 將圓柱加入指定父物件。
    parent.add(mesh);
    // 回傳圓柱網格。
    return mesh;
  // 結束圓柱建立工具。
  };
  // 建立圓柱形連接桿並旋轉至兩點之間。
  const addRod = (parent, start, end, radius, color, sides) => {
    // 建立起點向量。
    const from = new THREE.Vector3(start[0], start[1], start[2]);
    // 建立終點向量。
    const to = new THREE.Vector3(end[0], end[1], end[2]);
    // 計算連接桿的方向向量。
    const direction = new THREE.Vector3().subVectors(to, from);
    // 建立沿著 Y 軸延伸的圓柱。
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), sides || 6), material(color));
    // 將圓柱放在起點與終點的中間。
    rod.position.copy(from).add(to).multiplyScalar(0.5);
    // 旋轉圓柱使其沿著兩點方向延伸。
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    // 設定連接桿投射陰影。
    rod.castShadow = true;
    // 將連接桿加入父物件。
    parent.add(rod);
    // 回傳連接桿。
    return rod;
  // 結束連接桿建立工具。
  };
  // 建立水面平面。
  const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), material(0x9bddeb, 0.34));
  // 將水面旋轉為水平並略微降低。
  water.rotation.x = -Math.PI / 2;
  // 將水面放在平台下方。
  water.position.y = -1.35;
  // 讓水面接收場景陰影。
  water.receiveShadow = true;
  // 將水面加入場景。
  scene.add(water);
  // 建立平台中心座標。
  const platforms = [[-10, 0], [10, 0], [0, -16]];
  // 建立平台半邊長度。
  const platformHalf = 6;
  // 保存可讓玩家行走的草地與橋面網格。
  const walkableMeshes = [];
  // 保存平台與橋面的實際行走區域資料。
  const walkableRegions = [];
  // 保存樹木、長椅與路燈等障礙物的碰撞圓。
  const obstacleCircles = [];
  // 保存平台之間的橋梁連接資料。
  const bridgeLinks = [];
  // 設定玩家角色的水平碰撞半徑。
  const playerRadius = 0.28;
  // 建立黃黑斜紋裝飾材質。
  const stripeMaterials = [material(0xf5c84c), material(0x202c31)];
  // 建立單一浮島平台及其側面斜紋。
  const addPlatform = (centerX, centerZ, platformIndex) => {
    // 建立平台群組以便統一定位。
    const group = new THREE.Group();
    // 將平台群組移至指定中心。
    group.position.set(centerX, 0, centerZ);
    // 建立平台頂面與厚實側面。
    const base = new THREE.Mesh(new THREE.BoxGeometry(12, 1.2, 12), [material(0xc6d8b6), material(0x4c5c58), material(0x4c5c58), material(0x4c5c58), material(0x4c5c58), material(0x4c5c58)]);
    // 將平台底面放在水面上方。
    base.position.y = -0.35;
    // 設定平台投射陰影。
    base.castShadow = true;
    // 設定平台接收陰影。
    base.receiveShadow = true;
    // 將平台底座加入群組。
    group.add(base);
    // 建立平台表面的草地薄層。
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(11.9, 0.12, 11.9), material(0xa6c98a));
    // 將草地薄層放在平台頂部。
    lawn.position.y = 0.27;
    // 讓草地薄層接收陰影。
    lawn.receiveShadow = true;
    // 將草地加入平台群組。
    group.add(lawn);
    // 登記平台草地作為玩家可點選的移動區域。
    walkableMeshes.push(lawn);
    // 儲存平台草地所屬的平台編號。
    lawn.userData.platformIndex = platformIndex;
    // 登記平台的可行走邊界。
    walkableRegions.push({ kind: "platform", x: centerX, z: centerZ, halfWidth: platformHalf - 0.25, halfDepth: platformHalf - 0.25, platformIndex: platformIndex });
    // 沿平台四周放置黃黑斜紋。
    for (let side = 0; side < 4; side += 1) {
      // 依照斜紋間距逐一產生裝飾條。
      for (let index = -5; index <= 5; index += 1) {
        // 交錯選擇黃色與黑色。
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.02, 0.1), stripeMaterials[(index + 15) % 2]);
        // 設定斜紋在側面的水平位置。
        stripe.position.set(index * 0.48, -0.36, platformHalf + 0.055);
        // 讓條紋呈現警示斜線角度。
        stripe.rotation.z = -0.48;
        // 依照不同側面旋轉條紋群組。
        const stripeGroup = new THREE.Group();
        // 將斜紋群組加入平台。
        group.add(stripeGroup);
        // 將條紋加入群組。
        stripeGroup.add(stripe);
        // 讓另一側使用相反的水平位置。
        if (side === 1) stripe.position.x *= -1;
        // 將條紋旋轉到平台的其他側面。
        stripeGroup.rotation.y = side * Math.PI / 2;
        // 將條紋群組的位置設定到平台中心。
        stripeGroup.position.set(0, 0, 0);
      // 結束單側斜紋迴圈。
      }
    // 結束四側斜紋迴圈。
    }
    // 將平台群組加入場景。
    scene.add(group);
    // 回傳平台群組。
    return group;
  // 結束平台建立函式。
  };
  // 依據座標建立三座浮島。
  platforms.forEach((point, index) => addPlatform(point[0], point[1], index));
  // 建立一座連接兩座浮島的橋梁。
  const addBridge = (start, end) => {
    // 取得兩座平台中心之間的水平向量。
    const dx = end[0] - start[0];
    // 取得兩座平台中心之間的深度向量。
    const dz = end[1] - start[1];
    // 計算平台間距。
    const distance = Math.sqrt(dx * dx + dz * dz);
    // 計算橋面方向與長度。
    const angle = Math.atan2(dx, dz);
    // 以平台邊緣作為橋的起點與終點。
    const inset = platformHalf - 0.1;
    // 建立橋面群組。
    const bridge = new THREE.Group();
    // 將橋面群組放到兩座平台的中間。
    bridge.position.set((start[0] + end[0]) / 2, 0.34, (start[1] + end[1]) / 2);
    // 讓橋面沿著平台連線方向排列。
    bridge.rotation.y = angle;
    // 建立橋面木板。
    const deckLength = distance - inset * 2 + 0.6;
    // 建立具有實際橋面尺寸的木板網格。
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.3, deckLength), material(0xd7b982));
    // 設定橋面的陰影屬性。
    deck.castShadow = true;
    // 讓橋面接收陰影。
    deck.receiveShadow = true;
    // 將木板橋面加入群組。
    bridge.add(deck);
    // 登記橋面作為玩家可點選的移動區域。
    walkableMeshes.push(deck);
    // 取得此橋梁兩端的平台索引。
    const startPlatformIndex = platforms.indexOf(start);
    // 取得此橋梁另一端的平台索引。
    const endPlatformIndex = platforms.indexOf(end);
    // 計算沿橋方向的 X 單位向量。
    const bridgeUnitX = dx / distance;
    // 計算沿橋方向的 Z 單位向量。
    const bridgeUnitZ = dz / distance;
    // 計算橋面的兩端連接點。
    const bridgeStart = [(start[0] + end[0]) / 2 - bridgeUnitX * (deckLength / 2 - 0.3), (start[1] + end[1]) / 2 - bridgeUnitZ * (deckLength / 2 - 0.3)];
    // 計算橋面的另一端連接點。
    const bridgeEnd = [(start[0] + end[0]) / 2 + bridgeUnitX * (deckLength / 2 - 0.3), (start[1] + end[1]) / 2 + bridgeUnitZ * (deckLength / 2 - 0.3)];
    // 保存橋梁連接資訊供玩家跨平台移動使用。
    bridgeLinks.push({ startPlatformIndex: startPlatformIndex, endPlatformIndex: endPlatformIndex, start: bridgeStart, end: bridgeEnd });
    // 登記橋面矩形可行走區域。
    walkableRegions.push({ kind: "bridge", x: (start[0] + end[0]) / 2, z: (start[1] + end[1]) / 2, angle: angle, halfWidth: 0.82, halfDepth: deckLength / 2 - 0.12, bridgeIndex: bridgeLinks.length - 1 });
    // 記錄橋面的連接索引以支援 Raycaster 點擊。
    deck.userData.bridgeIndex = bridgeLinks.length - 1;
    // 沿橋的兩側設置黃色欄杆扶手。
    for (let railSide = -1; railSide <= 1; railSide += 2) {
      // 以方柱建立黃色扶手。
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, distance - inset * 2), material(0xf2c84b));
      // 設定扶手高度。
      rail.position.set(railSide * 1.1, 1.12, 0);
      // 讓扶手投射陰影。
      rail.castShadow = true;
      // 將扶手加入橋面群組。
      bridge.add(rail);
      // 建立橋欄的間隔支柱。
      for (let postIndex = 0; postIndex <= 6; postIndex += 1) {
        // 計算支柱在橋面上的位置。
        const postZ = -distance / 2 + inset + (distance - inset * 2) * postIndex / 6;
        // 建立黃色欄杆支柱。
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.05, 0.13), material(0xf2c84b));
        // 將支柱置於橋面兩側。
        post.position.set(railSide * 1.1, 0.68, postZ);
        // 讓支柱產生陰影。
        post.castShadow = true;
        // 將支柱加入橋面群組。
        bridge.add(post);
      // 結束橋欄支柱迴圈。
      }
    // 結束兩側欄杆迴圈。
    }
    // 將橋梁加入場景。
    scene.add(bridge);
  // 結束橋梁建立函式。
  };
  // 連接左側與右側平台。
  addBridge(platforms[0], platforms[1]);
  // 連接左側平台與後方平台。
  addBridge(platforms[0], platforms[2]);
  // 連接右側平台與後方平台。
  addBridge(platforms[1], platforms[2]);
  // 定義六個集章地點、數學選擇題與地圖座標。
  const stampLocations = [
    // 設定第一站的加法題與地圖位置。
    { name: "碧水碼頭", question: "7 + 5 = ?", options: ["10", "12", "13", "14"], answerIndex: 1, x: -14, z: 3.5, platformIndex: 0 },
    // 設定第二站的減法題與地圖位置。
    { name: "微風花園", question: "18 - 9 = ?", options: ["8", "10", "9", "7"], answerIndex: 2, x: -7, z: -4, platformIndex: 0 },
    // 設定第三站的乘法題與地圖位置。
    { name: "日光步道", question: "6 × 4 = ?", options: ["24", "18", "20", "28"], answerIndex: 0, x: 5, z: -4.5, platformIndex: 1 },
    // 設定第四站的除法題與地圖位置。
    { name: "樹蔭廣場", question: "36 ÷ 6 = ?", options: ["5", "6", "7", "8"], answerIndex: 1, x: 6, z: 3.5, platformIndex: 1 },
    // 設定第五站的混合運算題與地圖位置。
    { name: "雲橋觀景台", question: "(3 + 5) × 2 = ?", options: ["13", "16", "10", "18"], answerIndex: 1, x: -4, z: -14, platformIndex: 2 },
    // 設定第六站的除法題與地圖位置。
    { name: "星光花徑", question: "15 ÷ 3 = ?", options: ["4", "5", "6", "3"], answerIndex: 1, x: 4, z: -14, platformIndex: 2 }
  ];
  // 為每個地點建立空心橘色圓環並保存答題狀態。
  const stampSpots = stampLocations.map((location, index) => {
    // 建立水平放置的地面圓環。
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.78, 32), material(0xff982f, 0.5));
    // 將圓環旋轉為水平朝上。
    ring.rotation.x = -Math.PI / 2;
    // 將圓環放在草地表面上方。
    ring.position.set(location.x, 0.345, location.z);
    // 讓圓環兩面都能被看見。
    ring.material.side = THREE.DoubleSide;
    // 將圓環加入場景。
    scene.add(ring);
    // 回傳包含題目、選項與首次作答狀態的地點資料。
    return { number: String(index + 1).padStart(2, "0"), name: location.name, question: location.question, options: location.options, answerIndex: location.answerIndex, x: location.x, z: location.z, platformIndex: location.platformIndex, stamped: false, attempted: false, firstTryCorrect: false, feedback: null, ring: ring };
  // 結束六個集章地點建立迴圈。
  });
  // 記錄目前選取的集章地點索引。
  let selectedStampIndex = -1;
  // 記錄玩家目前抵達並可作答的集章地點。
  let activeQuizIndex = -1;
  // 建立低多邊形樹木。
  const addTree = (x, z, palette, scale) => {
    // 建立樹木群組。
    const tree = new THREE.Group();
    // 將樹木群組放置在草地上。
    tree.position.set(x, 0.34, z);
    // 依比例建立樹幹。
    addCylinder(tree, 0.25 * scale, 0.38 * scale, 1.65 * scale, 0x8b5a3c, [0, 0.82 * scale, 0], 7);
    // 依照配色挑選樹冠色彩。
    const colors = palette || [0x73ad64, 0x55965b, 0x8cbe72, 0x6daa68, 0x79b56b];
    // 建立五顆大小與位置不同的多面體樹冠。
    const crowns = [[0, 2.05, 0, 0.9], [-0.55, 2.55, 0.02, 0.68], [0.55, 2.5, 0.05, 0.75], [-0.16, 3.05, -0.18, 0.64], [0.2, 2.86, 0.38, 0.6]];
    // 逐一建立多面體樹冠。
    crowns.forEach((crown, index) => {
      // 使用低細分度的二十面體呈現多面球體。
      const foliage = new THREE.Mesh(new THREE.IcosahedronGeometry(crown[3] * scale, 1), material(colors[index % colors.length]));
      // 設定樹冠的位置。
      foliage.position.set(crown[0] * scale, crown[1] * scale, crown[2] * scale);
      // 輕微旋轉樹冠以增加造型變化。
      foliage.rotation.set(index * 0.24, index * 0.47, index * 0.15);
      // 設定樹冠投射柔和陰影。
      foliage.castShadow = true;
      // 設定樹冠接收陰影。
      foliage.receiveShadow = true;
      // 將樹冠加入樹木群組。
      tree.add(foliage);
    // 結束樹冠建立迴圈。
    });
    // 將樹木群組加入場景。
    scene.add(tree);
    // 登記樹木樹冠與樹幹的水平碰撞範圍。
    obstacleCircles.push({ x: x, z: z, radius: 0.72 * scale });
    // 回傳樹木群組。
    return tree;
  // 結束樹木建立函式。
  };
  // 建立平台樹木配置並穿插紫色與粉紅色多面體樹冠。
  addTree(-13, -2, null, 0.9);
  // 在左側平台建立帶有粉紅色樹冠的樹。
  addTree(-7, 3, [0x78b866, 0xec8db4, 0x5ca35e, 0xf3a4c0, 0x6eae64], 0.82);
  // 在左側平台後方建立另一棵綠樹。
  addTree(-11, 4, null, 0.72);
  // 在右側平台建立帶有紫色樹冠的樹。
  addTree(7, -3, [0x7eb768, 0x9a78bd, 0x65a55f, 0xb58bc9, 0x78b36a], 0.88);
  // 在右側平台建立一般綠色樹木。
  addTree(12, 3, null, 0.78);
  // 在右側平台角落建立另一棵樹。
  addTree(12, -4, null, 0.7);
  // 在後方平台建立帶有紫粉色樹冠的樹。
  addTree(-2.2, -18, [0x77b366, 0x9974bb, 0x69a65f, 0xe993b8, 0x80bb72], 0.88);
  // 在後方平台建立一般綠樹。
  addTree(2.8, -18, null, 0.8);
  // 建立低多邊形長椅。
  const addBench = (x, z, rotation) => {
    // 建立長椅群組。
    const bench = new THREE.Group();
    // 將長椅放在草坪上方。
    bench.position.set(x, 0.43, z);
    // 依指定方向旋轉長椅。
    bench.rotation.y = rotation || 0;
    // 建立木製座面。
    addBox(bench, [2.4, 0.18, 0.62], 0xc98d53, [0, 0.62, 0]);
    // 建立木製靠背。
    const back = addBox(bench, [2.4, 0.72, 0.16], 0xc98d53, [0, 1.08, -0.25]);
    // 將靠背略微向後傾斜。
    back.rotation.x = -0.12;
    // 建立長椅的四支深色椅腳。
    for (let legX = -1; legX <= 1; legX += 2) {
      // 建立每側的前後椅腳。
      for (let legZ = -1; legZ <= 1; legZ += 2) {
        // 以方塊拼出椅腳。
        addBox(bench, [0.14, 0.62, 0.14], 0x525b5b, [legX * 0.88, 0.31, legZ * 0.2]);
      // 結束椅腳深度迴圈。
      }
    // 結束椅腳寬度迴圈。
    }
    // 將長椅加入場景。
    scene.add(bench);
    // 登記長椅的水平碰撞範圍。
    obstacleCircles.push({ x: x, z: z, radius: 1.18 });
  // 結束長椅建立函式。
  };
  // 在各平台放置長椅。
  addBench(-10, 2, 0.2);
  // 在右側平台放置長椅。
  addBench(9, 2, -0.35);
  // 在後方平台放置長椅。
  addBench(0, -12.8, Math.PI / 2);
  // 建立低多邊形路燈。
  const addLamp = (x, z) => {
    // 建立路燈群組。
    const lamp = new THREE.Group();
    // 將路燈放在平台地面。
    lamp.position.set(x, 0.36, z);
    // 建立路燈底座。
    addCylinder(lamp, 0.38, 0.42, 0.2, 0x626e70, [0, 0.1, 0], 8);
    // 建立深灰色路燈柱。
    addCylinder(lamp, 0.1, 0.14, 3.2, 0x536367, [0, 1.75, 0], 8);
    // 建立燈罩橫臂。
    addRod(lamp, [0, 3.18, 0], [0.45, 3.42, 0], 0.075, 0x536367, 6);
    // 建立八角形暖色燈罩。
    addCylinder(lamp, 0.34, 0.28, 0.45, 0xffe6a3, [0.48, 3.2, 0], 8);
    // 建立燈罩上方帽蓋。
    addCylinder(lamp, 0.32, 0.12, 0.16, 0x536367, [0.48, 3.5, 0], 8);
    // 建立微弱的暖色照明。
    const glow = new THREE.PointLight(0xffd98a, 0.5, 7);
    // 設定燈光位置。
    glow.position.set(0.48, 3.02, 0);
    // 將局部照明加入路燈群組。
    lamp.add(glow);
    // 將路燈加入場景。
    scene.add(lamp);
    // 登記路燈柱的水平碰撞範圍。
    obstacleCircles.push({ x: x, z: z, radius: 0.24 });
  // 結束路燈建立函式。
  };
  // 在平台放置路燈。
  addLamp(-5, -4);
  // 在右側平台放置路燈。
  addLamp(5, 4);
  // 在後方平台放置路燈。
  addLamp(0, -11.2);
  // 以圓柱與球體組合出指定高度的膠囊造型。
  const addCapsule = (parent, radius, height, color, position) => {
    // 建立膠囊零件的群組。
    const capsule = new THREE.Group();
    // 設定膠囊中心位置。
    capsule.position.set(position[0], position[1], position[2]);
    // 計算膠囊中段圓柱的高度。
    const shaftHeight = Math.max(0.01, height - radius * 2);
    // 建立膠囊中段圓柱網格。
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftHeight, 8), material(color));
    // 設定圓柱投射陰影。
    shaft.castShadow = true;
    // 設定圓柱接收陰影。
    shaft.receiveShadow = true;
    // 將圓柱加入膠囊群組。
    capsule.add(shaft);
    // 計算兩端球體中心離膠囊中心的距離。
    const capOffset = height / 2 - radius;
    // 在膠囊兩端各建立一顆球體。
    [-1, 1].forEach((direction) => {
      // 建立球狀膠囊端點。
      const cap = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 6), material(color));
      // 將球體放在圓柱端點。
      cap.position.y = direction * capOffset;
      // 設定端點球體投射陰影。
      cap.castShadow = true;
      // 設定端點球體接收陰影。
      cap.receiveShadow = true;
      // 將球體端點加入膠囊群組。
      capsule.add(cap);
    // 結束膠囊端點建立迴圈。
    });
    // 將膠囊群組加入指定父物件。
    parent.add(capsule);
    // 回傳膠囊群組以便設定姿勢。
    return capsule;
  // 結束膠囊建立工具。
  };
  // 建立依設定自訂造型的行人或腳踏車騎士。
  const addTraveler = (isCyclist, appearance) => {
    // 建立人物群組。
    const person = new THREE.Group();
    // 設定人物造型預設值並合併呼叫端設定。
    const options = Object.assign({ shirtColor: 0xef9d70, hairColor: 0x49352c, wearsHat: false, hasBackpack: false, hasPet: false }, appearance || {});
    // 設定頭部直徑以作為身體比例基準。
    const headDiameter = 0.52;
    // 設定身體膠囊高度為頭部直徑的 1.5 倍。
    const bodyHeight = headDiameter * 1.5;
    // 設定頭部球體半徑。
    const headRadius = headDiameter / 2;
    // 設定身體膠囊半徑。
    const bodyRadius = 0.2;
    // 計算身體膠囊中心高度。
    const bodyCenterY = 0.76 + bodyHeight / 2;
    // 建立球形頭部。
    const head = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 12, 8), material(0xf0c7a2));
    // 將頭部放在身體上緣。
    head.position.set(0, 0.76 + bodyHeight + headRadius, 0);
    // 設定頭部投射陰影。
    head.castShadow = true;
    // 將頭部加入人物群組。
    person.add(head);
    // 建立膠囊狀上衣身體。
    addCapsule(person, bodyRadius, bodyHeight, options.shirtColor, [0, bodyCenterY, 0]);
    // 建立低多邊形頭髮造型。
    const hair = new THREE.Mesh(new THREE.SphereGeometry(headRadius * 1.02, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.56), material(options.hairColor));
    // 將頭髮覆蓋在頭頂。
    hair.position.set(0, head.position.y + headRadius * 0.12, 0);
    // 設定頭髮投射陰影。
    hair.castShadow = true;
    // 將頭髮加入人物群組。
    person.add(hair);
    // 需要戴帽子時建立帽沿與帽頂。
    if (options.wearsHat) {
      // 建立帽沿。
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(headRadius * 1.35, headRadius * 1.35, 0.07, 10), material(0xe4b84d));
      // 將帽沿放在頭頂。
      brim.position.set(0, head.position.y + headRadius * 0.9, 0);
      // 設定帽沿陰影。
      brim.castShadow = true;
      // 將帽沿加入人物群組。
      person.add(brim);
      // 建立帽頂。
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(headRadius * 0.82, headRadius, 0.26, 9), material(0xe4b84d));
      // 將帽頂放在帽沿上方。
      crown.position.set(0, brim.position.y + 0.15, 0);
      // 設定帽頂陰影。
      crown.castShadow = true;
      // 將帽頂加入人物群組。
      person.add(crown);
    // 結束帽子設定判斷。
    }
    // 有背包時在身體後方加入背包。
    if (options.hasBackpack) {
      // 建立背包主體。
      const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.2), material(0x536e9a));
      // 將背包置於人物背後。
      backpack.position.set(0, bodyCenterY + 0.03, -0.28);
      // 設定背包投射陰影。
      backpack.castShadow = true;
      // 將背包加入人物群組。
      person.add(backpack);
    // 結束背包設定判斷。
    }
    // 建立手臂與腿部的關節動畫清單。
    const limbs = [];
    // 逐一建立人物左右手臂及雙腿。
    for (let side = -1; side <= 1; side += 2) {
      // 建立肩關節群組以控制整隻手臂擺動。
      const shoulder = new THREE.Group();
      // 將肩關節安置於身體兩側。
      shoulder.position.set(side * 0.29, bodyCenterY + bodyHeight * 0.28, 0);
      // 設定騎士手臂向前伸向車把。
      shoulder.rotation.x = isCyclist ? -0.7 : 0;
      // 將肩關節加入人物。
      person.add(shoulder);
      // 建立上臂膠囊。
      addCapsule(shoulder, 0.095, 0.46, 0xf0c7a2, [0, -0.23, 0]);
      // 建立肘關節群組。
      const elbow = new THREE.Group();
      // 將肘關節接在上臂末端。
      elbow.position.y = -0.46;
      // 設定騎士前臂彎曲以靠近車把。
      elbow.rotation.x = isCyclist ? -0.48 : 0.04;
      // 將肘關節加入肩關節。
      shoulder.add(elbow);
      // 建立肘部球形關節。
      const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), material(0xf0c7a2));
      // 將肘部關節球放在前臂起點。
      elbowJoint.position.y = -0.02;
      // 將肘部關節球加入肘部群組。
      elbow.add(elbowJoint);
      // 建立前臂膠囊。
      addCapsule(elbow, 0.085, 0.42, 0xf0c7a2, [0, -0.21, 0]);
      // 建立腕關節群組。
      const wrist = new THREE.Group();
      // 將腕關節接在前臂末端。
      wrist.position.y = -0.42;
      // 將腕關節加入肘部群組。
      elbow.add(wrist);
      // 建立手掌膠囊。
      const hand = addCapsule(wrist, 0.075, 0.2, 0xf0c7a2, [0, -0.08, 0.02]);
      // 將手掌轉為略微向前的姿態。
      hand.rotation.x = isCyclist ? -0.6 : 0;
      // 建立髖關節群組以控制腿部擺動。
      const hip = new THREE.Group();
      // 將髖關節安置於身體下緣。
      hip.position.set(side * 0.14, 0.78, 0);
      // 將髖關節加入人物。
      person.add(hip);
      // 建立大腿膠囊。
      addCapsule(hip, 0.12, 0.48, 0x48566a, [0, -0.24, 0]);
      // 建立膝關節群組。
      const knee = new THREE.Group();
      // 將膝關節接在大腿末端。
      knee.position.y = -0.48;
      // 將膝關節加入髖關節。
      hip.add(knee);
      // 建立膝部球形關節。
      const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.115, 8, 6), material(0x48566a));
      // 將膝部關節球放在小腿起點。
      kneeJoint.position.y = -0.02;
      // 將膝部關節球加入膝關節。
      knee.add(kneeJoint);
      // 建立小腿膠囊。
      addCapsule(knee, 0.095, 0.46, 0x48566a, [0, -0.23, 0]);
      // 建立踝關節群組。
      const ankle = new THREE.Group();
      // 將踝關節接在小腿末端。
      ankle.position.y = -0.46;
      // 將踝關節加入膝關節。
      knee.add(ankle);
      // 建立腳掌膠囊。
      const foot = addCapsule(ankle, 0.09, 0.3, 0x39464d, [0, -0.05, 0.09]);
      // 將腳掌調整為朝向前方。
      foot.rotation.x = Math.PI / 2;
      // 記錄此側肢體節點與擺動相位。
      limbs.push({ shoulder: shoulder, elbow: elbow, hip: hip, knee: knee, phase: side < 0 ? 0 : Math.PI });
    // 結束左右四肢建立迴圈。
    }
    // 若角色設定包含寵物，建立跟隨人物的低多邊形小狗。
    if (options.hasPet) {
      // 建立寵物群組。
      const pet = new THREE.Group();
      // 將寵物放在人物側後方。
      pet.position.set(-0.75, 0, -0.15);
      // 建立小狗的膠囊身體。
      addCapsule(pet, 0.16, 0.58, 0xb9855d, [0, 0.32, 0]);
      // 建立小狗的球形頭部。
      const petHead = new THREE.Mesh(new THREE.SphereGeometry(0.19, 9, 7), material(0xc8956c));
      // 將小狗頭部放在身體前端。
      petHead.position.set(0, 0.45, 0.28);
      // 設定寵物頭部陰影。
      petHead.castShadow = true;
      // 將寵物頭部加入寵物群組。
      pet.add(petHead);
      // 建立小狗的兩隻垂耳。
      [-1, 1].forEach((side) => {
        // 建立單側耳朵膠囊。
        const ear = addCapsule(pet, 0.07, 0.24, 0x704a3b, [side * 0.16, 0.43, 0.24]);
        // 讓耳朵向外傾斜。
        ear.rotation.z = side * 0.45;
      // 結束寵物耳朵建立迴圈。
      });
      // 將小狗加入人物群組使其跟隨移動。
      person.add(pet);
    // 結束寵物設定判斷。
    }
    // 若人物騎腳踏車則建立低多邊形車架與車輪。
    if (isCyclist) {
      // 建立腳踏車群組。
      const bike = new THREE.Group();
      // 將腳踏車向下調整至車輪貼近平台。
      bike.position.y = -0.35;
      // 建立前輪與後輪。
      [-0.58, 0.58].forEach((wheelZ) => {
        // 建立低多邊形輪胎。
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.075, 5, 10), material(0x37484e));
        // 讓輪胎所在平面垂直於前進方向。
        wheel.rotation.y = Math.PI / 2;
        // 設定輪胎中心位置。
        wheel.position.set(0, 0.44, wheelZ);
        // 設定輪胎投射陰影。
        wheel.castShadow = true;
        // 將輪胎加入腳踏車。
        bike.add(wheel);
      // 結束車輪建立迴圈。
      });
      // 建立腳踏車三角形車架。
      addRod(bike, [0, 0.44, -0.58], [0.02, 0.83, 0], 0.055, 0x3f8f8c, 6);
      // 建立腳踏車斜向車架。
      addRod(bike, [0.02, 0.83, 0], [0, 0.44, 0.58], 0.055, 0x3f8f8c, 6);
      // 建立車架底部橫桿。
      addRod(bike, [0, 0.44, -0.58], [0, 0.44, 0.58], 0.05, 0x3f8f8c, 6);
      // 建立座墊支柱。
      addRod(bike, [0.02, 0.83, 0], [0.04, 1.02, -0.04], 0.05, 0x3f8f8c, 6);
      // 建立車把支柱。
      addRod(bike, [0.02, 0.83, 0], [0, 1.02, 0.5], 0.045, 0x3f8f8c, 6);
      // 建立腳踏車座墊。
      addBox(bike, [0.35, 0.1, 0.18], 0x37484e, [0.04, 1.04, -0.06]);
      // 將腳踏車加入人物群組。
      person.add(bike);
      // 將騎士移到車架上方。
      person.position.y = 0.65;
    // 結束騎乘造型判斷。
    }
    // 將人物加入場景。
    scene.add(person);
    // 回傳人物與四肢關節以供動畫更新。
    return { group: person, limbs: limbs, cyclist: isCyclist };
  // 結束人物建立函式。
  };
  // 建立一位帶寵物同行的橘衣行人。
  const walkers = [addTraveler(false, { shirtColor: 0xef9d70, hairColor: 0x49352c, wearsHat: false, hasBackpack: false, hasPet: true }), addTraveler(false, { shirtColor: 0x739bd1, hairColor: 0x6a4834, wearsHat: true, hasBackpack: true, hasPet: false })];
  // 建立一位戴帽騎腳踏車的綠衣路人。
  const cyclists = [addTraveler(true, { shirtColor: 0x72a985, hairColor: 0x49352c, wearsHat: true, hasBackpack: false, hasPet: false })];
  // 定義行人與腳踏車移動的起點和終點。
  const routes = [[[-14, 0], [14, 0]], [[-10, -3], [2, -16]], [[12, 1], [-1, -16]]];
  // 設定玩家角色的預設外觀。
  let playerAppearance = { shirtColor: 0xef9d70, hairColor: 0x49352c, wearsHat: false, hasBackpack: false, hasPet: false };
  // 建立獨立於自動行人的玩家角色。
  let player = addTraveler(false, playerAppearance);
  // 將玩家放在前方浮島的空曠位置。
  player.group.position.set(-9, 0.65, -2.8);
  // 保存其他連線玩家的 3D 角色。
  const remoteTravelers = new Map();
  // 保存其他玩家透過多人訊息同步的外觀。
  const remoteAppearances = new Map();
  // 依角色編號建立其他玩家的預設外觀。
  const getRemoteDefaultAppearance = (look) => {
    // 定義不同角色編號可使用的上衣顏色。
    const shirtColors = [0xef9d70, 0x739bd1, 0x72a985, 0x9a78bd, 0xe7bd56, 0x56a8a5];
    // 將角色編號限制為有效的非負整數。
    const lookIndex = Number.isInteger(look) && look >= 0 ? look : 0;
    // 回傳其他玩家的預設衣髮配色與配件。
    return { shirtColor: shirtColors[lookIndex % shirtColors.length], hairColor: 0x49352c, wearsHat: false, hasBackpack: false, hasPet: false };
  // 結束遠端角色預設外觀函式。
  };
  // 從場景移除玩家角色並釋放其專屬網格資源。
  const disposeTraveler = (traveler) => {
    // 將角色群組從 Three.js 場景移除。
    scene.remove(traveler.group);
    // 逐一巡訪角色群組中的所有網格。
    traveler.group.traverse((object) => {
      // 只釋放具有幾何與材質的網格資源。
      if (object.isMesh) {
        // 釋放角色網格幾何資料。
        object.geometry.dispose();
        // 釋放材質陣列中的每種材質。
        if (Array.isArray(object.material)) object.material.forEach((entry) => entry.dispose());
        // 釋放單一材質。
        else object.material.dispose();
      // 結束網格資源判斷。
      }
    // 結束角色網格巡訪。
    });
  // 結束角色資源釋放函式。
  };
  // 更新場景中其他連線玩家的角色與位置。
  const setRemotePlayers = (players) => {
    // 非陣列資料不更新場景角色。
    if (!Array.isArray(players)) return;
    // 保存本次伺服器清單中仍在線上的玩家識別碼。
    const activeIds = new Set();
    // 逐一同步伺服器傳來的玩家狀態。
    players.forEach((remoteState) => {
      // 忽略無效資料、自己與沒有文字識別碼的玩家。
      if (!remoteState || remoteState.me || typeof remoteState.id !== "string" || !Number.isFinite(remoteState.x) || !Number.isFinite(remoteState.z) || Math.abs(remoteState.x) > 100 || Math.abs(remoteState.z) > 100) return;
      // 保存此玩家識別碼供離線角色清理使用。
      activeIds.add(remoteState.id);
      // 取得此玩家已建立的角色資料。
      let remote = remoteTravelers.get(remoteState.id);
      // 尚未建立角色時根據角色編號建立一個遠端公仔。
      if (!remote) {
        // 使用已同步的自訂外觀或角色編號預設外觀。
        const appearance = remoteAppearances.get(remoteState.id) || getRemoteDefaultAppearance(remoteState.look);
        // 建立其他玩家的公仔與關節群組。
        const traveler = addTraveler(false, appearance);
        // 建立並保存遠端玩家場景資料。
        remote = { id: remoteState.id, name: remoteState.name, look: remoteState.look, traveler: traveler };
        // 將遠端玩家加入角色索引。
        remoteTravelers.set(remoteState.id, remote);
      // 結束遠端角色首次建立判斷。
      }
      // 更新遠端玩家顯示暱稱。
      remote.name = String(remoteState.name || "玩家").slice(0, 12);
      // 更新遠端玩家的角色編號。
      remote.look = remoteState.look;
      // 更新遠端玩家的世界座標。
      remote.traveler.group.position.set(remoteState.x, 0.65, remoteState.z);
      // 更新遠端玩家面向角度。
      remote.traveler.group.rotation.y = Number.isFinite(remoteState.r) ? remoteState.r : 0;
    // 結束遠端玩家狀態同步。
    });
    // 移除已離線玩家並釋放其角色資源。
    remoteTravelers.forEach((remote, id) => {
      // 在線玩家保留於場景中。
      if (activeIds.has(id)) return;
      // 移除已離線玩家的 3D 角色。
      disposeTraveler(remote.traveler);
      // 清除離線玩家的角色索引。
      remoteTravelers.delete(id);
      // 清除離線玩家儲存的自訂外觀。
      remoteAppearances.delete(id);
    // 結束離線玩家清理。
    });
  // 結束遠端玩家狀態同步函式。
  };
  // 套用其他玩家透過多人自訂訊息分享的外觀。
  const setRemoteAppearance = (playerId, appearance) => {
    // 驗證玩家識別碼與外觀資料型別。
    if (typeof playerId !== "string" || !appearance || typeof appearance !== "object") return;
    // 驗證顏色值為安全的六位十六進位色碼。
    const validColor = (value) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
    // 拒絕顏色格式錯誤或配件值非布林型別的資料。
    if (!validColor(appearance.shirtColor) || !validColor(appearance.hairColor) || typeof appearance.wearsHat !== "boolean" || typeof appearance.hasBackpack !== "boolean" || typeof appearance.hasPet !== "boolean") return;
    // 建立只包含受驗證欄位的外觀資料。
    const safeAppearance = { shirtColor: appearance.shirtColor, hairColor: appearance.hairColor, wearsHat: appearance.wearsHat, hasBackpack: appearance.hasBackpack, hasPet: appearance.hasPet };
    // 保存外觀以供玩家之後建立角色時套用。
    remoteAppearances.set(playerId, safeAppearance);
    // 查詢目前已建立的遠端角色。
    const remote = remoteTravelers.get(playerId);
    // 尚未建立的遠端玩家會在收到 roster 時使用此資料。
    if (!remote) return;
    // 保存遠端玩家目前座標以重建角色後還原。
    const position = remote.traveler.group.position.clone();
    // 保存遠端玩家目前面向以重建角色後還原。
    const facing = remote.traveler.group.rotation.y;
    // 釋放遠端玩家原有角色資源。
    disposeTraveler(remote.traveler);
    // 依照最新外觀重新建立遠端玩家角色。
    remote.traveler = addTraveler(false, safeAppearance);
    // 還原遠端玩家位置。
    remote.traveler.group.position.copy(position);
    // 還原遠端玩家面向。
    remote.traveler.group.rotation.y = facing;
  // 結束遠端玩家外觀更新函式。
  };
  // 建立玩家目前的移動目標。
  const playerTarget = new THREE.Vector3(-9, 0.65, -2.8);
  // 記錄玩家是否正在移動。
  let playerIsMoving = false;
  // 保存玩家前往不同平台時依序經過的路徑點。
  const playerWaypoints = [];
  // 記錄玩家目前要前往的路徑點索引。
  let playerWaypointIndex = 0;
  // 判斷指定座標是否位於某一座平台上。
  const getPlatformIndexAt = (x, z) => {
    // 尋找包含該座標的平台行走區域。
    const region = walkableRegions.find((entry) => entry.kind === "platform" && Math.abs(x - entry.x) <= entry.halfWidth && Math.abs(z - entry.z) <= entry.halfDepth);
    // 回傳平台編號或表示不在平台上的空值。
    return region ? region.platformIndex : null;
  // 結束平台位置查詢函式。
  };
  // 判斷座標是否位於旋轉後的橋面矩形內。
  const isPointInsideBridge = (x, z, region) => {
    // 計算相對於橋面中心的世界座標差。
    const worldX = x - region.x;
    // 計算相對於橋面中心的世界深度差。
    const worldZ = z - region.z;
    // 將座標轉換到旋轉後橋面的局部 X 軸。
    const localX = Math.cos(region.angle) * worldX - Math.sin(region.angle) * worldZ;
    // 將座標轉換到旋轉後橋面的局部 Z 軸。
    const localZ = Math.sin(region.angle) * worldX + Math.cos(region.angle) * worldZ;
    // 檢查座標是否位於橋面行走範圍內。
    return Math.abs(localX) <= region.halfWidth && Math.abs(localZ) <= region.halfDepth;
  // 結束橋面範圍判斷函式。
  };
  // 判斷角色中心是否仍位於平台或橋面的安全範圍內。
  const isWalkableAt = (x, z) => {
    // 檢查各平台與橋面的可行走範圍。
    return walkableRegions.some((region) => {
      // 直接檢查軸對齊的平台邊界。
      if (region.kind === "platform") return Math.abs(x - region.x) <= region.halfWidth && Math.abs(z - region.z) <= region.halfDepth;
      // 檢查座標是否落在橋面安全區域。
      return isPointInsideBridge(x, z, region);
    // 結束所有可行走區域檢查。
    });
  // 結束可行走區域判斷函式。
  };
  // 判斷角色中心是否與樹木、長椅或路燈碰撞。
  const getCollidingObstacle = (x, z) => {
    // 搜尋距離小於角色與障礙物半徑總和的物件。
    return obstacleCircles.find((obstacle) => Math.hypot(x - obstacle.x, z - obstacle.z) < obstacle.radius + playerRadius);
  // 結束障礙物碰撞查詢函式。
  };
  // 檢查指定座標是否可以讓玩家安全站立。
  const canOccupy = (x, z) => {
    // 玩家只能站在平台或橋面上。
    return isWalkableAt(x, z) && !getCollidingObstacle(x, z);
  // 結束安全位置檢查函式。
  };
  // 將點擊目標吸附到附近最近的安全行走位置。
  const findSafeDestination = (x, z) => {
    // 點擊位置本身安全時直接回傳。
    if (canOccupy(x, z)) return { x: x, z: z };
    // 由近到遠搜尋點擊座標周圍的可行走位置。
    for (let radius = 0.2; radius <= 2; radius += 0.2) {
      // 以八個方向檢查同一距離的候選點。
      for (let direction = 0; direction < 8; direction += 1) {
        // 計算目前候選方向的角度。
        const angle = direction * Math.PI / 4;
        // 計算候選點的水平位置。
        const candidateX = x + Math.cos(angle) * radius;
        // 計算候選點的深度位置。
        const candidateZ = z + Math.sin(angle) * radius;
        // 回傳第一個可安全站立的位置。
        if (canOccupy(candidateX, candidateZ)) return { x: candidateX, z: candidateZ };
      // 結束同一半徑的方向搜尋。
      }
    // 結束不同半徑的安全位置搜尋。
    }
    // 找不到附近安全位置時回傳空值。
    return null;
  // 結束目標位置吸附函式。
  };
  // 檢查兩個座標之間的整段路線是否都能安全通行。
  const isSegmentWalkable = (start, end) => {
    // 計算兩點之間需要檢查的取樣次數。
    const sampleCount = Math.max(1, Math.ceil(Math.hypot(end.x - start.x, end.z - start.z) / 0.2));
    // 由起點至終點逐段檢查可行走區域與障礙物。
    for (let sampleIndex = 0; sampleIndex <= sampleCount; sampleIndex += 1) {
      // 計算目前取樣點沿路線的比例。
      const progress = sampleIndex / sampleCount;
      // 計算目前取樣點的水平座標。
      const sampleX = start.x + (end.x - start.x) * progress;
      // 計算目前取樣點的深度座標。
      const sampleZ = start.z + (end.z - start.z) * progress;
      // 路線任何一點不安全時拒絕此路段。
      if (!canOccupy(sampleX, sampleZ)) return false;
    // 結束路線取樣檢查。
    }
    // 所有取樣點皆安全時允許通行。
    return true;
  // 結束路線安全檢查函式。
  };
  // 使用障礙物周圍的安全點規劃一段不穿越障礙的路徑。
  const findObstacleAvoidingPath = (start, end) => {
    // 兩點之間沒有障礙時直接使用終點。
    if (isSegmentWalkable(start, end)) return [{ x: end.x, z: end.z }];
    // 建立路徑搜尋節點並先放入起點與終點。
    const nodes = [{ x: start.x, z: start.z }, { x: end.x, z: end.z }];
    // 以十六個候選角度建立障礙物周圍的安全節點。
    obstacleCircles.forEach((obstacle) => {
      // 將候選點放在玩家與障礙物碰撞半徑之外。
      const clearance = obstacle.radius + playerRadius + 0.1;
      // 逐一檢查障礙物外圍的候選方向。
      for (let direction = 0; direction < 16; direction += 1) {
        // 計算目前候選方向的角度。
        const angle = direction * Math.PI / 8;
        // 計算候選節點的水平座標。
        const candidateX = obstacle.x + Math.cos(angle) * clearance;
        // 計算候選節點的深度座標。
        const candidateZ = obstacle.z + Math.sin(angle) * clearance;
        // 忽略不可行走或已經存在的候選節點。
        if (!canOccupy(candidateX, candidateZ) || nodes.some((node) => Math.hypot(node.x - candidateX, node.z - candidateZ) < 0.08)) continue;
        // 保存可用的障礙物外圍節點。
        nodes.push({ x: candidateX, z: candidateZ });
      // 結束障礙物候選方向檢查。
      }
    // 結束所有障礙物路徑節點建立。
    });
    // 初始化每個節點到起點的最短距離。
    const distances = nodes.map(() => Infinity);
    // 初始化每個節點的前一個路徑節點索引。
    const previousNodes = nodes.map(() => -1);
    // 記錄已經完成最短路徑檢查的節點。
    const visitedNodes = nodes.map(() => false);
    // 設定起點到自身的距離為零。
    distances[0] = 0;
    // 使用 Dijkstra 搜尋成本最低的安全路徑。
    for (let searchIndex = 0; searchIndex < nodes.length; searchIndex += 1) {
      // 初始化目前最近且尚未檢查的節點索引。
      let nearestIndex = -1;
      // 搜尋距起點最近的未檢查節點。
      for (let nodeIndex = 0; nodeIndex < nodes.length; nodeIndex += 1) {
        // 略過已完成或目前無法抵達的節點。
        if (visitedNodes[nodeIndex] || !Number.isFinite(distances[nodeIndex])) continue;
        // 保存距起點最近的候選節點。
        if (nearestIndex < 0 || distances[nodeIndex] < distances[nearestIndex]) nearestIndex = nodeIndex;
      // 結束最近節點搜尋。
      }
      // 沒有其他可抵達節點時結束搜尋。
      if (nearestIndex < 0) break;
      // 找到終點時不再繼續搜尋。
      if (nearestIndex === 1) break;
      // 標記目前節點已完成檢查。
      visitedNodes[nearestIndex] = true;
      // 檢查目前節點至其他尚未完成節點的安全連線。
      for (let neighborIndex = 1; neighborIndex < nodes.length; neighborIndex += 1) {
        // 略過自身以及已完成檢查的節點。
        if (neighborIndex === nearestIndex || visitedNodes[neighborIndex]) continue;
        // 取得目前搜尋節點的位置。
        const currentNode = nodes[nearestIndex];
        // 取得準備連線的候選節點位置。
        const neighborNode = nodes[neighborIndex];
        // 略過穿越障礙物或不可行走區域的連線。
        if (!isSegmentWalkable(currentNode, neighborNode)) continue;
        // 計算經由目前節點抵達候選點的路徑長度。
        const proposedDistance = distances[nearestIndex] + Math.hypot(neighborNode.x - currentNode.x, neighborNode.z - currentNode.z);
        // 發現較短路徑時更新距離與路徑前置節點。
        if (proposedDistance < distances[neighborIndex]) {
          // 保存目前找到的最短路徑距離。
          distances[neighborIndex] = proposedDistance;
          // 記錄抵達候選點前的節點索引。
          previousNodes[neighborIndex] = nearestIndex;
        // 結束較短路徑更新判斷。
        }
      // 結束鄰近路徑節點檢查。
      }
    // 結束安全路徑搜尋。
    }
    // 終點不可抵達時回傳空值。
    if (previousNodes[1] < 0) return null;
    // 從終點向前追蹤以重建安全路徑。
    const reversedPath = [];
    // 從終點索引開始回溯前置節點。
    let pathIndex = 1;
    // 直到回到起點前持續收集路徑節點。
    while (pathIndex > 0) {
      // 保存目前節點作為路徑中的下一個停靠點。
      reversedPath.push({ x: nodes[pathIndex].x, z: nodes[pathIndex].z });
      // 移至目前節點的前置節點。
      pathIndex = previousNodes[pathIndex];
    // 結束路徑前置節點回溯。
    }
    // 反轉路徑順序使其由起點依序通往終點。
    return reversedPath.reverse();
  // 結束障礙物路徑規劃函式。
  };
  // 嘗試移動玩家並在障礙物或平台邊緣沿切線滑行。
  const movePlayerWithCollision = (deltaX, deltaZ) => {
    // 記錄玩家目前的水平座標。
    let startX = player.group.position.x;
    // 記錄玩家目前的深度座標。
    let startZ = player.group.position.z;
    // 修正角色剛進入碰撞半徑時無法繼續移動的狀態。
    for (let overlapIndex = 0; overlapIndex < obstacleCircles.length; overlapIndex += 1) {
      // 找出玩家目前重疊的第一個障礙物。
      const overlap = getCollidingObstacle(startX, startZ);
      // 角色未與障礙物重疊時結束位置修正。
      if (!overlap) break;
      // 計算由障礙物中心指向玩家的方向。
      let normalX = startX - overlap.x;
      // 計算障礙物到玩家的深度方向。
      let normalZ = startZ - overlap.z;
      // 計算目前重疊方向的長度。
      const normalLength = Math.hypot(normalX, normalZ);
      // 角色恰好位於障礙物中心時改用移動反方向作為推出方向。
      if (normalLength < 0.001) {
        // 以水平移動反方向設定推出向量。
        normalX = -deltaX;
        // 以深度移動反方向設定推出向量。
        normalZ = -deltaZ;
        // 玩家靜止且位於障礙物中心時使用固定水平方向。
        if (Math.hypot(normalX, normalZ) < 0.001) normalX = 1;
      // 結束中心點推出方向判斷。
      }
      // 計算推出方向的正規化長度。
      const safeNormalLength = Math.max(0.001, Math.hypot(normalX, normalZ));
      // 計算離開障礙物碰撞半徑所需的距離。
      const pushDistance = overlap.radius + playerRadius + 0.015 - normalLength;
      // 計算推出障礙物後的水平座標。
      const recoveredX = startX + normalX / safeNormalLength * pushDistance;
      // 計算推出障礙物後的深度座標。
      const recoveredZ = startZ + normalZ / safeNormalLength * pushDistance;
      // 只在仍處於平台或橋面時修正重疊位置。
      if (!isWalkableAt(recoveredX, recoveredZ)) break;
      // 將玩家水平位置移出障礙物。
      player.group.position.x = recoveredX;
      // 將玩家深度位置移出障礙物。
      player.group.position.z = recoveredZ;
      // 使用修正後的位置作為本影格移動起點。
      startX = recoveredX;
      // 使用修正後的深度作為本影格移動起點。
      startZ = recoveredZ;
    // 結束所有起始碰撞修正。
    }
    // 計算完整移動後的水平座標。
    const fullX = startX + deltaX;
    // 計算完整移動後的深度座標。
    const fullZ = startZ + deltaZ;
    // 完整移動可行時直接套用。
    if (canOccupy(fullX, fullZ)) {
      // 更新玩家水平座標。
      player.group.position.x = fullX;
      // 更新玩家深度座標。
      player.group.position.z = fullZ;
      // 回報玩家成功移動。
      return true;
    // 結束完整移動可行判斷。
    }
    // 取得完整移動方向上的碰撞物件。
    const obstacle = getCollidingObstacle(fullX, fullZ);
    // 有障礙物時先嘗試沿著障礙物切線滑行。
    if (obstacle) {
      // 計算接觸點由障礙物中心指向玩家的方向。
      let normalX = fullX - obstacle.x;
      // 計算接觸點的深度方向。
      let normalZ = fullZ - obstacle.z;
      // 計算接觸方向長度。
      const normalLength = Math.hypot(normalX, normalZ);
      // 若接觸點在障礙物中心則改用玩家目前位置計算方向。
      if (normalLength < 0.001) {
        // 取得玩家目前位置相對障礙物的 X 方向。
        normalX = startX - obstacle.x;
        // 取得玩家目前位置相對障礙物的 Z 方向。
        normalZ = startZ - obstacle.z;
      // 結束接觸方向修正判斷。
      }
      // 計算法線向量長度供正規化使用。
      const safeNormalLength = Math.max(0.001, Math.hypot(normalX, normalZ));
      // 將 X 方向法線正規化。
      normalX /= safeNormalLength;
      // 將 Z 方向法線正規化。
      normalZ /= safeNormalLength;
      // 計算移動向量沿碰撞法線的分量。
      const normalMovement = deltaX * normalX + deltaZ * normalZ;
      // 移除朝向障礙物的分量以得到切線移動。
      const slideX = deltaX - normalMovement * normalX;
      // 計算沿障礙物表面的深度移動量。
      const slideZ = deltaZ - normalMovement * normalZ;
      // 驗證沿障礙物滑動後的位置。
      if (Math.hypot(slideX, slideZ) > 0.001 && canOccupy(startX + slideX, startZ + slideZ)) {
        // 套用沿障礙物邊緣滑行後的 X 座標。
        player.group.position.x = startX + slideX;
        // 套用沿障礙物邊緣滑行後的 Z 座標。
        player.group.position.z = startZ + slideZ;
        // 回報已沿著障礙物滑動。
        return true;
      // 結束障礙物切線滑動判斷。
      }
    // 結束障礙物碰撞處理。
    }
    // 保留完整移動距離供單軸滑行時使用。
    const axisDistance = Math.hypot(deltaX, deltaZ);
    // 計算水平軸上的完整滑行距離。
    const horizontalAxisMove = Math.sign(deltaX) * axisDistance;
    // 計算深度軸上的完整滑行距離。
    const verticalAxisMove = Math.sign(deltaZ) * axisDistance;
    // 優先沿原方向滑行，受多個障礙夾住時再嘗試反向脫離。
    const axisMoves = Math.abs(deltaX) >= Math.abs(deltaZ) ? [[horizontalAxisMove, 0], [0, verticalAxisMove], [-horizontalAxisMove, 0], [0, -verticalAxisMove]] : [[0, verticalAxisMove], [horizontalAxisMove, 0], [0, -verticalAxisMove], [-horizontalAxisMove, 0]];
    // 逐一測試 X 軸或 Z 軸移動以沿牆滑行。
    for (let index = 0; index < axisMoves.length; index += 1) {
      // 計算單軸移動後的水平座標。
      const axisX = startX + axisMoves[index][0];
      // 計算單軸移動後的深度座標。
      const axisZ = startZ + axisMoves[index][1];
      // 單軸方向可通行時套用該方向。
      if (canOccupy(axisX, axisZ)) {
        // 更新玩家水平座標。
        player.group.position.x = axisX;
        // 更新玩家深度座標。
        player.group.position.z = axisZ;
        // 回報玩家已沿著邊緣滑動。
        return true;
      // 結束單軸通行判斷。
      }
    // 結束單軸滑動嘗試。
    }
    // 兩個方向皆不可通行時保持玩家原位。
    return false;
  // 結束玩家碰撞移動函式。
  };
  // 建立前往平台或橋面目標點的安全行走路徑。
  const setPlayerDestination = (targetX, targetZ, targetData) => {
    // 將要求位置調整為平台或橋面上的安全位置。
    const destination = findSafeDestination(targetX, targetZ);
    // 附近沒有安全位置時不啟動移動。
    if (!destination) return;
    // 清除先前尚未走完的路徑。
    playerWaypoints.length = 0;
    // 將路徑點索引重設到起點。
    playerWaypointIndex = 0;
    // 查詢玩家目前所在的平台。
    const currentPlatform = getPlatformIndexAt(player.group.position.x, player.group.position.z);
    // 取得目標平台編號或空值。
    const targetPlatform = targetData && Number.isInteger(targetData.platformIndex) ? targetData.platformIndex : null;
    // 需要跨平台時尋找連接兩平台的橋梁。
    if (currentPlatform !== null && targetPlatform !== null && currentPlatform !== targetPlatform) {
      // 尋找連接玩家目前平台與目標平台的橋梁。
      const link = bridgeLinks.find((entry) => (entry.startPlatformIndex === currentPlatform && entry.endPlatformIndex === targetPlatform) || (entry.endPlatformIndex === currentPlatform && entry.startPlatformIndex === targetPlatform));
      // 找到橋梁時將橋面兩端加入移動路徑。
      if (link) {
        // 依玩家所在端選擇橋梁入口點。
        const entryPoint = link.startPlatformIndex === currentPlatform ? link.start : link.end;
        // 依目標平台選擇橋梁出口點。
        const exitPoint = link.startPlatformIndex === currentPlatform ? link.end : link.start;
        // 將玩家路徑加入橋梁入口。
        playerWaypoints.push({ x: entryPoint[0], z: entryPoint[1] });
        // 將玩家路徑加入橋梁出口。
        playerWaypoints.push({ x: exitPoint[0], z: exitPoint[1] });
      // 結束橋梁連接判斷。
      }
    // 結束跨平台路徑判斷。
    }
    // 玩家位於橋面時，先走向靠近目標平台的橋端。
    if (currentPlatform === null && targetPlatform !== null) {
      // 尋找目前玩家所在的橋面區域。
      const currentBridge = walkableRegions.find((region) => region.kind === "bridge" && isPointInsideBridge(player.group.position.x, player.group.position.z, region));
      // 取得目前橋面的兩端連接資料。
      const link = currentBridge ? bridgeLinks[currentBridge.bridgeIndex] : null;
      // 目標在橋梁起點平台時走向起點。
      if (link && targetPlatform === link.startPlatformIndex) playerWaypoints.push({ x: link.start[0], z: link.start[1] });
      // 目標在橋梁終點平台時走向終點。
      if (link && targetPlatform === link.endPlatformIndex) playerWaypoints.push({ x: link.end[0], z: link.end[1] });
    // 結束橋面到平台路徑判斷。
    }
    // 目標位於橋面且玩家在橋梁相連平台時先走到橋梁入口。
    if (targetData && Number.isInteger(targetData.bridgeIndex)) {
      // 取得目標橋梁連接資料。
      const link = bridgeLinks[targetData.bridgeIndex];
      // 玩家位於橋梁起點平台時加入橋梁起點入口。
      if (link && currentPlatform === link.startPlatformIndex) playerWaypoints.push({ x: link.start[0], z: link.start[1] });
      // 玩家位於橋梁終點平台時加入橋梁終點入口。
      if (link && currentPlatform === link.endPlatformIndex) playerWaypoints.push({ x: link.end[0], z: link.end[1] });
    // 結束橋面目標處理。
    }
    // 將吸附後的最終目標位置加入移動路徑。
    playerWaypoints.push({ x: destination.x, z: destination.z });
    // 保存平台與橋梁的原始路徑點以展開障礙物繞行路線。
    const requestedWaypoints = playerWaypoints.slice();
    // 清除原始路徑點以改存安全繞行節點。
    playerWaypoints.length = 0;
    // 從玩家目前位置開始規劃各段安全路徑。
    let routeStart = { x: player.group.position.x, z: player.group.position.z };
    // 依序規劃通往橋梁入口、出口與最終目標的路徑。
    for (let routeIndex = 0; routeIndex < requestedWaypoints.length; routeIndex += 1) {
      // 取得目前路徑段的目標點。
      const routeEnd = requestedWaypoints[routeIndex];
      // 計算避開障礙物的安全路徑。
      const safePath = findObstacleAvoidingPath(routeStart, routeEnd);
      // 無法規劃安全路線時停止此次自動移動。
      if (!safePath) {
        // 將玩家設定為靜止狀態。
        playerIsMoving = false;
        // 結束此次無法規劃的目標處理。
        return;
      // 結束安全路線可用性檢查。
      }
      // 將目前路段的安全節點加入玩家移動路徑。
      safePath.forEach((point) => playerWaypoints.push(point));
      // 將目前路段終點作為下一段路徑起點。
      routeStart = routeEnd;
    // 結束各段安全路徑規劃。
    }
    // 設定目前要前往的第一個路徑點。
    playerTarget.set(playerWaypoints[0].x, 0.65, playerWaypoints[0].z);
    // 只有目標與角色目前位置有距離時才開始移動。
    playerIsMoving = Math.hypot(player.group.position.x - playerTarget.x, player.group.position.z - playerTarget.z) > 0.15;
  // 結束玩家路徑建立函式。
  };
  // 取得顯示於玩家上方的暱稱標籤。
  const playerNameTag = document.getElementById("player-name-tag");
  // 取得玩家暱稱輸入欄位。
  const playerNicknameInput = document.getElementById("player-nickname");
  // 從設定面板讀取外觀並重建玩家角色。
  const applyPlayerAppearance = () => {
    // 儲存玩家目前位置以避免套用造型後重設位置。
    const currentPosition = player.group.position.clone();
    // 儲存玩家目前面向。
    const currentRotation = player.group.rotation.y;
    // 讀取暱稱並移除前後空白。
    const nickname = playerNicknameInput.value.trim() || "玩家";
    // 將空白暱稱修正為可見預設文字。
    playerNicknameInput.value = nickname;
    // 從面板欄位讀取玩家外觀設定。
    playerAppearance = {
      shirtColor: document.getElementById("player-shirt-color").value,
      hairColor: document.getElementById("player-hair-color").value,
      wearsHat: document.getElementById("player-hat").checked,
      hasBackpack: document.getElementById("player-backpack").checked,
      hasPet: document.getElementById("player-pet").checked
    };
    // 從場景移除舊玩家角色。
    scene.remove(player.group);
    // 釋放舊角色的幾何與材質資源。
    player.group.traverse((object) => {
      // 只處理具有幾何與材質的網格。
      if (object.isMesh) {
        // 釋放角色網格的幾何資料。
        object.geometry.dispose();
        // 釋放角色網格使用的材質。
        if (Array.isArray(object.material)) object.material.forEach((entry) => entry.dispose());
        // 釋放單一材質。
        else object.material.dispose();
      // 結束網格資源釋放判斷。
      }
    // 結束舊角色資源巡訪。
    });
    // 依照最新設定建立玩家角色。
    player = addTraveler(false, playerAppearance);
    // 還原玩家位置。
    player.group.position.copy(currentPosition);
    // 還原玩家面向。
    player.group.rotation.y = currentRotation;
    // 更新玩家頭頂暱稱。
    playerNameTag.textContent = nickname;
  // 結束玩家外觀套用函式。
  };
  // 按下套用按鈕時更新玩家角色外觀。
  document.getElementById("apply-player-settings").addEventListener("click", applyPlayerAppearance);
  // 按下 Enter 時也套用新的玩家暱稱。
  playerNicknameInput.addEventListener("keydown", (event) => {
    // 只在 Enter 鍵時套用設定。
    if (event.key === "Enter") applyPlayerAppearance();
  // 結束暱稱欄位按鍵監聽。
  });
  // 建立投射器以將滑鼠點擊位置轉換為場景座標。
  const playerRaycaster = new THREE.Raycaster();
  // 建立供投射器使用的正規化滑鼠座標。
  const playerPointer = new THREE.Vector2();
  // 將畫布點擊位置轉換為玩家可抵達的目標點。
  const setPlayerTargetFromPointer = (clientX, clientY) => {
    // 取得 WebGL 畫布在視窗中的位置與尺寸。
    const bounds = renderer.domElement.getBoundingClientRect();
    // 將滑鼠水平座標轉換為正規化設備座標。
    playerPointer.x = ((clientX - bounds.left) / bounds.width) * 2 - 1;
    // 將滑鼠垂直座標轉換為正規化設備座標。
    playerPointer.y = -((clientY - bounds.top) / bounds.height) * 2 + 1;
    // 從目前攝影機建立滑鼠射線。
    playerRaycaster.setFromCamera(playerPointer, camera);
    // 只偵測平台草地與橋面。
    const hits = playerRaycaster.intersectObjects(walkableMeshes, false);
    // 點擊在可行走區域以外時保持玩家位置不變。
    if (hits.length === 0) return;
    // 依照命中的平台或橋面建立安全移動路徑。
    setPlayerDestination(hits[0].point.x, hits[0].point.z, hits[0].object.userData);
  // 結束玩家目標位置設定函式。
  };
  // 將集章地點轉換為 p5.js 畫布上的標籤座標。
  const getStampOverlayState = () => {
    // 取得角色設定面板的螢幕範圍以避免標籤被遮住。
    const panelBounds = document.getElementById("player-panel").getBoundingClientRect();
    // 設定標籤發生重疊時可嘗試的螢幕位移。
    const labelOffsets = [[0, 0], [-100, -44], [-100, 44], [100, -44], [100, 44], [0, -52], [0, 52], [-160, 0], [160, 0], [-80, -70], [-80, 70], [-200, -60], [200, -60]];
    // 保存已安排的標籤位置以避免標籤彼此重疊。
    const placedLabels = [];
    // 將每個地點轉成畫面座標並回傳顯示資料。
    const spots = stampSpots.map((spot, index) => {
      // 建立位於集章圈上方的標籤錨點。
      const labelPosition = new THREE.Vector3(spot.x, 2.15, spot.z);
      // 將標籤錨點投影至攝影機畫面。
      labelPosition.project(camera);
      // 判斷標籤是否落在攝影機視野內。
      const visible = labelPosition.z > -1 && labelPosition.z < 1 && Math.abs(labelPosition.x) <= 1 && Math.abs(labelPosition.y) <= 1;
      // 取得標籤原始的畫面水平位置。
      let screenX = (labelPosition.x + 1) * window.innerWidth / 2;
      // 取得標籤原始的畫面垂直位置。
      let screenY = (1 - labelPosition.y) * window.innerHeight / 2;
      // 逐一尋找不與面板或其他標籤衝突的位置。
      if (visible) {
        // 依照候選位移調整標籤位置。
        for (let offsetIndex = 0; offsetIndex < labelOffsets.length; offsetIndex += 1) {
          // 計算候選標籤水平座標。
          const candidateX = screenX + labelOffsets[offsetIndex][0];
          // 計算候選標籤垂直座標。
          const candidateY = screenY + labelOffsets[offsetIndex][1];
          // 判斷候選位置是否落在玩家設定面板之下。
          const overlapsPanel = candidateX + 74 > panelBounds.left && candidateX - 74 < panelBounds.right && candidateY + 17 > panelBounds.top && candidateY - 17 < panelBounds.bottom;
          // 判斷候選位置是否與已排好的標籤重疊。
          const overlapsLabel = placedLabels.some((placed) => Math.abs(candidateX - placed.x) < 148 && Math.abs(candidateY - placed.y) < 34);
          // 接受不被面板遮住且不與其他標籤重疊的位置。
          if (!overlapsPanel && !overlapsLabel && candidateX >= 74 && candidateX <= window.innerWidth - 74 && candidateY >= 20 && candidateY <= window.innerHeight - 20) {
            // 保存候選標籤水平位置。
            screenX = candidateX;
            // 保存候選標籤垂直位置。
            screenY = candidateY;
            // 找到可用位置後結束候選搜尋。
            break;
          // 結束候選位置接受判斷。
          }
        // 結束標籤位置候選搜尋。
        }
        // 保存此標籤位置供後續標籤避開。
        placedLabels.push({ x: screenX, y: screenY });
      // 結束標籤可視狀態判斷。
      }
      // 回傳編號、題目、選項、答題狀態與畫面座標。
      return { index: index, number: spot.number, name: spot.name, question: spot.question, options: spot.options, feedback: spot.feedback, x: screenX, y: screenY, stamped: spot.stamped, visible: visible };
    // 結束集章標籤座標轉換。
    });
    // 計算已完成的集章數量。
    const completedCount = stampSpots.filter((spot) => spot.stamped).length;
    // 計算第一次作答就答對的題數。
    const firstTryCount = stampSpots.filter((spot) => spot.firstTryCorrect).length;
    // 取得目前選取的集章地點資料。
    const selected = selectedStampIndex >= 0 ? spots[selectedStampIndex] : null;
    // 取得目前可作答或剛答對的題目。
    const quiz = completedCount < stampSpots.length && activeQuizIndex >= 0 ? spots[activeQuizIndex] : null;
    // 回傳題目、答題進度與地點資料供 p5.js 繪製。
    return { spots: spots, completedCount: completedCount, firstTryCount: firstTryCount, totalCount: stampSpots.length, selected: selected, quiz: quiz, complete: completedCount === stampSpots.length };
  // 結束集章顯示狀態函式。
  };
  // 檢查玩家提交的選項並更新答題與集章狀態。
  const submitQuizAnswer = (optionIndex) => {
    // 取得目前作用中的題目地點。
    const spot = activeQuizIndex >= 0 ? stampSpots[activeQuizIndex] : null;
    // 忽略未抵達題目、已完成題目或無效選項。
    if (!spot || spot.stamped || !Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= spot.options.length) return false;
    // 記錄此題是否為第一次作答。
    const firstAttempt = !spot.attempted;
    // 記錄本次題目已作答。
    spot.attempted = true;
    // 記錄本次答題結果以顯示勾號或叉號。
    spot.feedback = optionIndex === spot.answerIndex ? "correct" : "wrong";
    // 答對時完成集章並將空心圓環改為實心橘色圓。
    if (spot.feedback === "correct") {
      // 設定目前地點已答對。
      spot.stamped = true;
      // 保存本題是否第一次作答就答對。
      spot.firstTryCorrect = firstAttempt;
      // 釋放原本空心圓環使用的幾何資料。
      spot.ring.geometry.dispose();
      // 以實心圓盤取代空心圓環。
      spot.ring.geometry = new THREE.CircleGeometry(0.78, 32);
      // 將完成標記保持為橘色。
      spot.ring.material.color.setHex(0xff982f);
      // 答對後關閉題目讓玩家繼續前往其他地點。
      activeQuizIndex = -1;
    // 結束答對後更新地面標記。
    }
    // 回報答題結果與伺服器所需的進度數據。
    return { correct: spot.feedback === "correct", firstTry: spot.firstTryCorrect, number: spot.number, name: spot.name, completedCount: stampSpots.filter((entry) => entry.stamped).length, firstTryCount: stampSpots.filter((entry) => entry.firstTryCorrect).length };
  // 結束選項答案提交函式。
  };
  // 判斷點擊位置是否落在 p5.js 繪製的集章膠囊標籤上。
  const selectStampLabelAt = (pointerX, pointerY) => {
    // 取得最新的集章標籤螢幕座標。
    const overlayState = getStampOverlayState();
    // 尋找點擊範圍內且目前可見的地點標籤。
    const selected = overlayState.spots.find((spot) => spot.visible && Math.abs(pointerX - spot.x) <= 74 && Math.abs(pointerY - spot.y) <= 18);
    // 點擊在標籤以外時回報未選取。
    if (!selected) return false;
    // 記錄目前選取的集章地點。
    selectedStampIndex = selected.index;
    // 清除先前作用中的題目直到玩家抵達新地點。
    activeQuizIndex = -1;
    // 建立經過橋梁前往集章地點的路徑。
    setPlayerDestination(stampSpots[selected.index].x, stampSpots[selected.index].z, { platformIndex: stampSpots[selected.index].platformIndex });
    // 回報已成功選取集章標籤。
    return true;
  // 結束集章標籤選取函式。
  };
  // 設定攝影機環繞場景的觀察中心。
  const cameraTarget = new THREE.Vector3(0, 0, -5);
  // 設定攝影機與觀察中心的初始距離。
  const baseCameraDistance = Math.sqrt(30 * 30 + 34 * 34 + 38 * 38);
  // 設定攝影機初始水平旋轉角度。
  let cameraAzimuth = Math.atan2(30, 38);
  // 設定攝影機初始俯視角度並限制於 15 到 50 度。
  let cameraElevation = THREE.MathUtils.clamp(Math.atan2(34, Math.sqrt(30 * 30 + 38 * 38)), THREE.MathUtils.degToRad(15), THREE.MathUtils.degToRad(50));
  // 設定攝影機縮放比例。
  let cameraZoom = 1;
  // 記錄目前是否正在按住左鍵拖曳。
  let isDraggingCamera = false;
  // 記錄上一個滑鼠位置以計算拖曳距離。
  let previousPointerPosition = { x: 0, y: 0 };
  // 記錄按下滑鼠時的位置以區分點擊與拖曳。
  let pointerStartPosition = { x: 0, y: 0 };
  // 記錄此次操作是否已超過攝影機拖曳門檻。
  let pointerMovedDuringDrag = false;
  // 取得 Three.js 畫布作為攝影機互動目標。
  const cameraCanvas = renderer.domElement;
  // 設定畫布使用觸控板友善的拖曳手勢。
  cameraCanvas.style.touchAction = "none";
  // 顯示可拖曳的滑鼠游標提示。
  cameraCanvas.style.cursor = "grab";
  // 依照目前角度與縮放更新攝影機位置。
  const updateCamera = () => {
    // 計算水平面上的攝影機距離。
    const horizontalDistance = baseCameraDistance * cameraZoom * Math.cos(cameraElevation);
    // 設定攝影機相對觀察中心的 X 座標。
    camera.position.x = cameraTarget.x + horizontalDistance * Math.sin(cameraAzimuth);
    // 設定攝影機相對觀察中心的高度。
    camera.position.y = cameraTarget.y + baseCameraDistance * cameraZoom * Math.sin(cameraElevation);
    // 設定攝影機相對觀察中心的 Z 座標。
    camera.position.z = cameraTarget.z + horizontalDistance * Math.cos(cameraAzimuth);
    // 讓攝影機持續看向場景中央。
    camera.lookAt(cameraTarget);
  // 結束攝影機位置更新函式。
  };
  // 設定滑鼠按下時的攝影機拖曳起始狀態。
  const beginPointerInteraction = (pointerX, pointerY) => {
    // 標記攝影機正在被拖曳。
    isDraggingCamera = true;
    // 記錄拖曳起始位置。
    previousPointerPosition = { x: pointerX, y: pointerY };
    // 儲存起始位置供點擊與拖曳判斷。
    pointerStartPosition = { x: pointerX, y: pointerY };
    // 重設本次操作的拖曳判定。
    pointerMovedDuringDrag = false;
    // 將游標改為拖曳中狀態。
    cameraCanvas.style.cursor = "grabbing";
  // 結束互動起始函式。
  };
  // 依照滑鼠移動更新攝影機方位與俯視角。
  const movePointerInteraction = (pointerX, pointerY) => {
    // 未按住左鍵時不改變攝影機角度。
    if (!isDraggingCamera) return;
    // 計算目前指標與上一個位置的水平差距。
    const deltaX = pointerX - previousPointerPosition.x;
    // 計算目前指標與上一個位置的垂直差距。
    const deltaY = pointerY - previousPointerPosition.y;
    // 當滑鼠移動超過五像素時將操作視為攝影機拖曳。
    if (Math.hypot(pointerX - pointerStartPosition.x, pointerY - pointerStartPosition.y) > 5) pointerMovedDuringDrag = true;
    // 依照水平拖曳距離旋轉攝影機方位。
    cameraAzimuth -= deltaX * 0.006;
    // 依照垂直拖曳距離調整俯視角，向下拖曳會降低視角。
    cameraElevation = THREE.MathUtils.clamp(cameraElevation - deltaY * 0.006, THREE.MathUtils.degToRad(15), THREE.MathUtils.degToRad(50));
    // 保存本次指標位置供下次拖曳更新。
    previousPointerPosition = { x: pointerX, y: pointerY };
    // 套用新的攝影機位置與朝向。
    updateCamera();
  // 結束互動移動函式。
  };
  // 完成點擊或拖曳並依操作類型移動玩家或旋轉攝影機。
  const finishPointerInteraction = (pointerX, pointerY, suppressClick) => {
    // 未開始互動時不處理放開事件。
    if (!isDraggingCamera) return;
    // 點擊標籤可直接選擇集章地點，其他點擊則走向地圖座標。
    if (!pointerMovedDuringDrag && !suppressClick && !selectStampLabelAt(pointerX, pointerY)) {
      // 清除先前選取的集章地點說明。
      selectedStampIndex = -1;
      // 關閉先前作用中的答題面板。
      activeQuizIndex = -1;
      // 設定玩家前往點擊的可行走位置。
      setPlayerTargetFromPointer(pointerX, pointerY);
    // 結束點擊移動判斷。
    }
    // 清除攝影機拖曳狀態。
    isDraggingCamera = false;
    // 將游標恢復為可拖曳狀態。
    cameraCanvas.style.cursor = "grab";
  // 結束互動完成函式。
  };
  // 取消目前的攝影機拖曳操作。
  const cancelPointerInteraction = () => {
    // 清除攝影機拖曳狀態。
    isDraggingCamera = false;
    // 將游標恢復為可拖曳狀態。
    cameraCanvas.style.cursor = "grab";
  // 結束互動取消函式。
  };
  // 左鍵按下時開始攝影機拖曳或標籤點選操作。
  cameraCanvas.addEventListener("pointerdown", (event) => {
    // 僅接受滑鼠左鍵或觸控指標操作。
    if (event.pointerType === "mouse" && event.button !== 0) return;
    // 設定本次互動的起始位置。
    beginPointerInteraction(event.clientX, event.clientY);
    // 捕捉指標以確保拖曳離開畫布仍可持續。
    cameraCanvas.setPointerCapture(event.pointerId);
    // 避免拖曳時選取頁面文字。
    event.preventDefault();
  // 結束指標按下事件處理。
  });
  // 拖曳期間依照滑鼠移動更新水平旋轉與俯視角。
  cameraCanvas.addEventListener("pointermove", (event) => {
    // 將指標位置交給共用攝影機互動處理器。
    movePointerInteraction(event.clientX, event.clientY);
  // 結束指標移動事件處理。
  });
  // 放開滑鼠時完成地圖點選或攝影機拖曳。
  cameraCanvas.addEventListener("pointerup", (event) => {
    // 將指標位置交給共用互動完成處理器。
    finishPointerInteraction(event.clientX, event.clientY);
    // 若畫布仍捕捉此指標則釋放捕捉。
    if (cameraCanvas.hasPointerCapture(event.pointerId)) cameraCanvas.releasePointerCapture(event.pointerId);
  // 結束指標放開事件處理。
  });
  // 監聽指標取消事件以避免拖曳狀態卡住。
  cameraCanvas.addEventListener("pointercancel", cancelPointerInteraction);
  // 保存由 p5.js 主迴圈累積的動畫時間。
  let animationTime = 0;
  // 更新視窗大小時同步修改攝影機與畫布。
  window.addEventListener("resize", () => {
    // 更新攝影機的畫面比例。
    camera.aspect = window.innerWidth / window.innerHeight;
    // 更新攝影機投影矩陣。
    camera.updateProjectionMatrix();
    // 重新設定 WebGL 畫布尺寸。
    renderer.setSize(window.innerWidth, window.innerHeight);
  // 結束視窗尺寸監聽函式。
  });
  // 根據縮放尺寸調整攝影機距離。
  const setViewSize = (size) => {
    // 以基準尺寸比例調整攝影機位置。
    cameraZoom = size / 38;
    // 保留目前的旋轉與俯視角並更新攝影機距離。
    updateCamera();
  // 結束縮放控制函式。
  };
  // 由 p5.js draw 主迴圈更新角色、攝影機並渲染 Three.js 場景。
  const update = (frameDelta, movementInput) => {
    // 限制影格時間避免瀏覽器停頓後角色瞬間移動。
    const deltaTime = Math.max(0, Math.min(frameDelta || 0, 0.05));
    // 累加場景動畫時間。
    animationTime += deltaTime;
    // 取得本影格場景動畫時間。
    const time = animationTime;
    // 合併行人與腳踏車角色。
    const travelers = walkers.concat(cyclists);
    // 逐一更新角色在起點與終點之間的位置。
    travelers.forEach((traveler, index) => {
      // 取得目前角色的移動路線。
      const route = routes[index];
      // 計算沿路線往返的進度。
      const progress = (time * (traveler.cyclist ? 0.075 : 0.055) + index * 0.31) % 2;
      // 將進度轉換為往返移動比例。
      const t = progress <= 1 ? progress : 2 - progress;
      // 計算起點與終點座標。
      const x = route[0][0] + (route[1][0] - route[0][0]) * t;
      // 計算起點與終點深度座標。
      const z = route[0][1] + (route[1][1] - route[0][1]) * t;
      // 將角色放置在平台或橋面高度。
      traveler.group.position.set(x, 0.65, z);
      // 依照移動方向調整人物朝向。
      traveler.group.rotation.y = Math.atan2(route[1][0] - route[0][0], route[1][1] - route[0][1]) + (progress > 1 ? Math.PI : 0);
      // 讓人物手臂、手肘、大腿與膝蓋依步伐擺動。
      traveler.limbs.forEach((limb) => {
        // 計算左右腿交替的前後擺動角度。
        const legSwing = Math.sin(time * (traveler.cyclist ? 8 : 7) + limb.phase);
        // 計算雙臂與雙腿相反的擺動節奏。
        const armSwing = Math.sin(time * 7 + limb.phase + Math.PI);
        // 讓行人手臂自然前後擺動。
        limb.shoulder.rotation.x = traveler.cyclist ? -0.7 + armSwing * 0.05 : armSwing * 0.42;
        // 讓行人的手肘隨手臂輕微彎曲。
        limb.elbow.rotation.x = traveler.cyclist ? -0.48 : 0.04 + Math.max(0, armSwing) * 0.18;
        // 讓大腿以前後擺動呈現走路或踩踏動作。
        limb.hip.rotation.x = legSwing * (traveler.cyclist ? 0.62 : 0.42);
        // 讓行人膝蓋在抬腿時自然彎曲。
        limb.knee.rotation.x = traveler.cyclist ? 0.2 + Math.abs(legSwing) * 0.25 : Math.max(0, legSwing) * 0.55;
      // 結束四肢動畫迴圈。
      });
      // 讓行人身體隨步伐略微上下起伏。
      if (!traveler.cyclist) traveler.group.position.y += Math.abs(Math.sin(time * 7 + index)) * 0.035;
    // 結束角色位置更新迴圈。
    });
    // 讀取方向鍵提供的前後輸入。
    const forwardInput = movementInput ? movementInput.forward : 0;
    // 讀取方向鍵提供的左右輸入。
    const rightInput = movementInput ? movementInput.right : 0;
    // 計算方向鍵合併後的輸入長度。
    const inputLength = Math.hypot(forwardInput, rightInput);
    // 方向鍵有輸入時優先控制玩家並取消自動尋路。
    if (inputLength > 0) {
      // 清除滑鼠點擊或標籤選取建立的移動路徑。
      playerWaypoints.length = 0;
      // 將路徑索引重設到起始位置。
      playerWaypointIndex = 0;
      // 將前後輸入正規化以避免斜向移動加速。
      const forward = forwardInput / inputLength;
      // 將左右輸入正規化以避免斜向移動加速。
      const right = rightInput / inputLength;
      // 換算成攝影機斜視角下的世界 X 軸移動方向。
      const moveX = (right * Math.cos(cameraAzimuth) - forward * Math.sin(cameraAzimuth)) * 4 * deltaTime;
      // 換算成攝影機斜視角下的世界 Z 軸移動方向。
      const moveZ = (-right * Math.sin(cameraAzimuth) - forward * Math.cos(cameraAzimuth)) * 4 * deltaTime;
      // 保存移動前角色位置以更新角色面向。
      const previousX = player.group.position.x;
      // 保存移動前角色深度以更新角色面向。
      const previousZ = player.group.position.z;
      // 在可行走範圍內移動並處理障礙物滑行。
      movePlayerWithCollision(moveX, moveZ);
      // 計算套用碰撞後的實際水平移動量。
      const actualX = player.group.position.x - previousX;
      // 計算套用碰撞後的實際深度移動量。
      const actualZ = player.group.position.z - previousZ;
      // 角色實際移動時轉向目前的移動方向。
      if (Math.hypot(actualX, actualZ) > 0.001) player.group.rotation.y = Math.atan2(actualX, actualZ);
      // 依照碰撞處理後的位移更新角色行走狀態。
      playerIsMoving = Math.hypot(actualX, actualZ) > 0.001;
    // 結束方向鍵移動判斷。
    } else if (playerWaypoints.length > 0) {
      // 取得玩家目前要前往的路徑點。
      const waypoint = playerWaypoints[playerWaypointIndex];
      // 計算玩家到路徑點的水平差。
      const offsetX = waypoint.x - player.group.position.x;
      // 計算玩家到路徑點的深度差。
      const offsetZ = waypoint.z - player.group.position.z;
      // 計算玩家到路徑點的距離。
      const remainingDistance = Math.hypot(offsetX, offsetZ);
      // 計算本影格可移動的最大距離。
      const travelDistance = Math.min(remainingDistance, 3.2 * deltaTime);
      // 避免零距離時產生無效方向向量。
      if (remainingDistance > 0.001) {
        // 計算本影格前往路徑點的水平位移。
        const moveX = offsetX / remainingDistance * travelDistance;
        // 計算本影格前往路徑點的深度位移。
        const moveZ = offsetZ / remainingDistance * travelDistance;
        // 保存移動前角色位置以更新角色面向。
        const previousX = player.group.position.x;
        // 保存移動前角色深度以更新角色面向。
        const previousZ = player.group.position.z;
        // 在可行走範圍內移動並處理障礙物滑行。
        movePlayerWithCollision(moveX, moveZ);
        // 計算套用碰撞後的實際水平移動量。
        const actualX = player.group.position.x - previousX;
        // 計算套用碰撞後的實際深度移動量。
        const actualZ = player.group.position.z - previousZ;
        // 角色實際移動時轉向目前的移動方向。
        if (Math.hypot(actualX, actualZ) > 0.001) player.group.rotation.y = Math.atan2(actualX, actualZ);
        // 依照碰撞處理後的位移更新角色行走狀態。
        playerIsMoving = Math.hypot(actualX, actualZ) > 0.001;
      // 結束有效移動距離判斷。
      }
      // 到達路徑點時切換到下一個路徑點。
      if (Math.hypot(waypoint.x - player.group.position.x, waypoint.z - player.group.position.z) <= 0.08) {
        // 將角色精確放在已抵達的安全路徑點。
        player.group.position.set(waypoint.x, player.group.position.y, waypoint.z);
        // 推進到下一個路徑點。
        playerWaypointIndex += 1;
        // 還有後續路徑點時更新玩家移動目標。
        if (playerWaypointIndex < playerWaypoints.length) {
          // 設定下一個路徑點的水平座標。
          playerTarget.x = playerWaypoints[playerWaypointIndex].x;
          // 設定下一個路徑點的深度座標。
          playerTarget.z = playerWaypoints[playerWaypointIndex].z;
        // 所有路徑點都已到達時清空自動移動。
        } else {
          // 清除已完成的路徑點。
          playerWaypoints.length = 0;
          // 將路徑索引重設到起始位置。
          playerWaypointIndex = 0;
          // 停止玩家自動移動。
          playerIsMoving = false;
        // 結束路徑完成判斷。
        }
      // 結束路徑點到達判斷。
      }
    // 沒有方向鍵或自動路徑時停止玩家行走。
    } else {
      // 設定玩家目前為靜止狀態。
      playerIsMoving = false;
    // 結束方向鍵與自動路徑分支。
    }
    // 建立攝影機平滑追蹤玩家的目標座標。
    const cameraFollowTarget = new THREE.Vector3(player.group.position.x, 0.65, player.group.position.z);
    // 以指數阻尼平滑移動攝影機目標位置。
    cameraTarget.lerp(cameraFollowTarget, 1 - Math.exp(-4.5 * deltaTime));
    // 更新攝影機位置以維持對玩家的平滑追蹤。
    updateCamera();
    // 讓玩家身體在移動時維持行走起伏。
    player.group.position.y = 0.65 + (playerIsMoving ? Math.abs(Math.sin(time * 8)) * 0.035 : 0);
    // 依照玩家移動狀態更新手腳關節動畫。
    player.limbs.forEach((limb) => {
      // 計算玩家目前步伐的左右交替幅度。
      const gait = playerIsMoving ? Math.sin(time * 8 + limb.phase) : 0;
      // 讓玩家手臂在移動時前後擺動。
      limb.shoulder.rotation.x = -gait * 0.42;
      // 讓玩家手肘隨步伐輕微彎曲。
      limb.elbow.rotation.x = 0.04 + Math.max(0, -gait) * 0.18;
      // 讓玩家大腿與手臂反向擺動。
      limb.hip.rotation.x = gait * 0.42;
      // 讓玩家膝蓋在抬腿時自然彎曲。
      limb.knee.rotation.x = Math.max(0, gait) * 0.55;
    // 結束玩家關節動畫更新。
    });
    // 檢查玩家是否走進尚未答對的題目圓圈。
    stampSpots.forEach((spot, index) => {
      // 計算玩家與集章中心的水平距離。
      const stampDistance = Math.hypot(player.group.position.x - spot.x, player.group.position.z - spot.z);
      // 進入圓圈範圍時開啟該地點的數學題目。
      if (!spot.stamped && stampDistance <= 0.78) {
        // 記錄目前作答的地點。
        selectedStampIndex = index;
        // 設定目前可作答的題目索引。
        activeQuizIndex = index;
      // 結束題目開啟判斷。
      }
    // 結束所有集章地點檢查。
    });
    // 計算暱稱標籤在攝影機畫面中的投影座標。
    const projectedNamePosition = player.group.position.clone();
    // 將暱稱標籤放到角色頭部上方。
    projectedNamePosition.y += 2.05;
    // 將 3D 座標投影到畫面座標。
    projectedNamePosition.project(camera);
    // 檢查玩家暱稱是否仍位於攝影機可見範圍內。
    const nameIsVisible = projectedNamePosition.z > -1 && projectedNamePosition.z < 1 && Math.abs(projectedNamePosition.x) <= 1 && Math.abs(projectedNamePosition.y) <= 1;
    // 依照攝影機可視範圍顯示或隱藏暱稱。
    playerNameTag.style.display = nameIsVisible ? "block" : "none";
    // 設定暱稱標籤的水平螢幕位置。
    playerNameTag.style.left = ((projectedNamePosition.x + 1) / 2 * window.innerWidth) + "px";
    // 設定暱稱標籤的垂直螢幕位置。
    playerNameTag.style.top = ((1 - projectedNamePosition.y) / 2 * window.innerHeight) + "px";
    // 使用 Three.js 繪製目前場景。
    renderer.render(scene, camera);
  // 結束場景單影格更新函式。
  };
  // 取得本機玩家需要傳送給多人伺服器的位置與面向。
  const getPlayerNetworkState = () => ({ x: player.group.position.x, z: player.group.position.z, facing: player.group.rotation.y });
  // 取得其他玩家暱稱在 p5.js 畫布上的投影座標。
  const getRemotePlayerOverlayState = () => Array.from(remoteTravelers.values(), (remote) => {
    // 建立位於遠端角色頭頂上方的標籤位置。
    const position = remote.traveler.group.position.clone();
    // 將遠端玩家標籤提升至頭部上方。
    position.y += 2.05;
    // 將遠端角色世界座標投影至畫面座標。
    position.project(camera);
    // 判斷遠端角色標籤是否位於目前視野內。
    const visible = position.z > -1 && position.z < 1 && Math.abs(position.x) <= 1 && Math.abs(position.y) <= 1;
    // 回傳遠端玩家暱稱與畫面位置。
    return { id: remote.id, name: remote.name, x: (position.x + 1) * window.innerWidth / 2, y: (1 - position.y) * window.innerHeight / 2, visible: visible };
  // 結束遠端角色標籤投影。
  });
  // 回傳供 p5.js 實例主迴圈呼叫的場景控制介面。
  return { setViewSize: setViewSize, update: update, getPlayerNetworkState: getPlayerNetworkState, getRemotePlayerOverlayState: getRemotePlayerOverlayState, setRemotePlayers: setRemotePlayers, setRemoteAppearance: setRemoteAppearance, getStampOverlayState: getStampOverlayState, submitQuizAnswer: submitQuizAnswer, handlePointerDown: beginPointerInteraction, handlePointerMove: movePointerInteraction, handlePointerUp: finishPointerInteraction };
// 結束浮島場景建立函式。
}
