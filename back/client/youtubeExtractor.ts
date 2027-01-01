import { BaseExtractor, Playlist, QueryType, Track, Util } from "discord-player";
import type { ExtractorInfo, ExtractorSearchContext, GuildQueueHistory } from "discord-player";
import { fallbackYTStream, fetchYoutubePlaylist, resolveYoutubeMetadata, searchYoutube, searchYoutubeMusic } from "./youtubeConfig.ts";
import { parseDurationToSecs, preloadYoutubeTrack } from "./preload.ts";

const YOUTUBE_URL = /^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtube\.com\/(?:watch\?|playlist\?|shorts\/|embed\/|live\/)|youtu\.be\/)/i;

function getVideoId(input: string) {
    return input.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/)?.[1] || null;
}

function getPlaylistId(input: string) {
    try {
        return new URL(input).searchParams.get("list");
    } catch {
        return null;
    }
}



export class YoutubeExtractor extends BaseExtractor {
    static identifier = "amc.youtube";
    priority = 10;

    async activate() {
        this.protocols = ["yt", "youtube"];
    }

    async deactivate() {}

    async validate(query: string, type?: any) {
        if (type === QueryType.YOUTUBE_PLAYLIST) return YOUTUBE_URL.test(query) || /^[A-Za-z0-9_-]{10,}$/.test(query);
        if (YOUTUBE_URL.test(query)) return true;
        return [QueryType.YOUTUBE, QueryType.YOUTUBE_VIDEO, QueryType.YOUTUBE_SEARCH, QueryType.AUTO, QueryType.AUTO_SEARCH].includes(type);
    }

    async handle(query: string, context: ExtractorSearchContext): Promise<ExtractorInfo> {
        const playlistId = getPlaylistId(query) || (context.type === QueryType.YOUTUBE_PLAYLIST ? query : null);
        if (playlistId && (context.type === QueryType.YOUTUBE_PLAYLIST || !getVideoId(query))) {
            const data = await fetchYoutubePlaylist(playlistId);
            if (!data) return this.createResponse(null, []);
            const tracks = data.tracks.map((result, i) => this.buildTrackFromResult(result, context, i < 5));
            const playlist = new Playlist(this.context.player, {
                title: data.title || playlistId,
                thumbnail: data.thumbnail,
                description: "",
                author: { name: data.author || "", url: "" },
                tracks: [],
                id: playlistId,
                url: `https://www.youtube.com/playlist?list=${playlistId}`,
                type: "playlist",
                source: "youtube",
            });
            playlist.tracks = tracks;
            return this.createResponse(playlist, tracks);
        }

        const videoId = getVideoId(query);
        if (videoId) {
            const metadata = await resolveYoutubeMetadata(videoId);
            return this.createResponse(null, [this.buildTrack(videoId, metadata, context)]);
        }

        const results = await searchYoutube(query, 10);
        if (results.length || (context.type !== QueryType.AUTO && context.type !== QueryType.AUTO_SEARCH)) {
            return this.createResponse(null, results.map((result, i) => this.buildTrackFromResult(result, context, i < 5)));
        }

        const soundcloud = this.context.player.extractors.get("com.discord-player.soundcloudextractor");
        return soundcloud ? soundcloud.handle(query, context) : this.createResponse(null, []);
    }

    async bridge(track: Track, _sourceExtractor?: any) {
        const title = String(track.title || "").trim();
        const author = String(track.author || "").trim();
        const srcSecs = (track as any).durationMS ? Math.round((track as any).durationMS / 1000) : parseDurationToSecs((track as any).duration);
        const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
        const scoreCandidate = (cand: { title: string; author: string; duration: string }) => {
            let score = 0;
            const candTitle = normalize(cand.title || "");
            const srcTitle = normalize(title);
            if (candTitle && srcTitle) {
                if (candTitle === srcTitle) score += 40;
                else if (candTitle.includes(srcTitle) || srcTitle.includes(candTitle)) score += 20;
            }
            const candAuthor = normalize((cand.author || "").replace(/\s*-\s*Topic$/i, ""));
            const srcAuthor = normalize(author);
            if (candAuthor && srcAuthor) {
                if (candAuthor === srcAuthor || candAuthor.includes(srcAuthor)) score += 30;
                else if (srcAuthor.includes(candAuthor)) score += 15;
            }
            const candSecs = parseDurationToSecs(cand.duration);
            if (srcSecs > 0 && candSecs > 0) {
                const diff = Math.abs(candSecs - srcSecs);
                if (diff <= 2) score += 30;
                else if (diff <= 6) score += 20;
                else if (diff <= 20) score += 8;
                else if (diff >= 60) score -= 40;
            }
            return score;
        };
        const tryCandidate = async (id: string) => {
            try {
                const metadata = await resolveYoutubeMetadata(id);
                if (metadata?.createStream) {
                    if (!track.raw) track.raw = {};
                    track.raw.youtubeCreateStream = metadata.createStream;
                    track.raw.youtubeCreateStreamAt = Date.now();
                    const stream = await metadata.createStream(track);
                    if (stream) return stream;
                }
                const stream = await fallbackYTStream(`https://www.youtube.com/watch?v=${id}`, track);
                if (stream) return stream;
            } catch { }
            return null;
        };
        const unique = (list: string[]) => [...new Set(list.filter(Boolean))];
        const musicQueries = unique([
            author && title ? `${author} - ${title}` : "",
            author && title ? `${author} - ${title} official audio` : "",
        ]);
        for (const query of musicQueries) {
            const results = await searchYoutubeMusic(query, 3);
            const scored = results
                .map((cand) => ({ cand, score: scoreCandidate(cand) }))
                .sort((a, b) => b.score - a.score);
            for (const { cand } of scored) {
                const stream = await tryCandidate(cand.id);
                if (stream) return stream;
            }
        }
        const youtubeQueries = unique([
            author && title ? `${author} - ${title} official audio` : "",
            this.createBridgeQuery(track),
            `${title} ${author}`.trim(),
        ]);
        for (const query of youtubeQueries) {
            const results = await searchYoutube(query, 1);
            const first = results[0];
            if (!first) continue;
            const stream = await tryCandidate(first.id);
            if (stream) return stream;
        }
        return null;
    }

    async stream(info: Track) {
        return fallbackYTStream(info.url, info);
    }

    async getRelatedTracks(track: Track, history: GuildQueueHistory): Promise<ExtractorInfo> {
        return this.createResponse(null, []);
    }

    private buildTrackFromResult(result: { id: string; title: string; author: string; duration: string; thumbnail: string; live: boolean }, context: ExtractorSearchContext, shouldPreload = true) {
        const track = new Track(this.context.player, {
            title: result.title,
            author: result.author,
            url: `https://www.youtube.com/watch?v=${result.id}`,
            thumbnail: result.thumbnail,
            duration: /^\d{1,2}:\d{2}(:\d{2})?$/.test(result.duration) ? result.duration : "0:00",
            live: result.live,
            source: "youtube",
            queryType: QueryType.YOUTUBE_VIDEO,
            requestedBy: context.requestedBy,
            raw: { source: "youtube", videoId: result.id, youtubeResolved: true },
        });
        if (shouldPreload) void preloadYoutubeTrack(track);
        return track;
    }

    private buildTrack(videoId: string, metadata: { title?: string; author?: string; lengthSeconds?: number; createStream?: (track: Track) => Promise<any> } | null, context: ExtractorSearchContext) {
        const lengthSeconds = Number(metadata?.lengthSeconds) || 0;
        const track = new Track(this.context.player, {
            title: metadata?.title || videoId,
            author: metadata?.author || "",
            url: `https://www.youtube.com/watch?v=${videoId}`,
            thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
            duration: lengthSeconds > 0 ? Util.buildTimeCode(Util.parseMS(lengthSeconds * 1000)) : "0:00",
            live: lengthSeconds <= 0,
            source: "youtube",
            queryType: QueryType.YOUTUBE_VIDEO,
            requestedBy: context.requestedBy,
            raw: { source: "youtube", videoId, youtubeResolved: !!metadata, youtubeCreateStream: metadata?.createStream, youtubeCreateStreamAt: metadata?.createStream ? Date.now() : undefined },
        });
        if (metadata?.createStream) void preloadYoutubeTrack(track, metadata);
        return track;
    }
}
