
const sharedVideoInfo = {
    channelAvatar: 'images/teto.png'
};

// Demo engagement counts and dates; replace these with the actual video stats.
window.videoCatalog = [
    {
        ...sharedVideoInfo,
        id: 'mix-default',
        youtubeId: 'c5_0NPftdlY',
        channelUrl: 'https://www.youtube.com/channel/UC0YCzDj9HuC97mr2BzlaSBg',
        description: 'A music video for 「㋰責任集合体」 by マサラダ, featuring 重音テトSV.',
        likeCount: 84500,
        subscribers: 128000,
        views: 12800000,
        published: 'May 11, 2024',
        tags: ['#masarada', '#kasaneteto', '#responsibility'],
        tag: 'synthv',
        src: 'images/㋰責任集合体／重音テトSV.mp4',
        title: '㋰責任集合体／重音テトSV',
        channel: 'マサラダ',
        thumbnail: 'images/hq720 (1).avif',
        inPlaylist: true,
        recommended: true,
        comments: [
            {
                username: '@john_doe',
                text: 'adadadadadadadadadada',
                avatar: { src: 'images/teto.png', alt: '' },
                replies: []
            },
            {
                username: '@mossybyte',
                text: 'This song has been stuck in my head all day.',
                avatar: {
                    initials: 'MB',
                    label: "Mossy Byte's user icon",
                    className: 'avatar-mossybyte'
                },
                replies: [
                    {
                        username: '@pixelpetal',
                        text: 'The colors in this video are beautiful.',
                        avatar: {
                            initials: 'PP',
                            label: "Pixel Petal's user icon",
                            className: 'avatar-pixelpetal'
                        }
                    },
                    {
                        username: '@cloudberry',
                        text: 'I keep coming back to this song.',
                        avatar: {
                            initials: 'CB',
                            label: "Cloud Berry's user icon",
                            className: 'avatar-cloudberry'
                        }
                    }
                ]
            }
        ]
    },
    {
        ...sharedVideoInfo,
        id: 'ochame-function',
        youtubeId: 'uvxoNlMqilg',
        channelUrl: 'https://www.youtube.com/channel/UC-0nEIC-FugrulWEeAvufHw',
        description: 'ろん performs 「おちゃめ機能」 in this video entry from ラマーズP.',
        likeCount: 156000,
        subscribers: 650000,
        views: 54200000,
        published: 'November 10, 2009',
        tags: ['#ochamekinou', '#lamazeP', '#ron'],
        tag: 'covers',
        src: 'images/ろん -「おちゃめ機能」FUKKIRETA 【HD.256k.Kara】.mp4',
        title: 'ろん -「おちゃめ機能」FUKKIRETA',
        channel: 'ラマーズP',
        thumbnail: 'images/hqdefault (1).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'dizzy-paranoia-girl',
        youtubeId: '__P9OMgoLNs',
        channelUrl: 'https://www.youtube.com/channel/UCZ-KjI8RFRSfx8tliTsWFFA',
        description: 'A SynthV original by KAT featuring Kasane Teto.',
        likeCount: 18300,
        subscribers: 27000,
        views: 1450000,
        published: 'March 24, 2023',
        tags: ['#dizzyparanoia', '#KAT', '#kasaneteto'],
        tag: 'synthv',
        src: 'images/KAT - Dizzy Paranoia Girl ft. Kasane Teto (SynthV Original Song).mp4',
        title: 'KAT - Dizzy Paranoia Girl ft. Kasane Teto (SynthV Original Song)',
        channel: 'KAT',
        thumbnail: 'images/hq720 (2).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'science',
        youtubeId: 'm-bvW4pKT68',
        channelUrl: 'https://www.youtube.com/channel/UCam3IAA-nyfxRL8_wDQ35VA',
        description: 'MIMI’s 「サイエンス」 featuring 重音テトSV.',
        likeCount: 42500,
        subscribers: 620000,
        views: 7800000,
        published: 'June 8, 2024',
        tags: ['#science', '#MIMI', '#kasaneteto'],
        tag: 'synthv',
        src: 'images/MIMI - サイエンス (feat.重音テトSV).mp4',
        title: 'MIMI - サイエンス (feat.重音テトSV)',
        channel: 'MIMI',
        thumbnail: 'images/hq720 (3).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'fiction',
        youtubeId: 'LxVv4QneUuU',
        channelUrl: 'https://www.youtube.com/channel/UCxEv_iTs2sB_i1xpdhGJtbA',
        description: 'Chenomio’s 「フィクションです。」 featuring 重音テト.',
        likeCount: 7200,
        subscribers: 38000,
        views: 590000,
        published: 'February 14, 2024',
        tags: ['#fiction', '#Chenomio', '#kasaneteto'],
        tag: 'vocaloid',
        src: 'images/Chenomio -フィクションです。feat.重音テト.mp4',
        title: 'Chenomio -フィクションです。feat.重音テト',
        channel: 'Chenomio',
        thumbnail: 'images/hq720 (4).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'ultra-trailer',
        youtubeId: 'Fhg3KsDkMJM',
        channelUrl: 'https://www.youtube.com/channel/UC0YCzDj9HuC97mr2BzlaSBg',
        description: '「ウルトラトレーラー」 by マサラダ, featuring 重音テトSV.',
        likeCount: 94500,
        subscribers: 128000,
        views: 15200000,
        published: 'November 22, 2024',
        tags: ['#ultratrailer', '#masarada', '#kasaneteto'],
        tag: 'synthv',
        src: 'images/ウルトラトレーラー／重音テトSV.mp4',
        title: 'ウルトラトレーラー／重音テトSV',
        channel: 'マサラダ',
        thumbnail: 'images/hq720 (5).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'onegai-doctor',
        youtubeId: 'b5b49Vu-9SM',
        channelUrl: 'https://www.youtube.com/channel/UCxEv_iTs2sB_i1xpdhGJtbA',
        description: 'Chenomio’s 「お願いドクター！」 featuring 重音テト.',
        likeCount: 31000,
        subscribers: 38000,
        views: 2100000,
        published: 'January 15, 2025',
        tags: ['#onegaidoctor', '#Chenomio', '#kasaneteto'],
        tag: 'vocaloid',
        src: 'images/Chenomio - お願いドクター！ feat.重音テト.mp4',
        title: 'Chenomio - お願いドクター！ feat.重音テト',
        channel: 'Chenomio',
        thumbnail: 'images/hq720 (6).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'responsibility',
        youtubeId: 'Soy4jGPHr3g',
        channelUrl: 'https://www.youtube.com/channel/UCFXkDxCa_XVcNC7oOEw7U5g',
        description: 'A 重音テトSV track from 柊マグネタイト.',
        likeCount: 24600,
        subscribers: 210000,
        views: 3200000,
        published: 'April 20, 2024',
        tags: ['#teto', '#hiiragimagnetite', '#synthv'],
        tag: 'synthv',
        src: 'images/_重音テトSV.mp4',
        title: '_重音テトSV',
        channel: '柊マグネタイト',
        thumbnail: 'images/hq720 (7).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'igaku',
        youtubeId: 'F38EuG2dAyM',
        channelUrl: 'https://www.youtube.com/channel/UC8W5jDneAuOeFNDAB9-8lmQ',
        description: '「イガク」 by 原口沙輔, featuring 重音テト.',
        likeCount: 172000,
        subscribers: 250000,
        views: 26500000,
        published: 'January 30, 2024',
        tags: ['#igaku', '#sasukeHaraguchi', '#kasaneteto'],
        tag: 'vocaloid',
        src: 'images/イガク - 重音テト.mp4',
        title: 'イガク - 重音テト',
        channel: '原口沙輔',
        thumbnail: 'images/hq720 (9).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'birdbrain',
        youtubeId: '0iVlSNpq8i8',
        channelUrl: 'https://www.youtube.com/channel/UCDsaRDKTCsGBJMUKx-KtukA',
        description: 'Jamie Paige’s “BIRDBRAIN (w OK Glass)” featuring Kasane Teto.',
        likeCount: 9800,
        subscribers: 18000,
        views: 890000,
        published: 'September 15, 2023',
        tags: ['#birdbrain', '#jamiepaige', '#kasaneteto'],
        tag: 'synthv',
        src: 'images/BIRDBRAIN (w OK Glass) feat. Kasane Teto.mp4',
        title: 'BIRDBRAIN (w OK Glass) feat. Kasane Teto',
        channel: 'Jamie Paige',
        thumbnail: 'images/hq720 (8).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'brain-rot',
        youtubeId: 'UsjsYMo3O1Q',
        channelUrl: 'https://www.youtube.com/channel/UCppX_ySn7U3ervHuayE0EVw',
        description: 'Tokyo Manaka’s 「ブレインロット」 featuring 重音テト.',
        likeCount: 56000,
        subscribers: 42000,
        views: 5300000,
        published: 'October 18, 2024',
        tags: ['#brainrot', '#tokyomanaka', '#kasaneteto'],
        tag: 'synthv',
        src: 'images/東京真中 - ブレインロット feat. 重音テト.mp4',
        title: '東京真中 - ブレインロット feat. 重音テト',
        channel: 'Tokyo Manaka',
        thumbnail: 'images/hq720 (10).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'machine-love',
        youtubeId: 'sqK-jh4TDXo',
        channelUrl: 'https://www.youtube.com/channel/UCDsaRDKTCsGBJMUKx-KtukA',
        description: 'Jamie Paige’s “Machine Love” featuring Kasane Teto.',
        likeCount: 11800,
        subscribers: 18000,
        views: 1120000,
        published: 'May 20, 2024',
        tags: ['#machinelove', '#jamiepaige', '#kasaneteto'],
        tag: 'synthv',
        src: 'images/Machine Love (feat. Kasane Teto).mp4',
        title: 'Machine Love (feat. Kasane Teto)',
        channel: 'Jamie Paige',
        thumbnail: 'images/hq720.avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'shogi-number-one',
        youtubeId: 'dB8QCac8FSM',
        channelUrl: 'https://www.youtube.com/channel/UCKeB3X0Akxxo3VfG46D_Dfg',
        description: 'Yukopi’s 「将棋一番！」 featuring 歌愛ユキ.',
        likeCount: 2400,
        subscribers: 130000,
        views: 245000,
        published: 'April 18, 2024',
        tags: ['#shogiichiban', '#yukopi', '#kaaiyuki'],
        tag: 'vocaloid',
        src: 'images/yukipo.mp4',
        title: 'Yukopi - 将棋一番！ (feat.歌愛ユキ)',
        channel: 'yukipo',
        thumbnail: 'images/hq720.avif',
        inPlaylist: true,
        recommended: false,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-kqj7b59D85Y',
        youtubeId: 'kqj7b59D85Y',
        channelUrl: 'https://www.youtube.com/channel/UCFXkDxCa_XVcNC7oOEw7U5g',
        description: '',
        likeCount: 28417,
        subscribers: 210000,
        views: 842631,
        published: '',
        tags: [],
        tag: 'vocaloid',
        src: 'images/youtube-kqj7b59D85Y.mp4',
        title: '雑魚 / 亜北ネル',
        channel: '柊マグネタイト',
        thumbnail: 'images/hq720 (11).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-LiRFOeh0jNE',
        youtubeId: 'LiRFOeh0jNE',
        channelUrl: 'https://www.youtube.com/channel/UCDsaRDKTCsGBJMUKx-KtukA',
        description: '',
        likeCount: 9274,
        subscribers: 18000,
        views: 246913,
        published: '',
        tags: [],
        tag: 'synthv',
        src: 'images/youtube-LiRFOeh0jNE.mp4',
        title: 'NO EULOGIES / JAMIE PAIGE + UNBEATABLE',
        channel: 'Jamie Paige',
        thumbnail: 'images/hq720 (12).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-FftLImzl1-k',
        youtubeId: 'FftLImzl1-k',
        channelUrl: 'https://www.youtube.com/channel/UCDsaRDKTCsGBJMUKx-KtukA',
        description: '',
        likeCount: 52118,
        subscribers: 18000,
        views: 1387205,
        published: '',
        tags: [],
        tag: 'synthv',
        src: 'images/youtube-FftLImzl1-k.mp4',
        title: 'I Wish That I Could Fall (feat. GUMI SV)',
        channel: 'Jamie Paige',
        thumbnail: 'images/hq720 (13).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-5QKi11_Y6Vc',
        youtubeId: '5QKi11_Y6Vc',
        channelUrl: 'https://www.youtube.com/channel/UCDsaRDKTCsGBJMUKx-KtukA',
        description: '',
        likeCount: 31854,
        subscribers: 18000,
        views: 723480,
        published: '',
        tags: [],
        tag: 'vocaloid',
        src: 'images/youtube-5QKi11_Y6Vc.mp4',
        title: 'Hope Café (feat. Hatsune Miku) - official audio',
        channel: 'Jamie Paige',
        thumbnail: 'images/hq720 (14).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-s742C0v5SFI',
        youtubeId: 's742C0v5SFI',
        channelUrl: 'https://www.youtube.com/channel/UCDsaRDKTCsGBJMUKx-KtukA',
        description: '',
        likeCount: 126543,
        subscribers: 18000,
        views: 4218906,
        published: '',
        tags: [],
        tag: 'vocaloid',
        src: 'images/youtube-s742C0v5SFI.mp4',
        title: 'エビチャーハン! (You’re Telling Me A SHRIMP Fried This Rice?!) [feat. Hatsune Miku English]',
        channel: 'Jamie Paige',
        thumbnail: 'images/hq720 (15).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-lJWzk4K9mjc',
        youtubeId: 'lJWzk4K9mjc',
        channelUrl: 'https://www.youtube.com/channel/UCxEv_iTs2sB_i1xpdhGJtbA',
        description: '',
        likeCount: 39672,
        subscribers: 38000,
        views: 1056732,
        published: '',
        tags: [],
        tag: 'vocaloid',
        src: 'images/youtube-lJWzk4K9mjc.mp4',
        title: 'Chenomio - フレフラ feat.重音テト',
        channel: 'Chenomio',
        thumbnail: 'images/hq720 (16).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-PaHoRFBHZm0',
        youtubeId: 'PaHoRFBHZm0',
        channelUrl: 'https://www.youtube.com/channel/UCxEv_iTs2sB_i1xpdhGJtbA',
        description: '',
        likeCount: 14863,
        subscribers: 38000,
        views: 386441,
        published: '',
        tags: [],
        tag: 'vocaloid',
        src: 'images/youtube-PaHoRFBHZm0.mp4',
        title: 'Chenomio - チューチュードレイン feat.Yi Xi【Zenless Zone Zero】',
        channel: 'Chenomio',
        thumbnail: 'images/hq720 (17).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-dI1j38zsx98',
        youtubeId: 'dI1j38zsx98',
        channelUrl: 'https://www.youtube.com/@MIMI...official/videos',
        description: '',
        likeCount: 152318,
        subscribers: 620000,
        views: 3847219,
        published: '',
        tags: [],
        tag: 'synthv',
        src: 'images/youtube-dI1j38zsx98.mp4',
        title: '「ミステリー」/ feat.重音テトSV',
        channel: 'MIMI',
        thumbnail: 'images/hq720 (18).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-5hgSET4bpbk',
        youtubeId: '5hgSET4bpbk',
        channelUrl: 'https://www.youtube.com/@MIMI...official/videos',
        description: '',
        likeCount: 83461,
        subscribers: 620000,
        views: 2193840,
        published: '',
        tags: [],
        tag: 'synthv',
        src: 'images/youtube-5hgSET4bpbk.mp4',
        title: '「アンコールダンス」/ feat. 重音テトSV',
        channel: 'MIMI',
        thumbnail: 'images/hq720 (19).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-TC80uw4HgCw',
        youtubeId: 'TC80uw4HgCw',
        channelUrl: 'https://www.youtube.com/@MIMI...official/videos',
        description: '',
        likeCount: 59703,
        subscribers: 620000,
        views: 1572906,
        published: '',
        tags: [],
        tag: 'synthv',
        src: 'images/youtube-TC80uw4HgCw.mp4',
        title: '「マジック・メイド」 / feat.重音テトSV',
        channel: 'MIMI',
        thumbnail: 'images/hq720 (20).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube--2FCAZLhh-Y',
        youtubeId: '-2FCAZLhh-Y',
        channelUrl: 'https://www.youtube.com/@MIMI...official/videos',
        description: '',
        likeCount: 35467,
        subscribers: 620000,
        views: 941385,
        published: '',
        tags: [],
        tag: 'synthv',
        src: 'images/youtube--2FCAZLhh-Y.mp4',
        title: '「柔く、ほどいて」/ feat.初音ミク＆重音テトSV',
        channel: 'MIMI',
        thumbnail: 'images/hq720 (21).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-YreLAuvJdN0',
        youtubeId: 'YreLAuvJdN0',
        channelUrl: 'https://www.youtube.com/@Eggtan39',
        description: '',
        likeCount: 9452,
        subscribers: 0,
        views: 264791,
        published: '',
        tags: [],
        tag: 'synthv',
        src: 'images/youtube-YreLAuvJdN0.mp4',
        title: 'It Could be Us ft. Kasane Teto (SYNTHESIZER V ORIGINAL)',
        channel: 'eggtan',
        thumbnail: 'images/hq720 (22).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-xipClcza6fw',
        youtubeId: 'xipClcza6fw',
        channelUrl: 'https://www.youtube.com/@Eggtan39',
        description: '',
        likeCount: 6237,
        subscribers: 0,
        views: 168304,
        published: '',
        tags: [],
        tag: 'synthv',
        src: 'images/youtube-xipClcza6fw.mp4',
        title: 'On Holidays ft.Mai (Synth V Original)',
        channel: 'eggtan',
        thumbnail: 'images/hq720 (23).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-9nFBnro15vY',
        youtubeId: '9nFBnro15vY',
        channelUrl: 'https://www.youtube.com/@Eggtan39',
        description: '',
        likeCount: 19724,
        subscribers: 0,
        views: 512678,
        published: '',
        tags: [],
        tag: 'vocaloid',
        src: 'images/youtube-9nFBnro15vY.mp4',
        title: 'Maybe This Year ft. Hatsune Miku and Megurine Luka',
        channel: 'eggtan',
        thumbnail: 'images/hq720 (24).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
    {
        ...sharedVideoInfo,
        id: 'youtube-wTW6WZV2HIM',
        youtubeId: 'wTW6WZV2HIM',
        channelUrl: 'https://www.youtube.com/@Eggtan39',
        description: '',
        likeCount: 11056,
        subscribers: 0,
        views: 297455,
        published: '',
        tags: [],
        tag: 'synthv',
        src: 'images/youtube-wTW6WZV2HIM.mp4',
        title: 'More Than Fun ft. Eleanor Forte (Synth V Original)',
        channel: 'eggtan',
        thumbnail: 'images/hq720 (25).avif',
        inPlaylist: true,
        recommended: true,
        comments: []
    },
     {
        ...sharedVideoInfo,
        id: 'fish',
        youtubeId: 'oHIMOnwvdoU',
        channelAvatar: 'images/fish.jpg',
        channelUrl: '',
        description: `(  "Completely Jolly")

        Directed by Hazel Occidental

Scripted by Hazel Occidental

Filmed by Hazel Occidental

Edited by
Hazel Occidental
Euhana Necesario


Starring:
Jermaine Cabasa,
Andrei Marquez,
Quenie Postrado, and
Samuel Mañalac

Props:
Kelvin Pangan
Khloe Jacoba

Special mention:
Mother ni khloe para sa masarap na lugaw
an amatuer shortfilm-the coder`,
        likeCount: 156000,
        subscribers: 650000,
        views: 54200000,
        published: 'November 10, 2009',
        tags: ['#school', '#self-production', '#cool', '#pls let me win functionality'],
        tag: 'fish',
        src: 'images/fish.mp4',
        title: 'Completely Jolly',
        channel: '10-FISHYALAN',
        thumbnail: 'images/thumb.png',
        inPlaylist: false,
        recommended: true,
        comments: [
            {
                id: 'fish-pinned-comment',
                username: '10-FISHYALAN',
                text: 'Hey, coder speaking, I would just like to thank a good friend for beta testing this website (simon) and thats about it... oh and PLEEAASSE LET THIS HAVE FULLMARKS FOR FUNCTIONALITY that`s all NTR OUT (-Gabriel Quiom)',
                pinned: true,
                avatar: {
                    src:'images/fish.jpg', alt:''
                },
                replies: []
            },
            {
                id: 'fish-comment-01',
                username: '@cciesquenie',
                text: 'genuinely heartwarming',
                avatar: { src: 'images/3247d236-70e0-43e7-9ac1-7a634a0caa18.jpg', alt: 'Profile picture for @cciesquenie' },
                replies: []
            },
            {
                id: 'fish-comment-02',
                username: 'ohn.cobi.riv',
                text: 'stunning',
                avatar: { src: 'images/416fe247-5db1-4a00-a6a4-cce807c71deb.jpg', alt: 'Profile picture for ohn.cobi.riv' },
                replies: []
            },
            {
                id: 'fish-comment-03',
                username: 'its_ariesi',
                text: 'subarashii',
                avatar: { src: 'images/b65a3542-b83e-42c4-b092-25c5fa23d880.jpg', alt: 'Profile picture for its_ariesi' },
                replies: []
            },
            {
                id: 'fish-comment-04',
                username: '@telmxe_05',
                text: 'it\'s very terrific',
                avatar: { src: 'images/aeed12fe-baf9-4133-998f-5aed6a64f59f.jpg', alt: 'Profile picture for @telmxe_05' },
                replies: []
            },
            {
                id: 'fish-comment-05',
                username: '@aiz.xyy',
                text: 'wow, very amazing!',
                avatar: { src: 'images/5274a053-0fdd-4da7-922d-8af1d186b716.jpg', alt: 'Profile picture for @aiz.xyy' },
                replies: []
            },
            {
                id: 'fish-comment-06',
                username: '@rey_xiee',
                text: 'mamamasko po uwu',
                avatar: { src: 'images/c50e64f5-f621-4a20-90cc-47c4fe466a2e.jpg', alt: 'Profile picture for @rey_xiee' },
                replies: []
            },
            {
                id: 'fish-comment-07',
                username: 'buddha_tch',
                text: 'amazing cinematography',
                avatar: { src: 'images/45a149e8-6faa-46ce-9ed9-8b0703aa4b54.jpg', alt: 'Profile picture for buddha_tch' },
                replies: []
            },
            {
                id: 'fish-comment-08',
                username: '@pre_ohnoek1424',
                text: 'cute parang baby ko #mr.ahnkeonho',
                avatar: { src: 'images/4c2175bb-e627-49bd-bc43-1989c749590b.jpg', alt: 'Profile picture for @pre_ohnoek1424' },
                replies: []
            },
            {
                id: 'fish-comment-09',
                username: 'mchina_glc',
                text: 'very good, very nice!!',
                avatar: { src: 'images/940731980_1043223175472505_7940981435949523847_n (1).jpg', alt: 'Profile picture for mchina_glc' },
                replies: []
            },
            {
                id: 'fish-comment-10',
                username: 'jireh_mae1',
                text: 'that\'s so cutee!!',
                avatar: { src: 'images/941422452_1116878654679022_8406557825199574594_n (1).jpg', alt: 'Profile picture for jireh_mae1' },
                replies: []
            },
            {
                id: 'fish-comment-11',
                username: 'not_yeo.ri',
                text: 'in this town HUSS HUSS HUSS',
                avatar: { src: 'images/941793733_29728617053430816_3863161463017156907_n (1).jpg', alt: 'Profile picture for not_yeo.ri' },
                replies: []
            },
            {
                id: 'fish-comment-12',
                username: '@briarb.iisheee',
                text: 'The theme is so realistic',
                avatar: { src: 'images/942778754_1161036326657169_1677837593391773445_n (1).jpg', alt: 'Profile picture for @briarb.iisheee' },
                replies: []
            },
            {
                id: 'fish-comment-13',
                username: 'itsme_drnrb',
                text: 'super amazing',
                avatar: { src: 'images/895913772_2083638708930464_2334397525497407594_n (1).jpg', alt: 'Profile picture for itsme_drnrb' },
                replies: []
            },
            {
                id: 'fish-comment-14',
                username: 'krstllvct',
                text: 'Getting up just to earn my allowance/bumabangon para sa baon',
                avatar: { src: 'images/936111573_1700508511534802_4271164577763963423_n (1).jpg', alt: 'Profile picture for krstllvct' },
                replies: []
            },
            {
                id: 'fish-comment-15',
                username: '@kloe_subida',
                text: 'amazing!!',
                avatar: { src: 'images/937318107_1138126145765342_2317280104514363184_n (1).jpg', alt: 'Profile picture for @kloe_subida' },
                replies: []
            },
            {
                id: 'fish-comment-16',
                username: '@aeiouzel',
                text: 'the chemistry is so amazing',
                avatar: { src: 'images/937441425_2200050994221610_1488134266449936588_n (1).png', alt: 'Profile picture for @aeiouzel' },
                replies: []
            },
            {
                id: 'fish-comment-17',
                username: 'kinnipotie',
                text: 'wow amazing SHESH',
                avatar: { src: 'images/937508244_1161692733046338_8534259361192464235_n (2).jpg', alt: 'Profile picture for kinnipotie' },
                replies: []
            },
            {
                id: 'fish-comment-18',
                username: 'jrmainecbsa',
                text: 'woah! this looks amazing',
                avatar: { src: 'images/937906494_2355997618517388_361738975703223661_n (1).jpg', alt: 'Profile picture for jrmainecbsa' },
                replies: []
            },
            {
                id: 'fish-comment-19',
                username: 'krstllvct',
                text: 'wow amazing!',
                avatar: { src: 'images/938033412_4554770878078569_5054038616654542996_n (1).jpg', alt: 'Profile picture for krstllvct' },
                replies: []
            },
            {
                id: 'fish-comment-20',
                username: '@jnry.azuplv',
                text: 'wow super amazing',
                avatar: { src: 'images/938052127_1842317800147110_7076624018251940173_n (1).jpg', alt: 'Profile picture for @jnry.azuplv' },
                replies: []
            },
            {
                id: 'fish-comment-21',
                username: '@jnry.azuplv',
                text: 'wow super amazing',
                avatar: { src: 'images/938067674_1450661907047796_7242670151708003539_n (1).jpg', alt: 'Profile picture for @jnry.azuplv' },
                replies: []
            },
            {
                id: 'fish-comment-22',
                username: '@liana.jcba',
                text: 'cutiessss',
                avatar: { src: 'images/938291211_1664992365004695_1433046258445355459_n (1).jpg', alt: 'Profile picture for @liana.jcba' },
                replies: []
            },
            {
                id: 'fish-comment-23',
                username: 'yesa_qtyyy',
                text: 'it\'s givingggg',
                avatar: { src: 'images/938776340_3723326134502323_8132302993133488942_n (1).jpg', alt: 'Profile picture for yesa_qtyyy' },
                replies: []
            },
            {
                id: 'fish-comment-24',
                username: '@itsyoboi_drei',
                text: 'absolutely amazingg!',
                avatar: { src: 'images/938808864_1949877336388618_3654082780161987721_n (1).jpg', alt: 'Profile picture for @itsyoboi_drei' },
                replies: []
            },
            {
                id: 'fish-comment-25',
                username: 'labowchh.',
                text: 'bat may umuutot',
                avatar: { src: 'images/938863069_2051792502170402_1265999460309765514_n (1).jpg', alt: 'Profile picture for labowchh.' },
                replies: []
            },
            {
                id: 'fish-comment-26',
                username: 'o1.yien',
                text: 'absolutely gorgeous',
                avatar: { src: 'images/939752141_1620677522641424_7208411579774478325_n (1).jpg', alt: 'Profile picture for o1.yien' },
                replies: []
            },
            {
                id: 'fish-comment-27',
                username: 'v_imvincx_',
                text: 'very cool',
                avatar: { src: 'images/940241556_1176221768168707_8079178164013213685_n (2).gif', alt: 'Profile picture for v_imvincx_' },
                replies: []
            },
            {
                id: 'fish-comment-28',
                username: '@loveisbyridleys',
                text: 'Nice!',
                avatar: { src: 'images/940446285_2073653529995496_701494876982533885_n (1).jpg', alt: 'Profile picture for @loveisbyridleys' },
                replies: []
            },
            {
                id: 'fish-comment-29',
                username: '@moira_ram',
                text: 'amazing!',
                avatar: { src: 'images/940652879_1859340898594931_8189273439696980940_n (1).jpg', alt: 'Profile picture for @moira_ram' },
                replies: []
            },
            {
                id: 'fish-comment-30',
                username: '@rachelle_lguardia',
                text: 'Nice absolutely beautiful',
                avatar: { src: 'images/938164023_1673980197845320_558069800496916633_n (1).jpg', alt: 'Profile picture for @rachelle_lguardia' },
                replies: []
            },
            {
                id: 'fish-comment-31',
                username: '@jarjar',
                text: 'im gay',
                avatar: { src: 'images/937834324_1477456444533675_9149061177091765821_n (1).jpg', alt: 'Profile picture for @jarjar' },
                replies: []
            },
            {
                id: 'fish-comment-32',
                username: 'rafael_sindo',
                text: 'jopay_bwahaha',
                avatar: { src: 'images/941590317_2207534113491551_2174975424005280434_n.jpg', alt: 'Profile picture for rafael_sindo' },
                replies: []
            },
            {
                id: 'fish-comment-33',
                username: '@cliff',
                text: 'im don\'t like wearing shirts',
                avatar: { src: 'images/941077961_1726344782436349_647917259668255980_n (1).jpg', alt: 'Profile picture for @cliff' },
                replies: []
            }
        ]
    },
];
