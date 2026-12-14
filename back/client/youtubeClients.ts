export interface YoutubeClientConfig {
    targetDomain: string;
    client_id: string | null;
    client_secret: string | null;
    clientName: number;
    clientVersion: string;
    deviceMake?: string;
    deviceModel?: string;
    osName?: string;
    osVersion?: string;
    androidSdkVersion?: number;
    userAgent?: string;
    clientFormFactor?: string;
    platform?: string;
    screenPixelDensity?: number;
    embedded?: boolean;
    embedUrl?: string;
}

const list_clients: Record<string, YoutubeClientConfig> = {
    // [ experimental client ]
    // doesn't support stream kids contents
    "VISIONOS": {
        "targetDomain": "youtubei.googleapis.com",
        "client_id": null,
        "client_secret": null,
        "clientName": 101,
        "clientVersion": "1.03",
        "deviceMake": "Apple",
        "deviceModel": "RealityDevice14,1",
        "osName": "visionOS",
        "osVersion": "1.3.21O771"
    },
    "IOS_PRODUCER": {
        "targetDomain": "youtubei.googleapis.com",
        "client_id": null,
        "client_secret": null,
        "clientName": 92,
        "clientVersion": "0.149.946",
    },
    // some countries may not able to stream after 1 minute
    // might enforce SABR-only
    "ANDROID": {
        "targetDomain": "youtubei.googleapis.com",
        "client_id": null,
        "client_secret": null,
        "clientName": 3,
        "clientVersion": "21.44.528",
        "androidSdkVersion": 36,
        "userAgent": "com.google.android.youtube/21.44.528 (Linux; U; Android 16; en_US; SM-S908E Build/TP1A.220624.014) gzip",
        "osName": "Android",
        "osVersion": "16"
    },
    // doesn't support stream kids contents
    // might enforce SABR-only
    // required oauth2
    "ANDROID_VR": {
        "targetDomain": "youtubei.googleapis.com",
        "client_id": "652469312169-4lvs9bnhr9lpns9v451j5oivd81vjvu1.apps.googleusercontent.com",
        "client_secret": "3fTWrBJI5Uojm1TK7_iJCW5Z",
        "clientName": 28,
        "clientVersion": "1.65.10",
        "deviceMake": "Oculus",
        "deviceModel": "Quest 3",
        "androidSdkVersion": 35,
        "userAgent": "com.google.android.apps.youtube.vr.oculus/1.65.10 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip",
        "osName": "Android",
        "osVersion": "12L"
    },
    // doesn't support stream kids contents
    // required oauth2
    "ANDROID_VR_DOWN": {
        "targetDomain": "youtubei.googleapis.com",
        "client_id": "652469312169-4lvs9bnhr9lpns9v451j5oivd81vjvu1.apps.googleusercontent.com",
        "client_secret": "3fTWrBJI5Uojm1TK7_iJCW5Z",
        "clientName": 28,
        "clientVersion": "1.00.0",
        "deviceMake": "Oculus",
        "deviceModel": "Quest 3",
        "androidSdkVersion": 32,
        "userAgent": "com.google.android.apps.youtube.vr.oculus/1.00.0 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip",
        "osName": "Android",
        "osVersion": "12L"
    },
    // enforced SABR-only for music video
    // required youtubei.js for solve n challenge
    // required youtube cookies
    "WEB_PARENT": {
        "targetDomain": "www.youtube.com",
        "client_id": null,
        "client_secret": null,
        "clientName": 88,
        "clientVersion": "1.20260904",
        "clientFormFactor": "UNKNOWN_FORM_FACTOR",
        "deviceMake": "",
        "deviceModel": ""

    },
    // music video only
    // required youtubei.js for solve n challenge
    // support cookies
    "WEB_MUSIC": {
        "targetDomain": "music.youtube.com",
        "client_id": null,
        "client_secret": null,
        "clientName": 67,
        "clientVersion": "1.20260904",
        "clientFormFactor": "UNKNOWN_FORM_FACTOR",
        "deviceMake": "",
        "deviceModel": ""
    },
    "MWEB": {
        "targetDomain": "m.youtube.com",
        "client_id": null,
        "client_secret": null,
        "clientName": 2,
        "clientVersion": "2.20261211.00.00",
        "userAgent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
        "osName": "Android",
        "osVersion": "10",
        "deviceMake": "Generic",
        "deviceModel": "Android 10.0",
        "platform": "MOBILE",
        "clientFormFactor": "SMALL_FORM_FACTOR",
        "screenPixelDensity": 2
    },
    // required youtubei.js for solve n challenge
    // required youtube cookies
    "WEB_CREATOR": {
        "targetDomain": "studio.youtube.com",
        "client_id": null,
        "client_secret": null,
        "clientName": 62,
        "clientVersion": "1.20260904",
        "clientFormFactor": "UNKNOWN_FORM_FACTOR",
        "deviceMake": "",
        "deviceModel": ""
    },
    // required youtubei.js for solve n challenge
    // support cookies (recommended)
    "WEB_EMBEDDED": {
        "targetDomain": "www.youtube.com",
        "client_id": null,
        "client_secret": null,
        "clientName": 56,
        "clientVersion": "2.20260904.00.00",
        "clientFormFactor": "UNKNOWN_FORM_FACTOR",
        "embedded": true,
        "embedUrl": "https://www.reddit.com/",
        "deviceMake": "",
        "deviceModel": ""
    },
    // required youtubei.js for solve n challenge
    // idk if this support cookies or oauth2
    "TV": {
        "targetDomain": "www.youtube.com",
        "client_id": null,
        "client_secret": null,
        "clientName": 75,
        "clientVersion": "1.0",
        "clientFormFactor": "UNKNOWN_FORM_FACTOR",
        "deviceMake": "",
        "deviceModel": ""
    },
    // required youtubei.js for solve n challenge
    // idk if this support cookies or oauth2
    "TV_CAST": {
        "targetDomain": "www.youtube.com",
        "client_id": null,
        "client_secret": null,
        "clientName": 43,
        "clientVersion": "7.20190924",
        "clientFormFactor": "UNKNOWN_FORM_FACTOR",
        "userAgent": "Mozilla/5.0 (Linux; Android) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 CrKey/1.54.248666",
        "deviceMake": "",
        "deviceModel": ""
    }
};

export default list_clients;
