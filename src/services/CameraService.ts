export class CameraService {
  private static instance: CameraService;
  private stream: MediaStream | null = null;
  private videoElement: HTMLVideoElement | null = null;

  private constructor() {}

  public static getInstance(): CameraService {
    if (!CameraService.instance) {
      CameraService.instance = new CameraService();
    }
    return CameraService.instance;
  }

  public async startCamera(): Promise<MediaStream> {
    console.log('[CameraService] startCamera() called');
    if (this.stream) {
      console.log('[CameraService] Returning existing stream');
      return this.stream;
    }
    
    try {
      console.log('[CameraService] Requesting getUserMedia...');
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        }
      });
      console.log('[CameraService] getUserMedia success', this.stream);
      return this.stream;
    } catch (err) {
      console.error('Error accessing camera:', err);
      throw err;
    }
  }

  public stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }
  }

  public attachVideoElement(video: HTMLVideoElement) {
    console.log('[CameraService] attachVideoElement() called', video);
    this.videoElement = video;
    if (this.stream) {
      console.log('[CameraService] Setting srcObject on video element');
      this.videoElement.srcObject = this.stream;
      this.videoElement.onloadedmetadata = () => {
        console.log('[CameraService] Video metadata loaded, calling play()');
        this.videoElement?.play().catch(e => console.error('Play failed:', e));
      };
    } else {
      console.log('[CameraService] No stream available to attach to video');
    }
  }

  public getVideoElement(): HTMLVideoElement | null {
    return this.videoElement;
  }
}

export const cameraService = CameraService.getInstance();
