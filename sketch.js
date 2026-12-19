// 設定老師全班共用多人伺服器的網址。
const SERVER_URL = 'https://cfchen58.synology.me:3443';
// 建立 p5.js 實例模式的浮島公園主迴圈。
const createIslandSketch = (p) => {
  // 保存目前的場景縮放尺寸。
  let viewSize = 38;
  // 保存 p5.js 的透明互動畫布。
  let hintCanvas;
  // 保存答題選項在畫面上的點擊範圍。
  let quizOptionBounds = [];
  // 保存答題面板在畫面上的點擊範圍。
  let quizCardBounds = null;
  // 保存目前伺服器傳來的玩家名單供畫面與聊天使用。
  let multiplayerPlayers = [];
  // 取得多人連線狀態文字元素。
  const multiplayerStatus = document.getElementById("multiplayer-status");
  // 取得排行榜清單元素。
  const multiplayerRank = document.getElementById("multiplayer-rank");
  // 取得聊天訊息清單元素。
  const multiplayerChat = document.getElementById("multiplayer-chat");
  // 取得聊天輸入表單。
  const multiplayerChatForm = document.getElementById("multiplayer-chat-form");
  // 取得聊天文字輸入欄位。
  const multiplayerChatInput = document.getElementById("multiplayer-chat-input");
  // 讀取目前設定的玩家外觀以傳送給同房間玩家。
  const getPlayerAppearance = () => ({
    // 讀取玩家上衣顏色。
    shirtColor: document.getElementById("player-shirt-color").value,
    // 讀取玩家頭髮顏色。
    hairColor: document.getElementById("player-hair-color").value,
    // 讀取玩家是否戴帽子。
    wearsHat: document.getElementById("player-hat").checked,
    // 讀取玩家是否背背包。
    hasBackpack: document.getElementById("player-backpack").checked,
    // 讀取玩家是否攜帶寵物。
    hasPet: document.getElementById("player-pet").checked
  });
  // 安全地將聊天訊息加入多人聊天清單。
  const appendMultiplayerChat = (name, text, isSystem) => {
    // 忽略伺服器傳來的空白訊息。
    if (!String(text || "").trim()) return;
    // 建立純文字聊天清單項目以避免 HTML 注入。
    const item = document.createElement("li");
    // 使用文字節點顯示暱稱與訊息。
    item.textContent = isSystem ? String(text) : String(name || "玩家") + "： " + String(text);
    // 將最新訊息加入聊天紀錄。
    multiplayerChat.appendChild(item);
    // 保留最新三十筆聊天訊息。
    while (multiplayerChat.children.length > 30) multiplayerChat.removeChild(multiplayerChat.firstElementChild);
    // 自動捲動至最新聊天訊息。
    multiplayerChat.scrollTop = multiplayerChat.scrollHeight;
  };
  // 顯示伺服器提供的排行榜資料。
  const renderMultiplayerRank = (rankData) => {
    // 相容排行榜直接以陣列或包在 players 屬性內的格式。
    const entries = Array.isArray(rankData) ? rankData : rankData && Array.isArray(rankData.players) ? rankData.players : [];
    // 清除上一份排行榜清單。
    multiplayerRank.replaceChildren();
    // 排行榜尚未提供時顯示等待訊息。
    if (entries.length === 0) {
      // 建立等待排行榜的清單項目。
      const emptyEntry = document.createElement("li");
      // 顯示等待排行榜資料的提示。
      emptyEntry.textContent = "等待排行榜資料";
      // 將提示加入排行榜。
      multiplayerRank.appendChild(emptyEntry);
      // 結束空排行榜顯示。
      return;
    }
    // 逐一顯示伺服器提供的玩家排名。
    entries.slice(0, 10).forEach((entry, index) => {
      // 建立純文字排行榜項目。
      const item = document.createElement("li");
      // 取得排行榜上的玩家暱稱。
      const name = entry.name || entry.nickname || "玩家";
      // 取得排行榜上的答對題數。
      const count = Number.isFinite(entry.n) ? entry.n : Number.isFinite(entry.correct) ? entry.correct : 0;
      // 顯示名次、暱稱與答對題數。
      item.textContent = (entry.rank || index + 1) + ". " + name + "（" + count + "/6）";
      // 將排行項目加入清單。
      multiplayerRank.appendChild(item);
    });
  };
  // 註冊老師 MP.js 提供的多人連線事件與互動。
  const connectMultiplayer = () => {
    // 缺少老師提供的 MP 工具時顯示明確錯誤。
    if (!window.MP) {
      // 更新連線狀態提示。
      multiplayerStatus.textContent = "找不到老師提供的 mp.js";
      // 停止初始化多人連線。
      return;
    }
    // 顯示 MP.js 回報的連線狀態與說明。
    window.MP.on("status", (status, message) => {
      // 將連線狀態翻譯成繁體中文標籤。
      const statusText = { connecting: "連線中", online: "已連線", offline: "已離線", error: "連線錯誤" }[status] || status;
      // 更新連線狀態與伺服器提供的補充訊息。
      multiplayerStatus.textContent = message || statusText;
      // 設定狀態樣式供使用者快速辨識。
      multiplayerStatus.dataset.state = status;
    });
    // 玩家加入成功時同步暱稱、外觀與目前答題進度。
    window.MP.on("welcome", () => {
      // 分享目前玩家角色外觀給同房間玩家。
      window.MP.send("appearance", getPlayerAppearance());
      // 分享玩家目前的答對與首次答對題數。
      const progress = window.sceneController.getStampOverlayState();
      // 將目前進度同步至老師伺服器。
      window.MP.progress(progress.completedCount, progress.firstTryCount);
    });
    // 同步其他玩家角色與更新目前連線玩家清單。
    window.MP.on("players", (players) => {
      // 儲存伺服器回傳的玩家清單。
      multiplayerPlayers = Array.isArray(players) ? players : [];
      // 更新場景內所有遠端玩家角色。
      window.sceneController.setRemotePlayers(multiplayerPlayers);
    });
    // 接收並顯示老師伺服器的排行榜。
    window.MP.on("rank", renderMultiplayerRank);
    // 接收並安全顯示同房間玩家的聊天訊息。
    window.MP.on("chat", (message) => {
      // 顯示伺服器系統訊息或玩家訊息。
      appendMultiplayerChat(message && message.name, message && message.text, Boolean(message && message.sys));
    });
    // 接收並套用其他玩家同步的角色外觀。
    window.MP.onMessage("appearance", (appearance, playerId) => {
      // 忽略無法辨識玩家來源的自訂訊息。
      if (typeof playerId !== "string" || playerId === window.MP.me) return;
      // 將已驗證的外觀交給場景角色控制器套用。
      window.sceneController.setRemoteAppearance(playerId, appearance);
    });
    // 接收其他玩家答對地點的自訂通知。
    window.MP.onMessage("stamp", (stamp, playerId) => {
      // 忽略格式錯誤的集章通知。
      if (!stamp || typeof stamp.number !== "number" || typeof playerId !== "string" || playerId === window.MP.me) return;
      // 從目前連線名單取得通知玩家的暱稱。
      const sender = multiplayerPlayers.find((player) => player.id === playerId);
      // 顯示同房間玩家答對數學題的通知。
      appendMultiplayerChat("", (sender ? sender.name : "同學") + " 答對第 " + stamp.number + " 站：" + String(stamp.name || ""), true);
    });
    // 表單送出時透過 MP.js 傳送聊天訊息。
    multiplayerChatForm.addEventListener("submit", (event) => {
      // 阻止表單重新載入頁面。
      event.preventDefault();
      // 移除聊天訊息前後空白。
      const message = multiplayerChatInput.value.trim();
      // 只在連線成功且訊息非空時傳送聊天。
      if (message && window.MP.joined) {
        // 使用老師 MP.js 的聊天 API 傳送訊息。
        window.MP.chat(message);
        // 清空已傳送的訊息欄位。
        multiplayerChatInput.value = "";
      // 結束聊天訊息傳送判斷。
      }
    });
    // 套用角色設定後更新暱稱與外觀同步資料。
    document.getElementById("apply-player-settings").addEventListener("click", () => {
      // 使用老師 MP.js 的暱稱更新 API 重新加入房間。
      window.MP.rename(document.getElementById("player-nickname").value.trim() || "玩家");
      // 傳送更新後的外觀給同房間玩家。
      window.MP.send("appearance", getPlayerAppearance());
    });
    // 在暱稱欄按下 Enter 時同步更新多人暱稱。
    document.getElementById("player-nickname").addEventListener("keydown", (event) => {
      // 只在 Enter 鍵時呼叫 MP.js 暱稱更新 API。
      if (event.key === "Enter") window.MP.rename(document.getElementById("player-nickname").value.trim() || "玩家");
    });
    // 以目前暱稱與預設角色編號加入老師的共用房間。
    window.MP.connect(SERVER_URL, { name: document.getElementById("player-nickname").value.trim() || "玩家", look: 0, room: "" });
  };
  // 初始化 p5.js 畫布與 Three.js 場景控制器。
  p.setup = () => {
    // 建立填滿視窗的透明畫布。
    hintCanvas = p.createCanvas(p.windowWidth, p.windowHeight);
    // 將 p5.js 畫布定位在視窗左上角。
    hintCanvas.position(0, 0);
    // 將 HUD 與滑鼠互動畫布放在 3D 場景上方。
    hintCanvas.style("z-index", "2");
    // 顯示可拖曳的游標樣式。
    hintCanvas.style("cursor", "grab");
    // 讓 p5.js 畫布接收集章、移動與攝影機操作。
    hintCanvas.style("pointer-events", "auto");
    // 清除畫布並保留透明背景。
    p.clear();
    // 建立 Three.js 場景並保存共用控制介面。
    window.sceneController = createIslandScene();
    // 套用初始攝影機縮放比例。
    window.sceneController.setViewSize(viewSize);
    // 使用老師 MP.js 連線至全班共用伺服器。
    connectMultiplayer();
    // 設定 p5.js 文字使用無襯線字型。
    p.textFont("sans-serif");
  // 結束 p5.js 初始化函式。
  };
  // 以 p5.js draw 作為場景更新與 HUD 繪製的唯一主迴圈。
  p.draw = () => {
    // 清除上一影格的 HUD 並保留透明背景。
    p.clear();
    // 讀取方向鍵並計算前後輸入值。
    const forward = (p.keyIsDown(p.UP_ARROW) ? 1 : 0) - (p.keyIsDown(p.DOWN_ARROW) ? 1 : 0);
    // 讀取方向鍵並計算左右輸入值。
    const right = (p.keyIsDown(p.RIGHT_ARROW) ? 1 : 0) - (p.keyIsDown(p.LEFT_ARROW) ? 1 : 0);
    // 取得經限制的影格時間以避免卡頓時角色瞬移。
    const deltaTime = Math.min(Math.max(p.deltaTime / 1000, 0), 0.05);
    // 由 p5.js 主迴圈更新角色、攝影機與 Three.js 場景。
    window.sceneController.update(deltaTime, { forward: forward, right: right });
    // 將本機玩家位置與面向交給 MP.js 節流後同步至伺服器。
    if (window.MP && window.MP.joined) {
      // 取得本機玩家目前的世界座標與面向。
      const localPlayer = window.sceneController.getPlayerNetworkState();
      // 使用老師 MP.js 的位置同步 API。
      window.MP.move(localPlayer.x, localPlayer.z, localPlayer.facing);
    // 結束本機位置同步判斷。
    }
    // 取得 Three.js 提供的集章狀態與畫面座標。
    const stampState = window.sceneController.getStampOverlayState();
    // 清除上一影格的選項點擊範圍。
    quizOptionBounds = [];
    // 清除上一影格的答題面板點擊範圍。
    quizCardBounds = null;
    // 設定操作提示文字大小。
    p.textSize(13);
    // 設定操作提示文字顏色。
    p.fill(35, 67, 83, 220);
    // 關閉提示文字外框。
    p.noStroke();
    // 顯示方向鍵、滑鼠與滾輪操作說明。
    p.text("方向鍵移動｜點標籤前往答題｜拖曳旋轉｜滾輪縮放", 20, 30);
    // 繪製左上角六題答題進度面板。
    p.push();
    // 設定進度面板使用左上角定位。
    p.rectMode(p.CORNER);
    // 設定進度面板底色。
    p.fill(255, 246);
    // 設定進度面板邊框。
    p.stroke(76, 125, 125, 80);
    // 繪製圓角答題進度面板。
    p.rect(18, 42, 204, 62, 12);
    // 關閉進度面板文字外框。
    p.noStroke();
    // 設定進度文字顏色。
    p.fill(43, 76, 82);
    // 設定進度標題字體大小。
    p.textSize(12);
    // 設定進度標題文字對齊方式。
    p.textAlign(p.LEFT, p.CENTER);
    // 顯示數學題答對進度標題。
    p.text("答對進度", 30, 59);
    // 將答對數量靠進度面板右側顯示。
    p.textAlign(p.RIGHT, p.CENTER);
    // 顯示已答對與總題數。
    p.text(stampState.completedCount + " / " + stampState.totalCount, 208, 59);
    // 逐一繪製六個地點的答題勾選狀態。
    stampState.spots.forEach((spot, index) => {
      // 計算目前進度符號的水平位置。
      const progressX = 36 + index * 34;
      // 已答對地點以橘色實心圓顯示。
      p.fill(spot.stamped ? p.color(242, 145, 47) : p.color(255, 255, 255));
      // 未答對地點以灰色圓框顯示。
      p.stroke(spot.stamped ? p.color(242, 145, 47) : p.color(151, 169, 169));
      // 繪製單一地點的圓形進度符號。
      p.ellipse(progressX, 83, 21, 21);
      // 答對後在橘色圓形中顯示白色勾號。
      if (spot.stamped) {
        // 設定進度勾號顏色。
        p.fill(255);
        // 關閉勾號外框。
        p.noStroke();
        // 設定勾號文字大小。
        p.textSize(14);
        // 將勾號置於圓形中央。
        p.textAlign(p.CENTER, p.CENTER);
        // 顯示答對勾號。
        p.text("✓", progressX, 82);
      // 結束答對進度符號繪製。
      }
    // 結束六個地點進度繪製。
    });
    // 結束進度面板繪圖狀態。
    p.pop();
    // 逐一繪製目前位於視野內的集章標籤。
    stampState.spots.forEach((spot) => {
      // 略過目前攝影機視野外的地點。
      if (!spot.visible) return;
      // 開始設定此標籤的繪圖狀態。
      p.push();
      // 設定標籤以中心點定位。
      p.rectMode(p.CENTER);
      // 設定標籤陰影顏色。
      p.drawingContext.shadowColor = "rgba(35, 67, 83, 0.22)";
      // 設定標籤陰影柔和程度。
      p.drawingContext.shadowBlur = 8;
      // 設定標籤陰影的垂直位移。
      p.drawingContext.shadowOffsetY = 3;
      // 設定白色膠囊標籤底色。
      p.fill(255, 250);
      // 關閉標籤外框。
      p.noStroke();
      // 繪製白色圓角膠囊標籤。
      p.rect(spot.x, spot.y, 148, 34, 17);
      // 關閉後續文字繪製的陰影。
      p.drawingContext.shadowBlur = 0;
      // 設定標籤文字顏色。
      p.fill(spot.stamped ? p.color(49, 132, 89) : p.color(43, 76, 82));
      // 設定標籤文字大小。
      p.textSize(12);
      // 將編號與地點名稱置中。
      p.textAlign(p.CENTER, p.CENTER);
      // 顯示集章編號與地點名稱。
      p.text(spot.number + " · " + spot.name, spot.x, spot.y + 1);
      // 結束此標籤的繪圖狀態。
      p.pop();
    // 結束所有集章標籤繪製。
    });
    // 取得其他玩家在畫面上的暱稱標籤座標。
    const remoteLabels = window.sceneController.getRemotePlayerOverlayState();
    // 逐一繪製目前可見的其他玩家暱稱。
    remoteLabels.forEach((remote) => {
      // 略過目前攝影機視野外的遠端玩家。
      if (!remote.visible) return;
      // 開始設定遠端玩家標籤的繪圖狀態。
      p.push();
      // 以標籤中心定位。
      p.rectMode(p.CENTER);
      // 設定遠端玩家標籤底色。
      p.fill(255, 232);
      // 設定標籤柔和邊框。
      p.stroke(74, 139, 134, 150);
      // 繪製遠端玩家白色膠囊名稱標籤。
      p.rect(remote.x, remote.y, 112, 28, 14);
      // 設定遠端玩家暱稱文字顏色。
      p.fill(43, 76, 82);
      // 設定暱稱文字大小。
      p.textSize(11);
      // 將暱稱置中顯示。
      p.textAlign(p.CENTER, p.CENTER);
      // 顯示其他玩家暱稱。
      p.text(remote.name, remote.x, remote.y);
      // 結束遠端玩家標籤繪圖狀態。
      p.pop();
    // 結束遠端玩家暱稱繪製。
    });
    // 玩家抵達未完成地點時顯示數學選擇題。
    if (stampState.quiz) {
      // 取得右側角色設定面板的左邊界。
      const settingsPanelLeft = document.getElementById("player-panel").getBoundingClientRect().left;
      // 設定答題卡在畫面左側的可用邊界。
      const quizLeft = 16;
      // 設定答題卡右側邊界以避開角色設定面板。
      const quizRight = Math.max(quizLeft + 220, settingsPanelLeft - 16);
      // 計算適合視窗尺寸的答題面板寬度。
      const quizWidth = Math.min(p.width - 32, 500, quizRight - quizLeft);
      // 設定答題面板高度。
      const quizHeight = 250;
      // 將答題面板放在畫面下方並保留邊界。
      const quizTop = Math.max(112, p.height - quizHeight - 22);
      // 計算答題面板位於可用畫面區域的水平中心。
      const quizCenterX = (quizLeft + quizRight) / 2;
      // 保存答題面板範圍以避免點擊穿透至地圖。
      quizCardBounds = { left: quizCenterX - quizWidth / 2, right: quizCenterX + quizWidth / 2, top: quizTop, bottom: quizTop + quizHeight };
      // 開始設定答題面板繪圖狀態。
      p.push();
      // 以面板中心作為答題卡定位基準。
      p.rectMode(p.CENTER);
      // 設定答題卡底色。
      p.fill(255, 246);
      // 設定答題卡外框顏色。
      p.stroke(stampState.quiz.feedback === "wrong" ? p.color(210, 89, 84) : p.color(76, 125, 125, 90));
      // 繪製畫面下方的答題卡。
      p.rect(quizCenterX, quizTop + quizHeight / 2, quizWidth, quizHeight, 16);
      // 設定答題文字顏色。
      p.fill(43, 76, 82);
      // 關閉題目標題外框。
      p.noStroke();
      // 設定題目標題文字大小。
      p.textSize(16);
      // 將題目標題置中顯示。
      p.textAlign(p.CENTER, p.CENTER);
      // 顯示站點編號與地點名稱。
      p.text("第 " + stampState.quiz.number + " 站｜" + stampState.quiz.name, quizCenterX, quizTop + 29);
      // 設定數學題目文字大小。
      p.textSize(18);
      // 顯示目前地點的數學題目。
      p.text(stampState.quiz.question, quizCenterX, quizTop + 65, quizWidth - 28, 42);
      // 答錯後以紅色叉號提示可再次作答。
      p.fill(stampState.quiz.feedback === "wrong" ? p.color(190, 62, 62) : p.color(91, 112, 115));
      // 設定答題提示文字大小。
      p.textSize(13);
      // 顯示錯誤提示或作答說明。
      p.text(stampState.quiz.feedback === "wrong" ? "✕ 答錯了，請再試一次！" : "請選擇正確答案", quizCenterX, quizTop + 101);
      // 計算四個選項按鈕的寬度。
      const optionWidth = (quizWidth - 44) / 2;
      // 計算四個選項按鈕的兩欄水平位置。
      const optionCentersX = [quizCenterX - optionWidth / 2 - 8, quizCenterX + optionWidth / 2 + 8];
      // 逐一繪製四個數學選項。
      stampState.quiz.options.forEach((option, index) => {
        // 計算目前選項所在的列。
        const optionRow = Math.floor(index / 2);
        // 計算目前選項所在的欄。
        const optionColumn = index % 2;
        // 計算目前選項按鈕的水平中心。
        const optionX = optionCentersX[optionColumn];
        // 計算目前選項按鈕的垂直中心。
        const optionY = quizTop + 143 + optionRow * 50;
        // 保存選項按鈕的點擊範圍。
        quizOptionBounds.push({ index: index, left: optionX - optionWidth / 2, right: optionX + optionWidth / 2, top: optionY - 20, bottom: optionY + 20 });
        // 設定目前選項按鈕底色。
        p.fill(p.mouseX >= optionX - optionWidth / 2 && p.mouseX <= optionX + optionWidth / 2 && p.mouseY >= optionY - 20 && p.mouseY <= optionY + 20 ? p.color(235, 246, 239) : p.color(255));
        // 設定選項按鈕外框。
        p.stroke(133, 166, 157);
        // 繪製圓角選項按鈕。
        p.rect(optionX, optionY, optionWidth, 40, 10);
        // 設定選項文字顏色。
        p.fill(43, 76, 82);
        // 關閉選項文字外框。
        p.noStroke();
        // 設定選項文字大小。
        p.textSize(15);
        // 顯示選項代號與內容。
        p.text(String.fromCharCode(65 + index) + ". " + option, optionX, optionY);
      // 結束四個數學選項繪製。
      });
      // 結束答題面板繪圖狀態。
      p.pop();
    // 結束數學選擇題顯示判斷。
    }
    // 六個地點全部答對時顯示完成訊息。
    if (stampState.complete) {
      // 取得右側角色設定面板的左邊界。
      const settingsPanelLeft = document.getElementById("player-panel").getBoundingClientRect().left;
      // 計算不會被設定面板遮住的完成訊息寬度。
      const completionWidth = Math.max(200, Math.min(380, p.width - 36, settingsPanelLeft - 36));
      // 將完成訊息放在左側可視場景的中央。
      const completionX = completionWidth / 2 + 18;
      // 開始設定完成訊息繪圖狀態。
      p.push();
      // 以畫面中央定位完成訊息。
      p.rectMode(p.CENTER);
      // 設定完成訊息卡片底色。
      p.fill(255, 250);
      // 設定完成訊息卡片外框顏色。
      p.stroke(69, 184, 115);
      // 繪製完成訊息卡片。
      p.rect(completionX, p.height / 2, completionWidth, 58, 18);
      // 關閉文字外框。
      p.noStroke();
      // 設定完成訊息文字顏色。
      p.fill(43, 116, 77);
      // 設定完成訊息字體大小。
      p.textSize(18);
      // 將完成訊息置中顯示。
      p.textAlign(p.CENTER, p.CENTER);
      // 顯示六題全數答對的完成訊息。
      p.text("恭喜！六題全部答對，集章完成！", completionX, p.height / 2);
      // 結束完成訊息繪圖狀態。
      p.pop();
    // 結束全部完成訊息判斷。
    }
  // 結束 p5.js 主繪圖函式。
  };
  // 按下滑鼠左鍵時開始標籤點選或攝影機旋轉。
  p.mousePressed = () => {
    // 只處理場景中的左鍵互動。
    if (p.mouseButton !== p.LEFT) return;
    // 將 p5.js 畫布座標交給 Three.js 場景控制器。
    window.sceneController.handlePointerDown(p.mouseX, p.mouseY);
    // 將游標切換為拖曳中的樣式。
    hintCanvas.style("cursor", "grabbing");
    // 阻止瀏覽器對畫布執行預設滑鼠行為。
    return false;
  // 結束 p5.js 滑鼠按下處理。
  };
  // 按住滑鼠移動時更新攝影機角度。
  p.mouseDragged = () => {
    // 只有左鍵拖曳才旋轉攝影機。
    if (p.mouseButton === p.LEFT) window.sceneController.handlePointerMove(p.mouseX, p.mouseY);
    // 阻止瀏覽器對拖曳執行預設行為。
    return false;
  // 結束 p5.js 滑鼠拖曳處理。
  };
  // 放開滑鼠時完成標籤選取或地圖點擊移動。
  p.mouseReleased = () => {
    // 判斷放開位置是否位於某個答題選項內。
    const selectedOption = quizOptionBounds.find((bounds) => p.mouseX >= bounds.left && p.mouseX <= bounds.right && p.mouseY >= bounds.top && p.mouseY <= bounds.bottom);
    // 取得目前題目狀態以避免已答對後再次提交。
    const activeQuiz = window.sceneController.getStampOverlayState().quiz;
    // 在未完成題目中提交所選答案並同步答題進度。
    if (selectedOption && activeQuiz) {
      // 將答案交給場景控制器判定並更新本機題目狀態。
      const answerResult = window.sceneController.submitQuizAnswer(selectedOption.index);
      // 有有效作答結果時更新全班共用排行榜進度。
      if (answerResult && window.MP && window.MP.joined) {
        // 使用 MP.js 傳送答對題數與首次答對題數。
        window.MP.progress(answerResult.completedCount, answerResult.firstTryCount);
        // 答對時透過 MP.js 自訂訊息通知同房間玩家。
        if (answerResult.correct) window.MP.send("stamp", { number: Number(answerResult.number), name: answerResult.name });
      // 結束有效多人答題同步。
      }
    // 結束選項答案提交。
    }
    // 判斷點擊是否位於答題卡內以阻止地圖點擊穿透。
    const clickedQuizCard = quizCardBounds && p.mouseX >= quizCardBounds.left && p.mouseX <= quizCardBounds.right && p.mouseY >= quizCardBounds.top && p.mouseY <= quizCardBounds.bottom;
    // 將滑鼠放開交給場景並略過答題卡上的地圖點擊。
    window.sceneController.handlePointerUp(p.mouseX, p.mouseY, Boolean(clickedQuizCard));
    // 將游標恢復為可拖曳的樣式。
    hintCanvas.style("cursor", "grab");
    // 阻止瀏覽器對放開滑鼠執行預設行為。
    return false;
  // 結束 p5.js 滑鼠放開處理。
  };
  // 在 p5.js 畫布上滾動滑鼠滾輪時調整攝影機縮放。
  p.mouseWheel = (event) => {
    // 阻止網頁隨著滾輪上下捲動。
    event.preventDefault();
    // 讓縮放尺寸維持於設定的合理範圍。
    viewSize = p.constrain(viewSize + event.delta * 0.025, 24, 64);
    // 將更新後的尺寸傳入 Three.js 場景控制器。
    window.sceneController.setViewSize(viewSize);
    // 阻止瀏覽器執行預設滾輪行為。
    return false;
  // 結束 p5.js 滾輪處理。
  };
  // 按下方向鍵時阻止瀏覽器捲動頁面。
  p.keyPressed = () => {
    // 只攔截四個方向鍵的預設行為。
    if ([p.UP_ARROW, p.DOWN_ARROW, p.LEFT_ARROW, p.RIGHT_ARROW].includes(p.keyCode)) return false;
  // 結束 p5.js 鍵盤按下處理。
  };
  // 瀏覽器視窗改變大小時同步更新畫布。
  p.windowResized = () => {
    // 讓 p5.js 畫布填滿新的視窗尺寸。
    p.resizeCanvas(p.windowWidth, p.windowHeight);
  // 結束視窗尺寸改變處理。
  };
// 結束 p5.js 實例模式草圖定義。
};
// 建立 p5.js 實例以啟動單一主迴圈。
new p5(createIslandSketch);
