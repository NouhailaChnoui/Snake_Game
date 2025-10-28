class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Game elements
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        // Snake
        this.snake = [];
        this.snakeLength = 1;
        this.direction = { x: 1, y: 0 };
        this.newDirection = { x: 1, y: 0 };
        
        // Food
        this.food = { x: 0, y: 0 };
        
        // Game state
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.level = 1;
        this.speed = 100;
        this.foodEaten = 0;
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameOver = false;
        
        // Initialize
        this.initializeGame();
        this.bindEvents();
        this.updateDisplay();
        this.generateFood();
    }

    initializeGame() {
        // Get DOM elements
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('high-score');
        this.levelElement = document.getElementById('level');
        this.speedElement = document.getElementById('speed');
        this.lengthElement = document.getElementById('length');
        this.foodEatenElement = document.getElementById('foodEaten');
        
        // Screens
        this.startScreen = document.getElementById('startScreen');
        this.pauseScreen = document.getElementById('pauseScreen');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        
        // Buttons
        this.startBtn = document.getElementById('startBtn');
        this.resumeBtn = document.getElementById('resumeBtn');
        this.restartPauseBtn = document.getElementById('restartPauseBtn');
        this.restartBtn = document.getElementById('restartBtn');
        this.menuBtn = document.getElementById('menuBtn');
        
        // Mobile controls
        this.upBtn = document.getElementById('upBtn');
        this.downBtn = document.getElementById('downBtn');
        this.leftBtn = document.getElementById('leftBtn');
        this.rightBtn = document.getElementById('rightBtn');
        this.mobilePauseBtn = document.getElementById('mobilePauseBtn');
        this.mobileRestartBtn = document.getElementById('mobileRestartBtn');
        
        // Game over elements
        this.finalScore = document.getElementById('finalScore');
        this.finalLevel = document.getElementById('finalLevel');
        this.newHighScore = document.getElementById('newHighScore');
        this.pauseScore = document.getElementById('pauseScore');
        
        // Set high score
        this.highScoreElement.textContent = this.highScore;
    }

    bindEvents() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Game buttons
        this.startBtn.addEventListener('click', () => this.startGame());
        this.resumeBtn.addEventListener('click', () => this.resumeGame());
        this.restartPauseBtn.addEventListener('click', () => this.restartGame());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.menuBtn.addEventListener('click', () => this.showStartScreen());
        
        // Mobile controls
        this.upBtn.addEventListener('click', () => this.changeDirection(0, -1));
        this.downBtn.addEventListener('click', () => this.changeDirection(0, 1));
        this.leftBtn.addEventListener('click', () => this.changeDirection(-1, 0));
        this.rightBtn.addEventListener('click', () => this.changeDirection(1, 0));
        this.mobilePauseBtn.addEventListener('click', () => this.togglePause());
        this.mobileRestartBtn.addEventListener('click', () => this.restartGame());
        
        // Touch controls for mobile
        this.setupTouchControls();
    }

    setupTouchControls() {
        let touchStartX = 0;
        let touchStartY = 0;

        this.canvas.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            e.preventDefault();
        });

        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
        });

        this.canvas.addEventListener('touchend', (e) => {
            if (!this.gameRunning || this.gamePaused) return;

            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;

            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;

            // Determine swipe direction
            if (Math.abs(diffX) > Math.abs(diffY)) {
                // Horizontal swipe
                if (diffX > 0 && this.direction.x !== -1) {
                    this.changeDirection(1, 0); // Right
                } else if (diffX < 0 && this.direction.x !== 1) {
                    this.changeDirection(-1, 0); // Left
                }
            } else {
                // Vertical swipe
                if (diffY > 0 && this.direction.y !== -1) {
                    this.changeDirection(0, 1); // Down
                } else if (diffY < 0 && this.direction.y !== 1) {
                    this.changeDirection(0, -1); // Up
                }
            }
        });
    }

    handleKeyPress(e) {
        if (!this.gameRunning) return;

        switch(e.key) {
            case 'ArrowUp':
                if (this.direction.y !== 1) this.changeDirection(0, -1);
                break;
            case 'ArrowDown':
                if (this.direction.y !== -1) this.changeDirection(0, 1);
                break;
            case 'ArrowLeft':
                if (this.direction.x !== 1) this.changeDirection(-1, 0);
                break;
            case 'ArrowRight':
                if (this.direction.x !== -1) this.changeDirection(1, 0);
                break;
            case ' ':
                e.preventDefault();
                this.togglePause();
                break;
            case 'r':
            case 'R':
                this.restartGame();
                break;
        }
    }

    changeDirection(x, y) {
        if (this.gamePaused || !this.gameRunning) return;
        
        // Prevent 180-degree turns
        if (this.direction.x !== -x || this.direction.y !== -y) {
            this.newDirection = { x, y };
        }
    }

    startGame() {
        this.resetGame();
        this.startScreen.classList.remove('active');
        this.gameRunning = true;
        this.gameLoop();
    }

    resumeGame() {
        this.pauseScreen.classList.remove('active');
        this.gamePaused = false;
        this.gameLoop();
    }

    togglePause() {
        if (!this.gameRunning || this.gameOver) return;
        
        this.gamePaused = !this.gamePaused;
        
        if (this.gamePaused) {
            this.pauseScore.textContent = this.score;
            this.pauseScreen.classList.add('active');
        } else {
            this.pauseScreen.classList.remove('active');
            this.gameLoop();
        }
    }

    restartGame() {
        this.resetGame();
        this.pauseScreen.classList.remove('active');
        this.gameOverScreen.classList.remove('active');
        this.gameRunning = true;
        this.gameLoop();
    }

    showStartScreen() {
        this.gameOverScreen.classList.remove('active');
        this.startScreen.classList.add('active');
        this.gameRunning = false;
    }

    resetGame() {
        // Reset snake
        this.snake = [{ x: 10, y: 10 }];
        this.snakeLength = 1;
        this.direction = { x: 1, y: 0 };
        this.newDirection = { x: 1, y: 0 };
        
        // Reset game state
        this.score = 0;
        this.level = 1;
        this.speed = 100;
        this.foodEaten = 0;
        this.gamePaused = false;
        this.gameOver = false;
        
        // Generate new food
        this.generateFood();
        
        // Update display
        this.updateDisplay();
    }

    generateFood() {
        let newFood;
        let onSnake;
        
        do {
            newFood = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
            
            onSnake = this.snake.some(segment => 
                segment.x === newFood.x && segment.y === newFood.y
            );
        } while (onSnake);
        
        this.food = newFood;
    }

    gameLoop() {
        if (!this.gameRunning || this.gamePaused || this.gameOver) return;

        // Update direction
        this.direction = { ...this.newDirection };

        // Move snake
        this.moveSnake();

        // Check collisions
        if (this.checkCollisions()) {
            this.endGame();
            return;
        }

        // Check food collision
        this.checkFoodCollision();

        // Draw game
        this.draw();

        // Continue game loop
        setTimeout(() => this.gameLoop(), this.speed);
    }

    moveSnake() {
        const head = { ...this.snake[0] };
        
        // Move head
        head.x += this.direction.x;
        head.y += this.direction.y;
        
        // Add new head
        this.snake.unshift(head);
        
        // Remove tail if snake hasn't grown
        if (this.snake.length > this.snakeLength) {
            this.snake.pop();
        }
    }

    checkCollisions() {
        const head = this.snake[0];
        
        // Wall collision
        if (head.x < 0 || head.x >= this.tileCount || 
            head.y < 0 || head.y >= this.tileCount) {
            return true;
        }
        
        // Self collision (skip first segment)
        for (let i = 1; i < this.snake.length; i++) {
            if (head.x === this.snake[i].x && head.y === this.snake[i].y) {
                return true;
            }
        }
        
        return false;
    }

    checkFoodCollision() {
        const head = this.snake[0];
        
        if (head.x === this.food.x && head.y === this.food.y) {
            // Increase snake length
            this.snakeLength++;
            
            // Update score and stats
            this.score += 10 * this.level;
            this.foodEaten++;
            
            // Level up every 5 foods
            if (this.foodEaten % 5 === 0) {
                this.level++;
                this.speed = Math.max(50, 100 - (this.level - 1) * 10); // Increase speed
            }
            
            // Generate new food
            this.generateFood();
            
            // Update display
            this.updateDisplay();
        }
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw grid
        this.drawGrid();
        
        // Draw snake
        this.drawSnake();
        
        // Draw food
        this.drawFood();
    }

    drawGrid() {
        this.ctx.strokeStyle = '#1a1a1a';
        this.ctx.lineWidth = 0.5;
        
        for (let i = 0; i < this.tileCount; i++) {
            for (let j = 0; j < this.tileCount; j++) {
                this.ctx.strokeRect(
                    i * this.gridSize, 
                    j * this.gridSize, 
                    this.gridSize, 
                    this.gridSize
                );
            }
        }
    }

    drawSnake() {
        // Draw snake body
        for (let i = 0; i < this.snake.length; i++) {
            const segment = this.snake[i];
            
            // Gradient color from head to tail
            const colorValue = Math.max(50, 255 - (i / this.snake.length) * 155);
            this.ctx.fillStyle = `rgb(50, ${colorValue}, 50)`;
            
            this.ctx.fillRect(
                segment.x * this.gridSize,
                segment.y * this.gridSize,
                this.gridSize - 1,
                this.gridSize - 1
            );
            
            // Add border to segments
            this.ctx.strokeStyle = '#2E7D32';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(
                segment.x * this.gridSize,
                segment.y * this.gridSize,
                this.gridSize - 1,
                this.gridSize - 1
            );
        }
        
        // Draw snake eyes on head
        const head = this.snake[0];
        this.ctx.fillStyle = 'white';
        
        // Eye positions based on direction
        const eyeSize = 3;
        let eye1X, eye1Y, eye2X, eye2Y;
        
        if (this.direction.x === 1) { // Right
            eye1X = head.x * this.gridSize + this.gridSize - 6;
            eye1Y = head.y * this.gridSize + 6;
            eye2X = head.x * this.gridSize + this.gridSize - 6;
            eye2Y = head.y * this.gridSize + this.gridSize - 6;
        } else if (this.direction.x === -1) { // Left
            eye1X = head.x * this.gridSize + 4;
            eye1Y = head.y * this.gridSize + 6;
            eye2X = head.x * this.gridSize + 4;
            eye2Y = head.y * this.gridSize + this.gridSize - 6;
        } else if (this.direction.y === 1) { // Down
            eye1X = head.x * this.gridSize + 6;
            eye1Y = head.y * this.gridSize + this.gridSize - 6;
            eye2X = head.x * this.gridSize + this.gridSize - 6;
            eye2Y = head.y * this.gridSize + this.gridSize - 6;
        } else { // Up
            eye1X = head.x * this.gridSize + 6;
            eye1Y = head.y * this.gridSize + 4;
            eye2X = head.x * this.gridSize + this.gridSize - 6;
            eye2Y = head.y * this.gridSize + 4;
        }
        
        this.ctx.fillRect(eye1X, eye1Y, eyeSize, eyeSize);
        this.ctx.fillRect(eye2X, eye2Y, eyeSize, eyeSize);
    }

    drawFood() {
        // Draw food with glow effect
        this.ctx.fillStyle = '#FF5252';
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * this.gridSize + this.gridSize / 2,
            this.food.y * this.gridSize + this.gridSize / 2,
            this.gridSize / 2 - 2,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
        
        // Add shine effect
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * this.gridSize + this.gridSize / 2 - 3,
            this.food.y * this.gridSize + this.gridSize / 2 - 3,
            this.gridSize / 6,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
    }

    updateDisplay() {
        this.scoreElement.textContent = this.score;
        this.levelElement.textContent = this.level;
        this.speedElement.textContent = this.speed;
        this.lengthElement.textContent = this.snakeLength;
        this.foodEatenElement.textContent = this.foodEaten;
    }

    endGame() {
        this.gameOver = true;
        this.gameRunning = false;
        
        // Check for new high score
        let newHighScore = false;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
            this.highScoreElement.textContent = this.highScore;
            newHighScore = true;
        }
        
        // Update game over screen
        this.finalScore.textContent = this.score;
        this.finalLevel.textContent = this.level;
        this.newHighScore.style.display = newHighScore ? 'block' : 'none';
        
        // Show game over screen
        this.gameOverScreen.classList.add('active');
        
        // Add shake effect to canvas
        this.canvas.classList.add('game-over-shake');
        setTimeout(() => {
            this.canvas.classList.remove('game-over-shake');
        }, 500);
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});