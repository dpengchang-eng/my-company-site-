(function () {
  "use strict";

  // --- Config ---
  var COLS = 17;
  var ROWS = 10;
  var TARGET_SUM = 10;
  var GAME_DURATION = 120; // seconds

  // --- DOM refs ---
  var boardEl = document.getElementById("game-board");
  var wrapperEl = document.getElementById("game-board-wrapper");
  var selectionBox = document.getElementById("selection-box");
  var overlayEl = document.getElementById("game-overlay");
  var overlayMsg = document.getElementById("overlay-message");
  var scoreEl = document.getElementById("score");
  var remainingEl = document.getElementById("remaining");
  var timerEl = document.getElementById("timer");
  var btnStart = document.getElementById("btn-start");
  var btnRestart = document.getElementById("btn-restart");

  // --- Apple SVG as inline data URL ---
  var APPLE_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="apple-img">' +
    '<defs><radialGradient id="ag" cx="40%" cy="35%" r="60%">' +
    '<stop offset="0%" stop-color="#ff6b6b" stop-opacity="0.6"/>' +
    '<stop offset="100%" stop-color="#c0392b" stop-opacity="0.8"/>' +
    '</radialGradient></defs>' +
    '<ellipse cx="50" cy="58" rx="38" ry="36" fill="#e74c3c"/>' +
    '<ellipse cx="50" cy="58" rx="38" ry="36" fill="url(#ag)"/>' +
    '<ellipse cx="38" cy="48" rx="12" ry="8" fill="#ff6b6b" opacity="0.3"/>' +
    '<path d="M50 28 Q52 15 58 10" stroke="#5d4037" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M52 22 Q60 18 65 20" fill="#27ae60" opacity="0.9"/>' +
    '</svg>';

  // --- State ---
  var cells = []; // { el, value, removed, row, col }
  var score = 0;
  var totalApples = 0;
  var removed = 0;
  var timeLeft = GAME_DURATION;
  var timerInterval = null;
  var gameRunning = false;

  // Drag state
  var isDragging = false;
  var dragStartX = 0;
  var dragStartY = 0;

  // --- Init board ---
  function createBoard() {
    boardEl.innerHTML = "";
    boardEl.style.gridTemplateColumns = "repeat(" + COLS + ", 1fr)";
    cells = [];
    score = 0;
    removed = 0;
    totalApples = COLS * ROWS;
    timeLeft = GAME_DURATION;

    scoreEl.textContent = "0";
    remainingEl.textContent = totalApples;
    timerEl.textContent = timeLeft;
    timerEl.classList.remove("warning");

    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var value = Math.floor(Math.random() * 9) + 1;
        var cell = document.createElement("div");
        cell.className = "apple-cell";
        cell.innerHTML = APPLE_SVG + '<span class="apple-num">' + value + "</span>";
        cell.dataset.row = r;
        cell.dataset.col = c;
        boardEl.appendChild(cell);

        cells.push({
          el: cell,
          value: value,
          removed: false,
          row: r,
          col: c,
        });
      }
    }
  }

  // --- Selection logic ---
  function getCellsInRect(x1, y1, x2, y2) {
    var selected = [];
    var boardRect = boardEl.getBoundingClientRect();

    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      if (c.removed) continue;

      var cellRect = c.el.getBoundingClientRect();
      var cx = cellRect.left + cellRect.width / 2;
      var cy = cellRect.top + cellRect.height / 2;

      // Check if center of cell is within the selection rectangle
      var minX = Math.min(x1, x2);
      var maxX = Math.max(x1, x2);
      var minY = Math.min(y1, y2);
      var maxY = Math.max(y1, y2);

      if (cx >= minX && cx <= maxX && cy >= minY && cy <= maxY) {
        selected.push(c);
      }
    }
    return selected;
  }

  function highlightCells(selected) {
    // Clear previous highlights
    for (var i = 0; i < cells.length; i++) {
      cells[i].el.classList.remove("selected");
    }
    for (var j = 0; j < selected.length; j++) {
      selected[j].el.classList.add("selected");
    }
  }

  function checkAndRemove(selected) {
    if (selected.length === 0) return;

    var sum = 0;
    for (var i = 0; i < selected.length; i++) {
      sum += selected[i].value;
    }

    if (sum === TARGET_SUM) {
      // Success - remove apples
      for (var j = 0; j < selected.length; j++) {
        selected[j].removed = true;
        selected[j].el.classList.add("removed");
      }
      score += selected.length;
      removed += selected.length;
      scoreEl.textContent = score;
      remainingEl.textContent = totalApples - removed;
      showFeedback(true, sum);

      // Check win
      if (removed === totalApples) {
        endGame(true);
      }
    } else {
      showFeedback(false, sum);
    }
  }

  function showFeedback(success, sum) {
    var el = document.createElement("div");
    el.className = "sum-feedback " + (success ? "success" : "fail");
    el.textContent = success ? "= " + TARGET_SUM + " !" : "= " + sum;

    // Position near the center of the viewport
    var wrapperRect = wrapperEl.getBoundingClientRect();
    el.style.left = (wrapperRect.left + wrapperRect.width / 2 - 40) + "px";
    el.style.top = (wrapperRect.top + wrapperRect.height / 2) + "px";
    document.body.appendChild(el);

    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 700);
  }

  // --- Timer ---
  function startTimer() {
    timerInterval = setInterval(function () {
      timeLeft--;
      timerEl.textContent = timeLeft;
      if (timeLeft <= 10) {
        timerEl.classList.add("warning");
      }
      if (timeLeft <= 0) {
        endGame(false);
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  // --- Game flow ---
  function startGame() {
    createBoard();
    gameRunning = true;
    overlayEl.classList.add("hidden");
    btnStart.style.display = "none";
    btnRestart.style.display = "inline-block";
    startTimer();
  }

  function endGame(isWin) {
    gameRunning = false;
    stopTimer();
    overlayEl.classList.remove("hidden");

    if (isWin) {
      overlayMsg.innerHTML =
        '恭喜通关！<div class="final-score">' + score + " 分</div>" +
        "<p style='font-size:16px;font-weight:400;color:var(--muted)'>所有苹果已消除！</p>";
    } else {
      overlayMsg.innerHTML =
        '时间到！<div class="final-score">' + score + " 分</div>" +
        "<p style='font-size:16px;font-weight:400;color:var(--muted)'>消除了 " +
        removed + " / " + totalApples + " 个苹果</p>";
    }
  }

  // --- Event listeners ---
  btnStart.addEventListener("click", startGame);
  btnRestart.addEventListener("click", startGame);

  // Mouse drag selection
  wrapperEl.addEventListener("mousedown", function (e) {
    if (!gameRunning) return;
    if (e.button !== 0) return;
    e.preventDefault();
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    selectionBox.style.display = "block";
    updateSelectionBox(e.clientX, e.clientY);
  });

  document.addEventListener("mousemove", function (e) {
    if (!isDragging) return;
    e.preventDefault();
    updateSelectionBox(e.clientX, e.clientY);

    var selected = getCellsInRect(dragStartX, dragStartY, e.clientX, e.clientY);
    highlightCells(selected);
  });

  document.addEventListener("mouseup", function (e) {
    if (!isDragging) return;
    isDragging = false;
    selectionBox.style.display = "none";

    var selected = getCellsInRect(dragStartX, dragStartY, e.clientX, e.clientY);
    highlightCells([]);
    checkAndRemove(selected);
  });

  // Touch support
  wrapperEl.addEventListener("touchstart", function (e) {
    if (!gameRunning) return;
    if (e.touches.length !== 1) return;
    e.preventDefault();
    var t = e.touches[0];
    isDragging = true;
    dragStartX = t.clientX;
    dragStartY = t.clientY;
    selectionBox.style.display = "block";
    updateSelectionBox(t.clientX, t.clientY);
  }, { passive: false });

  document.addEventListener("touchmove", function (e) {
    if (!isDragging) return;
    e.preventDefault();
    var t = e.touches[0];
    updateSelectionBox(t.clientX, t.clientY);

    var selected = getCellsInRect(dragStartX, dragStartY, t.clientX, t.clientY);
    highlightCells(selected);
  }, { passive: false });

  document.addEventListener("touchend", function (e) {
    if (!isDragging) return;
    isDragging = false;
    selectionBox.style.display = "none";

    var t = e.changedTouches[0];
    var selected = getCellsInRect(dragStartX, dragStartY, t.clientX, t.clientY);
    highlightCells([]);
    checkAndRemove(selected);
  });

  function updateSelectionBox(currentX, currentY) {
    var wrapperRect = wrapperEl.getBoundingClientRect();

    var x1 = Math.min(dragStartX, currentX) - wrapperRect.left;
    var y1 = Math.min(dragStartY, currentY) - wrapperRect.top;
    var x2 = Math.max(dragStartX, currentX) - wrapperRect.left;
    var y2 = Math.max(dragStartY, currentY) - wrapperRect.top;

    // Clamp to wrapper bounds
    x1 = Math.max(0, x1);
    y1 = Math.max(0, y1);
    x2 = Math.min(wrapperRect.width, x2);
    y2 = Math.min(wrapperRect.height, y2);

    selectionBox.style.left = x1 + "px";
    selectionBox.style.top = y1 + "px";
    selectionBox.style.width = (x2 - x1) + "px";
    selectionBox.style.height = (y2 - y1) + "px";
  }

  // --- Initial state ---
  createBoard();
})();
