class CardCountTrainer {
    constructor() {
        this.numDecks = 6;
        this.shoe = [];
        this.shownCards = [];
        this.currentCardIndex = 0;
        this.runningCount = 0;
        this.isTraining = false;
        this.isPaused = false;
        this.intervalId = null;
        
        // Speed settings (in milliseconds)
        this.speeds = {
            slow: 2000,
            medium: 1000,
            fast: 500,
            veryfast: 300
        };
        this.currentSpeed = 'medium';
        
        // Statistics
        this.stats = {
            totalRounds: 0,
            correctAnswers: 0,
            incorrectAnswers: 0,
            runningCountErrors: [],
            trueCountErrors: []
        };
        
        this.loadStats();
        this.updateDisplay();
    }
    
    // Card and Deck Management
    createNewShoe() {
        this.shoe = [];
        const suits = ['♠', '♥', '♦', '♣'];
        const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        
        for (let deck = 0; deck < this.numDecks; deck++) {
            for (let suit of suits) {
                for (let value of values) {
                    this.shoe.push({
                        value: value,
                        suit: suit
                    });
                }
            }
        }
        
        this.shuffleShoe();
    }
    
    shuffleShoe() {
        for (let i = this.shoe.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.shoe[i], this.shoe[j]] = [this.shoe[j], this.shoe[i]];
        }
    }
    
    // Card Counting Logic
    getCardCountValue(card) {
        const value = card.value;
        if (['2', '3', '4', '5', '6'].includes(value)) {
            return 1;
        } else if (['10', 'J', 'Q', 'K', 'A'].includes(value)) {
            return -1;
        }
        return 0; // 7, 8, 9
    }
    
    calculateRunningCount() {
        let count = 0;
        for (let card of this.shownCards) {
            count += this.getCardCountValue(card);
        }
        return count;
    }
    
    calculateTrueCount(runningCount) {
        const cardsShown = this.shownCards.length;
        const totalCards = this.numDecks * 52;
        const cardsRemaining = totalCards - cardsShown;
        const decksRemaining = Math.max(0.5, cardsRemaining / 52);
        return runningCount / decksRemaining;
    }
    
    getDecksRemaining() {
        const cardsShown = this.shownCards.length;
        const totalCards = this.numDecks * 52;
        const cardsRemaining = totalCards - cardsShown;
        return Math.max(0.5, cardsRemaining / 52);
    }
    
    // Speed Control
    setSpeed(speed) {
        this.currentSpeed = speed;
        document.querySelectorAll('.speed-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
        
        const speedNames = {
            slow: 'Langsam',
            medium: 'Mittel',
            fast: 'Schnell',
            veryfast: 'Sehr schnell'
        };
        document.getElementById('speedDisplay').textContent = speedNames[speed];
        
        // If training is active, restart with new speed
        if (this.isTraining && !this.isPaused) {
            clearInterval(this.intervalId);
            this.startCardLoop();
        }
    }
    
    // Training Control
    startTraining() {
        this.createNewShoe();
        this.shownCards = [];
        this.currentCardIndex = 0;
        this.runningCount = 0;
        this.isTraining = true;
        this.isPaused = false;
        
        document.getElementById('startBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;
        document.getElementById('stopBtn').disabled = false;
        document.getElementById('answerSection').style.display = 'none';
        document.getElementById('resultSection').style.display = 'none';
        
        this.startCardLoop();
    }
    
    startCardLoop() {
        this.showNextCard();
        this.intervalId = setInterval(() => {
            this.showNextCard();
        }, this.speeds[this.currentSpeed]);
    }
    
    showNextCard() {
        if (this.currentCardIndex >= this.shoe.length) {
            this.finishTraining();
            return;
        }
        
        const card = this.shoe[this.currentCardIndex];
        this.shownCards.push(card);
        this.currentCardIndex++;
        this.runningCount = this.calculateRunningCount();
        
        this.displayCard(card);
        this.updateProgress();
    }
    
    pauseTraining() {
        if (this.isPaused) {
            // Resume
            this.isPaused = false;
            this.startCardLoop();
            document.getElementById('pauseBtn').textContent = 'Pause';
        } else {
            // Pause
            this.isPaused = true;
            clearInterval(this.intervalId);
            document.getElementById('pauseBtn').textContent = 'Fortsetzen';
        }
    }
    
    stopTraining() {
        clearInterval(this.intervalId);
        this.isTraining = false;
        this.isPaused = false;
        
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
        document.getElementById('stopBtn').disabled = true;
        document.getElementById('pauseBtn').textContent = 'Pause';
        
        if (this.shownCards.length > 0) {
            this.showAnswerInput();
        } else {
            this.resetDisplay();
        }
    }
    
    finishTraining() {
        clearInterval(this.intervalId);
        this.isTraining = false;
        
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
        document.getElementById('stopBtn').disabled = true;
        
        this.showAnswerInput();
    }
    
    // Answer Handling
    showAnswerInput() {
        document.getElementById('answerSection').style.display = 'block';
        document.getElementById('runningCountInput').value = '';
        document.getElementById('trueCountInput').value = '';
        document.getElementById('runningCountInput').focus();
    }
    
    checkAnswer() {
        const userRunningCount = parseInt(document.getElementById('runningCountInput').value);
        const userTrueCount = parseFloat(document.getElementById('trueCountInput').value);
        
        if (isNaN(userRunningCount) || isNaN(userTrueCount)) {
            alert('Bitte beide Felder ausfüllen!');
            return;
        }
        
        const correctRunningCount = this.runningCount;
        const correctTrueCount = this.calculateTrueCount(correctRunningCount);
        
        const runningCountError = Math.abs(userRunningCount - correctRunningCount);
        const trueCountError = Math.abs(userTrueCount - correctTrueCount);
        
        // Consider answer correct if true count is within 0.5
        const isCorrect = runningCountError === 0 && trueCountError <= 0.5;
        
        // Update statistics
        this.stats.totalRounds++;
        if (isCorrect) {
            this.stats.correctAnswers++;
        } else {
            this.stats.incorrectAnswers++;
        }
        this.stats.runningCountErrors.push(runningCountError);
        this.stats.trueCountErrors.push(trueCountError);
        
        this.saveStats();
        this.showResult(isCorrect, {
            userRunningCount,
            userTrueCount,
            correctRunningCount,
            correctTrueCount,
            runningCountError,
            trueCountError
        });
    }
    
    showResult(isCorrect, data) {
        document.getElementById('answerSection').style.display = 'none';
        const resultSection = document.getElementById('resultSection');
        const resultTitle = document.getElementById('resultTitle');
        const resultContent = document.getElementById('resultContent');
        
        resultSection.style.display = 'block';
        
        if (isCorrect) {
            resultTitle.textContent = '✅ Perfekt! Korrekt!';
            resultTitle.className = 'correct';
        } else {
            resultTitle.textContent = '❌ Nicht ganz richtig';
            resultTitle.className = 'incorrect';
        }
        
        resultContent.innerHTML = `
            <div class="result-row">
                <div class="result-item">
                    <span class="result-label">Dein Running Count:</span>
                    <span class="result-value ${data.runningCountError === 0 ? 'correct' : 'incorrect'}">${data.userRunningCount}</span>
                </div>
                <div class="result-item">
                    <span class="result-label">Korrekter Running Count:</span>
                    <span class="result-value correct">${data.correctRunningCount}</span>
                </div>
            </div>
            <div class="result-row">
                <div class="result-item">
                    <span class="result-label">Dein True Count:</span>
                    <span class="result-value ${data.trueCountError <= 0.5 ? 'correct' : 'incorrect'}">${data.userTrueCount.toFixed(1)}</span>
                </div>
                <div class="result-item">
                    <span class="result-label">Korrekter True Count:</span>
                    <span class="result-value correct">${data.correctTrueCount.toFixed(1)}</span>
                </div>
            </div>
            <div class="result-row">
                <div class="result-item">
                    <span class="result-label">Karten gezeigt:</span>
                    <span class="result-value">${this.shownCards.length} / ${this.shoe.length}</span>
                </div>
                <div class="result-item">
                    <span class="result-label">Decks übrig:</span>
                    <span class="result-value">${this.getDecksRemaining().toFixed(1)}</span>
                </div>
            </div>
        `;
        
        this.updateDisplay();
    }
    
    nextRound() {
        document.getElementById('resultSection').style.display = 'none';
        this.resetDisplay();
        document.getElementById('startBtn').disabled = false;
    }
    
    // Display Functions
    displayCard(card) {
        const display = document.getElementById('currentCard');
        const isRed = ['♥', '♦'].includes(card.suit);
        
        display.innerHTML = `
            <div class="card-large ${isRed ? 'red' : 'black'}">
                <div class="card-top-large">${card.value}${card.suit}</div>
                <div class="card-bottom-large">${card.value}${card.suit}</div>
            </div>
        `;
        
        document.getElementById('cardCounter').textContent = 
            `Karte ${this.shownCards.length} / ${this.shoe.length}`;
    }
    
    resetDisplay() {
        document.getElementById('currentCard').innerHTML = 
            '<div class="waiting-message">Klicke "Start Training" um zu beginnen</div>';
        document.getElementById('cardCounter').textContent = 'Karte 0 / 0';
        document.getElementById('progressBar').style.width = '0%';
    }
    
    updateProgress() {
        const progress = (this.shownCards.length / this.shoe.length) * 100;
        document.getElementById('progressBar').style.width = `${progress}%`;
        document.getElementById('cardsShown').textContent = this.shownCards.length;
    }
    
    updateDisplay() {
        // Update statistics
        document.getElementById('totalRounds').textContent = this.stats.totalRounds;
        document.getElementById('correctAnswers').textContent = this.stats.correctAnswers;
        document.getElementById('incorrectAnswers').textContent = this.stats.incorrectAnswers;
        
        const accuracy = this.stats.totalRounds > 0 
            ? ((this.stats.correctAnswers / this.stats.totalRounds) * 100).toFixed(1)
            : 0;
        document.getElementById('accuracy').textContent = `${accuracy}%`;
        
        const avgRunningError = this.stats.runningCountErrors.length > 0
            ? (this.stats.runningCountErrors.reduce((a, b) => a + b, 0) / this.stats.runningCountErrors.length).toFixed(1)
            : 0;
        document.getElementById('avgRunningError').textContent = avgRunningError;
        
        const avgTrueError = this.stats.trueCountErrors.length > 0
            ? (this.stats.trueCountErrors.reduce((a, b) => a + b, 0) / this.stats.trueCountErrors.length).toFixed(1)
            : 0;
        document.getElementById('avgTrueError').textContent = avgTrueError;
    }
    
    // Statistics Management
    saveStats() {
        localStorage.setItem('cardCountStats', JSON.stringify(this.stats));
    }
    
    loadStats() {
        const saved = localStorage.getItem('cardCountStats');
        if (saved) {
            this.stats = JSON.parse(saved);
        }
    }
    
    resetStats() {
        if (confirm('Möchtest du wirklich alle Statistiken zurücksetzen?')) {
            this.stats = {
                totalRounds: 0,
                correctAnswers: 0,
                incorrectAnswers: 0,
                runningCountErrors: [],
                trueCountErrors: []
            };
            this.saveStats();
            this.updateDisplay();
        }
    }
}

// Initialize trainer
const trainer = new CardCountTrainer();

// Enter key support for answer inputs
document.addEventListener('DOMContentLoaded', () => {
    const runningCountInput = document.getElementById('runningCountInput');
    const trueCountInput = document.getElementById('trueCountInput');
    
    if (runningCountInput && trueCountInput) {
        runningCountInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                trueCountInput.focus();
            }
        });
        
        trueCountInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                trainer.checkAnswer();
            }
        });
    }
});
