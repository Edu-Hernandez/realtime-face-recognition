const video = document.getElementById('video');

function startCamera() {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(stream => {
                video.srcObject = stream;
                video.play();
            })
            .catch(err => {
                console.error("Error al acceder a la cámara: ", err);
            });
    } else {
        console.warn("getUserMedia no es compatible con este navegador.");
    }
}

Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
    faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
    faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
    faceapi.nets.faceExpressionNet.loadFromUri('/models'),
]).then(startCamera);

video.addEventListener('canplay', () => {
    // Crear el canvas después de que el video esté listo
    const canvas = faceapi.createCanvasFromMedia(video);
    document.body.append(canvas);

    // Definir las dimensiones del canvas
    const displaySize = { width: video.videoWidth, height: video.videoHeight };
    faceapi.matchDimensions(canvas, displaySize);

    // Detectar rostros y expresiones a intervalos
    setInterval(async () => {
        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceExpressions();

        const resizedDetections = faceapi.resizeResults(detections, displaySize);

        // Limpiar el canvas antes de dibujar nuevas detecciones
        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);

        // Dibujar detecciones, marcas faciales y expresiones
        faceapi.draw.drawDetections(canvas, resizedDetections);
        faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
        faceapi.draw.drawFaceExpressions(canvas, resizedDetections);

    }, 100); // Ejecutar la detección cada 100ms 
});
