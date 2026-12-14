import type { IForgeFunction } from "@tryforge/forgescript";
import { tarClient, tarClientYT } from "../helpers/clientYoutube.ts";
export default {
    name: "generateAuth",
    params: [{
        name: "type", // enum
        description: "Type",
        required: true
    },
    {
        name: "userAgent", // string
        description: "Spoof Client",
        required: true
    },
    {
        name: "successlog",
        description: "Show successful on console",
        required: true
    },
    {
        name: "cookielog",
        description: "Cookies log",
        required: false
    }],
    code: `
    $let[agent;$if[$or[$env[userAgent]==;$env[userAgent]==null];$callFunction[configMusic;default_userAgent_desktop];$env[userAgent]]]
    $let[typedebug;$callFunction[configMusic;debug_auth]]

    $if[$or[$env[type]==all;$env[type]==youtube_anon];
    $if[$get[typedebug];$chalkLog[Generating Youtube (Anon)      | Cookies;cyan]]
    $try[
        $let[tempCookiesYTEnv;$djsEval[process.env.YOUTUBE_ANONCOOKIES]]
        $if[$or[$get[tempCookiesYTEnv]==;$get[tempCookiesYTEnv]==undefined]==false;
        $httpAddHeader[Cookie;$get[tempCookiesYTEnv]]
        ]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Accept-Language;en-US]
        $httpAddHeader[Sec-Fetch-Dest;document]
        $httpAddHeader[Sec-Fetch-Site;none]
        $httpSetContentType[Text]
        $let[checkhttpuamyt;$httpRequest[https://www.youtube.com/sw.js_data;GET]]
        $if[$get[checkhttpuamyt]==200;
        $let[tempCookiesYT;$callFunction[filterCookies;2;$get[tempCookiesYTEnv];$callFunction[filterCookies;1;$httpGetHeader[Set-Cookie]]]]
        $setCache[initclientmusic;authmusic_youtube_tempcookies;$get[tempCookiesYT]]
        $writeFile[.env;$replace[$readFile[.env];YOUTUBE_ANONCOOKIES=$get[tempCookiesYTEnv];YOUTUBE_ANONCOOKIES=$get[tempCookiesYT]]]
        $!djsEval[require('dotenv').config({ override: true, quiet: true })]
        ]
        $if[$env[successlog]==true;$logger[Info;$if[$get[tempCookiesYT]!=;$cropText[$get[tempCookiesYT];0;10;...];Failed to Retrieve] | Youtube (Anon) / Cookies]]
    ;$logger[Info;Failed to Retrieve - Youtube (Anon)]]
    $c[Failing won't attempt retry]
    ]

    $if[$or[$env[type]==all;$env[type]==youtube];
    $let[getpickclient;${tarClient()}]
    $jsonLoad[listclient;$replace[${tarClientYT()};%SEMI%;\\;]]
    $let[isWebClient;$checkCondition[$env[listclient;targetDomain]!=youtubei.googleapis.com]]
    $let[defytdomain;$env[listclient;targetDomain]]
    $if[$get[typedebug];$chalkLog[Generating Youtube             | Visitor;cyan]]
    $if[$env[successlog]==true;
    $let[genpotytlk;$callFunction[generateColdPotYoutube]]
    $setCache[initclientmusic;authmusic_youtube_pot;$get[genpotytlk]]
    $logger[Info;$if[$get[genpotytlk]!=;$cropText[$get[genpotytlk];0;10;...];Failed to Retrieve] | Youtube / POT]
    ]
    $if[$callFunction[configMusic;useClientYT]==ANDROID_VR;
    $if[$env[successlog]==true;$logger[Info;Using Youtube Token. Looking auth]]
    $jsonLoad[lrtuy;$callFunction[generateTokenYoutube;true]]
    $if[$env[lrtuy]==false;
    $logger[Warn;This client does not support OAuth2. Skipping]
    ]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Accept-Encoding;gzip, deflate, br]
    $httpAddHeader[Content-Type;application/json]
    $httpSetBody[{"context":{"client":{"clientName":1,"clientVersion":"2.20261231"}}}]
    $httpSetContentType[Text]
    $!httpRequest[https://www.youtube.com/youtubei/v1/player?prettyPrint=false&alt=json&fields=responseContext(visitorData);POST]
    $if[$isJSON[$httpResult];
    $jsonLoad[fffyl;$httpResult]
    $let[a32;$env[fffyl;responseContext;visitorData]]
    $setCache[initclientmusic;authmusic_youtube_visitor;$get[a32]]
    ]
    $if[$env[successlog]==true;$logger[Info;$if[$get[a32]!=;$cropText[$get[a32];0;10;...];Failed to Retrieve] | Youtube / Visitor]]
    ;
    $if[$get[isWebClient]==true;
    $let[ytinitcookies;$trimLines[$trim[$djsEval[process.env.YOUTUBE_COOKIES]]]]
    $if[$or[$get[ytinitcookies]==;$get[ytinitcookies]==undefined]==false;
    $try[
    $httpAddHeader[Accept-Encoding;gzip, deflate, br]
    $httpAddHeader[Sec-Fetch-Dest;document]
    $httpAddHeader[Sec-Fetch-Site;none]
    $httpSetContentType[Text]
    $!httpRequest[https://www.youtube.com/iframe_api;GET;ytivukas]
    $httpAddHeader[Accept-Encoding;gzip, deflate, br]
    $httpSetContentType[Text]
    $!httpRequest[https://www.youtube.com/s/player/$advancedTextSplit[$env[ytivukas];';1;/;5;\\\\;0]/player_embed_es6.vflset/en_US/base.js;GET;ytivuklac]
    $let[signatureTimestampyt;$cropText[$advancedTextSplit[$env[ytivuklac];signatureTimestamp:;1;,;0];0;5;]]
    ]
    ]
    ]
    $let[ytinitua;$trimLines[$trim[$djsEval[process.env.YOUTUBE_UA]]]]
    $try[
        $localFunction[testfetchvtyt;
        $httpAddHeader[Accept;*/*]
        $httpAddHeader[User-Agent;$if[$or[$get[ytinitua]==;$get[ytinitua]==undefined]==false;$get[ytinitua];$get[agent]]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Sec-Fetch-Dest;document]
        $httpAddHeader[Sec-Fetch-Site;none]
        $if[$or[$get[ytinitcookies]==;$get[ytinitcookies]==undefined]==false;
        $if[$and[$env[cookielog]!=true;$env[successlog]==true];$logger[Info;Using Youtube Cookies. Attempting to rotating]
        $if[$or[$get[ytinitua]==;$get[ytinitua]==undefined];$logger[Warn;Using default User Agent. Rotation may fails]]
        ]
        $httpAddHeader[Cookie;$get[ytinitcookies]]
        ]
        $httpSetContentType[Text]
        $let[checkythttp;$httpRequest[https://www.youtube.com/sw.js_data;GET;g3]]
        $if[$get[checkythttp]==200;
        $jsonLoad[g3;$default[$advancedTextSplit[$env[g3];
;2];{}]]
        $if[$and[$checkContains[$httpGetHeader[Set-Cookie];SIDCC]==false;$or[$get[ytinitcookies]==;$get[ytinitcookies]==undefined]==false];
        $let[abortproscookies;true]
        $logger[Error;Cookies no longer active. Please put a new one - Youtube]
        $if[$env[successlog]==true;$logger[Info;Continuing process]]
        ;
        $if[$and[$checkContains[$httpGetHeader[Set-Cookie];SIDCC];$env[successlog]==true];$logger[Info;1 - Rotating | Youtube Cookies]]
        ]
        ;
        $if[$env[successlog]==true;$logger[Warn;($get[checkythttp]) Can't retrieve web content - Youtube]]
        $jsonLoad[g3;{}]
        ]
        $return
        ;ftst]
        $callLocalFunction[testfetchvtyt;false;false]
        $if[$env[g3;0;2;0;0;13]!=;
        $let[a32;$env[g3;0;2;0;0;13]]
        $setCache[initclientmusic;authmusic_youtube_visitor;$get[a32]]
        ;
        $if[$env[successlog]==true;$logger[Warn;InnerTube: Re-trying (Fallback)]]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Content-Type;application/json]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpSetBody[{"context":{"client":{"clientName":1,"clientVersion":"2.20261231"}}}]
        $httpSetContentType[Text]
        $!httpRequest[https://www.youtube.com/youtubei/v1/player?prettyPrint=false&alt=json&fields=responseContext(visitorData);POST]
        $if[$isJSON[$httpResult];
        $jsonLoad[fffyl;$httpResult]
        $let[a32;$env[fffyl;responseContext;visitorData]]
        $setCache[initclientmusic;authmusic_youtube_visitor;$get[a32]]
        ;
        $if[$env[successlog]==true;$logger[Error;InnerTube: Can't continue the process]]
        ]]
        $let[a33;$advancedTextSplit[$env[g3;0;3];||;0]]
        $if[$get[a33]!=;$setCache[initclientmusic;authmusic_youtube_datasync_id;$get[a33]]]
        $jsonLoad[listconfig;$getCache[initclientmusic;system_file-config]]
        $if[$and[$get[abortproscookies]!=true;$or[$get[ytinitcookies]==;$get[ytinitcookies]==undefined]==false];
        $localFunction[cookiessid;
        $let[tempgrinitcs;$default[$get[ytinitcookies_replacement];$get[ytinitcookies]]]
        $let[tempfrreslm1;$callFunction[filterCookies;0;$get[tempgrinitcs]]]
        $let[tempfrreslm2;$callFunction[filterCookies;1;$env[56fe40cf]]]
        $let[ytinitcookies_replacement;$callFunction[filterCookies;2;$get[tempfrreslm1];$get[tempfrreslm2]]]
        $return
        ;56fe40cf;findtsidexist]
        $callLocalFunction[cookiessid;$httpGetHeader[Set-Cookie];false]
        $localFunction[attytrotate-1;
        $try[
        $httpSetContentType[Text]
        $httpAddHeader[Accept;*/*]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Referer;https://www.youtube.com]
        $httpAddHeader[Cookie;$default[$get[ytinitcookies_replacement];$get[ytinitcookies]]]
        $httpAddHeader[User-Agent;$if[$or[$get[ytinitua]==;$get[ytinitua]==undefined]==false;$get[ytinitua];$get[agent]]]
        $let[httpytrotate;$httpRequest[https://accounts.youtube.com/RotateCookiesPage?origin=https://$get[defytdomain]&yt_pid=1;GET;g3_1]]
        ]
        $if[$get[httpytrotate]==403;
        $logger[Warn;This client doesn't support cookies. You might using non-web client | Youtube Cookies]
        $setCache[initclientmusic;disablecookiesyt;true]
        ]
        $onlyIf[$get[httpytrotate]==200;$return[0]]
        $callLocalFunction[cookiessid;$httpGetHeader[Set-Cookie];false]
        $let[ytinitrotateid+hp_init;$advancedTextSplit[$env[g3_1];init(';1;';0]]
        $let[ytinitrotatetd+up_init;$round[$trim[$advancedTextSplit[$env[g3_1];init(';1;,;2]]]]
        $return[$get[httpytrotate]]
        ]
        $localFunction[attytrotate-2;
        $try[
        $httpSetContentType[Text]
        $httpAddHeader[Accept;*/*]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Content-Type;application/json]
        $httpAddHeader[Origin;https://accounts.youtube.com]
        $httpAddHeader[Referer;https://www.youtube.com]
        $httpAddHeader[Sec-Fetch-Site;same-origin]
        $httpAddHeader[Cookie;$default[$get[ytinitcookies_replacement];$get[ytinitcookies]]]
        $httpAddHeader[User-Agent;$if[$or[$get[ytinitua]==;$get[ytinitua]==undefined]==false;$get[ytinitua];$get[agent]]]
        $httpSetBody[\\[null,"$default[$get[ytinitrotateid+hp_init];$getCache[initclientmusic;tempres-ytinitrotateid_0]]",$default[$get[ytinitrotatetd+up_init];$getCache[initclientmusic;tempres-ytinitrotateid_1]]\\]]
        $let[httpytrotate_2;$httpRequest[https://accounts.youtube.com/RotateCookies;POST;g3_2]]
        ]
        $onlyIf[$get[httpytrotate_2]==200;$return[0]]
        $callLocalFunction[cookiessid;$httpGetHeader[Set-Cookie];$checkContains[$httpGetHeader[Set-Cookie];__Secure-1PSIDTS;__Secure-3PSIDTS]]
        $setCache[initclientmusic;tempres-ytinitrotateid_0;"$default[$get[ytinitrotateid+hp_init];$getCache[initclientmusic;tempres-ytinitrotateid_0]]"]
        $setCache[initclientmusic;tempres-ytinitrotateid_1;"$default[$get[ytinitrotatetd+up_init];$getCache[initclientmusic;tempres-ytinitrotateid_1]]"]
        $return[$get[httpytrotate_2]]
        ]
        $if[$env[successlog]==true;
        $let[checkrotate-1;$callLocalFunction[attytrotate-1]]
        $if[$get[checkrotate-1]!=200;$let[abortproscookies;true];$if[$env[successlog]==true;$logger[Info;2 - Rotating | Youtube Cookies]]]
        ]
        $if[$get[abortproscookies]!=true;
        $let[checkrotate-2;$callLocalFunction[attytrotate-2]]
        $if[$get[checkrotate-2]!=200;$let[abortproscookies;true];$if[$env[successlog]==true;$logger[Info;3 - Rotating | Youtube Cookies]]]
        $if[$get[abortproscookies]==true;
        $logger[Error;Cookie doesn't appear.]
        $logger[Warn;Re-trying in 10 seconds - Youtube Cookies]
        $setCache[initclientmusic;retrycookiesyt;true]
        $stop
        ;
        $writeFile[.env;$replace[$readFile[.env];YOUTUBE_COOKIES=$get[ytinitcookies];YOUTUBE_COOKIES=$get[ytinitcookies_replacement]]]
        $!djsEval[require('dotenv').config({ override: true, quiet: true })]
        $if[$env[successlog]==true;
        $!jsonDelete[listclient;targetDomain]
        $!jsonDelete[listclient;client_id]
        $!jsonDelete[listclient;client_secret]
        $!jsonSet[listclient;visitorData;$getCache[initclientmusic;authmusic_youtube_visitor]]
        $!jsonSet[listclient;hl;en]
        $!jsonSet[listclient;gl;US]
        $let[testvideoid;fa5IWHDbftI]
        $let[testgeovideoid;7QJ-N-AQJYc]

        $let[testtempcookies;$djsEval[process.env.YOUTUBE_COOKIES]]
        $logger[Warn;Fetching Latest Config | Youtube Cookies]

        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Cookie;$get[testtempcookies]]
        $httpAddHeader[Origin;https://$get[defytdomain]]
        $httpAddHeader[X-Origin;https://$get[defytdomain]]
        $httpAddHeader[X-Youtube-Bootstrap-Logged-In;true]
        $httpAddHeader[Content-Type;application/json]
        $httpAddHeader[X-Goog-Visitor-Id;$getCache[initclientmusic;authmusic_youtube_visitor]]
        $httpAddHeader[User-Agent;$default[$env[listclient;userAgent];$callFunction[configMusic;default_userAgent_desktop]]]
        $httpAddHeader[X-Youtube-Client-Name;$env[listclient;clientName]]
        $httpAddHeader[X-Youtube-Client-Version;$env[listclient;clientVersion]]
        $httpSetBody[{"context":{"client":$jsonStringify[listclient]}}]
        $let[nncps;$httpRequest[https://$get[defytdomain]/youtubei/v1/config?prettyPrint=false;POST]]

        $if[$httpResult[responseContext;globalConfigGroup]!=;
        $jsonLoad[cfgytweb;{}]
        $!jsonSet[cfgytweb;coldConfigData;$httpResult[responseContext;globalConfigGroup;rawColdConfigGroup;configData]]
        $!jsonSet[cfgytweb;coldHashData;$httpResult[responseContext;globalConfigGroup;coldHashData]]
        $!jsonSet[cfgytweb;hotHashData;$httpResult[responseContext;globalConfigGroup;hotHashData]]
        $!jsonSet[listclient;configInfo;$env[cfgytweb]]
        ]

        $logger[Info;Cookies Rotated. Test Fetching: $get[testvideoid], $get[testgeovideoid] ($get[getpickclient])]
        $let[tempauthytfhhv;$callFunction[generateBearerYt;$get[testtempcookies];$getCache[initclientmusic;authmusic_youtube_datasync_id];$get[defytdomain]]]

        $localFunction[iitryvmlas;
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Authorization;$get[tempauthytfhhv]]
        $httpAddHeader[Cookie;$get[testtempcookies]]
        $httpAddHeader[Origin;https://$get[defytdomain]]
        $httpAddHeader[X-Origin;https://$get[defytdomain]]
        $httpAddHeader[Referer;https://$get[defytdomain]]
        $httpAddHeader[Alt-Used;$get[defytdomain]]
        $httpAddHeader[X-Youtube-Bootstrap-Logged-In;true]
        $httpAddHeader[Content-Type;application/json]
        $httpAddHeader[X-Goog-Visitor-Id;$getCache[initclientmusic;authmusic_youtube_visitor]]
        $httpAddHeader[User-Agent;$default[$env[listclient;userAgent];$callFunction[configMusic;default_userAgent_desktop]]]
        $httpAddHeader[X-Youtube-Client-Name;$env[listclient;clientName]]
        $httpAddHeader[X-Youtube-Client-Version;$env[listclient;clientVersion]]
        $httpAddHeader[X-Goog-AuthUser;0]
        $httpSetBody[{"videoId":"$env[kkvjbvideoid]","context":{"client":$jsonStringify[listclient]},"playbackContext":{"contentPlaybackContext":{"vis":0,"splay":false,"html5Preference":"HTML5_PREF_WANTS","lactMilliseconds":"-1","signatureTimestamp":"$get[signatureTimestampyt]"}},"racyCheckOk":true,"contentCheckOk":true,"cpn":"$randomString[16]"}]
        $httpSetContentType[Text]
        $let[nncm;$httpRequest[https://$get[defytdomain]/youtubei/v1/player?prettyPrint=false&fields=playabilityStatus(status);POST;nncfl]]
        $if[$get[nncm]==400;
        $setCache[initclientmusic;disablecookiesyt;true]
        $logger[Warn;This client doesn't support cookies. Continuing process]
        ;
        $if[$get[nncm]==200;$jsonLoad[nncfl;$env[nncfl]]]
        $logger[$if[$env[nncfl;playabilityStatus;status]==OK;Info;Warn];$env[kkvjbvideoid] - $default[$env[nncfl;playabilityStatus;status];null] ($get[nncm])]
        ]
        ;kkvjbvideoid]
        $callLocalFunction[iitryvmlas;$get[testvideoid]]
        $callLocalFunction[iitryvmlas;$get[testgeovideoid]]
        ]]
        ;
        $logger[Error;Cookie doesn't appear. Can't continue this process.]
        ]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[a32]!=;$cropText[$get[a32];0;10;...];Failed to Retrieve] | Youtube / Visitor]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[a33]!=;$cropText[$get[a33];0;10;...];Failed to Retrieve] | Youtube / DataSyncID]]
    ;$if[$hasCache[initclientmusic;retrycookiesyt]==false;$logger[Info;Failed to Retrieve - Youtube]]]
    ]
    $if[$and[$get[a32]==;$get[abortproscookies]!=true];
    $setCache[pornamecachingretry;authretry_youtube;$sum[$default[$getCache[pornamecachingretry;authretry_youtube];0];1]]
    $if[$getCache[pornamecachingretry;authretry_youtube]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_youtube]/3) - Youtube]
    $callFunction[generateAuth;youtube;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_youtube]
    $logger[Error;Giving up after 3 attempts - Youtube]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_youtube]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==soundcloud];
    $if[$get[typedebug];$chalkLog[Generating Soundcloud          | ClientID;cyan]]
    $try[
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpSetContentType[Text]
        $let[schttp;$httpRequest[https://w.soundcloud.com/player/;GET]]
        $if[$get[schttp]==403;
        $if[$env[successlog]==true;
        $logger[Warn;You have been blocked. - Soundcloud]
        ]
        $let[abortscht;true]
        $return
        ]
        $arrayLoad[storeclientid]
        $arrayLoad[conres;script crossorigin src=";$httpResult]
        $arrayMap[conres;conrest;$return[$advancedTextSplit[$env[conrest];";0]];conres2]
        $!arrayShift[conres2]
        $arrayReverse[conres2;conres2]
        $arrayForEach[conres2;conres3;
        $try[
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpSetContentType[Text]
        $!httpRequest[$env[conres3];GET]
        ]
        $if[$charCount[$advancedTextSplit[$httpResult;location.search;1;AlwaysAllowSeekStrategy;0;client_id;1;";1]]==32;
        $arrayPushJSON[storeclientid;$advancedTextSplit[$httpResult;location.search;1;AlwaysAllowSeekStrategy;0;client_id;1;";1]]
        $arrayPushJSON[storeclientid;$advancedTextSplit[$httpResult;location.search;1;AlwaysAllowSeekStrategy;0;client_id;1;";3]]
        ]]
    $if[$env[storeclientid;0]!=;$setCache[initclientmusic;authmusic_soundcloud;$env[storeclientid;0]]]
    $if[$env[storeclientid;1]!=;$setCache[initclientmusic;authmusic_soundcloud_fall;$env[storeclientid;1]]]
    $if[$env[successlog]==true;$logger[Info;$if[$env[storeclientid;0]!=;$cropText[$env[storeclientid;0];0;10;...];Failed to Retrieve] | Soundcloud / Player]]
    $if[$env[successlog]==true;$logger[Info;$if[$env[storeclientid;1]!=;$cropText[$env[storeclientid;1];0;10;...];Failed to Retrieve] | Soundcloud / Stream]]
    ;$logger[Info;Failed to Retrieve - Soundcloud]]
    $if[$and[$env[storeclientid;0]==;$env[storeclientid;1]==;$get[abortscht]!=true];
    $setCache[pornamecachingretry;authretry_soundcloud;$sum[$default[$getCache[pornamecachingretry;authretry_soundcloud];0];1]]
    $if[$getCache[pornamecachingretry;authretry_soundcloud]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_soundcloud]/3) - Soundcloud]
    $callFunction[generateAuth;soundcloud;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_soundcloud]
    $logger[Error;Giving up after 3 attempts - Soundcloud]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_soundcloud]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==spotify];
    $if[$get[typedebug];$chalkLog[Generating Spotify             | Key;cyan]]
    $try[
    $let[spinitcookies;$trimLines[$trim[$djsEval[process.env.SPOTIFY_COOKIES]]]]
    $if[$or[$get[spinitcookies]==;$get[spinitcookies]==undefined]==false;
        $jsonLoad[spivukch;$callFunction[generateHMACSpotify]]
        $let[spivclid;cfe923b2d660439caf2b557b21f31221]
        $let[jasg;$env[spivukch;verifier]]
        $let[jasc;$env[spivukch;challenge]]
        $httpAddHeader[Cookie;$get[spinitcookies]]
        $httpAddHeader[Referer;https://developer.spotify.com/]
        $httpAddHeader[Sec-Fetch-Dest;iframe]
        $httpAddHeader[Sec-Fetch-Site;same-site]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpSetContentType[Text]
        $!httpRequest[https://accounts.spotify.com/oauth2/v2/auth?response_type=code&client_id=$get[spivclid]&scope=&redirect_uri=https%3A%2F%2Fdeveloper.spotify.com&code_challenge=$get[jasc]&code_challenge_method=S256&response_mode=web_message&prompt=none;GET]
        $let[pkcode;$advancedTextSplit[$httpResult;"code": ";1;";0]]
        $httpAddHeader[Origin;https://developer.spotify.com/]
        $httpAddHeader[Referer;https://developer.spotify.com/]
        $httpAddHeader[Sec-Fetch-Dest;empty]
        $httpAddHeader[Sec-Fetch-Site;same-site]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Accept;application/json]
        $httpAddHeader[Content-Type;application/x-www-form-urlencoded]
        $httpSetBody[grant_type=authorization_code&client_id=$get[spivclid]&code=$get[pkcode]&redirect_uri=https%3A%2F%2Fdeveloper.spotify.com&code_verifier=$get[jasg]]
        $httpSetContentType[Json]
        $!httpRequest[https://accounts.spotify.com/api/token;POST]
        $let[cjdspo;true]
        $let[token;$httpResult[access_token]]
        ;
        $jsonLoad[mncsgfsp_ats;$callFunction[generateTotp;,7/*F("rLJ2oxaKL^f+E1xvP@N]]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Referer;https://open.spotify.com/]
        $httpSetContentType[Text]
        $!httpRequest[https://open.spotify.com/api/token?reason=init&productType=mobile-web-player&totp=$env[mncsgfsp_ats;totp]&totpServer=$env[mncsgfsp_ats;totpServer]&totpVer=61;GET]
        $let[parsejsspo;$httpResult]
        $jsonLoad[parsejsspo;$default[$get[parsejsspo];{}]]
        $let[token;$env[parsejsspo;accessToken]]
        ]
        $if[$get[token]!=;$setCache[initclientmusic;authmusic_spotify;$get[token]]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[token]!=;$cropText[$get[token];0;10;...];Failed to Retrieve] | Spotify / Key$if[$get[cjdspo]; (with Cookies)]]]
    ;$logger[Info;Failed to Retrieve - Spotify]]
    $if[$get[token]==;
    $setCache[pornamecachingretry;authretry_spotify;$sum[$default[$getCache[pornamecachingretry;authretry_spotify];0];1]]
    $if[$getCache[pornamecachingretry;authretry_spotify]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_spotify]/3) - Spotify]
    $callFunction[generateAuth;spotify;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_spotify]
    $logger[Error;Giving up after 3 attempts - Spotify]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_spotify]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==spotify_player];
    $if[$get[typedebug];$chalkLog[Generating Spotify             | Key;cyan]]
    $try[
    $let[spinitcookies;$trimLines[$trim[$djsEval[process.env.SPOTIFY_COOKIES]]]]
    $httpAddHeader[Cookie;$get[spinitcookies]]
    $httpAddHeader[User-Agent;$get[agent]]
    $httpAddHeader[Accept-Encoding;gzip, deflate, br]
    $httpSetContentType[Text]
    $!httpRequest[https://open.spotify.com/embed/track/$randomText[4PTG3Z6ehGkBFwjybzWkR8;2yR2sziCF4WEs3klW1F38d;0IuVhCflrQPMGRrOyoY5RW;2yWlGEgEfPot0lv3OAjuG3;4Xfp9BcKrKYmxJPxn68Yb8;7uuJqaRjSXzja6VGgDpWem;3BP1klbHxsOf6IxscNIX0r;6BYzwbWg1Z2EB6VUXTYnhm];GET]
    $let[parsejsspo;$advancedTextSplit[$httpResult;id="__NEXT_DATA__" type="application/json">;1;</script>;0]]
    $jsonLoad[parsejsspo;$default[$get[parsejsspo];{}]]
    $let[token;$env[parsejsspo;props;pageProps;state;settings;session;accessToken]]
    $if[$or[$get[spinitcookies]==;$get[spinitcookies]==undefined]==false;
        $jsonLoad[mncsgfsp_atsl;$callFunction[generateTotp;,7/*F("rLJ2oxaKL^f+E1xvP@N]]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Cookie;$get[spinitcookies]]
        $httpAddHeader[Referer;https://open.spotify.com/]
        $httpSetContentType[Text]
        $!httpRequest[https://open.spotify.com/api/token?reason=init&productType=mobile-web-player&totp=$env[mncsgfsp_atsl;totp]&totpServer=$env[mncsgfsp_atsl;totpServer]&totpVer=61;GET;nkknskdg]
        $let[parsejsspof;$env[nkknskdg]]
        $jsonLoad[parsejsspof;$default[$get[parsejsspof];{}]]
        $let[token2;$env[parsejsspof;accessToken]]
    ]
    $if[$get[token]!=;$setCache[initclientmusic;authmusic_spotify_fall;$get[token]]]
    $if[$get[token2]!=;$setCache[initclientmusic;authmusic_spotify_lyrics;$get[token2]]]
    $if[$env[successlog]==true;$logger[Info;$if[$get[token]!=;$cropText[$get[token];0;10;...];Failed to Retrieve] | Spotify - Alt / Key$if[$env[parsejsspo;props;pageProps;state;settings;session;isAnonymous]==false; (with Cookies)]]]
    $if[$and[$or[$get[spinitcookies]==;$get[spinitcookies]==undefined]==false;$env[successlog]==true];$logger[Info;$if[$get[token2]!=;$cropText[$get[token2];0;10;...];Failed to Retrieve] | Spotify - Lyrics / Key]]
    ;$logger[Info;Failed to Retrieve - Spotify]]
    $if[$get[token]==;
    $setCache[pornamecachingretry;authretry_spotify_player;$sum[$default[$getCache[pornamecachingretry;authretry_spotify_player];0];1]]
    $if[$getCache[pornamecachingretry;authretry_spotify_player]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_spotify_player]/3) - Spotify]
    $callFunction[generateAuth;spotify_player;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_spotify_player]
    $logger[Error;Giving up after 3 attempts - Spotify]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_spotify_player]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==spotify_token];
    $if[$get[typedebug];$chalkLog[Generating Spotify             | Token;cyan]]
    $try[
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Content-Type;application/json]
        $httpAddHeader[Accept;application/json]
        $httpSetBody[{"client_data":{"client_version":"1.0","client_id":"f6a40776580943a7bc5173125a1e8832","js_sdk_data":{}}}]
        $!httpRequest[https://clienttoken.spotify.com/v1/clienttoken;POST]
        $let[token;$httpResult[granted_token;token]]
        $if[$get[token]!=;$setCache[initclientmusic;authmusic_spotify_token;$get[token]]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[token]!=;$cropText[$get[token];0;10;...];Failed to Retrieve] | Spotify / Token]]
    ;$logger[Info;Failed to Retrieve - Spotify]]
    $if[$get[token]==;
    $setCache[pornamecachingretry;authretry_spotify_token;$sum[$default[$getCache[pornamecachingretry;authretry_spotify_token];0];1]]
    $if[$getCache[pornamecachingretry;authretry_spotify_token]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_spotify_token]/3) - Spotify]
    $callFunction[generateAuth;spotify_token;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_spotify_token]
    $logger[Error;Giving up after 3 attempts - Spotify]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_spotify_token]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==amazonmusic];
    $if[$get[typedebug];$chalkLog[Generating Amazon Music        | Config & Token;cyan]]
    $try[
        $httpAddHeader[Origin;https://music.amazon.com/]
        $httpAddHeader[Referer;https://music.amazon.com/]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpSetContentType[Text]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $!httpRequest[https://music.amazon.com/config.json?skipToken=false&clientApplication=skyfire;POST]
        $jsonLoad[tokens;$httpResult]
        $if[$env[tokens;csrf;token]!=;$setCache[initclientmusic;authmusic_amazonmusic;$env[tokens]]]
        $if[$env[successlog]==true;$logger[Info;$if[$env[tokens;csrf;token]!=;$cropText[$env[tokens;csrf;token];0;10;...];Failed to Retrieve] | Amazon Music]]
    ;$logger[Info;Failed to Retrieve - Amazon Music]]
    $if[$env[tokens;csrf;token]==;
    $setCache[pornamecachingretry;authretry_amazonmusic;$sum[$default[$getCache[pornamecachingretry;authretry_amazonmusic];0];1]]
    $if[$getCache[pornamecachingretry;authretry_amazonmusic]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_amazonmusic]/3) - Amazon Music]
    $callFunction[generateAuth;amazonmusic;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_amazonmusic]
    $logger[Error;Giving up after 3 attempts - Amazon Music]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_amazonmusic]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==tidal];
    $if[$get[typedebug];$chalkLog[Generating Tidal               | Token;cyan]]
    $if[a!=a;
    $try[
        $let[tidalids;$randomText[406956243;1550546;426987551;426987552;426987553]]
        $let[tidalurl;https://tidal.com/track/$get[tidalids]]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpSetContentType[Text]
        $let[ttjf;$httpRequest[$get[tidalurl];GET;tokenslf]]
        $if[$get[ttjf]==200;
        $let[kkfti;$advancedTextSplit[$env[tokenslf];/assets/store;1;";0]]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Sec-Fetch-Dest;script]
        $httpAddHeader[Referer;$get[tidalurl]]
        $httpSetContentType[Text]
        $!httpRequest[https://tidal.com/assets/store$get[kkfti];GET;rettokenslf]
        $let[lookattr;$advancedTextSplit[$env[rettokenslf];USE_STAGE_APIS;0]]
        $let[findattr;$advancedTextSplit[$get[lookattr];env:\`PROD\`;0;\\[;$charCount[$advancedTextSplit[$get[lookattr];env:\`PROD\`;0];\\[];,;0]]
        $let[finaltoken;$advancedTextSplit[$get[lookattr];$get[findattr]=\`;1;\`;0]]
        ;
        $let[embedtidalurl;https://embed.tidal.com/tracks/$get[tidalids]]
        $httpAddHeader[Sec-Fetch-Dest;iframe]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpSetContentType[Text]
        $!httpRequest[$get[embedtidalurl];GET;tokens]
        $let[embti;$advancedTextSplit[$env[tokens];type="module";0;script src=";1;";0]]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Sec-Fetch-Dest;script]
        $httpAddHeader[Referer;$get[embedtidalurl]]
        $httpSetContentType[Text]
        $!httpRequest[https://embed.tidal.com$get[embti];GET;rettokens]
        $let[finaltoken;$advancedTextSplit[$env[rettokens];.append("X-Tidal-Token";1;";1]]
        ]
        $if[$get[finaltoken]!=;$setCache[initclientmusic;authmusic_tidal;$get[finaltoken]]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[finaltoken]!=;$cropText[$get[finaltoken];0;10;...];Failed to Retrieve] | Tidal / Token]]
    ;$logger[Info;Failed to Retrieve - Tidal]]
    ]
    $let[finaltoken;txNoH4kkV41MfH25] $c[Static key]
    $setCache[initclientmusic;authmusic_tidal;$get[finaltoken]]
    $if[$env[successlog]==true;$logger[Info;$if[$get[finaltoken]!=;$cropText[$get[finaltoken];0;10;...];Failed to Retrieve] | Tidal / Token]]
    $if[$get[finaltoken]==;
    $setCache[pornamecachingretry;authretry_tidal;$sum[$default[$getCache[pornamecachingretry;authretry_tidal];0];1]]
    $if[$getCache[pornamecachingretry;authretry_tidal]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_tidal]/3) - Tidal]
    $callFunction[generateAuth;tidal;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_tidal]
    $logger[Error;Giving up after 3 attempts - Tidal]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_tidal]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==tidal_token];
    $if[$get[typedebug];$chalkLog[Generating Tidal               | Auth;cyan]]
    $try[
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Content-Type;application/x-www-form-urlencoded]
        $c[Seems static]
        $httpSetBody[client_id=$getCache[initclientmusic;authmusic_tidal]&client_secret=dQjy0MinCEvxi1O4UmxvxWnDjt4cgHBPw8ll6nYBk98%3D&grant_type=client_credentials]
        $!httpRequest[https://auth.tidal.com/v1/oauth2/token;POST;jjgk]
        $let[finalauth;$env[jjgk;access_token]]
        $if[$get[finalauth]!=;$setCache[initclientmusic;authmusic_tidal_token;$get[finalauth]]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[finalauth]!=;$cropText[$get[finalauth];0;10;...];Failed to Retrieve] | Tidal / Auth]]
    ;$logger[Info;Failed to Retrieve - Tidal]]
    $if[$get[finalauth]==;
    $setCache[pornamecachingretry;authretry_tidal_token;$sum[$default[$getCache[pornamecachingretry;authretry_tidal_token];0];1]]
    $if[$getCache[pornamecachingretry;authretry_tidal_token]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_tidal_token]/3) - Tidal]
    $callFunction[generateAuth;tidal_token;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_tidal_token]
    $logger[Error;Giving up after 3 attempts - Tidal]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_tidal_token]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==tiktok];
    $if[$get[typedebug];$chalkLog[Generating Tiktok              | Token & Cookies;cyan]]
    $try[
        $let[finaljs;false]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Referer;https://www.tiktok.com/]
        $httpAddHeader[Sec-Fetch-Dest;empty]
        $httpAddHeader[Sec-Fetch-Mode;cors]
        $httpAddHeader[Sec-Fetch-Site;same-origin]
        $httpSetContentType[Text]
        $let[checkstatustt;$httpRequest[https://www.tiktok.com/node-webapp/api/common-app-context;GET;nioang]]
        $let[los;$callFunction[filterCookies;1;$httpGetHeader[Set-Cookie]]]
        $if[$or[$env[nioang]==;$get[los]==];
        $let[finaljs;true]
        ;
        $jsonLoad[nioang;$env[nioang]]
        $let[a12;$env[nioang;wid]]
        $let[a14;$env[nioang;odinId]]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Cookie;$get[los]]
        $httpAddHeader[Referer;https://www.tiktok.com/]
        $httpAddHeader[Sec-Fetch-Dest;empty]
        $httpAddHeader[Sec-Fetch-Mode;cors]
        $httpAddHeader[Sec-Fetch-Site;same-origin]
        $httpSetContentType[Text]
        $let[checkstatustt;$httpRequest[https://www.tiktok.com/node-webapp/api/biz-context?app_name=desktop;GET;nioang2]]
        $let[los2;$callFunction[filterCookies;1;$httpGetHeader[Set-Cookie]]]
        $if[$or[$env[nioang2]==;$get[los2]==];
        $let[finaljs;true]
        ;
        $let[lod;$callFunction[filterCookies;2;$get[los];$get[los2]]]
        $let[a13;$get[lod]]
        ]]
        $if[$get[finaljs]==true;
        $if[$env[successlog]==true;
        $c[Sometime 200 but blank page but i didnt test further]
        $if[$or[$get[checkstatustt]==403;$get[checkstatustt]==429];
        $logger[Warn;You have been blocked. Using fallback - Tiktok]
        ;
        $logger[Error;Can't retrieve contents. Using fallback - Tiktok]
        ]]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept;application/json]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpSetContentType[Text]
        $!httpRequest[https://www.tiktok.com/node/common/location;GET]
        $let[a13;$callFunction[filterCookies;1;$httpGetHeader[Set-Cookie]]]
        $jsonLoad[runtik;$httpResult]
        $let[a12;$env[runtik;body;webId]]
        $let[a14;$env[runtik;body;webId]]
        ]
        $if[$get[a13]!=;$setCache[initclientmusic;authmusic_tiktok;$get[a13]]]
        $if[$get[a12]!=;$setCache[initclientmusic;authmusic_tiktok_did;"$get[a12]"]]
        $if[$get[a14]!=;$setCache[initclientmusic;authmusic_tiktok_odinid;"$get[a14]"]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[a13]!=;$cropText[$get[a13];0;10;...];Failed to Retrieve] | Tiktok / Cookie]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[a12]!=;$cropText[$get[a12];0;10;...];Failed to Retrieve] | Tiktok / Device ID]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[a14]!=;$cropText[$get[a14];0;10;...];Failed to Retrieve] | Tiktok / Odin ID]]
    ;$logger[Info;Failed to Retrieve - Tiktok]]
    $if[$and[$get[a12]==;$get[a13]==;$get[a14]==];
    $setCache[pornamecachingretry;authretry_tiktok;$sum[$default[$getCache[pornamecachingretry;authretry_tiktok];0];1]]
    $if[$getCache[pornamecachingretry;authretry_tiktok]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_tiktok]/3) - Tiktok]
    $callFunction[generateAuth;tiktok;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_tiktok]
    $logger[Error;Giving up after 3 attempts - Tiktok]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_tiktok]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==applemusic];
    $if[$get[typedebug];$chalkLog[Generating Apple Music         | Token;cyan]]
    $try[
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Sec-Fetch-Dest;document]
        $httpAddHeader[Sec-Fetch-Site;none]
        $httpAddHeader[Cookie;geo=US]
        $httpSetContentType[Text]
        $!httpRequest[https://music.apple.com/us/new;GET]
        $arrayLoad[jfjo;assets/index~;$httpResult]
        $!arrayShift[jfjo]
        $arrayMap[jfjo;kkfl;$return[$advancedTextSplit[$env[kkfl];";0]];jfjo]
        $let[kkfl;$env[jfjo;$arrayFindIndex[jfjo;kfkm;$endsWith[$env[kfkm];.js]]]]
        $httpAddHeader[User-Agent;$get[agent]]
        $!httpRequest[https://music.apple.com/assets/index~$get[kkfl];GET]
        $arrayLoad[noains;eyJ;$httpResult]
        $!arrayShift[noains]
        $arrayMap[noains;kkvl;$return[eyJ$env[kkvl]];noains]
        $let[a14;$advancedTextSplit[$arrayJoin[noains;];";0]]
        $if[$get[a14]!=;$setCache[initclientmusic;authmusic_applemusic;$get[a14]]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[a14]!=;$cropText[$get[a14];0;10;...];Failed to Retrieve] | Apple Music]]
    ;$logger[Info;Failed to Retrieve - Apple Music]]
    $if[$get[a14]==;
    $setCache[pornamecachingretry;authretry_applemusic;$sum[$default[$getCache[pornamecachingretry;authretry_applemusic];0];1]]
    $if[$getCache[pornamecachingretry;authretry_applemusic]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_applemusic]/3) - Apple Music]
    $callFunction[generateAuth;applemusic;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_applemusic]
    $logger[Error;Giving up after 3 attempts - Apple Music]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_applemusic]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==deezer];
    $if[$get[typedebug];$chalkLog[Generating Deezer              | Token;cyan]]
    $try[
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Accept;application/json]
        $httpSetContentType[Text]
        $!httpRequest[https://auth.deezer.com/login/anonymous?jo=p&rto=p;GET]
        $let[hgk;$advancedTextSplit[$httpResult;"jwt":";1;";0]]
        $if[$get[hgk]!=;$setCache[initclientmusic;authmusic_deezer;$get[hgk]]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[hgk]!=;$cropText[$get[hgk];0;10;...];Failed to Retrieve] | Deezer]]
    ;$logger[Info;Failed to Retrieve - Deezer]]
    $if[$get[hgk]==;
    $setCache[pornamecachingretry;authretry_deezer;$sum[$default[$getCache[pornamecachingretry;authretry_deezer];0];1]]
    $if[$getCache[pornamecachingretry;authretry_deezer]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_deezer]/3) - Deezer]
    $callFunction[generateAuth;deezer;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_deezer]
    $logger[Error;Giving up after 3 attempts - Deezer]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_deezer]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==instagram];
    $if[$get[typedebug];$chalkLog[Generating Instagram           | Token & Cookies;cyan]]
    $try[
        $httpAddHeader[User-Agent;$callFunction[configMusic;default_userAgent_mobile]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpSetContentType[Text]
        $!httpRequest[https://www.instagram.com;GET;oinsd]
        $let[dsplclsd;$advancedTextSplit[$env[oinsd];"LSD";1;";3]]
        $let[dsplccsrf;$default[$advancedTextSplit[$httpGetHeader[Set-Cookie];csrftoken=;1;\\;;0];$advancedTextSplit[$env[oinsd];"csrf_token":";1;";0]]]
        $let[dsplcapp;$advancedTextSplit[$env[oinsd];"APP_ID":;1;";1]]
        $if[$get[dsplclsd]!=;$setCache[initclientmusic;authmusic_instagram_lsd;$get[dsplclsd]]]
        $if[$get[dsplccsrf]!=;$setCache[initclientmusic;authmusic_instagram_csrf;$get[dsplccsrf]]]
        $if[$get[dsplcapp]!=;$setCache[initclientmusic;authmusic_instagram_appid;$get[dsplcapp]]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[dsplclsd]!=;$cropText[$get[dsplclsd];0;10;...];Failed to Retrieve] | Instagram / LSD]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[dsplccsrf]!=;$cropText[$get[dsplccsrf];0;10;...];Failed to Retrieve] | Instagram / Token]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[dsplcapp]!=;$cropText[$get[dsplcapp];0;10;...];Failed to Retrieve] | Instagram / AppID]]
    ;$logger[Info;Failed to Retrieve - Instagram]]
    $if[$get[dsplclsd]==;
    $setCache[pornamecachingretry;authretry_instagram;$sum[$default[$getCache[pornamecachingretry;authretry_instagram];0];1]]
    $if[$getCache[pornamecachingretry;authretry_instagram]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_instagram]/3) - Instagram]
    $callFunction[generateAuth;instagram;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_instagram]
    $logger[Error;Giving up after 3 attempts - Instagram]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_instagram]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==reddit];
    $if[$get[typedebug];$chalkLog[Generating Reddit              | Cookies;cyan]]
    $let[redditsession;$trimLines[$trim[$djsEval[process.env.REDDIT_SESSION]]]]
    $try[
        $httpAddHeader[Sec-Fetch-Dest;document]
        $httpAddHeader[Sec-Fetch-Mode;navigate]
        $httpAddHeader[Sec-Fetch-Site;none]
        $httpAddHeader[User-Agent;$get[agent]]
        $if[$getCache[initclientmusic;authmusic_reddit]!=;$httpAddHeader[Cookie;$getCache[initclientmusic;authmusic_reddit]]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Accept;text/html, */*]
        $httpSetContentType[Text]
        $let[cjcjonhttp;$httpRequest[https://www.reddit.com/svc/events/preload-head;GET;nonaniosgn]]
        $let[kkjvns;$or[$env[nonaniosgn]==OK;$checkContains[$httpGetHeader[Set-Cookie];token_v2]]]
        $let[kkasg;$callFunction[filterCookies;2;$getCache[initclientmusic;authmusic_reddit];$callFunction[filterCookies;1;$httpGetHeader[Set-Cookie]]]]
        $c[429 Response will still retries]
        $if[$get[cjcjonhttp]==403;
        $if[$env[successlog]==true;
        $logger[Warn;You have been blocked. - Reddit]
        ]
        $let[abortscrd;true]
        ]
        $if[$get[kkjvns]==false;
        $let[kkasgcv;]
        $let[kklasgoc;true]
        $setCache[initclientmusic;authmusic_reddit;$get[kkasg]]
        $logger[Warn;Solving challenge - Reddit]
        ;
        $let[kkasgcv;$callFunction[filterCookies;2;$get[kkasg];over18=true]]
        $if[$get[redditsession]!=;
        $let[kkasgcv;$callFunction[filterCookies;2;$get[kkasgcv];reddit_session=$get[redditsession]]]
        ]
        $if[$get[kkasgcv]!=;$setCache[initclientmusic;authmusic_reddit;$get[kkasgcv]]]
        ]
        $if[$and[$get[abortscrd]!=true;$get[kklasgoc]!=true;$env[successlog]==true];$logger[Info;$if[$get[kkasgcv]!=;$cropText[$get[kkasgcv];0;10;...];Failed to Retrieve] | Reddit / Cookies$if[$get[redditsession]!=; (with Session)]]]
    ;$logger[Info;Failed to Retrieve - Reddit]]
    $if[$and[$get[kkasgcv]==;$get[abortscrd]!=true];
    $setCache[pornamecachingretry;authretry_reddit;$sum[$default[$getCache[pornamecachingretry;authretry_reddit];0];1]]
    $if[$getCache[pornamecachingretry;authretry_reddit]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_reddit]/3) - Reddit]
    $callFunction[generateAuth;reddit;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_reddit]
    $logger[Error;Giving up after 3 attempts - Reddit]
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_reddit]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==redgifs];
    $if[$get[typedebug];$chalkLog[Generating Redgifs            | Token;cyan]]
    $try[
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Accept;application/json]
        $httpAddHeader[Origin;https://www.redgifs.com]
        $httpAddHeader[Referer;https://www.redgifs.com/]
        $httpSetContentType[Text]
        $let[redgifsstatus;$httpRequest[https://api.redgifs.com/v2/auth/temporary;GET;redgifsbody]]
        $jsonLoad[redgifsbody;$env[redgifsbody]]
        $let[redgifstoken;$env[redgifsbody;token]]
        $if[$get[redgifstoken]!=;$setCache[initclientmusic;authmusic_redgifs;$get[redgifstoken]]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[redgifstoken]!=;$cropText[$get[redgifstoken];0;10;...];Failed to Retrieve] | Redgifs]]
    ;$logger[Info;Failed to Retrieve - Redgifs]]
    $if[$get[redgifstoken]==;
    $setCache[pornamecachingretry;authretry_redgifs;$sum[$default[$getCache[pornamecachingretry;authretry_redgifs];0];1]]
    $if[$getCache[pornamecachingretry;authretry_redgifs]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_redgifs]/3) - Redgifs]
    $callFunction[generateAuth;redgifs;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_redgifs]
    $logger[Error;Giving up after 3 attempts - Redgifs]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_redgifs]
    ]
    ]
    $if[$or[$env[type]==all;$env[type]==lastfm];
    $if[$get[typedebug];$chalkLog[Generating Last.FM            | Cookies;cyan]]
    $try[
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Accept;text/html, application/xhtml+xml, application/xml\;q=0.9, */*\;q=0.8]
        $httpAddHeader[Accept-Language;en-US,en\;q=0.9]
        $httpAddHeader[Sec-Fetch-Dest;document]
        $httpAddHeader[Sec-Fetch-Mode;navigate]
        $httpAddHeader[Sec-Fetch-Site;none]
        $httpAddHeader[Sec-Fetch-User;?1]
        $httpSetContentType[Text]
        $let[nkalsglastmnvjss;$httpRequest[https://www.last.fm/pro;HEAD]]
        $let[nnknlbsdhcookies;$callFunction[filterCookies;1;$httpGetHeader[Set-Cookie]]]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Accept;text/html, application/xhtml+xml, application/xml\;q=0.9, */*\;q=0.8]
        $httpAddHeader[Accept-Language;en-US,en\;q=0.9]
        $httpAddHeader[Sec-Fetch-Dest;document]
        $httpAddHeader[Sec-Fetch-Mode;navigate]
        $httpAddHeader[Sec-Fetch-Site;none]
        $httpAddHeader[Sec-Fetch-User;?1]
        $httpAddHeader[Cookie;$get[nnknlbsdhcookies]]
        $let[nkalsglastmnvjss2;$httpRequest[https://www.last.fm/join;GET;lattngres]]
        $let[nnknlbsdhcookies;$callFunction[filterCookies;2;$get[nnknlbsdhcookies];$callFunction[filterCookies;1;$httpGetHeader[Set-Cookie]]]]
        $let[fingerprintidlastfm;$advancedTextSplit[$env[lattngres];/_fs-ch-;1;/;0]]
        $if[$get[fingerprintidlastfm]==;
        $if[$or[$checkContains[$get[nnknlbsdhcookies];_fs_cd_cp];$checkContains[$get[nnknlbsdhcookies];_fs_ch_cp]]==true;
        $let[nnknlbslvhcookies;$get[nnknlbsdhcookies]]
        ]
        ;
        $logger[Warn;Solving fastly challenge - Last.FM]
        $httpAddHeader[User-Agent;$get[agent]]
        $httpAddHeader[Accept;*/*]
        $httpAddHeader[Accept-Encoding;gzip, deflate, br]
        $httpAddHeader[Referer;https://www.last.fm/join]
        $httpAddHeader[Cookie;$get[nnknlbsdhcookies]]
        $httpAddHeader[Sec-Fetch-Dest;script]
        $httpAddHeader[Sec-Fetch-Mode;cors]
        $httpAddHeader[Sec-Fetch-Site;same-origin]
        $httpSetContentType[Text]
        $let[lastfmscriptstatus;$httpRequest[https://www.last.fm/_fs-ch-$get[fingerprintidlastfm]/script.js?reload=true;GET;lastfmscript]]
        $let[nnknlbsdhcookies;$callFunction[filterCookies;2;$get[nnknlbsdhcookies];$callFunction[filterCookies;1;$httpGetHeader[Set-Cookie]]]]
        $let[lastfmsolverresult;$djsEval[(async()=>{const crypto=require('crypto')\\;
const jar=new Map()\\;
const jarStr=ctx.getKeyword("nnknlbsdhcookies")||""\\;
for(const pair of jarStr.split('\\;')){const eq=pair.indexOf('=')\\; if(eq>0) jar.set(pair.slice(0,eq).trim(),pair.slice(eq+1).trim())}\\;
const UA=ctx.getKeyword("agent")\\;
const chId=ctx.getKeyword("fingerprintidlastfm")\\;
const basePath='/_fs-ch-'+chId\\;
const origin='https://www.last.fm'\\;
function cookieHeader(){return Array.from(jar.entries()).map(function(e){return e.at(0)+'='+e.at(1)}).join('\\; ')}\\;
function mergeCookies(resp){const list=resp.headers.getSetCookie?resp.headers.getSetCookie():Array()\\; for(const sc of list){const pair=sc.split('\\;').at(0)\\; const eq=pair.indexOf('=')\\; if(eq>0) jar.set(pair.slice(0,eq).trim(),pair.slice(eq+1).trim())}}\\;
function baseHeaders(extra){return Object.assign({'User-Agent':UA,'Accept-Language':'en-US,en\\;q=0.9','Cookie':cookieHeader()},extra||{})}\\;
function solvePow(ch){const chars='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'\\; for(let i=0;i<chars.length;i++){for(let l=0;l<chars.length;l++){const ans=chars.charAt(i)+chars.charAt(l)\\; const h=crypto.createHash('sha256').update(ch.base+ans).digest('hex')\\; if(h===ch.hash) return {ty:'pow',base:ch.base,answer:ans,hmac:ch.hmac,expires:ch.expires}\\;}}\\;
return null\\;
}
function clientMetrics(){
const isFirefox=UA.indexOf('Firefox')>=0\\;
const signals={rtt:isFirefox?{error:'BotdError: navigator.connection is undefined'}:{value:50},android:false,browserKind:isFirefox?'firefox':'chrome',browserEngineKind:isFirefox?'gecko':'blink',documentFocus:true,userAgent:UA,appVersion:UA.indexOf('Windows')>=0?'5.0 (Windows)':'5.0 (X11)',windowSize:{outerWidth:1536,outerHeight:836,innerWidth:1135,innerHeight:740},pdfViewerEnabled:true,pluginsLength:5,pluginsArray:true,productSub:'20100101',windowExternal:'[object External\\]',mimeTypesConsistent:true,evalLength:37,webGL:{vendor:'Mozilla',renderer:'Radeon HD 3200 Graphics, or similar'},webDriver:false,languages:{value:Array('en-US','en-US','en')},documentElementKeys:Array('lang'),functionBind:'function bind() {'+String.fromCharCode(10)+'    [native code'+String.fromCharCode(93)+String.fromCharCode(10)+'}',distinctiveProps:{awesomium:false,cef:false,cefsharp:false,coachjs:false,fminer:false,geb:false,nightmarejs:false,phantomas:false,phantomjs:false,playwright:false,rhino:false,selenium:false,sequentum:false,slimerjs:false,webdriverio:false,webdriver:false,headless_chrome:false},iframeSrcdoc:{value:{hasSelfGet:false}},notificationPermissions:{value:false},webglMath:{available:true,claimsHardware:true,vendorFamily:'amd',mathProbed:true,sampleMatches:{swiftshader:Array(0,1,0,0),llvmpipe:Array(2,0,1,0)},renderProbed:true,renderMatch:null}}\\;
const detectorResults={detectAppVersion:'',detectDocumentAttributes:'',detectErrorTrace:'',detectEvalLengthInconsistency:'',detectFunctionBind:'',detectLanguagesLengthInconsistency:'',detectPluginsArray:'',detectPluginsLengthInconsistency:'',detectProcess:'',detectPuppeteerStealth:'',detectSpoofedGpuMath:'',detectUserAgent:'',detectWebDriver:'',detectWebGL:'',detectWindowExternal:'',detectWindowSize:'',detectMimeTypesConsistent:'',detectProductSub:'',detectDistinctiveProperties:'',detectSpoofedDevice:''}\\;
return {ty:'clientmetrics',webdriver:false,bot_detection_result:{bot_detected:false,bot_kind:null},browser_metrics:{client_data:JSON.stringify(signals),error_trace:null},evidence:{datacenter_vgpu:false},detector_results:detectorResults,v:2}\\;
}
async function solveChallenge(ch,token){
if(ch.ty==='pow') return solvePow(ch.data)\\;
if(ch.ty==='clientmetrics') return clientMetrics()\\;
if(ch.ty==='pat'){
const r=await fetch(origin+basePath+'/pat?token='+encodeURIComponent(token),{method:'POST',headers:baseHeaders({accept:'text/plain','content-type':'application/json',Origin:origin,Referer:'https://www.last.fm/join','Sec-Fetch-Dest':'empty','Sec-Fetch-Mode':'cors','Sec-Fetch-Site':'same-origin'}),credentials:'same-origin'})\\;
mergeCookies(r)\\;
if(r.status===200){const j=await r.json().catch(function(){return {}}) \\; return {ty:'pat',auth:j.auth||''}}\\;
return {ty:'pat',auth:''}\\;
}
return null\\;
}
try{
const scriptTxt=ctx.getEnvironmentKey('lastfmscript')||''\\;
const initIdx=scriptTxt.lastIndexOf('init([')\\;
if(initIdx<0) return JSON.stringify({ok:false,stage:'no-init',jar:cookieHeader()})\\;
const after=scriptTxt.slice(initIdx+6)\\;
const chEnd=after.indexOf('\\],')\\;
if(chEnd<0) return JSON.stringify({ok:false,stage:'no-init',jar:cookieHeader()})\\;
const chJson='['+after.slice(0,chEnd+1)+'\\]'\\;
let challenges=Array()\\;
try{challenges=JSON.parse(chJson)}catch(e){challenges=JSON.parse('[{"ty":"pat","data":{}}\\]')}\\;
const rest=after.slice(chEnd+2)\\;
const q1=rest.indexOf('"')\\;
const q2=rest.indexOf('"',q1+1)\\;
let token=q1>=0&&q2>q1?rest.slice(q1+1,q2):''\\;
let lastStatus=0\\;
let lastTrace=null\\;
for(let round=0;round<3;round++){
const data=Array()\\;
for(const ch of challenges){const entry=await solveChallenge(ch,token)\\; if(entry) data.push(entry)}\\;
const r=await fetch(origin+basePath+'/fst-post-back',{method:'POST',headers:baseHeaders({accept:'application/json','content-type':'application/json',Origin:origin,Referer:'https://www.last.fm/join','Sec-Fetch-Dest':'empty','Sec-Fetch-Mode':'cors','Sec-Fetch-Site':'same-origin','Sec-GPC':'1'}),body:JSON.stringify({token:token,data:data})})\\;
mergeCookies(r)\\;
lastStatus=r.status\\;
lastTrace=r.headers.get('Fastly-Trace-ID')\\;
const j=await r.json().catch(function(){return null})\\;
if(r.status===200&&j&&j.status==='success') return JSON.stringify({ok:true,stage:'success',round:round,status:r.status,jar:cookieHeader()})\\;
if(j&&j.ch&&j.tok){challenges=j.ch\\; token=j.tok\\; continue}\\;
return JSON.stringify({ok:false,stage:'fst-post-back',round:round,status:r.status,trace:lastTrace,jar:cookieHeader()})\\;
}
return JSON.stringify({ok:false,stage:'rounds-exhausted',status:lastStatus,trace:lastTrace,jar:cookieHeader()})\\;
}catch(e){
return JSON.stringify({ok:false,stage:'error',error:String(e&&e.message||e),jar:cookieHeader()})\\;
}
})()]]
        $jsonLoad[lastfmjson;$get[lastfmsolverresult]]
        $let[lastfmjar;$default[$env[lastfmjson;jar];$get[nnknlbsdhcookies]]]
        $if[$env[lastfmjson;ok]==true;
        $let[nnknlbslvhcookies;$get[lastfmjar]]
        ]
        ]
        $if[$get[nnknlbslvhcookies]!=;$setCache[initclientmusic;authmusic_lastfm;$get[nnknlbslvhcookies]]]
        $if[$env[successlog]==true;$logger[Info;$if[$get[nnknlbslvhcookies]!=;$cropText[$get[nnknlbslvhcookies];0;10;...];Failed to Retrieve] | Last.FM]]
    ;$logger[Info;Failed to Retrieve - Last.FM]]
    $if[$get[nnknlbsdhcookies]==;
    $setCache[pornamecachingretry;authretry_lastfm;$sum[$default[$getCache[pornamecachingretry;authretry_lastfm];0];1]]
    $if[$getCache[pornamecachingretry;authretry_lastfm]<=3;
    $logger[Warn;Re-trying ($getCache[pornamecachingretry;authretry_lastfm]/3) - Last.FM]
    $wait[5s]
    $callFunction[generateAuth;lastfm;;true]
    ;
    $deleteCache[pornamecachingretry;authretry_lastfm]
    $logger[Error;Giving up after 3 attempts - lastfm]
    $return
    ]
    ;
    $deleteCache[pornamecachingretry;authretry_lastfm]
    ]
    ]
    $return
    `
} satisfies IForgeFunction;
