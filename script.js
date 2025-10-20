// Queue system state
let currentQueueNumber = 0;
let nextQueueNumber = 1;

// DOM elements
const currentQueueElement = document.getElementById('currentQueueNumber');
const nextQueueElement = document.getElementById('nextQueueNumber');

// Initialize the queue system
function initializeQueue() {
    loadFromLocalStorage();
    updateDisplay();
}

// Load data from localStorage if available
function loadFromLocalStorage() {
    try {
        const savedData = localStorage.getItem('hospitalQueueData');
        if (savedData) {
            const data = JSON.parse(savedData);
            currentQueueNumber = data.currentQueueNumber || 0;
            nextQueueNumber = data.nextQueueNumber || 1;
        }
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        // Reset to default values if there's an error
        currentQueueNumber = 0;
        nextQueueNumber = 1;
    }
}

// Save data to localStorage
function saveToLocalStorage() {
    try {
        const data = {
            currentQueueNumber,
            nextQueueNumber
        };
        localStorage.setItem('hospitalQueueData', JSON.stringify(data));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
}

// Update the display with current queue numbers
function updateDisplay() {
    currentQueueElement.textContent = currentQueueNumber;
    nextQueueElement.textContent = nextQueueNumber;
    
    // Add animation effect
    currentQueueElement.classList.add('animate-pulse');
    nextQueueElement.classList.add('animate-pulse');
    
    // Remove animation class after animation completes
    setTimeout(() => {
        currentQueueElement.classList.remove('animate-pulse');
        nextQueueElement.classList.remove('animate-pulse');
    }, 500);
}

// Move to the next queue number
function nextQueue() {
    // Update queue numbers
    currentQueueNumber = nextQueueNumber;
    nextQueueNumber++;
    
    // Update display and save
    updateDisplay();
    saveToLocalStorage();
    
    // Play sound effect
    playSound();
    
    // Announce queue number with voice
    announceQueueNumber(currentQueueNumber);
    
    // Show notification
    showNotification(`Antrian ${currentQueueNumber} sedang dilayani`, 'success');
}

// Reset the queue system
function resetQueue() {
    if (confirm('Apakah Anda yakin ingin mereset semua antrian?')) {
        currentQueueNumber = 0;
        nextQueueNumber = 1;
        
        updateDisplay();
        saveToLocalStorage();
        
        // Show confirmation message
        showNotification('Antrian berhasil direset!', 'success');
    }
}

// Play sound effect for queue advancement
function playSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.value = 0.1;
        
        oscillator.start();
        setTimeout(() => {
            oscillator.stop();
        }, 200);
    } catch (error) {
        console.log('Audio not supported:', error);
    }
}

// Announce queue number with voice
function announceQueueNumber(queueNumber) {
    if ('speechSynthesis' in window) {
        const speech = new SpeechSynthesisUtterance();
        speech.text = `nomor antrian berikutnya ${queueNumber}`;
        speech.lang = 'id-ID'; // Indonesian language
        speech.volume = 1;
        speech.rate = 0.9;
        speech.pitch = 1;
        
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();
        
        // Speak the announcement
        window.speechSynthesis.speak(speech);
    }
}

// Show notification message
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg text-white font-bold z-50 transform transition-all duration-300 ${
        type === 'success' ? 'bg-green-500' :
        type === 'error' ? 'bg-red-500' : 'bg-blue-500'
    } opacity-0 translate-x-full`;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('opacity-0', 'translate-x-full');
        notification.classList.add('opacity-100', 'translate-x-0');
    }, 10);
    
    // Animate out and remove
    setTimeout(() => {
        notification.classList.remove('opacity-100', 'translate-x-0');
        notification.classList.add('opacity-0', 'translate-x-full');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Keyboard shortcuts
document.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        nextQueue();
    } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        resetQueue();
    }
});

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeQueue);

// Export functions for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        nextQueue,
        resetQueue,
        initializeQueue
    };
}