document.addEventListener("DOMContentLoaded", () => {
    // --- Variables ---
    const loader = document.getElementById("loader");
    const mainContent = document.getElementById("main-content");
    const envelope = document.getElementById("openEnvelope");
    const letterModal = document.getElementById("letterModal");
    const closeModal = document.querySelector(".close-modal");
    const typewriterText = document.getElementById("typewriter-text");
    const musicBtn = document.getElementById("musicToggle");
    const bgMusic = document.getElementById("bgMusic");
    const visualizerSpans = document.querySelectorAll(".visualizer span");

    // --- Conversión automática de HEIC ---
    // Busca todas las imágenes que tengan data-heic="true" o terminen en .heic/.HEIC
    const heicImages = document.querySelectorAll('img[src$=".HEIC"], img[src$=".heic"], img[data-heic="true"]');

    heicImages.forEach(img => {
        fetch(img.src)
            .then(res => res.blob())
            .then(blob => heic2any({ blob }))
            .then(conversionResult => {
                const url = URL.createObjectURL(conversionResult);
                img.src = url;
            })
            .catch(e => {
                console.warn("No se pudo convertir la imagen HEIC (quizás no es un HEIC válido o error de red):", e);
                // Fallback opcional o dejar como está
            });
    });

    // --- Configuración de la Carta (EDITA AQUÍ) ---
    const letterContent = `
Hola mi amor,

Quería hacer algo especial para ti, algo que pudieras llevar contigo siempre.

Desde que llegaste a mi vida, todo tiene más color. Eres mi musa, mi compañera y mi mejor amiga.

Te amo por ser quien eres y estoy orgulloso de todo lo que haces no quisiera estar con nadie mas en el mundo.

Agradezco cada momento que paso contigo y espero que podamos seguir creando recuerdos juntos.

Espero que este pequeño detalle te saque una sonrisa. Te amo más de lo que las palabras pueden expresar.

¡Feliz día y gracias por estos tres años amandote! ❤️
    `.trim();

    // --- Funciones ---

    // 1. Pantalla de Carga
    setTimeout(() => {
        loader.style.opacity = "0";
        setTimeout(() => {
            loader.style.display = "none";
            mainContent.classList.remove("hidden");
            mainContent.classList.add("visible");
        }, 1000);
    }, 2000); // 2 segundos de carga simulada

    // 2. Música
    let isPlaying = false;
    const playlist = [
        "music/song1.mp3",
        "music/song2.mp3",
        "music/song3.mp3"
    ];
    let currentTrackIndex = 0;

    // Asegurarse de que no esté en bucle para que pase a la siguiente
    bgMusic.loop = false;

    function playTrack(index) {
        if (index >= playlist.length) index = 0; // Volver al inicio
        currentTrackIndex = index;
        bgMusic.src = playlist[currentTrackIndex];
        bgMusic.play()
            .then(() => {
                isPlaying = true;
                updateMusicIcon();
                visualizerSpans.forEach(span => span.style.animationPlayState = 'running');
            })
            .catch(error => console.log("Error al reproducir: ", error));
    }

    function toggleMusic() {
        if (isPlaying) {
            bgMusic.pause();
            isPlaying = false;
            updateMusicIcon();
            visualizerSpans.forEach(span => span.style.animationPlayState = 'paused');
        } else {
            // Si no tiene fuente o está pausada, reproducir
            if (!bgMusic.src || bgMusic.src === "") {
                playTrack(currentTrackIndex);
            } else {
                bgMusic.play().catch(error => console.log("Error: ", error));
                isPlaying = true;
                updateMusicIcon();
                visualizerSpans.forEach(span => span.style.animationPlayState = 'running');
            }
        }
    }

    function updateMusicIcon() {
        musicBtn.innerHTML = isPlaying ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
    }

    // Cuando termina una canción, pasar a la siguiente
    bgMusic.addEventListener('ended', () => {
        playTrack(currentTrackIndex + 1);
    });

    musicBtn.addEventListener("click", toggleMusic);

    // Intentar reproducir música al interactuar con cualquier parte de la página (para móviles)
    document.body.addEventListener("click", () => {
        if (!isPlaying && bgMusic.paused) {
            // Opcional: iniciar automáticamente al primer toque
            // playTrack(0); 
        }
    }, { once: true });


    // 3. Animación del Sobre y Carta
    envelope.addEventListener("click", () => {
        envelope.classList.add("open");

        // Esperar a que termine la animación del sobre para mostrar el modal
        setTimeout(() => {
            openModal();
        }, 800);
    });

    function openModal() {
        letterModal.style.display = "flex";
        setTimeout(() => {
            letterModal.classList.add("show");
            startTypewriter(); // Iniciar efecto de escritura
        }, 50);
    }

    closeModal.addEventListener("click", () => {
        letterModal.classList.remove("show");
        setTimeout(() => {
            letterModal.style.display = "none";
            // Opcional: Resetear el sobre
            // envelope.classList.remove("open"); 
        }, 500);
    });

    // Cerrar modal al hacer clic fuera del contenido
    window.addEventListener("click", (e) => {
        if (e.target == letterModal) {
            closeModal.click();
        }
    });

    // 4. Efecto Máquina de Escribir
    let i = 0;
    let isTyping = false;
    let textArray = [];

    function startTypewriter() {
        if (isTyping) return; // Evitar reinicios si ya está escribiendo
        isTyping = true;

        // Usar Array.from para manejar correctamente emojis y caracteres especiales
        textArray = Array.from(letterContent);
        typewriterText.innerHTML = "";
        i = 0;
        typeWriter();
    }

    function typeWriter() {
        if (i < textArray.length) {
            const char = textArray[i];

            // Tratar saltos de línea explícitos en el string
            if (char === '\n') {
                typewriterText.innerHTML += '<br>';
            } else {
                typewriterText.innerHTML += char;
            }

            i++;
            // Velocidad variable para efecto más natural
            const speed = Math.random() * (100 - 30) + 30;
            setTimeout(typeWriter, speed);
        } else {
            isTyping = false;
        }
    }
});
