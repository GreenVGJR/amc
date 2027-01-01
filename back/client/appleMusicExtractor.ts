import { AppleMusicExtractor as BaseAppleMusicExtractor } from "discord-player-applemusic";
import { preloadBridgedTrack } from "./preload.ts";

export class AppleMusicExtractor extends BaseAppleMusicExtractor {
    async handle(query: string, context: any): Promise<any> {
        const res: any = await super.handle(query, context);
        const tracks = res?.tracks || [];
        tracks.slice(0, 5).forEach((t: any) => {
            void preloadBridgedTrack(t, (tr: any) => this.stream(tr));
        });
        return res;
    }
}
