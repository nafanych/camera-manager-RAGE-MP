export interface AnimateData {
    position: number[];
    rotParams: number[];
    duration: number;
};

interface CameraAnimationData {
    startPos: Vector3;
    startRot: Vector3;
    endPos: Vector3;
    endRot: Vector3;
    rotationOrder: number;
    duration: number;
    startTime: number;
};

class Camera {
    protected camera: CameraMp | null = null;

    public create(coords: Vector3, rotParams: number[], fov: number): void {
        this.destroy();

        this.camera = mp.cameras.new(
            'default',
            coords,
            new mp.Vector3(0, 0, 0),
            fov
        );

        this.camera.setActive(true);
        this.camera.setRot(rotParams[0], rotParams[1], rotParams[2], rotParams[3]);
        mp.game.cam.renderScriptCams(true, false, 0, true, false);
    };

    public destroy(): void {
        const camera = this.camera;
        this.camera = null;

        if (!camera || !mp.cameras.exists(camera)) return;

        camera.destroy();
        mp.game.cam.renderScriptCams(false, false, 0, true, false);
    };

    public setPos(coords: Vector3, rotParams: number[]): void {
        if (!this.camera || !mp.cameras.exists(this.camera)) return;

        this.camera.setCoord(coords.x, coords.y, coords.z);
        this.camera.setRot(rotParams[0], rotParams[1], rotParams[2], rotParams[3]);
    };
};

export class CameraAnimation extends Camera {
    private renderEvent: (() => void) | null = null;
    private animationData: CameraAnimationData | null = null;

    public goAnimate(data: AnimateData | string): void {
        if (!this.camera || !mp.cameras.exists(this.camera)) return;

        const { position, rotParams, duration }: AnimateData = typeof data === 'string'
            ? JSON.parse(data)
            : data;

        if (!Number.isFinite(duration)) return;

        const endPos = new mp.Vector3(position[0], position[1], position[2]);

        if (duration <= 0) {
            this.stopAnimation();
            this.setPos(endPos, rotParams);
            return;
        }

        const rotationOrder = rotParams[3];

        this.animationData = {
            startPos: this.camera.getCoord(),
            startRot: this.camera.getRot(rotationOrder),
            endPos,
            endRot: new mp.Vector3(rotParams[0], rotParams[1], rotParams[2]),
            rotationOrder,
            duration,
            startTime: Date.now()
        };

        if (!this.renderEvent) {
            this.renderEvent = () => this.onRender();
            mp.events.add('render', this.renderEvent);
        }
    };

    public destroy(): void {
        this.stopAnimation();
        super.destroy();
    };

    private onRender(): void {
        if (!this.camera || !mp.cameras.exists(this.camera)) {
            this.stopAnimation();
            return;
        }

        if (!this.animationData) return;

        const { startPos, startRot, endPos, endRot, rotationOrder, duration, startTime } = this.animationData;
        const elapsed = Math.max(Date.now() - startTime, 0);

        if (elapsed >= duration) {
            this.camera.setCoord(endPos.x, endPos.y, endPos.z);
            this.camera.setRot(endRot.x, endRot.y, endRot.z, rotationOrder);
            this.stopAnimation();
            return;
        }

        const progress = this.easeInOutQuad(elapsed / duration);

        this.camera.setCoord(
            startPos.x + (endPos.x - startPos.x) * progress,
            startPos.y + (endPos.y - startPos.y) * progress,
            startPos.z + (endPos.z - startPos.z) * progress
        );

        this.camera.setRot(
            startRot.x + (endRot.x - startRot.x) * progress,
            startRot.y + (endRot.y - startRot.y) * progress,
            startRot.z + (endRot.z - startRot.z) * progress,
            rotationOrder
        );
    };

    private stopAnimation(): void {
        if (this.renderEvent) {
            mp.events.remove('render', this.renderEvent);
            this.renderEvent = null;
        }

        this.animationData = null;
    };

    private easeInOutQuad(progress: number): number {
        return progress < 0.5
            ? 2 * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    };
};
