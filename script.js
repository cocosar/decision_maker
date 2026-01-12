// ================================
// Decision Maker - Slot Machine
// ================================

class SlotMachine {
    constructor() {
        // DOM Elements
        this.optionInput = document.getElementById('optionInput');
        this.addBtn = document.getElementById('addBtn');
        this.optionsList = document.getElementById('optionsList');
        this.lever = document.getElementById('lever');
        this.reels = [
            document.getElementById('reel1'),
            document.getElementById('reel2'),
            document.getElementById('reel3')
        ];
        this.resultPanel = document.getElementById('resultPanel');
        this.resultOption = document.getElementById('resultOption');
        this.resetBtn = document.getElementById('resetBtn');
        this.slotMachine = document.querySelector('.slot-machine');
        this.confettiCanvas = document.getElementById('confetti');
        this.confettiCtx = this.confettiCanvas.getContext('2d');
        this.themeToggle = document.getElementById('themeToggle');
        
        // State
        this.options = [];
        this.isSpinning = false;
        this.confettiParticles = [];
        this.animationId = null;
        this.isTaylorSwiftTheme = false;
        
        // Get reel item height based on screen size
        this.reelItemHeight = this.getReelItemHeight();
        
        // Initialize
        this.init();
    }
    
    getReelItemHeight() {
        const width = window.innerWidth;
        if (width <= 400) return 80;
        if (width <= 600) return 100;
        return 120;
    }
    
    init() {
        // Event Listeners
        this.addBtn.addEventListener('click', () => this.addOption());
        this.optionInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addOption();
        });
        this.lever.addEventListener('click', () => this.pullLever());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Load saved theme preference
        this.loadTheme();
        
        // Resize handler
        window.addEventListener('resize', () => {
            this.reelItemHeight = this.getReelItemHeight();
            this.resizeConfetti();
        });
        
        // Initialize confetti canvas size
        this.resizeConfetti();
        
        // Update lever state
        this.updateLeverState();
    }
    
    resizeConfetti() {
        this.confettiCanvas.width = window.innerWidth;
        this.confettiCanvas.height = window.innerHeight;
    }
    
    addOption() {
        const value = this.optionInput.value.trim();
        
        if (value === '') return;
        if (this.options.length >= 20) {
            this.shakeInput();
            return;
        }
        if (this.options.includes(value)) {
            this.shakeInput();
            return;
        }
        
        this.options.push(value);
        this.renderOptionsList();
        this.updateReels();
        this.updateLeverState();
        this.optionInput.value = '';
        this.optionInput.focus();
    }
    
    shakeInput() {
        this.optionInput.style.animation = 'none';
        this.optionInput.offsetHeight; // Trigger reflow
        this.optionInput.style.animation = 'shake 0.5s ease';
        
        // Add shake animation dynamically
        if (!document.getElementById('shake-style')) {
            const style = document.createElement('style');
            style.id = 'shake-style';
            style.textContent = `
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    20% { transform: translateX(-10px); }
                    40% { transform: translateX(10px); }
                    60% { transform: translateX(-10px); }
                    80% { transform: translateX(10px); }
                }
            `;
            document.head.appendChild(style);
        }
    }
    
    removeOption(index) {
        this.options.splice(index, 1);
        this.renderOptionsList();
        this.updateReels();
        this.updateLeverState();
    }
    
    renderOptionsList() {
        this.optionsList.innerHTML = this.options.map((opt, i) => `
            <li>
                <span>${this.escapeHtml(opt)}</span>
                <button onclick="slotMachine.removeOption(${i})">×</button>
            </li>
        `).join('');
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    updateReels() {
        const displayOptions = this.options.length > 0 ? this.options : ['?'];
        
        this.reels.forEach(reel => {
            const strip = reel.querySelector('.reel-strip');
            // Create enough items for smooth spinning (repeat options multiple times)
            let items = '';
            for (let i = 0; i < 10; i++) {
                displayOptions.forEach(opt => {
                    items += `<div class="reel-item">${this.escapeHtml(opt)}</div>`;
                });
            }
            strip.innerHTML = items;
            strip.style.transform = 'translateY(0)';
        });
    }
    
    updateLeverState() {
        if (this.options.length < 2) {
            this.lever.classList.add('disabled');
        } else {
            this.lever.classList.remove('disabled');
        }
    }
    
    pullLever() {
        if (this.isSpinning || this.options.length < 2) return;
        
        this.isSpinning = true;
        this.lever.classList.add('pulled');
        
        // Start spinning after lever animation
        setTimeout(() => {
            this.lever.classList.remove('pulled');
            this.spin();
        }, 300);
    }
    
    spin() {
        // Pick random winner
        const winnerIndex = Math.floor(Math.random() * this.options.length);
        const winner = this.options[winnerIndex];
        
        // Start all reels spinning
        this.reels.forEach(reel => {
            reel.classList.add('spinning');
        });
        
        // Stop reels one by one with delays
        const stopDelays = [2000, 2800, 3600];
        
        this.reels.forEach((reel, index) => {
            setTimeout(() => {
                this.stopReel(reel, winner);
                
                // If last reel, show result
                if (index === 2) {
                    setTimeout(() => {
                        this.showResult(winner);
                    }, 500);
                }
            }, stopDelays[index]);
        });
    }
    
    stopReel(reel, winner) {
        reel.classList.remove('spinning');
        const strip = reel.querySelector('.reel-strip');
        
        // Find position of winner in the strip
        const items = strip.querySelectorAll('.reel-item');
        let targetIndex = -1;
        
        for (let i = 0; i < items.length; i++) {
            if (items[i].textContent === winner) {
                targetIndex = i;
                break;
            }
        }
        
        // Calculate position to show winner in center
        const offset = targetIndex * this.reelItemHeight;
        
        // Animate to final position with easing
        strip.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        strip.style.transform = `translateY(-${offset}px)`;
        
        // Reset transition after animation
        setTimeout(() => {
            strip.style.transition = 'none';
        }, 800);
    }
    
    showResult(winner) {
        this.isSpinning = false;
        
        // Add winning lights effect
        this.slotMachine.classList.add('winning');
        
        // Show result panel
        this.resultOption.textContent = winner;
        this.resultPanel.classList.add('show');
        
        // Start confetti
        this.startConfetti();
    }
    
    reset() {
        // Hide result panel
        this.resultPanel.classList.remove('show');
        
        // Stop winning lights
        this.slotMachine.classList.remove('winning');
        
        // Stop confetti
        this.stopConfetti();
        
        // Reset reels
        this.reels.forEach(reel => {
            const strip = reel.querySelector('.reel-strip');
            strip.style.transition = 'none';
            strip.style.transform = 'translateY(0)';
        });
        
        // Reset state
        this.isSpinning = false;
    }
    
    // ================================
    // Confetti System
    // ================================
    
    toggleTheme() {
        this.isTaylorSwiftTheme = !this.isTaylorSwiftTheme;
        
        if (this.isTaylorSwiftTheme) {
            document.documentElement.classList.add('taylor-swift-theme');
        } else {
            document.documentElement.classList.remove('taylor-swift-theme');
        }
        
        // Save theme preference
        localStorage.setItem('taylorSwiftTheme', this.isTaylorSwiftTheme.toString());
    }
    
    loadTheme() {
        const savedTheme = localStorage.getItem('taylorSwiftTheme');
        if (savedTheme === 'true') {
            this.isTaylorSwiftTheme = true;
            document.documentElement.classList.add('taylor-swift-theme');
        }
    }
    
    startConfetti() {
        this.confettiParticles = [];
        
        // Create particles - use theme-appropriate colors
        const colors = this.isTaylorSwiftTheme 
            ? ['#ff69b4', '#ffd700', '#dda0dd', '#ffb6c1', '#ff1493', '#ffc0cb']
            : ['#ff6b9d', '#00f5ff', '#ffeb3b', '#39ff14', '#d4af37', '#ff4444'];
        
        for (let i = 0; i < 150; i++) {
            this.confettiParticles.push({
                x: Math.random() * this.confettiCanvas.width,
                y: -20 - Math.random() * 100,
                size: Math.random() * 10 + 5,
                color: colors[Math.floor(Math.random() * colors.length)],
                speedX: (Math.random() - 0.5) * 4,
                speedY: Math.random() * 3 + 2,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
                shape: Math.random() > 0.5 ? 'rect' : 'circle'
            });
        }
        
        this.animateConfetti();
    }
    
    animateConfetti() {
        this.confettiCtx.clearRect(0, 0, this.confettiCanvas.width, this.confettiCanvas.height);
        
        let activeParticles = 0;
        
        this.confettiParticles.forEach(p => {
            if (p.y < this.confettiCanvas.height + 50) {
                activeParticles++;
                
                // Update position
                p.x += p.speedX;
                p.y += p.speedY;
                p.rotation += p.rotationSpeed;
                p.speedY += 0.05; // Gravity
                
                // Draw
                this.confettiCtx.save();
                this.confettiCtx.translate(p.x, p.y);
                this.confettiCtx.rotate(p.rotation * Math.PI / 180);
                this.confettiCtx.fillStyle = p.color;
                
                if (p.shape === 'rect') {
                    this.confettiCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
                } else {
                    this.confettiCtx.beginPath();
                    this.confettiCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                    this.confettiCtx.fill();
                }
                
                this.confettiCtx.restore();
            }
        });
        
        if (activeParticles > 0) {
            this.animationId = requestAnimationFrame(() => this.animateConfetti());
        }
    }
    
    stopConfetti() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.confettiCtx.clearRect(0, 0, this.confettiCanvas.width, this.confettiCanvas.height);
        this.confettiParticles = [];
    }
}

// Initialize when DOM is ready
let slotMachine;
document.addEventListener('DOMContentLoaded', () => {
    slotMachine = new SlotMachine();
});


