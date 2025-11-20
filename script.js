const videoElement = document.getElementById('webcam');
const canvasElement = document.getElementById('output');
const canvasCtx = canvasElement.getContext('2d');
let targetImage = new Image();
let camera; // define camera globally

document.getElementById('targetFace').addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (file) targetImage.src = URL.createObjectURL(file);
});

const faceMesh = new FaceMesh.FaceMesh({
  locateFile: (file) => https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}
});
faceMesh.setOptions({
  maxNumFaces: 1,
  refineLandmarks: true,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5
});

faceMesh.onResults(onResults);

function onResults(results) {
  canvasCtx.save();
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
  canvasCtx.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);

  if (results.multiFaceLandmarks.length > 0 && targetImage.src) {
    const landmarks = results.multiFaceLandmarks[0];
    let minX = 1, minY = 1, maxX = 0, maxY = 0;
    landmarks.forEach(p => {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    });
    const x = minX * canvasElement.width;
    const y = minY * canvasElement.height;
    const w = (maxX - minX) * canvasElement.width;
    const h = (maxY - minY) * canvasElement.height;

    canvasCtx.drawImage(targetImage, x - w*0.1, y - h*0.1, w*1.2, h*1.2);
  }

  canvasCtx.restore();
}

// Start camera when button is clicked
document.getElementById('startCam').addEventListener('click', () => {
  if (!camera) {
    camera = new Camera.Camera(videoElement, {
      onFrame: async () => await faceMesh.send({ image: videoElement }),
      width: 640,
      height: 480
    });
    camera.start();
  }
});