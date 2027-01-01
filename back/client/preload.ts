import { resolveYoutubeMetadata } from "./youtubeConfig.ts";

export const PRELOAD_MAX_BYTES = 1024 * 1024 * 10;
export const PRELOAD_MAX_DURATION = 600;
export const PRELOAD_CONCURRENCY = 2;
export const PRELOAD_FRESH_MS = 3600000;
export const PRELOAD_TASK_TIMEOUT_MS = 60000;
export const PRELOAD_IDLE_MS = 20000;
export const PRELOAD_METADATA_TIMEOUT_MS = 30000;

let preloadActive = 0;
const preloadWaiters: Array<() => void> = [];
const preloadInFlight = new Map<string, Promise<any>>();

async function acquirePreloadSlot() {
    if (preloadActive < PRELOAD_CONCURRENCY) {
        preloadActive++;
        return;
    }
    await new Promise<void>((resolve) => preloadWaiters.push(resolve));
    preloadActive++;
}

function releasePreloadSlot() {
    preloadActive--;
    const next = preloadWaiters.shift();
    if (next) next();
}

function runPreload(key: string, task: () => Promise<any>): Promise<any> {
    let existing = preloadInFlight.get(key);
    if (!existing) {
        existing = (async () => {
            await acquirePreloadSlot();
            try {
                const taskPromise = task();
                taskPromise.catch(() => {});
                let timer: any = null;
                const timeoutPromise = new Promise((resolve) => {
                    timer = setTimeout(() => resolve(null), PRELOAD_TASK_TIMEOUT_MS);
                });
                try {
                    return await Promise.race([taskPromise, timeoutPromise]);
                } finally {
                    if (timer) clearTimeout(timer);
                }
            } finally {
                releasePreloadSlot();
            }
        })().catch(() => null);
        preloadInFlight.set(key, existing);
        existing.finally(() => {
            if (preloadInFlight.get(key) === existing) preloadInFlight.delete(key);
        });
    }
    return existing;
}

export function parseDurationToSecs(value: any): number {
    if (typeof value === "number" && value > 0) return value;
    if (typeof value !== "string") return 0;
    const parts = value.split(":").map((p) => Number(p.trim()));
    if (!parts.length || parts.some((n) => Number.isNaN(n))) return 0;
    return parts.reduce((acc, n) => acc * 60 + n, 0);
}

export function trackDurationSecs(track: any): number {
    if (!track) return 0;
    if (typeof track.durationMS === "number" && track.durationMS > 0) return Math.round(track.durationMS / 1000);
    return parseDurationToSecs(track.duration);
}

async function drainLimited(stream: any) {
    let bytes = 0;
    const iterator = stream[Symbol.asyncIterator]();
    for (;;) {
        let timer: any = null;
        const timeoutPromise = new Promise((resolve) => {
            timer = setTimeout(() => resolve("timeout"), PRELOAD_IDLE_MS);
        });
        let result: any;
        try {
            result = await Promise.race([iterator.next(), timeoutPromise]);
        } finally {
            if (timer) clearTimeout(timer);
        }
        if (result === "timeout" || result?.done) {
            try { stream.destroy?.(); } catch {}
            try { void iterator.return?.()?.catch?.(() => {}); } catch {}
            break;
        }
        bytes += (result.value as Buffer).length || 0;
        if (bytes > PRELOAD_MAX_BYTES) {
            try { stream.destroy?.(); } catch {}
            try { void iterator.return?.()?.catch?.(() => {}); } catch {}
            break;
        }
    }
}

function hasFreshYoutubeClosure(track: any) {
    const at = track?.raw?.youtubeCreateStreamAt;
    return typeof track?.raw?.youtubeCreateStream === "function"
        && !(typeof at === "number" && Date.now() - at > PRELOAD_FRESH_MS);
}

function hasFreshSoundcloudUrl(track: any) {
    const at = track?.raw?.scStreamAt;
    return !!track?.raw?.scStreamUrl
        && !(typeof at === "number" && Date.now() - at > PRELOAD_FRESH_MS);
}

const metadataInFlight = new Map<string, Promise<any>>();

function resolveMetadataDedup(videoId: string) {
    let task = metadataInFlight.get(videoId);
    if (!task) {
        const underlying = resolveYoutubeMetadata(videoId).catch(() => null);
        underlying.catch(() => {});
        let timer: any = null;
        const timeoutPromise = new Promise((resolve) => {
            timer = setTimeout(() => resolve(null), PRELOAD_METADATA_TIMEOUT_MS);
        });
        task = Promise.race([underlying, timeoutPromise]).finally(() => {
            if (timer) clearTimeout(timer);
        });
        metadataInFlight.set(videoId, task);
        task.finally(() => {
            if (metadataInFlight.get(videoId) === task) metadataInFlight.delete(videoId);
        });
    }
    return task;
}

export function preloadYoutubeTrack(track: any, knownMetadata?: any): Promise<any> {
    const videoId = track?.raw?.videoId || String(track?.url || "").match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/)?.[1];
    if (!videoId || (!knownMetadata && hasFreshYoutubeClosure(track))) return Promise.resolve(null);
    return runPreload(`yt:${track.url || videoId}`, async () => {
        const metadata = knownMetadata ?? (await resolveMetadataDedup(videoId));
        if (!metadata?.createStream) return;
        if (!track.raw) track.raw = {};
        track.raw.youtubeCreateStream = metadata.createStream;
        track.raw.youtubeCreateStreamAt = Date.now();
        const lengthSeconds = Number(metadata.lengthSeconds) || 0;
        if (lengthSeconds <= 0 || lengthSeconds > PRELOAD_MAX_DURATION || track.live) return;
        const stream = await metadata.createStream(track);
        if (!stream || typeof stream === "string" || typeof stream.getReader === "function") return;
        await drainLimited(stream);
    });
}

export function preloadBridgedTrack(track: any, streamFn: (track: any) => Promise<any>): Promise<any> {
    if (!track?.url || hasFreshYoutubeClosure(track)) return Promise.resolve(null);
    return runPreload(`bridge:${track.url}`, async () => {
        const stream = await streamFn(track);
        if (!stream || typeof stream === "string" || typeof stream.getReader === "function") return;
        const secs = trackDurationSecs(track);
        if (secs <= 0 || secs > PRELOAD_MAX_DURATION || track.live) {
            try { stream.destroy?.(); } catch {}
            return;
        }
        await drainLimited(stream);
    });
}

export function preloadSoundcloudTrack(track: any, streamFn: (track: any) => Promise<any>): Promise<any> {
    if (!track?.url || hasFreshSoundcloudUrl(track)) return Promise.resolve(null);
    return runPreload(`sc:${track.url}`, async () => {
        await streamFn(track);
    });
}

const SOURCE_EXTRACTOR_IDS: Record<string, string> = {
    soundcloud: "com.discord-player.soundcloudextractor",
    spotify: "com.discord-player.itsmaat.spotifyextractor",
    applemusic: "com.discord-player.applemusicextractor",
};

export function preloadQueuedTrack(track: any, resolveExtractor?: (identifier: string) => any) {
    try {
        const source = track?.source || track?.raw?.source;
        if (!track || !source) return;
        if (source === "youtube") {
            void preloadYoutubeTrack(track);
            return;
        }
        const identifier = SOURCE_EXTRACTOR_IDS[source];
        if (!identifier) return;
        const ext = track.extractor?.identifier === identifier ? track.extractor : resolveExtractor?.(identifier);
        if (!ext?.stream) return;
        if (source === "soundcloud") void preloadSoundcloudTrack(track, (t: any) => ext.stream(t));
        else void preloadBridgedTrack(track, (t: any) => ext.stream(t));
    } catch {}
}
