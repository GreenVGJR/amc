import { SpotifyExtractor as BaseSpotifyExtractor } from "discord-player-spotify";
import { preloadBridgedTrack } from "./preload.ts";

export class SpotifyExtractor extends BaseSpotifyExtractor {
    async handle(query: string, context: any): Promise<any> {
        const res: any = await super.handle(query, context);
        const tracks = res?.tracks || [];
        tracks.slice(0, 5).forEach((t: any) => {
            void preloadBridgedTrack(t, (tr: any) => this.stream(tr));
        });
        return res;
    }
}
