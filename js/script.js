// Estado del juego
let gameState = {
    isPlaying: false,
    isWatching: false,
    players: [
        {id: 'player1', position: 50, caught: false, winner: false},
        {id: 'player2', position: 100, caught: false, winner: false},
        {id: 'player3', position: 150, caught: false, winner: false}
    ],
    round: 1
};

// Canciones que canta el guardián
const songs = [
    "🎵 ¡Un, dos, tres! 🎵",
    "🎶 ¡El escondite inglés! 🎶",
    "👁️ ¡Me doy la vuelta! 👁️"
];

/**
 * Inicia una nueva ronda del juego
 */
function startRound() {
    if (gameState.isPlaying) return;
    
    gameState.isPlaying = true;
    gameState.isWatching = false;
    
    const guardian = document.getElementById('guardian');
    const songDisplay = document.getElementById('songDisplay');
    const status = document.getElementById('status');
    const startBtn = document.getElementById('startBtn');
    
    // El guardián mira hacia la pared
    guardian.classList.remove('watching');
    startBtn.disabled = true;
    startBtn.textContent = '🎵 Cantando...';
    
    status.textContent = `Ronda ${gameState.round} - ¡Los jugadores pueden moverse!`;
    
    // Reproducir la secuencia de canciones
    let songIndex = 0;
    const songInterval = setInterval(() => {
        songDisplay.textContent = songs[songIndex];
        songIndex++;
        
        if (songIndex >= songs.length) {
            clearInterval(songInterval);
            setTimeout(() => {
                guardianTurns();
            }, 500);
        }
    }, 800);
}

/**
 * El guardián se gira y vigila a los jugadores
 */
function guardianTurns() {
    const guardian = document.getElementById('guardian');
    const songDisplay = document.getElementById('songDisplay');
    const status = document.getElementById('status');
    const startBtn = document.getElementById('startBtn');
    
    gameState.isWatching = true;
    guardian.classList.add('watching');
    songDisplay.textContent = "👀 ¡El guardián está mirando!";
    status.textContent = "¡ALTO! El guardián está vigilando...";
    
    // Verificar si algún jugador se está moviendo
    setTimeout(() => {
        checkForMovement();
        
        setTimeout(() => {
            gameState.isPlaying = false;
            gameState.isWatching = false;
            guardian.classList.remove('watching');
            startBtn.disabled = false;
            startBtn.textContent = '🎵 Iniciar Ronda';
            
            // Verificar si hay un ganador
            if (checkWinCondition()) {
                return;
            }
            
            songDisplay.textContent = "¡Haz clic en 'Iniciar Ronda' para continuar!";
            status.textContent = `Preparando ronda ${++gameState.round}...`;
        }, 2000);
    }, 1000);
}

/**
 * Verifica si algún jugador se está moviendo cuando no debe
 */
function checkForMovement() {
    gameState.players.forEach(player => {
        const element = document.getElementById(player.id);
        if (element.classList.contains('moving')) {
            player.caught = true;
            element.classList.add('caught');
            element.classList.remove('moving');
            
            // Retroceder al inicio
            setTimeout(() => {
                player.position = Math.max(50, player.position - 100);
                updatePlayerPosition(player);
                element.classList.remove('caught');
            }, 1000);
        }
    });
}

/**
 * Mueve a los jugadores de forma aleatoria
 */
function movePlayersRandomly() {
    if (gameState.isWatching) {
        document.getElementById('status').textContent = "¡Cuidado! El guardián está mirando...";
        return;
    }
    
    if (!gameState.isPlaying) {
        document.getElementById('status').textContent = "¡Espera a que empiece la ronda!";
        return;
    }
    
    gameState.players.forEach(player => {
        if (!player.caught && !player.winner) {
            const element = document.getElementById(player.id);
            element.classList.add('moving');
            
            // Mover hacia la pared
            const movement = Math.random() * 60 + 20; // 20-80 píxeles
            player.position = Math.min(350, player.position + movement);
            updatePlayerPosition(player);
            
            setTimeout(() => {
                element.classList.remove('moving');
            }, 500);
        }
    });
}

/**
 * Actualiza la posición visual de un jugador
 * @param {Object} player - El jugador a actualizar
 */
function updatePlayerPosition(player) {
    const element = document.getElementById(player.id);
    element.style.left = player.position + 'px';
    
    // Verificar si llegó a la pared
    if (player.position >= 330) {
        player.winner = true;
        element.classList.add('winner');
        element.style.left = '330px';
    }
}

/**
 * Verifica si hay un ganador
 * @returns {boolean} - True si hay un ganador
 */
function checkWinCondition() {
    const winners = gameState.players.filter(p => p.winner);
    if (winners.length > 0) {
        const songDisplay = document.getElementById('songDisplay');
        const status = document.getElementById('status');
        
        songDisplay.textContent = "🎉 ¡Tenemos ganador! 🎉";
        status.textContent = `¡El juego ha terminado! Ganador: ${winners[0].id}`;
        
        document.getElementById('startBtn').disabled = true;
        return true;
    }
    return false;
}

/**
 * Reinicia el juego completamente
 */
function resetGame() {
    gameState = {
        isPlaying: false,
        isWatching: false,
        players: [
            {id: 'player1', position: 50, caught: false, winner: false},
            {id: 'player2', position: 100, caught: false, winner: false},
            {id: 'player3', position: 150, caught: false, winner: false}
        ],
        round: 1
    };
    
    // Resetear posiciones y clases de los jugadores
    gameState.players.forEach(player => {
        const element = document.getElementById(player.id);
        element.className = 'player';
        element.style.left = player.position + 'px';
    });
    
    // Resetear elementos de la interfaz
    document.getElementById('guardian').classList.remove('watching');
    document.getElementById('songDisplay').textContent = "¡Haz clic en 'Iniciar Ronda' para comenzar!";
    document.getElementById('status').textContent = "¡Presiona 'Iniciar Ronda' para empezar el juego!";
    document.getElementById('startBtn').disabled = false;
    document.getElementById('startBtn').textContent = '🎵 Iniciar Ronda';
}

/**
 * Maneja el click en un jugador
 * @param {string} playerId - ID del jugador clickeado
 */
function handlePlayerClick(playerId) {
    const playerElement = document.getElementById(playerId);
    
    if (gameState.isWatching) {
        document.getElementById('status').textContent = "¡No te muevas! El guardián está mirando...";
        playerElement.classList.add('caught');
        setTimeout(() => playerElement.classList.remove('caught'), 1000);
    } else if (gameState.isPlaying) {
        const player = gameState.players.find(p => p.id === playerId);
        
        if (!player.winner) {
            playerElement.classList.add('moving');
            player.position = Math.min(350, player.position + 40);
            updatePlayerPosition(player);
            
            setTimeout(() => {
                playerElement.classList.remove('moving');
            }, 300);
        }
    }
}

/**
 * Inicialización del juego cuando se carga la página
 */
document.addEventListener('DOMContentLoaded', function() {
    // Agregar event listeners a los jugadores
    document.querySelectorAll('.player').forEach(playerElement => {
        playerElement.addEventListener('click', () => {
            handlePlayerClick(playerElement.id);
        });
    });
    
    // Inicializar el juego
    resetGame();
});

// Funciones globales para los botones HTML
window.startRound = startRound;
window.resetGame = resetGame;
window.movePlayersRandomly = movePlayersRandomly;