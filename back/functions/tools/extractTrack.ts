import type { IForgeFunction } from "@tryforge/forgescript";
export default {
    name: "extractTrack",
    params: [{
        name: "url", // string
        description: "To provide a information",
        required: true
    },
    {
        name: "userAgent", // string
        description: "Spoof Client",
        required: false
    },
    {
        name: "limitChar", // int
        description: "Limit Character to 2000",
        required: false
    }],
    code: `
    $let[url;$env[url]]
    $let[spliturl;$advancedTextSplit[$get[url];://;1]]
    $let[agent;$if[$or[$env[userAgent]==;$env[userAgent]==null];$callFunction[configMusic;default_userAgent_desktop];$env[userAgent]]]

    $if[$advancedTextSplit[$get[url];/share/;1]!=;
    $let[resolvedshare;$djsEval[fetch(ctx.getKeyword("url")).then(a=>a.url).catch()]]
    $if[$or[$get[resolvedshare]==;$get[resolvedshare]==undefined]==false;
    $let[url;$replace[$get[resolvedshare];threads.net;threads.com]]
    $let[spliturl;$advancedTextSplit[$get[url];://;1]]
    ]
    ]

    $jsonLoad[filterid;$callFunction[filterMediaID;https://$get[spliturl]]]
    $onlyIf[$or[$env[filterid;id]==null;$env[filterid;type]==null]!=true;$return]
    $arrayLoad[results]
    $let[redgifsretry;0]
    $localFunction[redgifsget;
    $if[$get[redgifsretry]>=2;$return]
    $let[redgifstoken;$getCache[initclientmusic;authmusic_redgifs]]
    $if[$get[redgifstoken]==;
    $callFunction[generateAuth;redgifs;;true]
    $let[redgifstoken;$getCache[initclientmusic;authmusic_redgifs]]
    ]
    $if[$get[redgifstoken]==;
    $let[redgifsst;0]
    $return
    ]
    $httpAddHeader[User-Agent;$callFunction[configMusic;default_userAgent_desktop]]
    $httpAddHeader[Accept;application/json]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Origin;https://www.redgifs.com]
    $httpAddHeader[Referer;https://www.redgifs.com/]
    $httpAddHeader[Authorization;Bearer $get[redgifstoken]]
    $httpSetContentType[Text]
    $let[redgifsst;$httpRequest[https://api.redgifs.com/v2/gifs/$get[redgifsid];GET;redgifsbody]]
    $if[$or[$get[redgifsst]==401;$get[redgifsst]==403];
    $letSum[redgifsretry;1]
    $callFunction[generateAuth;redgifs;;true]
    $callLocalFunction[redgifsget]
    ]
    $return
    ]

    $if[$env[filterid;type]==youtube;
    $let[tryattempt;0]
    $localFunction[refreshyt;
    $if[$env[retry]==true;
    $if[$get[tryattempt]>=3;$return]
    $letSum[tryattempt;1]
    ]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpSetBody[{"videoId":"$env[filterid;id]","context":{"client":{"clientName":2,"clientVersion":"2.20261231","visitorData":"$getCache[initclientmusic;authmusic_youtube_visitor]"}}}]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Cookie;$getCache[initclientmusic;authmusic_youtube_tempcookies]]
    $httpSetContentType[Text]
    $let[http;$httpRequest[https://m.youtube.com/youtubei/v1/player?prettyPrint=false&fields=responseContext(visitorData),playabilityStatus,videoDetails(videoId,title,lengthSeconds,channelId,isCrawlable,viewCount,author,isPrivate,isLiveContent);POST;reshttp]]
    $jsonLoad[reshttp;$env[reshttp]]
    $c[Fallback]
    $if[$and[$env[reshttp;playabilityStatus;status]!=OK;$env[reshttp;videoDetails;videoId]==];
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Cookie;$getCache[initclientmusic;authmusic_youtube_tempcookies]]
    $httpSetContentType[Text]
    $let[http2;$httpRequest[https://www.youtube.com/watch?v=$env[filterid;id];GET]]
    $let[outputhtyt;$advancedTextSplit[$httpResult;var ytInitialData =;1;\\;;0]]
    $onlyIf[$isJSON[$get[outputhtyt]];$callLocalFunction[refreshyt;true] $return]
    $jsonLoad[reshttptest;{}]
    $jsonLoad[reshttp2;$get[outputhtyt]]
    $jsonLoad[resfindindex;$env[reshttp2;contents;twoColumnWatchNextResults;results;results;contents]]
    $!jsonSet[reshttptest;videoId;$env[reshttp2;currentVideoEndpoint;watchEndpoint;videoId]]
    $!jsonSet[reshttptest;title;$env[reshttp2;contents;twoColumnWatchNextResults;results;results;contents;$arrayFindIndex[resfindindex;g;$checkCondition[$env[g;videoPrimaryInfoRenderer]!=]];videoPrimaryInfoRenderer;title;runs;0;text]]
    $!jsonSet[reshttptest;lengthSeconds;0] $c[i couldn't find which data return that]
    $!jsonSet[reshttptest;channelId;$env[reshttp2;contents;twoColumnWatchNextResults;results;results;contents;$arrayFindIndex[resfindindex;g;$checkCondition[$env[g;videoSecondaryInfoRenderer]!=]];videoSecondaryInfoRenderer;owner;videoOwnerRenderer;navigationEndpoint;browseEndpoint;browseId]]
    $!jsonSet[reshttptest;isCrawlable;true] $c[i couldn't find which data return that]
    $!jsonSet[reshttptest;viewCount;"$advancedReplace[$advancedTextSplit[$env[reshttp2;contents;twoColumnWatchNextResults;results;results;contents;$arrayFindIndex[resfindindex;g;$checkCondition[$env[g;videoPrimaryInfoRenderer]!=]];videoPrimaryInfoRenderer;viewCount;videoViewCountRenderer;viewCount;simpleText]; ;0];,;;.;]"]
    $!jsonSet[reshttptest;author;$env[reshttp2;contents;twoColumnWatchNextResults;results;results;contents;$arrayFindIndex[resfindindex;g;$checkCondition[$env[g;videoSecondaryInfoRenderer]!=]];videoSecondaryInfoRenderer;owner;videoOwnerRenderer;title;runs;0;text]]
    $!jsonSet[reshttptest;isPrivate;$checkCondition[$arrayFindIndex[resfindindex;g;$checkCondition[$env[g;videoPrimaryInfoRenderer]!=]]==-1]]
    $!jsonSet[reshttptest;isLiveContent;$if[$env[reshttp2;contents;twoColumnWatchNextResults;results;results;contents;$arrayFindIndex[resfindindex;g;$checkCondition[$env[g;videoPrimaryInfoRenderer]!=]];videoPrimaryInfoRenderer;viewCount;videoViewCountRenderer;isLive]!=;$env[reshttp2;contents;twoColumnWatchNextResults;results;results;contents;$arrayFindIndex[resfindindex;g;$checkCondition[$env[g;videoPrimaryInfoRenderer]!=]];videoPrimaryInfoRenderer;viewCount;videoViewCountRenderer;isLive];$startsWith[$env[reshttp2;contents;twoColumnWatchNextResults;results;results;contents;$arrayFindIndex[resfindindex;g;$checkCondition[$env[g;videoPrimaryInfoRenderer]!=]];videoPrimaryInfoRenderer;dateText;simpleText];Started streaming]]]
    $let[results;{"status":null,"results":$if[$env[reshttptest;videoId]==;null;$jsonStringify[reshttptest]]}]
    ;
    $if[$env[reshttp;responseContext;visitorData]!=;$setCache[initclientmusic;authmusic_youtube_visitor;$env[reshttp;responseContext;visitorData]]]
    $let[results;{"status":null,"results":$if[$env[reshttp;videoDetails]==;null;$env[reshttp;videoDetails]]}]
    ]
    ;retry]
    $callLocalFunction[refreshyt;false]
    ]
    $if[$env[filterid;type]==soundcloud;
    $let[keturl;https://$get[spliturl]]
    $if[$charCount[$advancedTextSplit[$get[spliturl];/;0];.]>=2;$!djsEval[fetch(ctx.getKeyword("keturl"), { method: "HEAD" }).then(a => ctx.setKeyword("keturl", a.url)).catch()]]
    $let[tryattempt;0]
    $localFunction[refreshsoundcloud;
    $if[$env[retry]==true;$letSum[tryattempt;1]]
    $onlyIf[$get[tryattempt]<3;$return]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpSetContentType[Text]
    $let[httpscf;$httpRequest[https://api-v2.soundcloud.com/resolve?url=$get[keturl]&client_id=$getCache[initclientmusic;authmusic_soundcloud];GET;reshttp]]
    $if[$get[httpscf]==429;$callLocalFunction[refreshsoundcloud;true] $return]
    $let[a;$env[reshttp]]
    $return
    ;retry]
    $callLocalFunction[refreshsoundcloud;false]
    $let[results;{"status":null,"results":$if[$get[a]=={};null;$get[a]]}]
    ]
    $if[$env[filterid;type]==spotify;
    $let[tryattempt;0]
    $localFunction[refreshspotify;
    $if[$env[retry]==true;
    $onlyIf[$get[tryattempt]<3;$return]
    $callFunction[generateAuth;spotify;;false]
    $letSum[tryattempt;1]
    ]
    $let[mdhedroute_spotify;{
    "App-Platform": "WebPlayer",
    "Authorization": "Bearer $getCache[initclientmusic;authmusic_spotify]",
    "Sec-Fetch-Site": "none",
    "User-Agent": "$get[agent]"
    }]
    $let[mdquery;https://api.spotify.com/v1/tracks/$advancedTextSplit[$env[filterid;id];/;1]?market=US]
    $let[b;$djsEval[const { request, Agent } = require("undici")\\; request(ctx.getKeyword("mdquery"), { dispatcher: new Agent({ connect: { family: 4 } }), headers: JSON.parse(ctx.getKeyword("mdhedroute_spotify")), method: "GET" }).then(a => { ctx.setKeyword('http', a.statusCode)\\; return a.body.text() }).catch()]]
    $onlyIf[$or[$get[http]==401;$get[http]==400]!=true;$callLocalFunction[refreshspotify;true]]
    $if[$or[$get[http]==403;$get[http]==429];
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpSetContentType[Text]
    $let[http;$httpRequest[https://open.spotify.com/embed/$env[filterid;id]?utm_source=oembed;GET;a]]
    $if[$get[http]==403;
    $let[a;null]
    ;
    $let[a;$advancedTextSplit[$env[a];type="application/json">;1;</script>;0]]
    ]
    ;
    $let[a;$get[b]]
    ]
    $let[results;{"status":null,"results":$if[$get[a]==;null;$get[a]]}]
    ;retry]
    $callLocalFunction[refreshspotify;false]
    ]
    $if[$env[filterid;type]==applemusic;
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Accept-Language;en]
    $httpAddHeader[Accept;*/*]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpSetContentType[Text]
    $let[http;$httpRequest[https://itunes.apple.com/lookup?id=$env[filterid;id];GET;a]]
    $jsonLoad[a;$env[a]]
    $let[results;{"status":null,"results":$if[$env[a;results;0]==;null;$env[a;results;0]]}]
    ]
    $if[$env[filterid;type]==tiktokmob;
    $let[uamib;$callFunction[configMusic;default_userAgent_mobile]]
    $let[testtempjr;$djsEval[fetch("https://www.tiktok.com/t/$env[filterid;id]", { headers: { 'User-Agent': ctx.getKeyword("uamib") } }).then(a => a.url).catch()]]
    $jsonLoad[filterid;$callFunction[filterMediaID;$get[testtempjr]]]
    $onlyIf[$or[$env[filterid;id]==;$env[filterid;id]==null]!=true;$return]
    ]
    $if[$env[filterid;type]==tiktok;
    $let[ttcounting;0]
    $localFunction[fetchttdl;
    $if[$get[ttcounting]>=10;$return]
    $if[$env[retry]==true;$letSum[ttcounting;1]]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Accept-Language;en]
    $if[$get[ttcounting]>=3;$httpAddHeader[User-Agent;$get[agent]]]
    $httpAddHeader[Cookie;$getCache[initclientmusic;authmusic_tiktok]]
    $httpAddHeader[Referer;https://www.tiktok.com/404?fromUrl=/a]
    $httpAddHeader[Sec-Fetch-Dest;document]
    $httpAddHeader[Sec-Fetch-Mode;navigate]
    $httpAddHeader[Sec-Fetch-Site;same-origin]
    $httpSetContentType[Text]
    $let[http;$httpRequest[https://www.tiktok.com/@/video/$env[filterid;id]?_r=1;GET]]
    $jsonLoad[a;$advancedTextSplit[$httpResult;"webapp.video-detail":;1;,"webapp;0]]
    $if[$isJSON[$env[a]]==false;$callLocalFunction[fetchttdl;true] $return]
    ;retry]
    $callLocalFunction[fetchttdl;false]
    $if[$env[a;statusCode]!=0;$return[{"status":null,"results":{"error":"$env[a;statusMsg]"}}]]
    $jsonLoad[b;$default[$env[a;itemInfo;itemStruct];{}]]
    $if[$env[b;author]==;
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Accept-Language;en]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Cookie;$getCache[initclientmusic;authmusic_tiktok]]
    $httpSetContentType[Text]
    $let[http;$httpRequest[https://www.tiktok.com/embed/v2/$env[filterid;id];GET]]
    $if[$or[$get[http]==200;$isJSON[$httpResult]]==false;$return[{"status":null,"results":{"error":"IP blocked"}}]]
    $jsonLoad[a;$advancedTextSplit[$httpResult;type="application/json">;1;</script>;0]]
    $onlyIf[$env[a;source;data;/embed/v2/$env[filterid;id];videoData]!=;$return[{"status":null,"results":{"error":"Content unavailable"}}]]
    $jsonLoad[b;$env[a;source;data;/embed/v2/$env[filterid;id];videoData]]
    ]
    $let[results;{"status":null,"results":$if[$env[b]==;null;$jsonStringify[b]]}]
    ]
    $if[$env[filterid;type]==tiktokmusic;
    $let[tryattempt;0]
    $localFunction[refreshvm;
    $if[$env[retry]==true;
    $onlyIf[$get[tryattempt]<10;$return]
    $letSum[tryattempt;1]
    ]
    $httpSetContentType[Text]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Accept;application/json]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Accept-Language;en]
    $httpAddHeader[Cookie;$getCache[initclientmusic;authmusic_tiktok]]
    $httpAddHeader[X-Khronos;$round[$divide[$getTimestamp;1000]]]
    $httpAddHeader[X-Argus;]
    $c[Doesn't require to solve challenge for this, for now]
    $!httpRequest[https://api-boot.tiktokv.com/aweme/v1/music/aweme/?music_id=$env[filterid;id]&aid=1233&device_id=$getCache[initclientmusic;authmusic_tiktok_did]&odinId=$getCache[initclientmusic;authmusic_tiktok_odinid]&user_is_login=true&cookie_enabled=true&region=&referer=;GET;a]
    $onlyIf[$env[a]!=;$callLocalFunction[refreshvm;true]]
    $jsonLoad[a;$env[a]]
    $jsonLoad[a;$env[a;aweme_list]]
    $let[index;$arrayFindIndex[a;b;$checkCondition[$env[b;added_sound_music_info;mid]==$env[filterid;id]]]]
    $if[$get[index]==-1;
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Accept-Language;en]
    $httpAddHeader[Accept;*/*]
    $httpAddHeader[User-Agent;$callFunction[configMusic;default_userAgent_bot]]
    $httpSetContentType[Text]
    $let[nsdgltt;$httpRequest[https://www.tiktok.com/oembed?url=https://www.tiktok.com/music/-$env[filterid;id];GET;nnoian]]
    $if[$get[nsdgltt]!=200;$return]
    $jsonLoad[nsdglvjon;$env[nnoian]]
    $let[stctitle;$env[nsdglvjon;author_name]]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Accept-Language;en]
    $httpAddHeader[Accept;*/*]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Cookie;$getCache[initclientmusic;authmusic_tiktok]]
    $httpAddHeader[X-Khronos;$round[$divide[$getTimestamp;1000]]]
    $httpAddHeader[X-Argus;]
    $!httpRequest[https://api-boot.tiktokv.com/aweme/v1/music/search/?count=10&cursor=0&aid=1988&device_id=$getCache[initclientmusic;authmusic_tiktok_did]&odinId=$getCache[initclientmusic;authmusic_tiktok_odinid]&user_is_login=false&cookie_enabled=true&region=&referer=&keyword=$get[stctitle];GET;c]
    $onlyIf[$env[c]!=;$return]
    $jsonLoad[c;$env[c]]
    $jsonLoad[c;$env[c;music_info_list]]
    $jsonLoad[c;$env[c;$arrayFindIndex[c;k;$checkCondition[$env[k;music;id_str]==$env[filterid;id]]]]]
    $let[results;{"status":null,"results":$if[$env[c]==;null;$env[c;music]]}]
    ;
    $let[results;{"status":null,"results":$if[$env[a;$get[index]]==;null;$env[a;$get[index];music]]}]
    ]
    ;retry]
    $callLocalFunction[refreshvm;false]
    ]
    $if[$env[filterid;type]==facebook;
    $let[url;https://web.facebook.com$advancedTextSplit[$get[url];facebook.com;1]]
    $!djsEval[fetch(ctx.getKeyword("url"), { method: "HEAD", headers: { "Accept": "text/html, */*" } }).then(a => ctx.setKeyword("url", a.url)).catch()]
    $jsonLoad[resolvedfbid;$callFunction[filterMediaID;$get[url]]]
    $httpSetBody[lsd=$getCache[initclientmusic;authmusic_instagram_lsd]&fb_api_caller_class=RelayModern&fb_api_req_friendly_name=PolarisLoggedOutDesktopWWWPostRootContentQuery&server_timestamps=true&variables={"feedLocation":"COMET_MEDIA_VIEWER","privacySelectorRenderLocation":"COMET_MEDIA_VIEWER","renderLocation":"comet_media_viewer","nodeID":"$default[$env[resolvedfbid;id];$env[filterid;id]]","scale":1,"shouldShowComments":false}&doc_id=28067965802883859]
    $httpAddHeader[Accept;*/*]
    $httpAddHeader[Content-Type;application/x-www-form-urlencoded]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Sec-Fetch-Site;same-origin]
    $httpAddHeader[X-ASBD-ID;359341]
    $httpAddHeader[X-FB-LSD;$getCache[initclientmusic;authmusic_instagram_lsd]]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpSetContentType[Text]
    $let[uynsdfp;$httpRequest[https://www.facebook.com/api/graphql;POST;noiio]]
    $arrayLoad[kka;
;$env[noiio]]
    $let[results;{"status":null,"results":$if[$typeof[$env[kka;0]]==object;$env[kka;0];null]}]
    ]
    $if[$env[filterid;type]==instagram;
    $c[Instagram GraphQL Api]
    $httpSetBody[lsd=$getCache[initclientmusic;authmusic_instagram_lsd]&fb_api_caller_class=RelayModern&fb_api_req_friendly_name=PolarisLoggedOutDesktopWWWPostRootContentQuery&server_timestamps=true&variables={"media_id":"$callFunction[codeToIdInstagram;$advancedTextSplit[$env[filterid;id];/;$charCount[$env[filterid;id];/]]]"}&doc_id=27130156389949648]
    $httpAddHeader[Accept;*/*]
    $httpAddHeader[Content-Type;application/x-www-form-urlencoded]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Sec-Fetch-Site;same-origin]
    $if[$getCache[initclientmusic;authmusic_instagram_csrf]!=;
    $httpAddHeader[X-CSRFToken;$getCache[initclientmusic;authmusic_instagram_csrf]]
    ]
    $httpAddHeader[X-ASBD-ID;359341]
    $httpAddHeader[X-FB-LSD;$getCache[initclientmusic;authmusic_instagram_lsd]]
    $httpAddHeader[X-IG-App-ID;$default[$getCache[initclientmusic;authmusic_instagram_appid];936619743392459]]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpSetContentType[Text]
    $let[uynsdfp;$httpRequest[https://www.instagram.com/api/graphql;POST]]
    $if[$typeof[$httpResult]==object;$jsonLoad[lck;$httpResult]]
    $if[$or[$env[lck]==;$env[lck;data;require_login]==true;$get[uynsdfp]==403;$get[uynsdfp]==429];
    $c[Instagram Embed Webpage]
    $httpAddHeader[Accept;text/html, */*]
    $httpAddHeader[Accept-Language;en]
    $httpAddHeader[Sec-Fetch-Dest;iframe]
    $httpAddHeader[Sec-Fetch-Site;none]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Referer;https://www.instagram.com/]
    $httpSetContentType[Text]
    $let[uynsdf;$httpRequest[https://www.instagram.com/p/$advancedTextSplit[$env[filterid;id];/;$charCount[$env[filterid;id];/]]/embed?_fb_noscript=1;GET]]
    $if[$or[$get[uynsdf]==403;$get[uynsdf]==429];
    $c[Instagram Webpage]
    $httpAddHeader[Accept;text/html, */*]
    $httpAddHeader[Accept-Language;en]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Sec-Fetch-Dest;document]
    $httpAddHeader[Sec-Fetch-Site;none]
    $httpSetContentType[Text]
    $let[uynsd;$httpRequest[https://www.instagram.com/p/$advancedTextSplit[$env[filterid;id];/;$charCount[$env[filterid;id];/]];GET]]
    $onlyIf[$or[$get[uynsd]==403;$get[uynsd]==429]!=true;$return[{"status":null,"results":{"error":"Sign in for view this content"}}]]
    $arrayLoad[iru;script type="application/json";$httpResult]
    $jsonLoad[irk;$default[$advancedTextSplit[$env[iru;$arrayFindIndex[iru;r;$checkCondition[$advancedTextSplit[$env[r];"RelayPrefetchedStreamCache";1;"xig_polaris_media";1]!=]]];data-sjs>;1;</script>;0];{}]]
    $jsonLoad[lcpr;$default[$env[irk;require;0;3;0;__bbox;require];{}]]
    $let[findbboxindex;$arrayFindIndex[lcpr;ot;$checkCondition[$env[ot;3;1;__bbox;result;data;xig_polaris_media]!=]]]
    $jsonLoad[lck;$default[$env[irk;require;0;3;0;__bbox;require;$get[findbboxindex];3;1;__bbox;result;data;xig_polaris_media;if_not_gated_logged_out];{}]]
    $onlyIf[$env[lck;pk]!=;$return[{"status":null,"results":{"error":"Not a video or you don't have permission to view it"}}]]
    ;
    $let[temdata;$advancedTextSplit[$httpResult;"contextJSON":";1;"}\\]\\];0]]
    $jsonLoad[kvo;$replace[$get[temdata];\\\\\;]]
    $jsonLoad[lck;$env[kvo;gql_data]]
    ]
    ;
    $jsonLoad[lck;$default[$env[lck;data;xig_polaris_media;if_not_gated_logged_out];{}]]
    ]
    $let[results;{"status":null,"results":$jsonStringify[lck]}]
    ]
    $if[$env[filterid;type]==instagramaudio;
    $httpSetBody[audio_cluster_id=$env[filterid;id]&max_id&original_sound_audio_asset_id=$env[filterid;id]]
    $httpAddHeader[Content-Type;application/x-www-form-urlencoded]
    $httpAddHeader[User-Agent;Instagram 414.0.0 Android]
    $httpAddHeader[Sec-Fetch-Site;same-origin]
    $httpAddHeader[Origin;https://i.instagram.com]
    $httpAddHeader[Accept-Language;en]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpSetContentType[Text]
    $!httpRequest[https://i.instagram.com/api/v1/clips/music/;POST]
    $onlyIf[$isJSON[$httpResult];$return]
    $jsonLoad[lkig;$httpResult]
    $let[results;{"status":null,"results":$if[$env[lkig;items;0]==;null;$jsonStringify[lkig]]}]
    ]
    $if[$env[filterid;type]==bandcamp;
    $httpSetContentType[Text]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Accept-Language;en]
    $!httpRequest[$env[filterid;id];GET]
    $let[a;$advancedTextSplit[$httpResult;data-tralbum=";1;";0]]
    $let[a;$djsEval[require("entities").decodeHTML(ctx.getKeyword("a"))]]
    $jsonLoad[a;$default[$get[a];{}]]
    $if[$env[a;trackinfo;0;artist]==null;
    $let[b;$advancedTextSplit[$httpResult;data-band=";1;";0]]
    $let[b;$djsEval[require("entities").decodeHTML(ctx.getKeyword("b"))]]
    $jsonLoad[b;$default[$get[b];{}]]
    $!jsonSet[a;trackinfo;0;artist;$env[b;name]]
    ]
    $let[results;{"status":null,"results":$if[$env[a;trackinfo]==;null;$env[a;trackinfo;0]]}]
    ]
    $if[$env[filterid;type]==twitter;
    $let[twitterid;$env[filterid;id]]
    $let[twittersignedurl;$djsEval[(async()=>{
    const {JSDOM}=require('jsdom')\\;
    let captured=''\\;
    try{
    const dom=await JSDOM.fromURL('https://platform.x.com/embed/Tweet.html?id='+ctx.getKeyword("twitterid")+'&dnt=false&embedId=twitter-widget-0',{resources:'usable',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(window){
    const OrigXHR=window.XMLHttpRequest\\;
    window.XMLHttpRequest=function(){
    const xhr=new OrigXHR()\\;
    const origOpen=xhr.open.bind(xhr)\\;
    xhr.open=function(m,u){
    if(String(u).indexOf('tweet-result')>=0&&!captured) captured=String(u)\\;
    return origOpen(m,u)\\;
    }\\;
    return xhr\\;
    }\\;
    }})\\;
    for(let i=0;i<150&&!captured;i++){await new Promise(r=>setTimeout(r,100))\\;}
    try{dom.window.close()\\;}catch(e){}
    }catch(e){}
    return captured\\;
    })()]]
    $if[$get[twittersignedurl]==;$return[{"status":null,"results":{"error":"Item not found"}}]]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Accept-Language;en]
    $httpAddHeader[Accept;*/*]
    $httpAddHeader[Sec-Fetch-Dest;iframe]
    $httpAddHeader[Sec-Fetch-Site;none]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Origin;https://platform.x.com]
    $httpAddHeader[Referer;https://platform.x.com/embed/Tweet.html?id=$get[twitterid]]
    $!httpRequest[$get[twittersignedurl]&_=$randomString[16];GET]
    $if[$typeof[$httpResult]==string;$return[{"status":null,"results":{"error":"Item not found"}}]]
    $jsonLoad[thers;$httpResult]
    $if[$env[thers;tombstone;text;text]!=;$return[{"status":null,"results":{"error":"$env[thers;tombstone;text;text]"}}]]
    $let[results;{"status":null,"results":$if[$env[thers]==;null;$jsonStringify[thers]]}]
    ]
    $if[$env[filterid;type]==threads;
    $if[$advancedTextSplit[$get[url];/share/;1]!=;
    $let[sharelk;$get[url]]
    $let[resolvedlk;$djsEval[fetch(ctx.getKeyword("sharelk")).then(a=>a.url).catch()]]
    $jsonLoad[filterid;$callFunction[filterMediaID;$get[resolvedlk]]]
    ]
    $httpAddHeader[Accept;text/html, */*]
    $httpAddHeader[Accept-Language;en]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Sec-Fetch-Dest;iframe]
    $httpAddHeader[Sec-Fetch-Site;none]
    $httpAddHeader[Referer;https://www.threads.com/]
    $httpSetContentType[Text]
    $let[uynsd;$httpRequest[https://www.threads.com/@/post/$env[filterid;id]/embed?_fb_noscript=1;GET]]
    $onlyIf[$or[$get[uynsd]==403;$get[uynsd]==429]!=true;$return[{"status":null,"results":{"error":"Sign in for view this content"}}]]
    $let[vra1;$default[$advancedTextSplit[$httpResult;class="HeaderLink"><span>;1;</span>;0];null]]
    $let[vra2;$default[$advancedTextSplit[$httpResult;class="BodyTextContainer"><span>;1;</span>;0];null]]
    $let[vra3;$default[$advancedTextSplit[$httpResult;source src=";1;";0];]]
    $let[vra1;$djsEval[require("entities").decodeHTML(ctx.getKeyword("vra1"))]]
    $let[vra2;$djsEval[require("entities").decodeHTML(ctx.getKeyword("vra2"))]]
    $let[vra3;$djsEval[require("entities").decodeHTML(ctx.getKeyword("vra3"))]]
    $jsonLoad[rty;{}]
    $!jsonSet[rty;author;$get[vra1]]
    $!jsonSet[rty;title;$get[vra2]]
    $!jsonSet[rty;media;$get[vra3]]
    $!jsonSet[rty;postid;$env[filterid;id]]
    $arrayLoad[thimgs]
    $arrayLoad[thraw;MediaScrollImageContainer"><img class="img" src=";$httpResult]
    $arraySlice[thraw;thraw;1;10]
    $arrayForEach[thraw;thim;$arrayPush[thimgs;$djsEval[require("entities").decodeHTML(ctx.getEnvironmentKey("thim").split('"')[0\\])]]]
    $arrayPush[thimgs;$advancedTextSplit[$httpResult;og:image" content=";1;";0]]
    $!jsonSet[rty;images;$env[thimgs]]
    $let[results;{"status":null,"results":$jsonStringify[rty]}]
    ]
    $if[$env[filterid;type]==redditshare;
    $let[sharelk;$get[url]]
    $let[redditcookie;$getCache[initclientmusic;authmusic_reddit]]
    $let[redditagent;$get[agent]]
    $let[resolvedlk;$djsEval[fetch(ctx.getKeyword("sharelk"),{headers:{cookie:ctx.getKeyword("redditcookie"),"user-agent":ctx.getKeyword("redditagent")}}).then(a=>a.url).catch()]]
    $jsonLoad[filterid;$callFunction[filterMediaID;$get[resolvedlk]]]
    $onlyIf[$env[filterid;type]==reddit;$return[{"status":null,"results":{"error":"Could not resolve Reddit share link"}}]]
    ]
    $if[$env[filterid;type]==reddit;
    $c[Reddit oEmbed]
    $let[reddittitle;]
    $let[redditauthor;]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Accept;application/json]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $if[$getCache[initclientmusic;authmusic_reddit]!=;$httpAddHeader[Cookie;$getCache[initclientmusic;authmusic_reddit]]]
    $httpSetContentType[Text]
    $let[redditostatus;$httpRequest[https://www.reddit.com/oembed?url=https://www.reddit.com/r/reddit/comments/$env[filterid;id];GET;redditoembedbody]]
    $let[redditoembedbody;$default[$env[redditoembedbody];]]
    $let[redditurl;https://www.reddit.com/comments/$env[filterid;id]/]
    $if[$and[$get[redditostatus]==200;$isJSON[$get[redditoembedbody]]]==true;
    $jsonLoad[redditoembed;$get[redditoembedbody]]
    $let[redditurl;$default[$advancedTextSplit[$env[redditoembed;html];href=";1;";0];$get[redditurl]]]
    $let[reddittitle;$default[$env[redditoembed;title];$get[reddittitle]]]
    $let[redditauthor;$default[$env[redditoembed;author_name];$get[redditauthor]]]
    ]

    $arrayLoad[redditimgs]
    $let[redditmedia;]
    $let[redditjsonok;false]

    $c[Reddit JSON]
    $let[tempCookiesRedditEnv;$djsEval[process.env.REDDIT_SESSION]]
    $if[$or[$get[tempCookiesRedditEnv]==;$get[tempCookiesRedditEnv]==undefined]==false;
    $let[redditrurl;$if[$endsWith[$get[redditurl];/];$get[redditurl].json;$get[redditurl]/.json]]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Accept;application/json]
    $httpAddHeader[Accept-Language;en-US]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Referer;$get[redditurl]]
    $if[$getCache[initclientmusic;authmusic_reddit]!=;$httpAddHeader[Cookie;$getCache[initclientmusic;authmusic_reddit]]]
    $httpSetContentType[Text]
    $let[redditrstatus;$httpRequest[$get[redditrurl];GET;redditrbody]]
    $let[redditrbody;$default[$env[redditrbody];]]
    $if[$and[$get[redditrstatus]==200;$isJSON[$get[redditrbody]]]==true;
    $jsonLoad[redditjson;$get[redditrbody]]
    $let[redditpostid;$env[redditjson;0;data;children;0;data;id]]
    $if[$or[$get[redditpostid]==;$get[redditpostid]==undefined;$get[redditpostid]==null]==false;
    $jsonLoad[redditpost;$env[redditjson;0;data;children;0;data]]
    $let[redditjsonok;true]

    $c[Reddit JSON fields]
    $let[reddittitle;$default[$env[redditpost;title];$get[reddittitle]]]
    $if[$get[reddittitle]==undefined;$let[reddittitle;]]
    $let[reddittitle;$djsEval[require("entities").decodeHTML(ctx.getKeyword("reddittitle"))]]
    $let[redditauthor;$default[$env[redditpost;author];$get[redditauthor]]]
    $if[$get[redditauthor]==undefined;$let[redditauthor;]]
    $let[redditauthor;$djsEval[require("entities").decodeHTML(ctx.getKeyword("redditauthor"))]]
    $let[redditcontent;$default[$env[redditpost;selftext_html];$env[redditpost;selftext]]]
    $if[$get[redditcontent]==undefined;$let[redditcontent;]]
    $let[redditcontent;$djsEval[require("entities").decodeHTML(ctx.getKeyword("redditcontent"))]]
    $let[redditposturl;$default[$env[redditpost;url_overridden_by_dest];$default[$env[redditpost;url];$env[redditpost;crosspost_parent_list;0;url_overridden_by_dest]]]]
    $if[$get[redditposturl]==undefined;$let[redditposturl;]]
    $let[redditposturl;$djsEval[require("entities").decodeHTML(ctx.getKeyword("redditposturl"))]]
    $let[redditcontent;$trim[$get[redditcontent] $get[redditposturl]]]
    $let[redditparenturl;$env[redditpost;crosspost_parent_list;0;url]]
    $if[$or[$get[redditparenturl]==;$get[redditparenturl]==undefined;$get[redditparenturl]==null]==false;
    $let[redditparenturl;$djsEval[require("entities").decodeHTML(ctx.getKeyword("redditparenturl"))]]
    $let[redditcontent;$trim[$get[redditcontent] $get[redditparenturl]]]
    ]

    $c[Reddit JSON gallery]
    $jsonLoad[redditgalleryitems;$default[$env[redditpost;gallery_data;items];{}]]
    $if[$arrayLength[redditgalleryitems]==0;
    $jsonLoad[redditgalleryitems;$default[$env[redditpost;crosspost_parent_list;0;gallery_data;items];{}]]
    ]
    $jsonLoad[redditmm;$default[$env[redditpost;media_metadata];{}]]
    $jsonLoad[redditmmentries;$jsonEntries[redditmm]]
    $if[$arrayLength[redditmmentries]==0;
    $jsonLoad[redditmm;$default[$env[redditpost;crosspost_parent_list;0;media_metadata];{}]]
    $jsonLoad[redditmmentries;$jsonEntries[redditmm]]
    ]
    $arrayForEach[redditgalleryitems;rgitem;
    $let[rgmid;$env[rgitem;media_id]]
    $let[rgurl;$default[$env[redditmm;$get[rgmid];s;u];$env[redditmm;$get[rgmid];s;gif]]]
    $if[$or[$get[rgurl]==;$get[rgurl]==undefined]==false;
    $let[rgurl;$djsEval[require("entities").decodeHTML(ctx.getKeyword("rgurl"))]]
    $arrayPush[redditimgs;$get[rgurl]]
    ]
    ]
    $if[$and[$arrayLength[redditimgs]==0;$arrayLength[redditmmentries]>0]==true;
    $arrayForEach[redditmmentries;rmentry;
    $let[rmurl;$default[$env[rmentry;1;s;u];$env[rmentry;1;s;gif]]]
    $if[$or[$get[rmurl]==;$get[rmurl]==undefined]==false;
    $let[rmurl;$djsEval[require("entities").decodeHTML(ctx.getKeyword("rmurl"))]]
    $arrayPush[redditimgs;$get[rmurl]]
    ]
    ]
    ]

    $c[Reddit JSON video]
    $jsonLoad[redditrvideo;$default[$env[redditpost;secure_media;reddit_video];$default[$env[redditpost;media;reddit_video];$default[$env[redditpost;crosspost_parent_list;0;secure_media;reddit_video];$default[$env[redditpost;crosspost_parent_list;0;media;reddit_video];{}]]]]]
    $let[redditvurl;$default[$env[redditrvideo;fallback_url];$default[$env[redditrvideo;hls_url];$env[redditrvideo;dash_url]]]]
    $if[$or[$get[redditvurl]==;$get[redditvurl]==undefined;$get[redditvurl]==null]==false;
    $let[redditvidid;$advancedTextSplit[$get[redditvurl];v.redd.it/;1;/;0]]
    $if[$get[redditvidid]!=;$let[redditmedia;https://v.redd.it/$get[redditvidid]]]
    ]
    $if[$get[redditvidid]==;
    $jsonLoad[redditmmvideos;$jsonEntries[redditmm]]
    $arrayForEach[redditmmvideos;rmv;
    $if[$env[rmv;1;e]==RedditVideo;
    $if[$get[redditvidid]==;$let[redditvidid;$env[rmv;1;id]]]
    ]
    ]
    ]
    $if[$get[redditvidid]==;
    $let[redditurlvideo;$default[$env[redditpost;url_overridden_by_dest];$env[redditpost;url]]]
    $if[$checkContains[$get[redditurlvideo];v.redd.it/];$let[redditvidid;$advancedTextSplit[$get[redditurlvideo];v.redd.it/;1;/;0]]]
    ]
    $if[$get[redditvidid]!=;$if[$get[redditmedia]==;$let[redditmedia;https://v.redd.it/$get[redditvidid]]]]

    $c[Reddit JSON images]
    $let[redditdirectimg;$default[$env[redditpost;url_overridden_by_dest];$env[redditpost;url]]]
    $if[$get[redditdirectimg]==undefined;$let[redditdirectimg;]]
    $let[redditdirecthost;$advancedTextSplit[$get[redditdirectimg];/;2]]
    $if[$or[$get[redditdirecthost]==i.redd.it;$get[redditdirecthost]==preview.redd.it];
    $let[redditdirectimg;$djsEval[require("entities").decodeHTML(ctx.getKeyword("redditdirectimg"))]]
    $arrayPush[redditimgs;$get[redditdirectimg]]
    ]
    $if[$arrayLength[redditimgs]==0;
    $jsonLoad[redditpreviews;$default[$env[redditpost;preview;images];{}]]
    $arrayForEach[redditpreviews;rpimg;
    $let[rpsrc;$env[rpimg;source;url]]
    $if[$or[$get[rpsrc]==;$get[rpsrc]==undefined;$get[rpsrc]==null]==false;
    $let[rpsrc;$djsEval[require("entities").decodeHTML(ctx.getKeyword("rpsrc"))]]
    $arrayPush[redditimgs;$get[rpsrc]]
    ]
    $jsonLoad[rpres;$default[$env[rpimg;resolutions];{}]]
    $arrayForEach[rpres;rpresitem;
    $let[rpurl;$env[rpresitem;url]]
    $if[$and[$or[$get[rpurl]==;$get[rpurl]==undefined;$get[rpurl]==null]==false;$checkContains[$get[rpurl];width=1080]]==true;
    $let[rpurl;$djsEval[require("entities").decodeHTML(ctx.getKeyword("rpurl"))]]
    $arrayPush[redditimgs;$get[rpurl]]
    ]
    ]
    ]
    ]
    $arrayUnique[redditimgs;redditimgs]
    $arraySlice[redditimgs;redditimgs;0;10]
    $let[redditexthost;$advancedTextSplit[$get[redditposturl];/;2]]
    $if[$and[$get[redditmedia]==;$get[redditposturl]!=;$or[$checkContains[$env[redditpost;post_hint];video];$checkContains[$env[redditpost;crosspost_parent_list;0;post_hint];video];$get[redditexthost]==x.com;$get[redditexthost]==www.x.com;$get[redditexthost]==twitter.com;$get[redditexthost]==www.twitter.com;$get[redditexthost]==mobile.twitter.com];$get[redditexthost]!=reddit.com;$get[redditexthost]!=www.reddit.com;$get[redditexthost]!=i.redd.it;$get[redditexthost]!=v.redd.it;$get[redditexthost]!=preview.redd.it;$get[redditexthost]!=external-preview.redd.it;$get[redditexthost]!=redgifs.com;$get[redditexthost]!=www.redgifs.com];
    $let[redditextmedia;$callFunction[fallbackPlaybackTrack;$get[redditposturl];v]]
    $if[$and[$get[redditextmedia]!=;$get[redditextmedia]!=null;$get[redditextmedia]!=live;$advancedTextSplit[$get[redditextmedia];|;0]!=bot]==true;
    $let[redditmedia;$get[redditextmedia]]
    $arraySlice[redditimgs;redditimgs;0;1]
    ]
    ]
    $if[$get[redditmedia]==;
$let[redditmedia;$env[redditimgs;0]]
$if[$or[$get[redditmedia]==;$get[redditmedia]==undefined;$get[redditmedia]==null];$let[redditmedia;]]
]
    ]
    ]
    ]
    ]

    $if[$or[$get[redditjsonok]==false;$get[redditvidid]!=];
    $c[Reddit partial-post]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Accept;text/vnd.reddit.partial+html, text/html]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Referer;https://www.reddit.com/]
    $if[$getCache[initclientmusic;authmusic_reddit]!=;$httpAddHeader[Cookie;$getCache[initclientmusic;authmusic_reddit]]]
    $httpSetContentType[Text]
    $let[redditpstatus;$httpRequest[https://www.reddit.com/svc/shreddit/partial-post/reddit/t3_$env[filterid;id]?render-mode=partial;GET;redditpbody]]
    $let[redditpbody;$default[$env[redditpbody];]]
    $let[redditpok;$and[$get[redditpstatus]==200;$charCount[$trim[$get[redditpbody]]]>0;$checkContains[$get[redditpbody];<shreddit-post]]]

    $if[$get[redditpok]==true;
    $let[redditposttag;$advancedTextSplit[$get[redditpbody];<shreddit-post ;1;>;0]]
    $let[reddittitle;$advancedTextSplit[$get[redditposttag];post-title=";1;";0]]
    $let[redditauthor;$advancedTextSplit[$get[redditposttag];author=";1;";0]]
    $let[reddittitle;$djsEval[require("entities").decodeHTML(ctx.getKeyword("reddittitle"))]]
    $let[redditauthor;$djsEval[require("entities").decodeHTML(ctx.getKeyword("redditauthor"))]]

    $c[Reddit video]
    $let[redditdashraw;$advancedTextSplit[$get[redditpbody];<shreddit-player;1;single-playback;1;packaged-media-json=";1;";0]]
    $if[$get[redditdashraw]!=;
    $let[redditdashdec;$djsEval[require("entities").decodeHTML(ctx.getKeyword("redditdashraw"))]]
    $jsonLoad[finalredditviddash;$get[redditdashdec]]
    $jsonLoad[redditperms;$env[finalredditviddash;playbackMp4s;permutations]]
    $arrayAdvancedSort[redditperms;rvx;rvy;$if[$env[rvx;source;dimensions;height]==$env[rvy;source;dimensions;height];$sub[$default[$env[rvy;source;bitrateBps];0];$default[$env[rvx;source;bitrateBps];0]];$sub[$default[$env[rvy;source;dimensions;height];0];$default[$env[rvx;source;dimensions;height];0]]];redditperms]
    $let[redditmedia;$env[redditperms;0;source;url]]
    ]
    $if[$get[redditmedia]==;
    $let[redditvsrc;$advancedTextSplit[$get[redditpbody];<shreddit-player src=";1;";0]]
    $let[redditvidid;$advancedTextSplit[$get[redditvsrc];v.redd.it/;1;/;0]]
    $if[$get[redditvidid]!=;$let[redditmedia;https://v.redd.it/$get[redditvidid]]]
    ]

    $c[Reddit images]
    $arrayLoad[redditrawimgs;https://;$get[redditpbody]]
    $!arrayShift[redditrawimgs]
    $arrayForEach[redditrawimgs;rx;
    $let[reddithost;$advancedTextSplit[$env[rx];/;0]]
    $let[redditrawimg;$env[rx]]
    $let[redditimg;https://$djsEval[require("entities").decodeHTML(ctx.getKeyword("redditrawimg")).split(String.fromCharCode(34)).at(0).split(" ").at(0)]]
    $if[$get[reddithost]==i.redd.it;$arrayPush[redditimgs;$get[redditimg]]]
    ]
    $if[$arrayLength[redditimgs]==0;
    $arrayLoad[redditrawpre;https://;$get[redditpbody]]
    $!arrayShift[redditrawpre]
    $arrayForEach[redditrawpre;rx;
    $let[reddithost;$advancedTextSplit[$env[rx];/;0]]
    $let[redditrawimg;$env[rx]]
    $let[redditimg;https://$djsEval[require("entities").decodeHTML(ctx.getKeyword("redditrawimg")).split(String.fromCharCode(34)).at(0).split(" ").at(0)]]
    $if[$and[$or[$get[reddithost]==preview.redd.it;$get[reddithost]==cf.preview.redd.it;$get[reddithost]==external-preview.redd.it];$checkContains[$get[redditimg];/snoovatar/]==false;$or[$checkContains[$get[redditimg];width=1080];$checkContains[$get[redditimg];width=]==false]];$arrayPush[redditimgs;$get[redditimg]]]
    ]
    ]
    $arrayUnique[redditimgs;redditimgs]
    $arraySlice[redditimgs;redditimgs;0;10]
    $if[$get[redditmedia]==;
$let[redditmedia;$env[redditimgs;0]]
$if[$or[$get[redditmedia]==;$get[redditmedia]==undefined;$get[redditmedia]==null];$let[redditmedia;]]
]
    ;
    $c[Reddit embed]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Accept;text/vnd.reddit.partial+html, text/html, */*]
    $httpAddHeader[Accept-Encoding;gzip, br]
    $httpAddHeader[Referer;https://www.reddit.com/]
    $if[$getCache[initclientmusic;authmusic_reddit]!=;$httpAddHeader[Cookie;$getCache[initclientmusic;authmusic_reddit]]]
    $httpSetContentType[Text]
    $let[redditembedurl;$replace[$get[redditurl];https://www.reddit.com;https://embed.reddit.com]]
    $let[redditembedurl;$advancedTextSplit[$get[redditembedurl];?;0]?render-mode=partial]
    $let[redditestatus;$httpRequest[$get[redditembedurl];GET;redditembedbody]]
    $let[redditembedbody;$default[$env[redditembedbody];]]
    $let[redditembedok;$and[$get[redditestatus]==200;$charCount[$trim[$get[redditembedbody]]]>0;$checkContains[$get[redditembedbody];<shreddit-player;i.redd.it/;preview.redd.it/]]]

    $if[$get[redditembedok]==true;
    $c[Reddit embed video]
    $let[redditdashraw;$advancedTextSplit[$get[redditembedbody];<shreddit-player;1;single-playback;1;packaged-media-json=";1;";0]]
    $if[$get[redditdashraw]!=;
    $let[redditdashdec;$djsEval[require("entities").decodeHTML(ctx.getKeyword("redditdashraw"))]]
    $jsonLoad[finalredditviddash;$get[redditdashdec]]
    $jsonLoad[redditperms;$env[finalredditviddash;playbackMp4s;permutations]]
    $arrayAdvancedSort[redditperms;rvx;rvy;$if[$env[rvx;source;dimensions;height]==$env[rvy;source;dimensions;height];$sub[$default[$env[rvy;source;bitrateBps];0];$default[$env[rvx;source;bitrateBps];0]];$sub[$default[$env[rvy;source;dimensions;height];0];$default[$env[rvx;source;dimensions;height];0]]];redditperms]
    $let[redditmedia;$env[redditperms;0;source;url]]
    ]
    $if[$get[redditmedia]==;
    $let[redditvsrc;$advancedTextSplit[$get[redditembedbody];<shreddit-player src=";1;";0]]
    $let[redditvidid;$advancedTextSplit[$get[redditvsrc];v.redd.it/;1;/;0]]
    $if[$get[redditvidid]!=;$let[redditmedia;https://v.redd.it/$get[redditvidid]]]
    ]

    $c[Reddit embed images]
    $arrayLoad[redditrawimgs;https://;$get[redditembedbody]]
    $!arrayShift[redditrawimgs]
    $arrayForEach[redditrawimgs;rx;
    $let[reddithost;$advancedTextSplit[$env[rx];/;0]]
    $let[redditrawimg;$env[rx]]
    $let[redditimg;https://$djsEval[require("entities").decodeHTML(ctx.getKeyword("redditrawimg")).split(String.fromCharCode(34)).at(0).split(" ").at(0)]]
    $if[$get[reddithost]==i.redd.it;$arrayPush[redditimgs;$get[redditimg]]]
    ]
    $if[$arrayLength[redditimgs]==0;
    $arrayLoad[redditrawpre;https://;$get[redditembedbody]]
    $!arrayShift[redditrawpre]
    $arrayForEach[redditrawpre;rx;
    $let[reddithost;$advancedTextSplit[$env[rx];/;0]]
    $let[redditrawimg;$env[rx]]
    $let[redditimg;https://$djsEval[require("entities").decodeHTML(ctx.getKeyword("redditrawimg")).split(String.fromCharCode(34)).at(0).split(" ").at(0)]]
    $if[$and[$or[$get[reddithost]==preview.redd.it;$get[reddithost]==cf.preview.redd.it;$get[reddithost]==external-preview.redd.it];$checkContains[$get[redditimg];/snoovatar/]==false;$or[$checkContains[$get[redditimg];width=1080];$checkContains[$get[redditimg];width=]==false]];$arrayPush[redditimgs;$get[redditimg]]]
    ]
    ]
    $arrayUnique[redditimgs;redditimgs]
    $arraySlice[redditimgs;redditimgs;0;10]
    $if[$get[redditmedia]==;
$let[redditmedia;$env[redditimgs;0]]
$if[$or[$get[redditmedia]==;$get[redditmedia]==undefined;$get[redditmedia]==null];$let[redditmedia;]]
]
    ]
    ]
    ]

    $let[redgifsid;$advancedTextSplit[$get[redditcontent];redgifs.com/watch/;1;";0]]
    $if[$get[redgifsid]==;$let[redgifsid;$advancedTextSplit[$get[redditpbody];redgifs.com/watch/;1;";0]]]
    $if[$get[redgifsid]==;$let[redgifsid;$advancedTextSplit[$get[redditembedbody];redgifs.com/watch/;1;";0]]]
    $let[redgifsid;$advancedTextSplit[$get[redgifsid];?;0]]
    $let[redgifsid;$advancedTextSplit[$get[redgifsid];&;0]]
    $if[$get[redgifsid]!=;
    $callLocalFunction[redgifsget]
    $if[$get[redgifsst]==200;
    $jsonLoad[redgifsbody;$env[redgifsbody]]
    $let[redgifsmedia;$default[$env[redgifsbody;gif;urls;hd];$env[redgifsbody;gif;urls;sd]]]
    $if[$get[redgifsmedia]!=;$let[redditmedia;$get[redgifsmedia]]]
    $arrayLoad[redditimgs]
    $let[redgifsposter;$default[$env[redgifsbody;gif;urls;poster];$env[redgifsbody;gif;thumbnail]]]
    $if[$get[redgifsposter]!=;$arrayPush[redditimgs;$get[redgifsposter]]]
    ]
    ]
    $if[$env[filterid;type]==reddit;
    $if[$and[$get[redditmedia]==;$get[reddittitle]==;$arrayLength[redditimgs]==0];$return[{"status":null,"results":{"error":"Reddit content unavailable"}}]]

    $jsonLoad[rty;{}]
    $!jsonSet[rty;author;$get[redditauthor]]
    $!jsonSet[rty;title;$get[reddittitle]]
    $!jsonSet[rty;media;$get[redditmedia]]
    $!jsonSet[rty;postid;$env[filterid;id]]
    $!jsonSet[rty;images;$env[redditimgs]]
    $let[results;{"status":null,"results":$jsonStringify[rty]}]
    ]


    ]
    $if[$env[filterid;type]==redgifs;
    $let[redgifsid;$env[filterid;id]]
    $callLocalFunction[redgifsget]
    $if[$get[redgifsst]!=200;$return[{"status":null,"results":{"error":"Redgifs content unavailable"}}]]
    $jsonLoad[redgifsbody;$env[redgifsbody]]
    $arrayLoad[redgifsimgs]
    $let[redgifsposter;$default[$env[redgifsbody;gif;urls;poster];$env[redgifsbody;gif;thumbnail]]]
    $if[$get[redgifsposter]!=;$arrayPush[redgifsimgs;$get[redgifsposter]]]
    $jsonLoad[rty;{}]
    $!jsonSet[rty;author;$env[redgifsbody;gif;userName]]
    $!jsonSet[rty;title;$default[$env[redgifsbody;gif;description];$env[redgifsbody;gif;userName]]]
    $!jsonSet[rty;media;$default[$env[redgifsbody;gif;urls;hd];$env[redgifsbody;gif;urls;sd]]]
    $!jsonSet[rty;postid;$env[filterid;id]]
    $!jsonSet[rty;images;$env[redgifsimgs]]
    $let[results;{"status":null,"results":$jsonStringify[rty]}]
    ]

    $let[resultforeturn;$get[results]]
    $return[$if[$and[$env[limitChar]==true;$env[limitChar]!=false];$cropText[$get[resultforeturn];0;2000;];$get[resultforeturn]]]
    `
} satisfies IForgeFunction;
