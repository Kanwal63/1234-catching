document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const gameArea = document.getElementById('game-area');
    const targetNumberDisplay = document.getElementById('target-number'); // Corrected ID
    const clickCounterDisplay = document.getElementById('click-counter');
    const scoreDisplay = document.getElementById('score');
    const progressBar = document.getElementById('progress-bar');
    const stopBtn = document.getElementById('stop-btn');
    const restartBtn = document.getElementById('restart-btn');
    const winScreen = document.getElementById('win-screen');
    const finalScoreDisplay = document.getElementById('final-score');
    const playAgainBtn = document.getElementById('play-again-btn');

    // Game Variables for Numbers
    const numbers = Array.from({length: 20}, (_, i) => (i + 1).toString()); // Creates an array ['1', '2', ..., '20']
    // Naye colors add kiye hain taake har number ka alag rang ho
    const numberColors = [
        '#FF5733', '#33FF57', '#3357FF', '#FF33A1', '#A133FF', '#33FFA1', '#FFC300', '#C70039', '#900C3F', '#581845',
        '#1ABC9C', '#2ECC71', '#3498DB', '#9B59B6', '#F1C40F', '#E67E22', '#E74C3C', '#2C3E50', '#707B7C', '#27AE60'
    ];
    const CLICKS_PER_ROUND = 5;
    const BUBBLE_COUNT = 10;
    const MIN_TARGET_BUBBLES = 3;
    const TOTAL_LEVELS = numbers.length;

    let score = 0, currentClicks = 0, currentLevelIndex = 0;
    let bubbles = [], gameLoopInterval, isGameActive = false;

    // --- Game Logic ---
    function setupInitialBubbles() {
        gameArea.innerHTML = ''; bubbles = [];
        let currentTargetNumber = numbers[currentLevelIndex];
        targetNumberDisplay.textContent = currentTargetNumber; // Target display update
        updateClickCounter();
        for (let i = 0; i < BUBBLE_COUNT; i++) {
            const number = (i < MIN_TARGET_BUBBLES) ? currentTargetNumber : numbers[Math.floor(Math.random() * numbers.length)];
            createBubble(number);
        }
    }

    function createBubble(number) {
        const bubbleEl = document.createElement('div');
        bubbleEl.className = 'bubble';
        bubbleEl.textContent = number;
        
        // Har number ke liye uska makhsoos rang set karein
        const numberIndex = numbers.indexOf(number);
        const specificColor = numberColors[numberIndex % numberColors.length];
        bubbleEl.style.backgroundColor = specificColor;
        bubbleEl.style.border = `4px solid ${darkenColor(specificColor, 40)}`;

        const bubble = { el: bubbleEl, x: -100 - (Math.random() * 400), y: Math.random() * (gameArea.clientHeight - 80), speed: 0.5 + Math.random() * 1.0, radius: 40 };
        bubble.el.style.left = `${bubble.x}px`;
        bubble.el.style.top = `${bubble.y}px`;
        bubbleEl.addEventListener('click', () => handleBubbleClick(bubbleEl));
        bubbles.push(bubble);
        gameArea.appendChild(bubbleEl);
    }
    
    function handleBubbleClick(bubbleEl) {
        const clickedNumber = bubbleEl.textContent;
        if (!isGameActive || clickedNumber !== numbers[currentLevelIndex]) { return; }
        
        bubbleEl.classList.add('flash-correct');
        setTimeout(() => { bubbleEl.classList.remove('flash-correct'); }, 400);

        score += 10;
        currentClicks++;
        scoreDisplay.textContent = score;
        updateClickCounter();

        if (currentClicks >= CLICKS_PER_ROUND) {
            currentLevelIndex++;
            updateMasterProgressBar();
            if (currentLevelIndex >= TOTAL_LEVELS) {
                endGame(true);
            } else {
                transitionToNextLevel();
            }
        }
    }
    
    function updateClickCounter() {
        clickCounterDisplay.textContent = `(${currentClicks}/${CLICKS_PER_ROUND})`;
    }

    function transitionToNextLevel() {
        currentClicks = 0;
        updateClickCounter();
        const newTargetNumber = numbers[currentLevelIndex];
        targetNumberDisplay.textContent = newTargetNumber; // Target display update
        
        let wrongBubbles = bubbles.filter(b => b.el.textContent !== newTargetNumber).sort(() => Math.random() - 0.5);
        for(let i = 0; i < MIN_TARGET_BUBBLES; i++) {
            if(wrongBubbles[i]) {
                wrongBubbles[i].el.textContent = newTargetNumber;
                // Naye number ke mutabiq rang bhi update karein
                const numberIndex = numbers.indexOf(newTargetNumber);
                const specificColor = numberColors[numberIndex % numberColors.length];
                wrongBubbles[i].el.style.backgroundColor = specificColor;
                wrongBubbles[i].el.style.border = `4px solid ${darkenColor(specificColor, 40)}`;
            }
        }
    }
    
    // --- Animation and Collision Loop ---
    function gameLoop() {
        if (!isGameActive) return;
        bubbles.forEach((bubble, index) => {
            bubble.x += bubble.speed;
            for (let i = index + 1; i < bubbles.length; i++) {
                const otherBubble = bubbles[i];
                const dx = bubble.x - otherBubble.x; const dy = bubble.y - otherBubble.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const minDistance = bubble.radius + otherBubble.radius;
                if (distance < minDistance) { const overlap = minDistance - distance; bubble.y += overlap / 4; otherBubble.y -= overlap / 4; }
            }
            if (bubble.y < 0) bubble.y = 0;
            if (bubble.y > gameArea.clientHeight - 80) bubble.y = gameArea.clientHeight - 80;
            if (bubble.x > gameArea.clientWidth) { bubble.x = -100; bubble.y = Math.random() * (gameArea.clientHeight - 80); }
            bubble.el.style.left = `${bubble.x}px`;
            bubble.el.style.top = `${bubble.y}px`;
        });
    }

    // --- Control and Helper Functions ---
    function darkenColor(color, amount) { let usePound = false; if (color[0] == "#") { color = color.slice(1); usePound = true; } let num = parseInt(color, 16); let r = (num >> 16) - amount; if (r < 0) r = 0; let b = ((num >> 8) & 0x00FF) - amount; if (b < 0) b = 0; let g = (num & 0x0000FF) - amount; if (g < 0) g = 0; return (usePound ? "#" : "") + (g | (b << 8) | (r << 16)).toString(16).padStart(6, '0'); }
    function updateMasterProgressBar() { const percentage = (currentLevelIndex / TOTAL_LEVELS) * 100; progressBar.style.width = `${percentage}%`; }
    function startGame() { score = 0; currentLevelIndex = 0; currentClicks = 0; scoreDisplay.textContent = score; winScreen.style.display = 'none'; isGameActive = true; updateMasterProgressBar(); setupInitialBubbles(); gameLoopInterval = setInterval(gameLoop, 20); }
    function stopGame() { isGameActive = false; clearInterval(gameLoopInterval); }
    function endGame(isWin) { stopGame(); if (isWin) { finalScoreDisplay.textContent = score; winScreen.style.display = 'flex'; }}
    restartBtn.addEventListener('click', startGame);
    playAgainBtn.addEventListener('click', startGame);
    stopBtn.addEventListener('click', () => { isGameActive = !isGameActive; if (isGameActive) { stopBtn.textContent = "روکیں"; stopBtn.style.backgroundColor = '#f44336'; } else { stopBtn.textContent = "جاری رکھیں"; stopBtn.style.backgroundColor = '#4caf50'; } });
    
    // Initial Start
    startGame();
});