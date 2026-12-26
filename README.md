# RAGE:MP Camera Manager

A client-side TypeScript utility for creating a scripted camera and animating its position and rotation in RAGE:MP.

## Setup

Copy [`cameraManager.ts`](cameraManager.ts) into your client-side TypeScript source directory. Import `CameraAnimation` from the script that controls your camera and build your client package as usual.

## Usage

```typescript
import { CameraAnimation } from './cameraManager';

const camera = new CameraAnimation();

camera.create(new mp.Vector3(100, 200, 300), [0, 0, 0, 2], 60);

camera.goAnimate({
    position: [400, 500, 200],
    rotParams: [0, 0, 45, 2],
    duration: 1500
});
```

`rotParams` contains three rotation angles and the rotation order: `[x, y, z, order]`. `duration` is in milliseconds. Use `setPos(coords, rotParams)` to move the camera immediately.

When the scripted camera is no longer needed, call `camera.destroy()` to return to the gameplay camera.
