// Shared application logic for aproject(1-7).

function resolveToobAssetPath(path) {
    return path.startsWith('../images/') ? path.slice(3) : path;
}

const watchedVideoStorageKey = 'toob:watched-videos';
const savedVideoStorageKey = 'toob:saved-videos';

function getWatchedVideoIds() {
    const storedIds = sessionStorage.getItem(watchedVideoStorageKey);
    if (storedIds === null) return new Set();

    const parsedIds = JSON.parse(storedIds);
    if (!Array.isArray(parsedIds) || !parsedIds.every(id => typeof id === 'string')) {
        throw new TypeError('Saved watched-video data must be an array of video IDs.');
    }

    return new Set(parsedIds);
}

function markVideoWatched(videoId) {
    const watchedVideoIds = getWatchedVideoIds();
    if (watchedVideoIds.has(videoId)) return;

    watchedVideoIds.add(videoId);
    sessionStorage.setItem(watchedVideoStorageKey, JSON.stringify([...watchedVideoIds]));
}

function getSavedVideoIds() {
    const storedIds = localStorage.getItem(savedVideoStorageKey);
    if (storedIds === null) return new Set();

    const parsedIds = JSON.parse(storedIds);
    if (!Array.isArray(parsedIds) || !parsedIds.every(id => typeof id === 'string')) {
        throw new TypeError('Saved video data must be an array of video IDs.');
    }

    return new Set(parsedIds);
}

function toggleSavedVideo(videoId) {
    const savedVideoIds = getSavedVideoIds();
    if (savedVideoIds.has(videoId)) {
        savedVideoIds.delete(videoId);
    } else {
        savedVideoIds.add(videoId);
    }

    localStorage.setItem(savedVideoStorageKey, JSON.stringify([...savedVideoIds]));
    return savedVideoIds.has(videoId);
}

const subscribedVideoStorageKey = 'toob:subscribed-videos';

function getSubscribedVideoIds() {
    const storedIds = localStorage.getItem(subscribedVideoStorageKey);
    if (storedIds === null) return new Set();

    const parsedIds = JSON.parse(storedIds);
    if (!Array.isArray(parsedIds) || !parsedIds.every(id => typeof id === 'string')) {
        throw new TypeError('Saved subscription data must be an array of video IDs.');
    }

    return new Set(parsedIds);
}

function toggleSubscribedVideo(videoId) {
    const subscribedVideoIds = getSubscribedVideoIds();
    if (subscribedVideoIds.has(videoId)) {
        subscribedVideoIds.delete(videoId);
    } else {
        subscribedVideoIds.add(videoId);
    }

    localStorage.setItem(subscribedVideoStorageKey, JSON.stringify([...subscribedVideoIds]));
    return subscribedVideoIds.has(videoId);
}

function loadVideoReactions(videoSrc) {
    const storageKey = `toob:video-reactions:${videoSrc}`;

    try {
        const storedReactions = localStorage.getItem(storageKey);
        if (storedReactions === null) {
            return { liked: false, heartbroken: false };
        }

        const reactions = JSON.parse(storedReactions);
        if (
            !reactions ||
            typeof reactions.liked !== 'boolean' ||
            typeof reactions.heartbroken !== 'boolean' ||
            (reactions.liked && reactions.heartbroken)
        ) {
            throw new TypeError('Saved reactions have an invalid format.');
        }
        return reactions;
    } catch (error) {
        console.error('Could not load reactions for this video:', error);
        return { liked: false, heartbroken: false };
    }
}

const lightModeStorageKey = 'toob:light-mode';
const dynamicThumbnailsStorageKey = 'toob:dynamic-thumbnails';
const theaterModeDisabledStorageKey = 'toob:theater-mode-disabled';
const christmasThemeStorageKey = 'toob:christmas-theme';
const lightModeButton = document.querySelector('[data-setting="light-mode"]');
const dynamicThumbnailsButton = document.querySelector('[data-setting="dynamic-thumbnails"]');
const theaterModeButton = document.querySelector('[data-setting="theater-mode"]');
const christmasThemeButton = document.querySelector('[data-setting="christmas-theme"]');
let snowCanvas;
let snowContext;
let snowParticles = [];
let snowAnimationFrame = null;
let snowPointer = { x: 0, y: 0, active: false };
const snowReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function resizeSnowfall() {
    if (!snowCanvas || !snowContext) return;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    snowCanvas.width = Math.round(window.innerWidth * pixelRatio);
    snowCanvas.height = Math.round(window.innerHeight * pixelRatio);
    snowContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const particleCount = Math.max(
        160,
        Math.min(190, Math.round((window.innerWidth * window.innerHeight) / 8500))
    );
    snowParticles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radius: 0.9 + Math.random() * 1.3,
        fallSpeed: 0.5 + Math.random() * 0.8,
        drift: (Math.random() - 0.5) * 0.5,
        phase: Math.random() * Math.PI * 2,
        velocityX: 0,
        velocityY: 0
    }));

    if (snowReducedMotion && !snowCanvas.hidden && snowAnimationFrame === null) {
        snowAnimationFrame = window.requestAnimationFrame(renderSnowfall);
    }
}

function renderSnowfall() {
    if (!snowContext || !document.body.classList.contains('christmas-theme')) {
        snowAnimationFrame = null;
        return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const canvasFallX = snowPointer.active
        ? ((snowPointer.x / width) - 0.5) * 0.9
        : 0;
    const canvasFallY = snowPointer.active
        ? ((snowPointer.y / height) - 0.5) * 0.5
        : 0;
    snowContext.clearRect(0, 0, width, height);
    snowContext.fillStyle = document.body.classList.contains('light-mode')
        ? 'rgba(100, 100, 100, 1)'
        : 'rgba(255, 255, 255, 0.85)';

    for (const particle of snowParticles) {
        particle.phase += 0.012;
        particle.x += particle.drift + Math.sin(particle.phase) * 0.25 + particle.velocityX + canvasFallX;
        particle.y += particle.fallSpeed + particle.velocityY + canvasFallY;
        particle.velocityX *= 0.96;
        particle.velocityY *= 0.96;

        if (snowPointer.active) {
            const offsetX = snowPointer.x - particle.x;
            const offsetY = snowPointer.y - particle.y;
            const distance = Math.hypot(offsetX, offsetY);
            const influenceRadius = 110;

            if (distance > 0 && distance < influenceRadius) {
                const force = (1 - distance / influenceRadius) * 0.055;
                particle.velocityX += (offsetX / distance) * force;
                particle.velocityY += (offsetY / distance) * force;
            }
        }

        if (particle.y > height + 2) {
            particle.y = -2;
            particle.x = Math.random() * width;
        }
        if (particle.x < -2) particle.x = width + 2;
        if (particle.x > width + 2) particle.x = -2;

        snowContext.beginPath();
        snowContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        snowContext.fill();
    }

    snowAnimationFrame = snowReducedMotion
        ? null
        : window.requestAnimationFrame(renderSnowfall);
}

function updateSnowfall(enabled) {
    if (enabled && !snowCanvas) {
        snowCanvas = document.createElement('canvas');
        snowCanvas.className = 'christmas-snowfall';
        snowCanvas.setAttribute('aria-hidden', 'true');
        snowContext = snowCanvas.getContext('2d');
        if (!snowContext) {
            throw new Error('Could not initialize the Christmas snowfall canvas.');
        }
        document.body.appendChild(snowCanvas);
        resizeSnowfall();
        window.addEventListener('resize', resizeSnowfall, { passive: true });
        if (!snowReducedMotion) {
            window.addEventListener('pointermove', event => {
                snowPointer = { x: event.clientX, y: event.clientY, active: true };
            }, { passive: true });
        }
    }

    if (!snowCanvas) return;
    snowCanvas.hidden = !enabled;

    if (enabled && snowAnimationFrame === null) {
        snowAnimationFrame = window.requestAnimationFrame(renderSnowfall);
    } else if (!enabled && snowAnimationFrame !== null) {
        window.cancelAnimationFrame(snowAnimationFrame);
        snowAnimationFrame = null;
    }
}

function updateLightMode(enabled) {
    document.documentElement.classList.toggle('light-mode', enabled);
    document.body.classList.toggle('light-mode', enabled);
    if (lightModeButton) {
        lightModeButton.setAttribute('aria-pressed', String(enabled));
    }
}

function updateDynamicThumbnails(enabled) {
    document.body.classList.toggle('dynamic-thumbnails-disabled', !enabled);
    if (dynamicThumbnailsButton) {
        dynamicThumbnailsButton.setAttribute('aria-pressed', String(enabled));
    }
}

function updateChristmasTheme(enabled) {
    document.body.classList.toggle('christmas-theme', enabled);
    updateSnowfall(enabled);
    if (christmasThemeButton) {
        christmasThemeButton.setAttribute('aria-pressed', String(enabled));
    }
}

function updateTheaterMode(disabled) {
    document.body.classList.toggle('theater-mode-disabled', disabled);
    if (theaterModeButton) {
        theaterModeButton.setAttribute('aria-pressed', String(!disabled));
        const label = theaterModeButton.querySelector('span');
        if (label) {
            label.textContent = disabled ? 'Enable theater mode' : 'Disable theater mode';
        }
    }
}

updateLightMode(localStorage.getItem(lightModeStorageKey) === 'true');
const storedDynamicThumbnails = localStorage.getItem(dynamicThumbnailsStorageKey);
updateDynamicThumbnails(
    storedDynamicThumbnails === null || storedDynamicThumbnails === 'true'
);
const storedChristmasTheme = localStorage.getItem(christmasThemeStorageKey);
updateChristmasTheme(
    storedChristmasTheme === null || storedChristmasTheme === 'true'
);
updateTheaterMode(localStorage.getItem(theaterModeDisabledStorageKey) === 'true');

if (lightModeButton) {
    lightModeButton.addEventListener('click', () => {
        const enabled = lightModeButton.getAttribute('aria-pressed') !== 'true';
        localStorage.setItem(lightModeStorageKey, String(enabled));
        updateLightMode(enabled);
    });
}

if (dynamicThumbnailsButton) {
    dynamicThumbnailsButton.addEventListener('click', () => {
        const enabled = dynamicThumbnailsButton.getAttribute('aria-pressed') !== 'true';
        localStorage.setItem(dynamicThumbnailsStorageKey, String(enabled));
        updateDynamicThumbnails(enabled);
    });
}

if (christmasThemeButton) {
    christmasThemeButton.addEventListener('click', () => {
        const enabled = christmasThemeButton.getAttribute('aria-pressed') !== 'true';
        localStorage.setItem(christmasThemeStorageKey, String(enabled));
        updateChristmasTheme(enabled);
    });
}

if (theaterModeButton) {
    theaterModeButton.addEventListener('click', () => {
        const disabled = !document.body.classList.contains('theater-mode-disabled');
        localStorage.setItem(theaterModeDisabledStorageKey, String(disabled));
        updateTheaterMode(disabled);
    });
}

const videosPerBatch = 16;
let activeVideoTagFilter = 'all';

function appendItemsInBatches(container, items, onAppend = () => {}) {
    let nextIndex = 0;
    const sentinel = document.createElement('div');
    sentinel.className = 'video-load-sentinel';
    sentinel.setAttribute('aria-hidden', 'true');

    function appendNextBatch() {
        const batch = items.slice(nextIndex, nextIndex + videosPerBatch);
        const fragment = document.createDocumentFragment();
        batch.forEach(item => {
            onAppend(item);
            fragment.append(item);
        });
        container.insertBefore(fragment, sentinel);
        nextIndex += batch.length;

        if (nextIndex >= items.length) {
            observer.disconnect();
            sentinel.remove();
        }
    }

    if (items.length <= videosPerBatch) {
        const fragment = document.createDocumentFragment();
        items.forEach(item => {
            onAppend(item);
            fragment.append(item);
        });
        container.replaceChildren(fragment);
        return;
    }

    const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
            appendNextBatch();
        }
    }, { rootMargin: '0px 0px 120px' });

    container.replaceChildren(sentinel);
    appendNextBatch();
    observer.observe(sentinel);
}

if (document.getElementById('home-sideheader')) {
    (() => {

const homeSideheader = document.getElementById('home-sideheader');

function openHomeSideheader() {
    homeSideheader.classList.add('active');
}

function closeHomeSideheader() {
    homeSideheader.classList.remove('active');
}

document.querySelector('.home-sideheader-close').addEventListener('click', closeHomeSideheader);

const tagScroller = document.querySelector('.tag');
const tagWrap = document.querySelector('.tag-wrap');
const leftButton = document.querySelector('.leftbtn');
const rightButton = document.querySelector('.rightbtn');
const tagButtons = [...document.querySelectorAll('.tags button[value]')];
const videoTagValues = new Set(
    tagButtons.map(button => button.value).filter(value => value !== 'all')
);

if (tagScroller && tagWrap && leftButton && rightButton) {
    let isDragging = false;
    let startX = 0;
    let startScrollLeft = 0;

    tagScroller.addEventListener('pointerdown', event => {
        if (event.target instanceof Element && event.target.closest('.tags button[value]')) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;

        isDragging = true;
        startX = event.clientX;
        startScrollLeft = tagScroller.scrollLeft;
        tagScroller.setPointerCapture(event.pointerId);
    });

    tagScroller.addEventListener('pointermove', event => {
        if (isDragging) {
            tagScroller.scrollLeft = startScrollLeft - (event.clientX - startX);
        }
    });

    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(eventName => {
        tagScroller.addEventListener(eventName, () => {
            isDragging = false;
        });
    });

    function updateArrowVisibility() {
        const maxScroll = tagScroller.scrollWidth - tagScroller.clientWidth;

        leftButton.classList.toggle('is-hidden', tagScroller.scrollLeft <= 1);
        rightButton.classList.toggle(
            'is-hidden',
            maxScroll <= 1 || tagScroller.scrollLeft >= maxScroll - 1
        );
        tagWrap.classList.toggle('has-left-overflow', tagScroller.scrollLeft > 1);
        tagWrap.classList.toggle(
            'has-right-overflow',
            maxScroll > 1 && tagScroller.scrollLeft < maxScroll - 1
        );
    }

    tagScroller.addEventListener('scroll', updateArrowVisibility);
    leftButton.addEventListener('click', () => {
        tagScroller.scrollBy({ left: -150, behavior: 'smooth' });
    });
    rightButton.addEventListener('click', () => {
        tagScroller.scrollBy({ left: 150, behavior: 'smooth' });
    });

    new ResizeObserver(updateArrowVisibility).observe(tagScroller);
    updateArrowVisibility();
}

const videoGrid = document.querySelector('.maincontent');

if (videoGrid) {
    const watchedOnly = document.body.classList.contains('watched-videos-page');
    const likedOnly = document.body.classList.contains('liked-videos-page');
    const savedOnly = document.body.classList.contains('saved-videos-page');
    const watchedVideoIds = watchedOnly ? getWatchedVideoIds() : null;
    const savedVideoIds = savedOnly ? getSavedVideoIds() : null;

    if (!Array.isArray(window.videoCatalog)) {
        throw new Error('Video catalog is missing. Check videos.js.');
    }

    function createVideoCard(video, isMixRecommendation = false) {
        const card = document.createElement('a');
        const playerPage = isMixRecommendation ? 'aproject(2).html' : 'aproject(3).html';
        const playerUrl = new URL(playerPage, window.location.href);
        playerUrl.searchParams.set('video', video.src);
        if (isMixRecommendation) {
            playerUrl.searchParams.set('shuffle', '1');
            card.setAttribute('aria-label', `Mix recommendation: ${video.title} by ${video.channel}`);
        }
        card.className = isMixRecommendation ? 'video-card video-card-mix' : 'video-card';
        card.href = playerUrl.href;
        card.dataset.videoId = video.id;
        card.dataset.tag = video.tag;
        card.dataset.searchTitle = video.title.toLowerCase();
        card.dataset.searchTags = Array.isArray(video.tags)
            ? video.tags.join(' ').toLowerCase()
            : '';

        const thumbnail = document.createElement('img');
        thumbnail.src = resolveToobAssetPath(video.thumbnail);
        thumbnail.alt = `Thumbnail for ${video.title}`;
        thumbnail.loading = 'lazy';

        const thumbnailGlow = thumbnail.cloneNode();
        thumbnailGlow.className = 'thumbnail-glow';
        thumbnailGlow.alt = '';
        thumbnailGlow.setAttribute('aria-hidden', 'true');
        thumbnailGlow.draggable = false;

        const title = document.createElement('h2');
        title.className = 'video-card-title';
        title.textContent = video.title;

        const channel = document.createElement('p');
        channel.className = 'video-card-channel';
        channel.textContent = video.channel;

        card.append(thumbnailGlow, thumbnail, title, channel);
        return card;
    }

    const videoCards = [];
    let selectedHomeTag = 'all';

    window.videoCatalog.forEach(video => {
        if (
            !video ||
            typeof video.id !== 'string' ||
            typeof video.tag !== 'string' ||
            (tagButtons.length > 0 && !videoTagValues.has(video.tag)) ||
            typeof video.src !== 'string' ||
            typeof video.title !== 'string' ||
            typeof video.channel !== 'string' ||
            typeof video.thumbnail !== 'string'
        ) {
            throw new TypeError('Video catalog entries must include an id, source, title, channel, and thumbnail.');
        }

        if (
            (!watchedOnly || watchedVideoIds.has(video.id)) &&
            (!likedOnly || loadVideoReactions(video.src).liked) &&
            (!savedOnly || savedVideoIds.has(video.id))
        ) {
            videoCards.push(createVideoCard(video));
        }
    });

    const isHomePage = !document.body.classList.contains('header-only-page');
    const collectionType = watchedOnly
        ? 'watched'
        : likedOnly
            ? 'liked'
            : savedOnly
                ? 'saved'
                : null;
    const collectionTitle = {
        watched: 'Watch History',
        liked: 'Liked Videos',
        saved: 'Saved Videos'
    }[collectionType];

    if (isHomePage) {
        const mixCandidates = window.videoCatalog.filter(
            video => video.recommended && video.inPlaylist && Math.random() < 0.15
        );
        for (let index = mixCandidates.length - 1; index > 0; index--) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [mixCandidates[index], mixCandidates[randomIndex]] = [
                mixCandidates[randomIndex],
                mixCandidates[index]
            ];
        }

        mixCandidates.slice(0, 3).forEach(video => {
            const mixCard = createVideoCard(video, true);
            const insertionIndex = Math.floor(Math.random() * (videoCards.length + 1));
            videoCards.splice(insertionIndex, 0, mixCard);
        });

        const fishCardIndex = videoCards.findIndex(card => card.dataset.videoId === 'fish');
        if (fishCardIndex === -1) {
            console.error('Cannot feature Fish on the homepage: its video card was not created.');
        } else {
            const fishCard = videoCards.splice(fishCardIndex, 1)[0];
            fishCard.classList.add('video-card-featured-fish');
            videoCards.unshift(fishCard);
        }

        appendItemsInBatches(videoGrid, videoCards, card => {
            card.hidden = selectedHomeTag !== 'all' && card.dataset.tag !== selectedHomeTag;
        });
    } else if (collectionType) {
        const collectionHeader = document.createElement('section');
        collectionHeader.className = 'collection-header';
        collectionHeader.setAttribute('aria-label', collectionTitle);

        const headingGroup = document.createElement('div');
        headingGroup.className = 'collection-heading-group';

        const heading = document.createElement('h1');
        heading.textContent = collectionTitle;

        const countLabel = document.createElement('span');
        countLabel.className = 'collection-count';

        const clearButton = document.createElement('button');
        clearButton.className = 'collection-clear-button';
        clearButton.type = 'button';
        clearButton.setAttribute('aria-label', `Clear all ${collectionTitle.toLowerCase()}`);
        clearButton.title = `Clear all ${collectionTitle.toLowerCase()}`;

        const clearIcon = document.createElement('i');
        clearIcon.className = 'fa-solid fa-trash-can';
        clearIcon.setAttribute('aria-hidden', 'true');

        const clearLabel = document.createElement('span');
        clearLabel.textContent = 'Clear all';
        clearButton.append(clearIcon, clearLabel);

        const status = document.createElement('p');
        status.className = 'collection-status';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');

        headingGroup.append(heading, countLabel);
        collectionHeader.append(headingGroup, clearButton, status);

        function removeVideoFromCollection(video) {
            if (watchedOnly || savedOnly) {
                const storage = watchedOnly ? sessionStorage : localStorage;
                const storageKey = watchedOnly ? watchedVideoStorageKey : savedVideoStorageKey;
                const videoIds = watchedOnly ? getWatchedVideoIds() : getSavedVideoIds();
                if (!videoIds.delete(video.id)) {
                    throw new Error(`Video ${video.id} is no longer in ${collectionTitle}.`);
                }

                if (videoIds.size === 0) {
                    storage.removeItem(storageKey);
                } else {
                    storage.setItem(storageKey, JSON.stringify([...videoIds]));
                }
                return;
            }

            const reactions = loadVideoReactions(video.src);
            if (!reactions.liked) {
                throw new Error(`Video ${video.id} is no longer liked.`);
            }

            const updatedReactions = { ...reactions, liked: false };
            const storageKey = `toob:video-reactions:${video.src}`;
            if (updatedReactions.heartbroken) {
                localStorage.setItem(storageKey, JSON.stringify(updatedReactions));
            } else {
                localStorage.removeItem(storageKey);
            }
        }

        function updateCollectionSummary() {
            const entries = videoGrid.querySelectorAll('.collection-entry');
            const count = entries.length;
            countLabel.textContent = `${count} ${count === 1 ? 'video' : 'videos'}`;
            clearButton.disabled = count === 0;

            let emptyState = videoGrid.querySelector('.search-empty-state');
            if (count === 0 && !emptyState) {
                emptyState = document.createElement('p');
                emptyState.className = 'search-empty-state';
                emptyState.setAttribute('role', 'status');
                emptyState.textContent = watchedOnly
                    ? 'No videos watched this session yet.'
                    : likedOnly
                        ? 'No liked videos yet.'
                        : 'No saved videos yet.';
                videoGrid.append(emptyState);
            } else if (count > 0 && emptyState) {
                emptyState.remove();
            }
        }

        const collectionItems = document.createDocumentFragment();
        videoCards.forEach(card => {
            const video = window.videoCatalog.find(entry => entry.id === card.dataset.videoId);
            if (!video) {
                throw new Error(`Cannot create a remove control for unknown video ${card.dataset.videoId}.`);
            }

            const item = document.createElement('article');
            item.className = 'collection-entry';
            item.dataset.videoId = video.id;

            const removeButton = document.createElement('button');
            removeButton.className = 'collection-remove-button';
            removeButton.type = 'button';
            removeButton.setAttribute(
                'aria-label',
                `Remove ${video.title} from ${collectionTitle}`
            );
            removeButton.title = `Remove ${video.title}`;

            const removeIcon = document.createElement('i');
            removeIcon.className = 'fa-solid fa-trash-can';
            removeIcon.setAttribute('aria-hidden', 'true');
            removeButton.append(removeIcon);

            removeButton.addEventListener('click', () => {
                try {
                    removeVideoFromCollection(video);
                    item.remove();
                    status.textContent = `Removed ${video.title}.`;
                    updateCollectionSummary();
                } catch (error) {
                    console.error(`Could not remove ${video.title} from ${collectionTitle}:`, error);
                    status.textContent = `Could not remove ${video.title}. Please try again.`;
                }
            });

            item.append(card, removeButton);
            collectionItems.append(item);
        });

        clearButton.addEventListener('click', () => {
            const entries = [...videoGrid.querySelectorAll('.collection-entry')];
            let removedCount = 0;

            entries.forEach(item => {
                const video = window.videoCatalog.find(entry => entry.id === item.dataset.videoId);
                if (!video) {
                    console.error(`Cannot clear unknown video ${item.dataset.videoId} from ${collectionTitle}.`);
                    return;
                }

                try {
                    removeVideoFromCollection(video);
                    item.remove();
                    removedCount++;
                } catch (error) {
                    console.error(`Could not remove ${video.title} from ${collectionTitle}:`, error);
                }
            });

            updateCollectionSummary();
            status.textContent = removedCount === entries.length
                ? `Removed all ${removedCount} ${removedCount === 1 ? 'video' : 'videos'}.`
                : `Removed ${removedCount} of ${entries.length} videos. Some could not be removed.`;
        });

        videoGrid.replaceChildren(collectionHeader, collectionItems);
        updateCollectionSummary();
    } else {
        const fragment = document.createDocumentFragment();
        videoCards.forEach(card => fragment.append(card));
        videoGrid.replaceChildren(fragment);
    }

    function applyTagFilter(value) {
        selectedHomeTag = value;
        videoGrid.querySelectorAll('.video-card').forEach(card => {
            card.hidden = value !== 'all' && card.dataset.tag !== value;
        });
        tagButtons.forEach(button => {
            button.setAttribute('aria-pressed', String(button.value === value));
        });
        localStorage.setItem('toob:selected-tag', value);
    }

    tagButtons.forEach(button => {
        button.addEventListener('click', () => applyTagFilter(button.value));
    });

    if (tagButtons.length > 0) {
        const savedTag = localStorage.getItem('toob:selected-tag');
        if (savedTag && (savedTag === 'all' || videoTagValues.has(savedTag))) {
            applyTagFilter(savedTag);
        }
    }
}

        window.openHomeSideheader = openHomeSideheader;
        window.closeHomeSideheader = closeHomeSideheader;
    })();
} else if (document.getElementById('main-video')) {
    (() => {
const mainVideoElement = document.getElementById('main-video');
const videoTitle = document.getElementById('video-title');
const channelName = document.getElementById('channel-name');
const videoPlayer = document.querySelector('.video-player');
const playlistContainer = document.getElementById('video-feed');
const playlistToggle = document.getElementById('playlist-toggle');
const viewElement = document.querySelector('.viewercount h5');
const dateElement = document.querySelector('.date h5');
const videoDescriptionElement = document.getElementById('video-description-text');
const videoTagsElement = document.getElementById('video-tags');
const channelAvatarElement = document.getElementById('channel-avatar');
const channelLinkElement = document.querySelector('.channel a');
let channelAvatarRequestId = 0;
const channelSubscribersElement = document.getElementById('channel-subscribers');
const description = document.querySelector('.desc');
const descriptionToggle = document.querySelector('.desc-toggle');
const theaterMenuToggle = document.querySelector('.channelmenu');
const theaterMenu = document.getElementById('theater-options-menu');
const urlParams = new URLSearchParams(window.location.search);
const selectedSrc = urlParams.get('video');
const videoCatalog = window.videoCatalog;
const shareVideoButton = document.querySelector('.share-video-button');

if (shareVideoButton) {
    const shareLabel = shareVideoButton.querySelector('.share-label');
    let shareFeedbackTimeout;

    if (!shareLabel) {
        console.error('Cannot initialize video sharing: the share label was not found.');
    } else {
        async function copyVideoLink(link) {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                try {
                    await navigator.clipboard.writeText(link);
                    return;
                } catch (error) {
                    console.warn('Clipboard API failed; trying the compatibility copy method.', error);
                }
            }

            const temporaryInput = document.createElement('textarea');
            temporaryInput.value = link;
            temporaryInput.setAttribute('readonly', '');
            temporaryInput.style.position = 'fixed';
            temporaryInput.style.opacity = '0';
            document.body.append(temporaryInput);

            let copied;
            try {
                temporaryInput.select();
                copied = document.execCommand('copy');
            } finally {
                temporaryInput.remove();
            }

            if (!copied) {
                throw new Error('The browser did not copy the video link.');
            }
        }

        shareVideoButton.addEventListener('click', async () => {
            window.clearTimeout(shareFeedbackTimeout);

            try {
                const shareUrl = new URL(window.location.href);
                shareUrl.searchParams.set('video', mainVideo.src);
                await copyVideoLink(shareUrl.href);
                shareLabel.textContent = 'Copied!';
            } catch (error) {
                console.error('Could not copy the video link:', error);
                shareLabel.textContent = 'Copy failed';
            }

            shareFeedbackTimeout = window.setTimeout(() => {
                shareLabel.textContent = 'Share';
            }, 1800);
        });
    }
}

if (theaterMenuToggle && theaterMenu) {
    function closeTheaterMenu() {
        theaterMenu.hidden = true;
        theaterMenuToggle.setAttribute('aria-expanded', 'false');
    }

    theaterMenuToggle.addEventListener('click', () => {
        const isOpen = theaterMenuToggle.getAttribute('aria-expanded') === 'true';
        theaterMenu.hidden = isOpen;
        theaterMenuToggle.setAttribute('aria-expanded', String(!isOpen));
    });

    document.addEventListener('click', event => {
        if (
            event.target instanceof Element &&
            !theaterMenuToggle.contains(event.target) &&
            !theaterMenu.contains(event.target)
        ) {
            closeTheaterMenu();
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && theaterMenuToggle.getAttribute('aria-expanded') === 'true') {
            closeTheaterMenu();
            theaterMenuToggle.focus();
        }
    });
}

if (!Array.isArray(videoCatalog) || videoCatalog.length === 0) {
    throw new Error('Video catalog is missing or empty. Check videos.js.');
}

const videoIds = new Set();
const youtubeVideoIds = new Set();
const videoSources = new Set();
videoCatalog.forEach(video => {
    const hasYouTubeId =
        typeof video?.youtubeId === 'string' &&
        /^[A-Za-z0-9_-]{11}$/.test(video.youtubeId);
    const hasLocalVideoSource =
        video?.youtubeId === '' &&
        typeof video.src === 'string' &&
        /^images\/[^/]+\.mp4$/i.test(video.src);

    if (
        !video ||
        typeof video.id !== 'string' ||
        typeof video.src !== 'string' ||
        typeof video.youtubeId !== 'string' ||
        (!hasYouTubeId && !hasLocalVideoSource) ||
        typeof video.title !== 'string' ||
        typeof video.channel !== 'string' ||
        typeof video.thumbnail !== 'string' ||
        videoIds.has(video.id) ||
        (hasYouTubeId && youtubeVideoIds.has(video.youtubeId)) ||
        videoSources.has(video.src)
    ) {
        throw new TypeError('Video catalog entries must have unique ids and sources, plus either a unique YouTube ID or a local MP4 path under images/.');
    }
    if (
        !Number.isSafeInteger(video.likeCount) ||
        video.likeCount < 0 ||
        !Number.isSafeInteger(video.subscribers) ||
        video.subscribers < 0 ||
        !Number.isSafeInteger(video.views) ||
        video.views < 0 ||
        typeof video.published !== 'string' ||
        (video.published !== '' && Number.isNaN(Date.parse(video.published))) ||
        !Array.isArray(video.tags) ||
        !video.tags.every(tag => typeof tag === 'string')
    ) {
        throw new TypeError('Video catalog entries must include valid stats, a publish date, and hashtags.');
    }
    videoIds.add(video.id);
    if (hasYouTubeId) {
        youtubeVideoIds.add(video.youtubeId);
    }
    videoSources.add(video.src);
});

function loadYouTubeIframeApi() {
    return new Promise((resolve, reject) => {
        if (window.YT && window.YT.Player) {
            resolve(window.YT);
            return;
        }

        window.onYouTubeIframeAPIReady = () => resolve(window.YT);

        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.onerror = () => reject(new Error('The YouTube IFrame Player API could not be loaded.'));
        document.head.append(script);
    });
}

function createYouTubeVideoAdapter(element, catalog, initialSource) {
    const listeners = new Map();
    const playerError = document.createElement('p');
    const localVideo = document.createElement('video');
    let player = null;
    let playerReady = false;
    let playerState = -1;
    let source = initialSource || catalog[0].src;
    let storedVolume = 1;
    let isMuted = false;
    let loadedSource = null;
    let progressTimer = null;
    let pendingPlaybackAction = null;
    let isLocalPlayback = false;

    playerError.className = 'youtube-player-error';
    playerError.setAttribute('role', 'alert');
    playerError.hidden = true;
    videoPlayer.append(playerError);

    localVideo.className = 'local-video';
    localVideo.preload = 'metadata';
    localVideo.playsInline = true;
    localVideo.hidden = true;
    element.insertAdjacentElement('afterend', localVideo);

    function showError(message) {
        playerError.textContent = message;
        playerError.hidden = false;
    }

    function emit(type, detail) {
        const event = detail === undefined
            ? new Event(type)
            : new CustomEvent(type, { detail });
        const registeredListeners = listeners.get(type);

        if (!registeredListeners) {
            return;
        }

        Array.from(registeredListeners).forEach(record => {
            record.listener.call(adapter, event);
            if (record.once) {
                registeredListeners.delete(record);
            }
        });
    }

    function getVideoForSource(videoSource) {
        return catalog.find(video => video.src === videoSource);
    }

    function notifyLoaded() {
        if (loadedSource === source) {
            return;
        }
        loadedSource = source;
        emit('loadedmetadata');
        emit('loadeddata');
    }

    function loadCurrentVideo() {
        const video = getVideoForSource(source);
        if (!video) {
            showError('This video is missing from the catalog.');
            console.error('Cannot load video: catalog entry is missing.', source);
            return;
        }

        if (!video.youtubeId) {
            isLocalPlayback = true;
            if (playerReady) {
                player.pauseVideo();
                player.getIframe().hidden = true;
            }
            localVideo.hidden = false;
            localVideo.volume = storedVolume;
            localVideo.muted = isMuted;
            const localSource = resolveToobAssetPath(video.src);
            if (localVideo.getAttribute('src') !== localSource) {
                localVideo.src = localSource;
                localVideo.load();
            }
            return;
        }

        isLocalPlayback = false;
        localVideo.pause();
        localVideo.hidden = true;
        if (localVideo.hasAttribute('src')) {
            localVideo.removeAttribute('src');
            localVideo.load();
        }
        if (!playerReady) {
            return;
        }
        player.getIframe().hidden = false;
        player.loadVideoById(video.youtubeId);
    }

    ['loadedmetadata', 'loadeddata', 'play', 'pause', 'ended', 'timeupdate', 'volumechange'].forEach(eventName => {
        localVideo.addEventListener(eventName, () => {
            if (isLocalPlayback) {
                emit(eventName);
            }
        });
    });

    localVideo.addEventListener('error', () => {
        if (!isLocalPlayback) {
            return;
        }
        const message = `Could not load local video: ${getVideoForSource(source).src}`;
        showError(message);
        console.error(message, localVideo.error);
        emit('error');
    });

    function startProgressUpdates() {
        if (progressTimer !== null) {
            return;
        }
        progressTimer = window.setInterval(() => {
            if (playerState === 1) {
                emit('timeupdate');
            }
        }, 250);
    }

    function stopProgressUpdates() {
        if (progressTimer === null) {
            return;
        }
        window.clearInterval(progressTimer);
        progressTimer = null;
    }

    function handlePlayerError(event) {
        const messages = {
            2: 'YouTube rejected this video ID.',
            5: 'YouTube could not play this video in its embedded player.',
            100: 'This YouTube video is unavailable or private.',
            101: 'The owner of this video does not allow it to be embedded.',
            150: 'The owner of this video does not allow it to be embedded.',
            153: 'YouTube could not verify the page origin. Open this site through localhost or a hosted HTTP/HTTPS address.'
        };
        const message = messages[event.data] || 'YouTube could not load this video.';
        playerState = 2;
        stopProgressUpdates();
        showError(message);
        console.error('YouTube player error:', event.data, message);
        emit('pause');
        emit('timeupdate');
        emit('error');
    }

    const adapter = {
        addEventListener(type, listener, options) {
            if (typeof listener !== 'function') {
                return;
            }
            if (!listeners.has(type)) {
                listeners.set(type, new Set());
            }
            const registeredListeners = listeners.get(type);
            if (Array.from(registeredListeners).some(record => record.listener === listener)) {
                return;
            }
            registeredListeners.add({
                listener,
                once: Boolean(options && options.once)
            });
        },
        dispatchEvent(event) {
            if (event && typeof event.type === 'string') {
                emit(event.type, event.detail);
            }
            return true;
        },
        getAttribute(name) {
            return name === 'src' ? source : element.getAttribute(name);
        },
        load() {
            playerError.hidden = true;
            playerError.textContent = '';
            loadCurrentVideo();
        },
        play() {
            if (isLocalPlayback) {
                return localVideo.play();
            }
            if (playerReady) {
                player.playVideo();
            } else {
                pendingPlaybackAction = 'play';
            }
            return Promise.resolve();
        },
        pause() {
            if (isLocalPlayback) {
                localVideo.pause();
                return;
            }
            if (playerReady) {
                player.pauseVideo();
            } else {
                pendingPlaybackAction = 'pause';
            }
        },
        get style() {
            if (isLocalPlayback) {
                return localVideo.style;
            }
            return playerReady ? player.getIframe().style : element.style;
        },
        get src() {
            return source;
        },
        set src(value) {
            source = String(value);
            loadedSource = null;
            playerError.hidden = true;
            playerError.textContent = '';
        },
        get currentSrc() {
            if (isLocalPlayback) {
                return localVideo.currentSrc;
            }
            return new URL(source, document.baseURI).href;
        },
        get currentTime() {
            if (isLocalPlayback) {
                return localVideo.currentTime;
            }
            return playerReady ? player.getCurrentTime() : 0;
        },
        set currentTime(value) {
            if (isLocalPlayback) {
                localVideo.currentTime = Number(value);
                return;
            }
            if (playerReady) {
                player.seekTo(Number(value), true);
            }
        },
        get duration() {
            if (isLocalPlayback) {
                return localVideo.duration;
            }
            return playerReady ? player.getDuration() : 0;
        },
        get volume() {
            if (isLocalPlayback) {
                return localVideo.volume;
            }
            return playerReady ? player.getVolume() / 100 : storedVolume;
        },
        set volume(value) {
            storedVolume = Math.max(0, Math.min(1, Number(value)));
            if (isLocalPlayback) {
                localVideo.volume = storedVolume;
            }
            if (playerReady) {
                player.setVolume(Math.round(storedVolume * 100));
            }
            emit('volumechange');
        },
        get muted() {
            if (isLocalPlayback) {
                return localVideo.muted;
            }
            return isMuted;
        },
        set muted(value) {
            isMuted = Boolean(value);
            if (isLocalPlayback) {
                localVideo.muted = isMuted;
            }
            if (playerReady) {
                if (isMuted) {
                    player.mute();
                } else {
                    player.unMute();
                }
            }
            emit('volumechange');
        },
        get paused() {
            if (isLocalPlayback) {
                return localVideo.paused;
            }
            return playerState !== 1 && playerState !== 3;
        },
        get videoWidth() {
            if (isLocalPlayback) {
                return localVideo.videoWidth;
            }
            return 1280;
        },
        get videoHeight() {
            if (isLocalPlayback) {
                return localVideo.videoHeight;
            }
            return 720;
        }
    };

    loadCurrentVideo();
    loadYouTubeIframeApi().then(YT => {
        const origin = window.location.origin;
        const playerVars = {
            controls: 0,
            disablekb: 1,
            fs: 0,
            playsinline: 1,
            rel: 0
        };
        if (origin && origin !== 'null') {
            playerVars.origin = origin;
        }

        const selectedVideo = getVideoForSource(source);
        const initialYouTubeId = selectedVideo && selectedVideo.youtubeId
            ? selectedVideo.youtubeId
            : catalog.find(video => video.youtubeId).youtubeId;

        new YT.Player(element, {
            width: '100%',
            height: '100%',
            videoId: initialYouTubeId,
            playerVars,
            events: {
                onReady(event) {
                    player = event.target;
                    playerReady = true;
                    const iframe = player.getIframe();
                    const initialStyle = element.style;
                    iframe.title = `${(getVideoForSource(source) || catalog[0]).title} | YouTube video player`;
                    iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
                    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
                    iframe.tabIndex = -1;
                    iframe.style.opacity = initialStyle.opacity || '1';
                    iframe.style.transition = initialStyle.transition;
                    player.setVolume(Math.round(storedVolume * 100));
                    if (isMuted) {
                        player.mute();
                    }
                    loadCurrentVideo();
                    if (pendingPlaybackAction === 'pause') {
                        player.pauseVideo();
                    } else if (pendingPlaybackAction === 'play') {
                        player.playVideo();
                    }
                    pendingPlaybackAction = null;
                    emit('volumechange');
                },
                onStateChange(event) {
                    if (isLocalPlayback) {
                        return;
                    }
                    playerState = event.data;
                    if (playerState === 1) {
                        notifyLoaded();
                        emit('play');
                        startProgressUpdates();
                    } else if (playerState === 2) {
                        emit('pause');
                        stopProgressUpdates();
                    } else if (playerState === 0) {
                        notifyLoaded();
                        emit('ended');
                        emit('pause');
                        stopProgressUpdates();
                    } else if (playerState === 5) {
                        notifyLoaded();
                        emit('pause');
                        stopProgressUpdates();
                    }
                    emit('timeupdate');
                },
                onError: handlePlayerError,
                onAutoplayBlocked: notifyLoaded
            }
        });
    }).catch(error => {
        const currentVideo = getVideoForSource(source);
        if (currentVideo && currentVideo.youtubeId) {
            showError('The YouTube player could not start. Check your internet connection and reload the page.');
        }
        console.error('Could not initialize the YouTube player.', error);
    });

    return adapter;
}

const mainVideo = createYouTubeVideoAdapter(mainVideoElement, videoCatalog, selectedSrc);
const ambientVideo = document.createElement('img');
const mainVideoContainer = document.querySelector('.main-video-container');

if (mainVideoContainer) {
    ambientVideo.className = 'ambient-video';
    ambientVideo.alt = '';
    ambientVideo.setAttribute('aria-hidden', 'true');
    ambientVideo.addEventListener('load', () => {
        ambientVideo.classList.add('is-ready');
    });
    ambientVideo.addEventListener('error', () => {
        ambientVideo.classList.remove('is-ready');
        console.error('Could not load the theater-mode background image:', ambientVideo.src);
    });
    mainVideoContainer.prepend(ambientVideo);
} else {
    console.error('Cannot initialize theater mode: the main video container was not found.');
}

function updateAmbientVideo(videoSrc) {
    const video = videoCatalog.find(entry => entry.src === videoSrc);
    if (!video) {
        console.error('Cannot update the theater-mode background: the selected video is missing from the catalog.', videoSrc);
        return;
    }

    const thumbnail = resolveToobAssetPath(video.thumbnail);
    if (ambientVideo.getAttribute('src') === thumbnail) {
        return;
    }

    ambientVideo.classList.remove('is-ready');
    ambientVideo.src = thumbnail;
}

mainVideo.addEventListener('videochange', event => {
    const videoSrc = event.detail && event.detail.src;
    if (typeof videoSrc !== 'string' || !videoSrc) {
        console.error('Cannot update the theater-mode background: the selected video source is missing.');
        return;
    }
    updateAmbientVideo(videoSrc);
});
updateAmbientVideo(mainVideo.src);

mainVideo.addEventListener('play', () => {
    const currentSource = mainVideo.currentSrc || mainVideo.src;
    const watchedVideo = videoCatalog.find(video =>
        new URL(video.src, document.baseURI).href === currentSource
    );
    if (!watchedVideo) {
        console.error('Cannot record watched video: the current source is missing from the video catalog.', currentSource);
        return;
    }

    markVideoWatched(watchedVideo.id);
});

function createVideoCard(video, cardClass) {
    const card = document.createElement('div');
    card.className = cardClass;
    card.dataset.src = video.src;
    card.dataset.title = video.title;
    card.dataset.tag = video.tag;

    if (cardClass === 'rec-item') {
        card.id = `rec-item-${video.id}`;
    }

    const thumbnail = document.createElement('span');
    thumbnail.className = 'video-index';
    const image = document.createElement('img');
    image.src = resolveToobAssetPath(video.thumbnail);
    image.alt = '';
    thumbnail.append(image);

    const name = document.createElement('p');
    name.className = 'video-name';
    if (cardClass === 'playlist-item') {
        const channel = document.createElement('b');
        channel.textContent = video.channel;
        name.append(
            document.createTextNode(video.title),
            document.createElement('br'),
            channel
        );
    } else {
        const title = document.createElement('span');
        title.className = 'rec-title';
        title.textContent = video.title;
        const channel = document.createElement('b');
        channel.className = 'rec-artist';
        channel.textContent = video.channel;
        name.append(title, channel);
    }

    card.append(thumbnail, name);
    return card;
}

function shuffleItems(items) {
    for (let i = items.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));
        [items[i], items[randomIndex]] = [items[randomIndex], items[i]];
    }
    return items;
}

function addRecThumbnailGlow(item) {
    if (item.querySelector('.thumbnail-glow')) return;

    const thumbnail = item.querySelector('.video-index img');
    if (!thumbnail) {
        console.warn('Thumbnail glow skipped: row has no thumbnail.', item);
        return;
    }

    const glow = thumbnail.cloneNode();
    glow.className = 'thumbnail-glow';
    glow.alt = '';
    glow.setAttribute('aria-hidden', 'true');
    glow.draggable = false;
    item.prepend(glow);
}

function renderVideoCatalog() {
    const playlistItemsContainer = document.getElementById('playlist-items');
    if (playlistItemsContainer) {
        const playlistVideos = videoCatalog.filter(video => video.inPlaylist);
        const selectedVideo = videoCatalog.find(video => video.src === selectedSrc);
        if (
            selectedVideo &&
            !playlistVideos.some(video => video.src === selectedVideo.src)
        ) {
            playlistVideos.push(selectedVideo);
        }

        shuffleItems(playlistVideos);
        const playlistLimit = Math.min(
            playlistVideos.length,
            Math.floor(Math.random() * 4) + 12
        );
        const selectedIndex = playlistVideos.findIndex(
            video => video.src === selectedSrc
        );
        if (selectedIndex >= playlistLimit && playlistLimit > 0) {
            [playlistVideos[playlistLimit - 1], playlistVideos[selectedIndex]] = [
                playlistVideos[selectedIndex],
                playlistVideos[playlistLimit - 1]
            ];
        }

        playlistVideos.slice(0, playlistLimit).forEach(video => {
            playlistItemsContainer.append(
                createVideoCard(video, 'playlist-item')
            );
        });
    }

    const recommendationsContainer = document.querySelector('.rec');
    if (!recommendationsContainer) {
        console.error('Cannot render video recommendations: recommendation container was not found.');
        return;
    }

    const recommendedVideos = videoCatalog.filter(video => video.recommended);
    const mixVideos = shuffleItems(recommendedVideos.slice()).slice(0, 2);
    if (mixVideos.length < 2) {
        console.error('Cannot render two Mix cards: fewer than two recommended videos are available.');
    }

    const recommendationItems = [];
    mixVideos.forEach((mixVideo, index) => {
        const mixLink = document.createElement('a');
        mixLink.className = 'playlist-thumbnail';
        mixLink.id = `mix-0${index + 1}`;
        mixLink.href = 'aproject(2).html';
        mixLink.dataset.src = mixVideo.src;
        mixLink.dataset.title = mixVideo.title;
        mixLink.dataset.tag = mixVideo.tag;

        const thumbnail = document.createElement('span');
        thumbnail.className = 'video-index';
        const image = document.createElement('img');
        image.src = resolveToobAssetPath(mixVideo.thumbnail);
        image.alt = '';
        thumbnail.append(image);

        const name = document.createElement('p');
        name.className = 'video-name';
        const title = document.createElement('span');
        title.className = 'rec-title';
        title.textContent = mixVideo.title;
        const channel = document.createElement('b');
        channel.className = 'rec-artist';
        channel.textContent = mixVideo.channel;
        name.append(title, channel);
        mixLink.append(thumbnail, name);
        recommendationItems.push(mixLink);
    });

    const shuffledRecommendations = shuffleItems(recommendedVideos.slice());
    const selectedRecommendationIndex = shuffledRecommendations.findIndex(
        video => video.src === selectedSrc
    );
    if (selectedRecommendationIndex > 0) {
        shuffledRecommendations.unshift(
            shuffledRecommendations.splice(selectedRecommendationIndex, 1)[0]
        );
    }

    shuffledRecommendations.forEach(video => {
        recommendationItems.push(createVideoCard(video, 'rec-item'));
    });

    appendItemsInBatches(recommendationsContainer, recommendationItems, item => {
        if (item.classList.contains('rec-item')) {
            addRecThumbnailGlow(item);
        }
        item.hidden = activeVideoTagFilter !== 'all' && item.dataset.tag !== activeVideoTagFilter;
    });
}

renderVideoCatalog();

document.querySelectorAll('.playlist-thumbnail[id][data-src]').forEach(mix => {
    const target = new URL(mix.getAttribute('href'), window.location.href);
    target.searchParams.set('video', mix.dataset.src);
    target.searchParams.set('shuffle', '1');
    mix.href = target.href;
});

if (urlParams.get('shuffle') === '1') {
    const itemsContainer = playlistContainer && playlistContainer.querySelector('.playlist-items');

    if (!itemsContainer) {
        console.error('Cannot shuffle Mix: playlist items container was not found.');
    } else {
        const items = Array.from(itemsContainer.querySelectorAll('.playlist-item'));

        if (!items.length) {
            console.error('Cannot shuffle Mix: playlist contains no videos.');
        } else {
            shuffleItems(items);

            const selectedIndex = items.findIndex(item => item.dataset.src === selectedSrc);
            if (selectedIndex > 0) {
                items.unshift(items.splice(selectedIndex, 1)[0]);
            }

            items.forEach(item => itemsContainer.appendChild(item));
        }
    }
}

const playlistItems = document.querySelectorAll('.playlist-container .playlist-item');
let fullViewsText = '';
let compactViewsText = '';
let fullDateText = '';
let relativeDateText = '';

document.querySelectorAll('.playlist-item, .rec-item').forEach(addRecThumbnailGlow);

function changeVideo(item) {
    playlistItems.forEach(video => video.classList.remove('active'));
    item.classList.add('active');

    const videoSrc = item.getAttribute('data-src');
    const videoData = videoCatalog.find(video => video.src === videoSrc);
    if (!videoData) {
        console.error('Cannot load selected video: its source is missing from the video catalog.', item);
        return;
    }

    updateVideoInfo(videoData);
    const fadeMs = 800; // Increase this for a longer fade
    mainVideo.style.transition = `${fadeMs}ms ease`;
    mainVideo.style.opacity = '0';
    mainVideo.src = videoSrc;
    mainVideo.load();
    mainVideo.dispatchEvent(new CustomEvent('videochange', { detail: { src: videoSrc } }));

    mainVideo.addEventListener('loadeddata', () => {
        mainVideo.style.opacity = '1';
        mainVideo.play().catch(error => console.error('Could not play video:', error));
    }, { once: true });
}

function updateChannelLink(video, channelId = '') {
    if (!channelLinkElement) return;

    const customUrl = typeof video.channelUrl === 'string' ? video.channelUrl.trim() : '';
    const channelUrl = customUrl
        || (channelId ? `https://www.youtube.com/channel/${encodeURIComponent(channelId)}` : '');
    if (!channelUrl) {
        channelLinkElement.removeAttribute('href');
        return;
    }

    try {
        const url = new URL(channelUrl);
        if (url.protocol !== 'https:') {
            throw new TypeError('Channel links must use HTTPS.');
        }
        channelLinkElement.href = url.href;
    } catch (error) {
        channelLinkElement.removeAttribute('href');
        console.error(`Invalid channel URL for "${video.title}".`, error);
    }
}

async function updateChannelAvatar(video) {
    const requestId = ++channelAvatarRequestId;
    if (!channelAvatarElement) return;

    const fallbackPath = typeof video.channelAvatar === 'string'
        ? resolveToobAssetPath(video.channelAvatar)
        : 'images/teto.png';
    channelAvatarElement.alt = `${video.channel} channel icon`;
    channelAvatarElement.onerror = () => {
        channelAvatarElement.onerror = null;
        console.error(`Could not display the channel avatar for "${video.title}".`);
        if (channelAvatarElement.src !== new URL(fallbackPath, document.baseURI).href) {
            channelAvatarElement.src = fallbackPath;
        } else if (fallbackPath !== 'images/teto.png') {
            channelAvatarElement.src = 'images/teto.png';
        }
    };
    channelAvatarElement.src = fallbackPath;

    if (!video.youtubeId) return;

    const config = window.TOOB_SUPABASE_CONFIG;
    if (
        !config
        || typeof config.url !== 'string'
        || typeof config.anonKey !== 'string'
        || !config.url.trim()
        || !config.anonKey.trim()
        || config.url.includes('YOUR_PROJECT_ID')
        || config.anonKey.includes('YOUR_SUPABASE_')
    ) {
        console.warn('Configure supabase-config.js to load YouTube channel avatars.');
        return;
    }

    let endpoint;
    try {
        const supabaseUrl = new URL(config.url);
        if (supabaseUrl.protocol !== 'https:' && supabaseUrl.protocol !== 'http:') {
            throw new TypeError('The Supabase URL must use HTTP or HTTPS.');
        }
        endpoint = new URL('/functions/v1/channel-avatar', supabaseUrl);
        endpoint.searchParams.set('videoId', video.youtubeId);
    } catch (error) {
        console.error('The Supabase URL in supabase-config.js is invalid.', error);
        return;
    }

    try {
        const response = await fetch(endpoint, {
            headers: { apikey: config.anonKey }
        });
        if (!response.ok) {
            throw new Error(`Channel avatar lookup failed with HTTP ${response.status}.`);
        }

        const result = await response.json();
        if (typeof result.avatarUrl !== 'string') {
            throw new TypeError('The channel avatar response did not include an avatar URL.');
        }

        const avatarUrl = new URL(result.avatarUrl);
        if (avatarUrl.protocol !== 'https:') {
            throw new TypeError('The channel avatar URL must use HTTPS.');
        }
        if (requestId === channelAvatarRequestId) {
            updateChannelLink(video, result.channelId);
            channelAvatarElement.src = avatarUrl.href;
        }
    } catch (error) {
        console.error(`Could not load the YouTube channel avatar for "${video.title}".`, error);
    }
}

function updateVideoInfo(video) {
    updateChannelLink(video);

    if (videoTitle) {
        videoTitle.textContent = video.title;
        document.title = `${video.title} | Toob`;
    } else {
        console.error('Cannot update video title: title element was not found.');
    }

    if (channelName) {
        channelName.textContent = video.channel;
    } else {
        console.error('Cannot update video channel: channel heading was not found.');
    }

    void updateChannelAvatar(video);
    if (viewElement && dateElement) {
        fullViewsText = Number.isFinite(video.views)
            ? `${video.views.toLocaleString()} views`
            : '';
        fullDateText = video.published || '';

        const count = Number(fullViewsText.replace(/[^\d]/g, ''));
        compactViewsText = Number.isFinite(count)
            ? shortViews(count)
            : fullViewsText;

        const published = new Date(fullDateText);
        if (!Number.isNaN(published.getTime())) {
            const days = Math.max(
                0,
                Math.floor((Date.now() - published.getTime()) / 86400000)
            );
            relativeDateText = days >= 365 ? `${Math.floor(days / 365)}yr`
                : days >= 30 ? `${Math.floor(days / 30)}months`
                : days >= 7 ? `${Math.floor(days / 7)}weeks`
                : `${days}days`;
        } else {
            relativeDateText = fullDateText;
        }

        const expanded = description && description.classList.contains('is-expanded');
        viewElement.textContent = expanded ? fullViewsText : compactViewsText;
        dateElement.textContent = expanded ? fullDateText : relativeDateText;
    }

    if (videoTagsElement) {
        videoTagsElement.replaceChildren();
        (Array.isArray(video.tags) ? video.tags : []).forEach((tag, index) => {
            if (index > 0) videoTagsElement.append(document.createTextNode(' '));
            const link = document.createElement('a');
            const searchUrl = new URL('aproject(4).html', window.location.href);
            searchUrl.searchParams.set('q', tag);
            link.href = searchUrl.href;
            link.textContent = tag;
            videoTagsElement.append(link);
        });
    }

    if (videoDescriptionElement) {
        videoDescriptionElement.replaceChildren();
        String(video.description || '')
            .split(/\n\s*\n/)
            .forEach((paragraph, index) => {
                if (index > 0) {
                    videoDescriptionElement.append(
                        document.createElement('br'),
                        document.createElement('br')
                    );
                }
                videoDescriptionElement.append(document.createTextNode(paragraph));
            });
    }
}


playlistItems.forEach(item => {
    item.addEventListener('click', () => {
        const url = new URL(window.location.href);
        url.searchParams.set('video', item.dataset.src);
        window.location.href = url.href; // Reloads the page
    });
});

const recommendationList = document.querySelector('.rec');
if (recommendationList) {
    recommendationList.addEventListener('click', event => {
        const item = event.target instanceof Element
            ? event.target.closest('.rec-item[data-src]')
            : null;
        if (!item || !recommendationList.contains(item)) return;

        const url = new URL('aproject(3).html', window.location.href);
        url.searchParams.set('video', item.dataset.src);
        window.location.href = url.href;
    });
}

let selectedItem;

if (playlistItems.length) {
    selectedItem =
        Array.from(playlistItems).find(item => item.dataset.src === selectedSrc) ||
        playlistItems[0];
    changeVideo(selectedItem);
} else {
    const recommendationItems = Array.from(
        document.querySelectorAll('.rec-item[data-src]')
    );
    selectedItem =
        recommendationItems.find(item => item.dataset.src === selectedSrc) ||
        recommendationItems.find(item => item.dataset.src === mainVideo.getAttribute('src')) ||
        recommendationItems[0];

    if (!selectedItem) {
        console.error('Cannot load selected video: no recommendation matches the requested source.');
    } else {
        const videoData = videoCatalog.find(video => video.src === selectedItem.dataset.src);
        if (!videoData) {
            console.error('Cannot load selected video: its source is missing from the video catalog.', selectedItem);
        } else {
            mainVideo.src = videoData.src;
            updateVideoInfo(videoData);
        }
        mainVideo.load();

    }
}

if (playlistItems.length) {
    mainVideo.addEventListener('ended', () => {
        const currentIndex = Array.from(playlistItems)
            .findIndex(item => item.classList.contains('active'));
        const nextIndex = currentIndex + 1;
        changeVideo(nextIndex < playlistItems.length
            ? playlistItems[nextIndex]
            : playlistItems[0]);
    });
}

const videoLikeButton = document.querySelector('.rightside .btnlike');
const videoHeartbreakButton = document.querySelector('.rightside .btnunlike');
const videoLikeCountElement = document.getElementById('video-like-count');
const saveVideoButton = document.querySelector('.rightside .save-video-button');
const subscribeButton = document.querySelector('.subscribe-button');
let reactionVideoSrc = '';
let currentSavedVideoId = '';
let currentSubscribedVideoId = '';
let currentVideoReactions = { liked: false, heartbroken: false };
let sharedCommentUnsubscribe = null;
let sharedVideoLikeCount = 0;
let sharedVideoHeartbreakCount = 0;
let sharedVideoDataLoaded = false;
let sharedVideoSyncRequest = 0;

function renderVideoReactions(reactions) {
    if (!videoLikeButton || !videoHeartbreakButton) {
        console.error('Cannot render video reactions: reaction buttons were not found.');
        return;
    }
    if (!videoLikeCountElement) {
        console.error('Cannot render video like count: the count element was not found.');
        return;
    }

    const video = videoCatalog.find(entry => entry.src === reactionVideoSrc);
    if (!video || !Number.isSafeInteger(video.likeCount) || video.likeCount < 0) {
        console.error('Cannot render video like count: a valid count is missing from the catalog.', reactionVideoSrc);
        return;
    }

    const likeCount = video.likeCount + (
        sharedVideoDataLoaded ? sharedVideoLikeCount : Number(reactions.liked)
    );
    videoLikeCountElement.textContent = shortViews(likeCount);
    videoLikeCountElement.setAttribute('aria-label', `${likeCount.toLocaleString()} likes`);
    videoLikeButton.setAttribute('aria-pressed', String(reactions.liked));
    videoLikeButton.setAttribute('aria-label', reactions.liked ? 'Unlike' : 'Like');
    videoHeartbreakButton.setAttribute('aria-pressed', String(reactions.heartbroken));
    videoHeartbreakButton.setAttribute(
        'aria-label',
        reactions.heartbroken ? 'Remove dislike' : 'Dislike'
    );
}

function renderSaveVideoButton(videoSrc) {
    if (!saveVideoButton) {
        console.error('Cannot render saved-video control: the save button was not found.');
        return;
    }

    const video = videoCatalog.find(entry => entry.src === videoSrc);
    if (!video) {
        console.error('Cannot render saved-video control: the current video is missing from the catalog.', videoSrc);
        return;
    }

    currentSavedVideoId = video.id;
    const isSaved = getSavedVideoIds().has(video.id);
    saveVideoButton.setAttribute('aria-pressed', String(isSaved));
    saveVideoButton.setAttribute('aria-label', isSaved ? 'Remove from saved videos' : 'Save video');

    const label = saveVideoButton.querySelector('.save-label');
    if (!label) {
        console.error('Cannot render saved-video control: its label is missing.');
        return;
    }

    label.textContent = isSaved ? 'Saved' : 'Save';
}

function renderSubscribeButton(videoSrc) {
    if (!subscribeButton) {
        console.error('Cannot render subscription control: the subscribe button was not found.');
        return;
    }

    const video = videoCatalog.find(entry => entry.src === videoSrc);
    if (!video) {
        console.error('Cannot render subscription control: the current video is missing from the catalog.', videoSrc);
        return;
    }

    currentSubscribedVideoId = video.id;
    const isSubscribed = getSubscribedVideoIds().has(video.id);
    if (!Number.isSafeInteger(video.subscribers) || video.subscribers < 0) {
        console.error('Cannot render subscriber count: a valid count is missing from the catalog.', video);
        return;
    }
    if (channelSubscribersElement) {
        const subscriberCount = video.subscribers + Number(isSubscribed);
        channelSubscribersElement.textContent = shortViews(subscriberCount);
        channelSubscribersElement.setAttribute(
            'aria-label',
            `${subscriberCount.toLocaleString()} subscribers`
        );
    }
    subscribeButton.setAttribute('aria-pressed', String(isSubscribed));
    subscribeButton.setAttribute(
        'aria-label',
        isSubscribed ? 'Unsubscribe from this video' : 'Subscribe to this video'
    );
    subscribeButton.textContent = isSubscribed ? 'Subscribed' : 'Subscribe';
}

function saveVideoReactions() {
    try {
        localStorage.setItem(
            `toob:video-reactions:${reactionVideoSrc}`,
            JSON.stringify(currentVideoReactions)
        );
    } catch (error) {
        console.error('Could not save reactions for this video:', error);
    }
}

function showVideoReactions(videoSrc) {
    if (!videoSrc) {
        console.error('Cannot load video reactions: the selected video source is missing.');
        return;
    }

    reactionVideoSrc = videoSrc;
    sharedVideoDataLoaded = false;
    sharedVideoLikeCount = 0;
    sharedVideoHeartbreakCount = 0;
    currentVideoReactions = loadVideoReactions(videoSrc);
    renderVideoReactions(currentVideoReactions);
}

function toggleVideoReaction(reaction) {
    if (!reactionVideoSrc) {
        console.error('Cannot update video reaction: the selected video source is missing.');
        return;
    }

    const isPressed = reaction === 'like'
        ? currentVideoReactions.liked
        : currentVideoReactions.heartbroken;
    const shouldPress = !isPressed;

    const previousReactions = currentVideoReactions;
    const nextReactions = {
        liked: reaction === 'like' && shouldPress,
        heartbroken: reaction === 'heartbreak' && shouldPress
    };
    currentVideoReactions = nextReactions;
    renderVideoReactions(currentVideoReactions);

    const service = window.toobSharedComments;
    if (!service) {
        saveVideoReactions();
        return;
    }

    const nextReaction = nextReactions.liked
        ? 'like'
        : nextReactions.heartbroken
            ? 'heartbreak'
            : null;
    service.ready()
        .then(() => service.setVideoReaction(reactionVideoSrc, nextReaction))
        .then(() => refreshSharedVideo(reactionVideoSrc))
        .catch(error => {
            console.error('Could not save the shared video reaction.', error);
            currentVideoReactions = previousReactions;
            renderVideoReactions(currentVideoReactions);
            setCommentSyncStatus('Could not save your reaction. Please try again.');
        });
}

if (videoLikeButton && videoHeartbreakButton) {
    videoLikeButton.addEventListener('click', () => toggleVideoReaction('like'));
    videoHeartbreakButton.addEventListener('click', () => toggleVideoReaction('heartbreak'));
} else {
    console.error('Cannot initialize video reactions: reaction buttons were not found.');
}

if (saveVideoButton) {
    saveVideoButton.addEventListener('click', () => {
        if (!currentSavedVideoId) {
            console.error('Cannot toggle saved video: the selected video is missing.');
            return;
        }
        toggleSavedVideo(currentSavedVideoId);
        renderSaveVideoButton(reactionVideoSrc);
    });
} else {
    console.error('Cannot initialize saved-video control: the save button was not found.');
}

if (subscribeButton) {
    subscribeButton.addEventListener('click', () => {
        if (!currentSubscribedVideoId) {
            console.error('Cannot toggle subscription: the selected video is missing.');
            return;
        }

        toggleSubscribedVideo(currentSubscribedVideoId);
        renderSubscribeButton(reactionVideoSrc);
    });
} else {
    console.error('Cannot initialize subscription control: the subscribe button was not found.');
}

mainVideo.addEventListener('videochange', event => {
    if (!event.detail || !event.detail.src) {
        console.error('Cannot update video reactions: video change source was not provided.');
        return;
    }
    showVideoReactions(event.detail.src);
    renderSaveVideoButton(event.detail.src);
    renderSubscribeButton(event.detail.src);
});

const initialVideoSrc = selectedItem ? selectedItem.dataset.src : mainVideo.getAttribute('src');
showVideoReactions(initialVideoSrc);
renderSaveVideoButton(initialVideoSrc);
renderSubscribeButton(initialVideoSrc);

const offcanvas = document.getElementById("offcanvas");
const overlay = document.getElementById("overlay");
function openmenu(){
    offcanvas.classList.add("active");
    overlay.classList.add("active")
}function closemenu(){
    offcanvas.classList.remove("active");
    overlay.classList.remove("active")
}

const closeMenuButton = document.querySelector('.close');
if (closeMenuButton) {
    closeMenuButton.addEventListener('click', closemenu);
}

const playPauseButton = document.getElementById('play-pause');
const seekBar = document.getElementById('seek-bar');
const timeDisplay = document.getElementById('time-display');
const volumeToggleButton = document.getElementById('volume-toggle');
const volumeSlider = document.getElementById('volume-slider');
const fullscreenButton = document.getElementById('fullscreen-toggle');
let landscapeOrientationLocked = false;

function toggleVideoPlayback() {
    if (mainVideo.paused) {
        mainVideo.play().catch(error => console.error('Could not play video:', error));
    } else {
        mainVideo.pause();
    }
}

function toggleVideoFullscreen() {
    if (document.fullscreenElement === videoPlayer) {
        if (typeof document.exitFullscreen !== 'function') {
            console.error('Fullscreen cannot be exited by this browser.');
            return;
        }
        document.exitFullscreen().catch(error => {
            console.error('Could not exit fullscreen:', error);
        });
    } else if (typeof videoPlayer.requestFullscreen === 'function') {
        const shouldLockLandscape =
            window.matchMedia('(max-width: 640px) and (orientation: portrait)').matches;
        videoPlayer.requestFullscreen().then(() => {
            if (!shouldLockLandscape) return;

            const orientation = window.screen.orientation;
            if (!orientation || typeof orientation.lock !== 'function') {
                console.warn('This browser does not support locking the screen to landscape.');
                return;
            }

            return orientation.lock('landscape').then(() => {
                landscapeOrientationLocked = true;
            }).catch(error => {
                console.warn('Could not lock the mobile screen to landscape:', error);
            });
        }).catch(error => {
            console.error('Could not enter fullscreen:', error);
        });
    } else {
        console.error('Fullscreen is not supported by this browser.');
    }
}

if (volumeToggleButton && volumeSlider) {
    let lastVolume = mainVideo.volume || 1;

    function updateVolumeControls() {
        const isMuted = mainVideo.muted || mainVideo.volume === 0;
        const volumeLevel = isMuted
            ? 'muted'
            : mainVideo.volume <= 0.33
                ? 'low'
                : mainVideo.volume <= 0.66
                    ? 'medium'
                    : 'high';
        volumeSlider.value = mainVideo.volume;
        const label = isMuted ? 'Unmute' : 'Mute';
        volumeToggleButton.dataset.volumeLevel = volumeLevel;
        volumeToggleButton.setAttribute('aria-label', `${label} video`);
        volumeToggleButton.setAttribute('aria-pressed', String(isMuted));
    }

    function changeVolumeBy(delta) {
        const volume = Math.max(0, Math.min(1, mainVideo.volume + delta));
        mainVideo.volume = volume;
        if (volume > 0) {
            lastVolume = volume;
            mainVideo.muted = false;
        } else {
            mainVideo.muted = true;
        }
        updateVolumeControls();
    }

    volumeToggleButton.addEventListener('click', () => {
        if (mainVideo.muted || mainVideo.volume === 0) {
            if (mainVideo.volume === 0) {
                mainVideo.volume = lastVolume;
            }
            mainVideo.muted = false;
        } else {
            lastVolume = mainVideo.volume;
            mainVideo.muted = true;
        }
        updateVolumeControls();
    });

    volumeSlider.addEventListener('input', () => {
        const volume = Number(volumeSlider.value);
        mainVideo.volume = volume;
        if (volume > 0) {
            lastVolume = volume;
            mainVideo.muted = false;
        } else {
            mainVideo.muted = true;
        }
        updateVolumeControls();
    });

    document.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;

        const target = event.target;
        if (target instanceof Element) {
            const playerControl = target.closest('.custom-controls');
            const rangeInput = target.matches('input[type="range"]');
            if (
                target.isContentEditable ||
                target.closest('textarea, select, a') ||
                (target.closest('input') && !(rangeInput && event.code === 'Space')) ||
                (target.closest('button') && !playerControl)
            ) {
                return;
            }
        }

        if (event.code === 'Space') {
            event.preventDefault();
            if (!event.repeat) toggleVideoPlayback();
        } else if (event.key.toLowerCase() === 'f') {
            event.preventDefault();
            if (!event.repeat) toggleVideoFullscreen();
        } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            if (!Number.isFinite(mainVideo.duration) || mainVideo.duration <= 0) return;

            const direction = event.key === 'ArrowRight' ? 1 : -1;
            const currentTime = Number.isFinite(mainVideo.currentTime) ? mainVideo.currentTime : 0;
            mainVideo.currentTime = Math.max(
                0,
                Math.min(mainVideo.duration, currentTime + direction * 5)
            );
        } else if (
            event.key === '+' ||
            event.key === '=' ||
            event.code === 'NumpadAdd'
        ) {
            event.preventDefault();
            changeVolumeBy(0.05);
        } else if (event.key === '-' || event.code === 'NumpadSubtract') {
            event.preventDefault();
            changeVolumeBy(-0.05);
        }
    });

    mainVideo.addEventListener('volumechange', updateVolumeControls);
    updateVolumeControls();
}

if (playPauseButton && seekBar && timeDisplay) {
    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
    }

    function updateControls() {
        const duration = Number.isFinite(mainVideo.duration) ? mainVideo.duration : 0;
        const currentTime = Number.isFinite(mainVideo.currentTime) ? mainVideo.currentTime : 0;

        seekBar.max = duration;
        seekBar.value = currentTime;
        timeDisplay.textContent = `${formatTime(currentTime)} / ${formatTime(duration)}`;
        const state = mainVideo.paused ? 'paused' : 'playing';
        playPauseButton.dataset.state = state;
        playPauseButton.setAttribute(
            'aria-label',
            mainVideo.paused ? 'Play video' : 'Pause video'
        );
    }

    playPauseButton.addEventListener('click', toggleVideoPlayback);

    seekBar.addEventListener('input', () => {
        mainVideo.currentTime = Number(seekBar.value);
    });

    ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata'].forEach(eventName => {
        mainVideo.addEventListener(eventName, updateControls);
    });
    updateControls();
}

if (fullscreenButton) {
    const fullscreenControlsIdleDelay = 2500;
    let fullscreenControlsTimeout = null;

    function revealFullscreenControls() {
        if (document.fullscreenElement !== videoPlayer) {
            return;
        }

        videoPlayer.classList.remove('controls-hidden');
        if (fullscreenControlsTimeout !== null) {
            window.clearTimeout(fullscreenControlsTimeout);
        }
        fullscreenControlsTimeout = window.setTimeout(() => {
            fullscreenControlsTimeout = null;
            if (document.fullscreenElement === videoPlayer) {
                videoPlayer.classList.add('controls-hidden');
            }
        }, fullscreenControlsIdleDelay);
    }

    function updateFullscreenButton() {
        const isFullscreen = document.fullscreenElement === videoPlayer;
        fullscreenButton.setAttribute('aria-pressed', String(isFullscreen));
        fullscreenButton.setAttribute(
            'aria-label',
            isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'
        );

        if (isFullscreen) {
            videoPlayer.focus({ preventScroll: true });
            revealFullscreenControls();
        } else {
            if (fullscreenControlsTimeout !== null) {
                window.clearTimeout(fullscreenControlsTimeout);
                fullscreenControlsTimeout = null;
            }
            videoPlayer.classList.remove('controls-hidden');
            const orientation = window.screen.orientation;
            if (
                landscapeOrientationLocked &&
                orientation &&
                typeof orientation.unlock === 'function'
            ) {
                orientation.unlock();
                landscapeOrientationLocked = false;
            }
        }
    }

    fullscreenButton.addEventListener('click', toggleVideoFullscreen);
    ['pointermove', 'pointerdown', 'touchstart', 'wheel'].forEach(eventName => {
        videoPlayer.addEventListener(eventName, revealFullscreenControls, { passive: true });
    });
    document.addEventListener('keydown', revealFullscreenControls);

    document.addEventListener('fullscreenchange', updateFullscreenButton);
    updateFullscreenButton();
}

videoPlayer.addEventListener('pointerdown', event => {
    if (!(event.target instanceof Element) || !event.target.closest('.custom-controls')) {
        videoPlayer.focus({ preventScroll: true });
    }
});

let videoClickTimeout = null;

videoPlayer.addEventListener('click', event => {
    if (videoClickTimeout !== null) {
        clearTimeout(videoClickTimeout);
        videoClickTimeout = null;
    }
    if (
        event.button !== 0 ||
        (event.target instanceof Element && event.target.closest('.custom-controls'))
    ) {
        return;
    }

    if (event.detail > 1) return;

    videoClickTimeout = setTimeout(() => {
        videoClickTimeout = null;
        toggleVideoPlayback();
    }, 300);
});

videoPlayer.addEventListener('dblclick', event => {
    if (
        event.button !== 0 ||
        (event.target instanceof Element && event.target.closest('.custom-controls'))
    ) {
        return;
    }

    if (videoClickTimeout !== null) {
        clearTimeout(videoClickTimeout);
        videoClickTimeout = null;
    }
    event.preventDefault();
    toggleVideoFullscreen();
});

const playlist = document.querySelector('.playlist-container');

if (videoPlayer && playlist) {
    const syncPlaylistHeight = () => {
        if (!playlist.classList.contains('collapsed')) {
            playlist.style.height = `${videoPlayer.getBoundingClientRect().height}px`;
        }
    };

    new ResizeObserver(syncPlaylistHeight).observe(videoPlayer);
    syncPlaylistHeight();
}

mainVideo.addEventListener('loadedmetadata', () => {
    if (mainVideo.videoWidth && mainVideo.videoHeight) {
        videoPlayer.style.aspectRatio =
            `${mainVideo.videoWidth} / ${mainVideo.videoHeight}`;
    }
});

const tagScroller = document.querySelector('.tag');
const tagWrap = document.querySelector('.tag-wrap');
const tagButtons = [...document.querySelectorAll('.tags button[value]')];
const videoTagValues = new Set(
    tagButtons.map(button => button.value).filter(value => value !== 'all')
);

if (tagScroller) {
    let isDragging = false;
    let startX = 0;
    let startScrollLeft = 0;

    tagScroller.addEventListener('pointerdown', event => {
        if (event.target instanceof Element && event.target.closest('.tags button[value]')) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;

        isDragging = true;
        startX = event.clientX;
        startScrollLeft = tagScroller.scrollLeft;
        tagScroller.setPointerCapture(event.pointerId);
    });

    tagScroller.addEventListener('pointermove', event => {
        if (isDragging) {
            tagScroller.scrollLeft = startScrollLeft - (event.clientX - startX);
        }
    });

    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(eventName => {
        tagScroller.addEventListener(eventName, () => {
            isDragging = false;
        });
    });
}

const leftButton = document.querySelector('.leftbtn');
const rightButton = document.querySelector('.rightbtn');

if (tagScroller && tagWrap && leftButton && rightButton) {
    function updateArrowVisibility() {
        const maxScroll = tagScroller.scrollWidth - tagScroller.clientWidth;

        leftButton.classList.toggle('is-hidden', tagScroller.scrollLeft <= 1);
        rightButton.classList.toggle(
            'is-hidden',
            maxScroll <= 1 || tagScroller.scrollLeft >= maxScroll - 1
        );

        tagWrap.classList.toggle('has-left-overflow', tagScroller.scrollLeft > 1);
        tagWrap.classList.toggle(
            'has-right-overflow',
            maxScroll > 1 && tagScroller.scrollLeft < maxScroll - 1
        );
    }

    tagScroller.addEventListener('scroll', updateArrowVisibility);

    leftButton.addEventListener('click', () => {
        tagScroller.scrollBy({ left: -150, behavior: 'smooth' });
    });

    rightButton.addEventListener('click', () => {
        tagScroller.scrollBy({ left: 150, behavior: 'smooth' });
    });

    new ResizeObserver(updateArrowVisibility).observe(tagScroller);
    updateArrowVisibility();
}

function applyTagFilter(value) {
    activeVideoTagFilter = value;
    document.querySelectorAll(
        '.playlist-item, .rec-item, .playlist-thumbnail'
    ).forEach(item => {
        item.hidden = value !== 'all' && item.dataset.tag !== value;
    });
    tagButtons.forEach(button => {
        button.setAttribute('aria-pressed', String(button.value === value));
    });
    localStorage.setItem('toob:selected-tag', value);
}

tagButtons.forEach(button => {
    button.addEventListener('click', () => applyTagFilter(button.value));
});

const savedTag = localStorage.getItem('toob:selected-tag');
if (savedTag && (savedTag === 'all' || videoTagValues.has(savedTag))) {
    applyTagFilter(savedTag);
}

if (playlistContainer && playlistToggle) {
    if (window.matchMedia('(max-width: 640px)').matches) {
        playlistContainer.classList.add('collapsed');
        playlistToggle.setAttribute('aria-expanded', 'false');
        playlistToggle.setAttribute('aria-label', 'Open playlist');
    }

    playlistToggle.addEventListener('click', () => {
        const collapsed = playlistContainer.classList.toggle('collapsed');

        playlistToggle.setAttribute('aria-expanded', String(!collapsed));
        playlistToggle.setAttribute('aria-label', collapsed ? 'Open playlist' : 'Close playlist');
        playlistContainer.style.height = collapsed
            ? 'auto'
            : `${videoPlayer.getBoundingClientRect().height}px`;
    });
}

if (description && descriptionToggle) {
    descriptionToggle.addEventListener('click', () => {
        const expanded = description.classList.toggle('is-expanded');
        descriptionToggle.setAttribute('aria-expanded', String(expanded));
        descriptionToggle.textContent = expanded ? 'Show less' : 'Show more';

        if (viewElement && dateElement) {
            viewElement.textContent = expanded ? fullViewsText : compactViewsText;
            dateElement.textContent = expanded ? fullDateText : relativeDateText;
        }
    });
}

let commentVideoSrc = selectedItem
    ? selectedItem.dataset.src
    : mainVideo.getAttribute('src');
let commentStorageKey = `toob:video-comments:${commentVideoSrc}`;

function getVideoSeedComments(videoSrc) {
    const video = videoCatalog.find(entry => entry.src === videoSrc);
    return video && Array.isArray(video.comments)
        ? JSON.parse(JSON.stringify(video.comments))
        : [];
}

function hasValidCommentAvatar(avatar) {
    return avatar && typeof avatar === 'object' &&
        (typeof avatar.src === 'string' || typeof avatar.initials === 'string');
}

function getCurrentProfile() {
    const profile = window.toobProfile;
    return {
        name: profile && typeof profile.name === 'string' && profile.name.trim()
            ? profile.name.trim()
            : 'Your profile',
        avatar: profile && typeof profile.avatar === 'string' && profile.avatar
            ? profile.avatar
            : 'images/teto.png'
    };
}

function isValidCommentData(commentData) {
    return commentData &&
        typeof commentData.username === 'string' &&
        typeof commentData.text === 'string' &&
        (commentData.id === undefined || typeof commentData.id === 'string') &&
        (commentData.pinned === undefined || typeof commentData.pinned === 'boolean') &&
        hasValidCommentAvatar(commentData.avatar) &&
        (commentData.isOwn === undefined || typeof commentData.isOwn === 'boolean') &&
        Array.isArray(commentData.replies) &&
        commentData.replies.every(replyData =>
            replyData &&
            typeof replyData.text === 'string' &&
            (replyData.username === undefined || typeof replyData.username === 'string') &&
            hasValidCommentAvatar(replyData.avatar)
        );
}

function mergeSeedComments(comments) {
    const seedComments = getVideoSeedComments(commentVideoSrc);
    const seedPinnedComments = seedComments
        .filter(commentData => commentData.pinned === true);
    const storedPinnedComments = comments.filter(commentData => commentData.pinned === true);
    const pinnedComments = seedPinnedComments.map(seedComment => {
        const storedComment = storedPinnedComments.find(
            commentData => commentData.id === seedComment.id
        );
        if (!storedComment) return seedComment;

        return {
            ...seedComment,
            liked: storedComment.liked === true,
            heartbroken: storedComment.heartbroken === true,
            replies: storedComment.replies
        };
    });
    const storedCommentIds = new Set(
        comments
            .filter(commentData => typeof commentData.id === 'string')
            .map(commentData => commentData.id)
    );
    const missingSeedComments = seedComments.filter(commentData =>
        commentData.pinned !== true &&
        typeof commentData.id === 'string' &&
        !storedCommentIds.has(commentData.id)
    );

    return [
        ...pinnedComments,
        ...comments.filter(commentData => commentData.pinned !== true),
        ...missingSeedComments
    ];
}

function isSharedCommentId(id) {
    return typeof id === 'string' &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

function mapSharedCommentData(sharedData) {
    const reactionsByComment = new Map();
    sharedData.commentReactions.forEach(reaction => {
        const counts = reactionsByComment.get(reaction.comment_id) || {
            likeCount: 0,
            heartbreakCount: 0,
            liked: false,
            heartbroken: false
        };
        if (reaction.reaction === 'like') counts.likeCount++;
        if (reaction.reaction === 'heartbreak') counts.heartbreakCount++;
        if (reaction.actor_id === sharedData.userId) {
            counts.liked = reaction.reaction === 'like';
            counts.heartbroken = reaction.reaction === 'heartbreak';
        }
        reactionsByComment.set(reaction.comment_id, counts);
    });

    const repliesByParent = new Map();
    sharedData.comments
        .filter(row => row.parent_id !== null)
        .forEach(row => {
            const replies = repliesByParent.get(row.parent_id) || [];
            replies.push({
                id: row.id,
                username: row.author_name,
                text: row.body,
                avatar: { src: row.avatar_src, alt: `Profile picture for ${row.author_name}` },
                createdAt: row.created_at
            });
            repliesByParent.set(row.parent_id, replies);
        });

    const comments = sharedData.comments
        .filter(row => row.parent_id === null)
        .map(row => {
            const reactions = reactionsByComment.get(row.id) || {
                likeCount: 0,
                heartbreakCount: 0,
                liked: false,
                heartbroken: false
            };
            return {
                id: row.id,
                username: row.author_name,
                text: row.body,
                isOwn: row.author_id === sharedData.userId,
                avatar: { src: row.avatar_src, alt: `Profile picture for ${row.author_name}` },
                replies: repliesByParent.get(row.id) || [],
                createdAt: row.created_at,
                likeCount: reactions.likeCount,
                heartbreakCount: reactions.heartbreakCount,
                liked: reactions.liked,
                heartbroken: reactions.heartbroken
            };
        });

    const videoReactions = sharedData.videoReactions;
    return {
        comments,
        videoLikeCount: videoReactions.filter(reaction => reaction.reaction === 'like').length,
        videoHeartbreakCount: videoReactions.filter(reaction => reaction.reaction === 'heartbreak').length,
        currentVideoReactions: {
            liked: videoReactions.some(reaction =>
                reaction.actor_id === sharedData.userId && reaction.reaction === 'like'
            ),
            heartbroken: videoReactions.some(reaction =>
                reaction.actor_id === sharedData.userId && reaction.reaction === 'heartbreak'
            )
        }
    };
}

function updateCommentReactionButtons(comment) {
    const commentData = commentDataByElement.get(comment);
    if (!commentData) return;
    const likeButton = comment.querySelector('.btnlike');
    const heartbreakButton = comment.querySelector('.btnunlike');
    if (!likeButton || !heartbreakButton) return;

    likeButton.setAttribute('aria-pressed', String(commentData.liked === true));
    likeButton.setAttribute(
        'aria-label',
        `Like comment${commentData.likeCount ? ` (${commentData.likeCount})` : ''}`
    );
    heartbreakButton.setAttribute('aria-pressed', String(commentData.heartbroken === true));
    heartbreakButton.setAttribute(
        'aria-label',
        `Dislike comment${commentData.heartbreakCount ? ` (${commentData.heartbreakCount})` : ''}`
    );

    const likeCount = likeButton.querySelector('.comment-reaction-count');
    const heartbreakCount = heartbreakButton.querySelector('.comment-reaction-count');
    if (likeCount) {
        likeCount.textContent = commentData.likeCount ? String(commentData.likeCount) : '';
        likeCount.hidden = !commentData.likeCount;
    }
    if (heartbreakCount) {
        heartbreakCount.textContent = commentData.heartbreakCount
            ? String(commentData.heartbreakCount)
            : '';
        heartbreakCount.hidden = !commentData.heartbreakCount;
    }
}

function renderCurrentCommentList() {
    if (!commentList) return;
    Array.from(commentList.children)
        .filter(element => element.classList.contains('comment'))
        .forEach(comment => comment.remove());
    commentNumber = 0;
    videoComments.forEach(commentData => {
        commentList.append(createComment(commentData));
    });
    renderMobileCommentsCount();
}

function setCommentSyncStatus(message) {
    if (commentSyncStatusElement) commentSyncStatusElement.textContent = message;
}

function persistCommentReaction(comment, previous, nextReaction) {
    const commentData = commentDataByElement.get(comment);
    if (!commentData) return;
    if (!isSharedCommentId(commentData.id)) {
        saveVideoComments();
        return;
    }

    const service = window.toobSharedComments;
    if (!service) {
        setCommentSyncStatus('Could not save your reaction: the Supabase client did not load.');
        return;
    }

    service.ready()
        .then(() => service.setCommentReaction(commentData.id, nextReaction))
        .then(() => refreshSharedVideo(commentVideoSrc))
        .catch(error => {
            console.error('Could not save the shared comment reaction.', error);
            commentData.liked = previous.liked;
            commentData.heartbroken = previous.heartbroken;
            commentData.likeCount = previous.likeCount;
            commentData.heartbreakCount = previous.heartbreakCount;
            updateCommentReactionButtons(comment);
            setCommentSyncStatus('Could not save your reaction. Please try again.');
        });
}

async function refreshSharedVideo(videoSrc) {
    const service = window.toobSharedComments;
    const requestId = ++sharedVideoSyncRequest;
    if (!service) {
        setCommentSyncStatus('Shared comments are unavailable: the Supabase client did not load.');
        return;
    }

    try {
        const sharedData = await service.loadVideo(videoSrc);
        if (videoSrc !== commentVideoSrc || requestId !== sharedVideoSyncRequest) return;

        const mapped = mapSharedCommentData(sharedData);
        const localComments = videoComments.filter(commentData =>
            !isSharedCommentId(commentData.id)
        );
        videoComments = mergeSeedComments([...localComments, ...mapped.comments]);
        sharedVideoLikeCount = mapped.videoLikeCount;
        sharedVideoHeartbreakCount = mapped.videoHeartbreakCount;
        sharedVideoDataLoaded = true;
        currentVideoReactions = mapped.currentVideoReactions;
        renderCurrentCommentList();
        renderVideoReactions(currentVideoReactions);
        setCommentSyncStatus('');
    } catch (error) {
        console.error('Could not load shared comments and reactions.', error);
        setCommentSyncStatus('Could not connect to shared comments. Please try again later.');
    }
}

function startSharedVideoSync(videoSrc) {
    if (sharedCommentUnsubscribe) {
        sharedCommentUnsubscribe();
        sharedCommentUnsubscribe = null;
    }
    sharedVideoDataLoaded = false;
    sharedVideoLikeCount = 0;
    sharedVideoHeartbreakCount = 0;

    const service = window.toobSharedComments;
    if (!service) {
        setCommentSyncStatus('Shared comments are unavailable: the Supabase client did not load.');
        return;
    }

    service.ready()
        .then(() => {
            if (videoSrc !== commentVideoSrc) return;
            sharedCommentUnsubscribe = service.subscribe(
                videoSrc,
                () => refreshSharedVideo(videoSrc),
                error => {
                    console.error('Shared comment updates are unavailable.', error);
                    setCommentSyncStatus('Live updates are unavailable. Reload to check for new activity.');
                }
            );
            return refreshSharedVideo(videoSrc);
        })
        .catch(error => {
            console.error('Could not initialize shared comments.', error);
            setCommentSyncStatus('Could not connect to shared comments. Check the Supabase guest setup.');
        });
}

function loadVideoComments() {
    try {
        const storedComments = localStorage.getItem(commentStorageKey);
        if (storedComments === null) {
            return getVideoSeedComments(commentVideoSrc);
        }

        const parsedComments = JSON.parse(storedComments);
        if (!Array.isArray(parsedComments) || !parsedComments.every(isValidCommentData)) {
            throw new TypeError('Saved comments have an invalid format.');
        }
        const profile = getCurrentProfile();
        let migrated = false;
        parsedComments.forEach(commentData => {
            if (commentData.isOwn === true || commentData.username === '@you') {
                if (
                    commentData.isOwn !== true ||
                    commentData.username !== profile.name ||
                    commentData.avatar.src !== 'profile' ||
                    commentData.avatar.alt !== profile.name
                ) {
                    commentData.isOwn = true;
                    commentData.username = profile.name;
                    commentData.avatar = { src: 'profile', alt: profile.name };
                    migrated = true;
                }
            }
        });
        if (migrated) {
            try {
                localStorage.setItem(commentStorageKey, JSON.stringify(parsedComments));
            } catch (error) {
                console.error('Could not save updated profile details for comments:', error);
            }
        }
        return mergeSeedComments(parsedComments);
    } catch (error) {
        console.error('Could not load comments for this video:', error);
        return getVideoSeedComments(commentVideoSrc);
    }
}

let videoComments = loadVideoComments();
const commentSyncStatusElement = document.querySelector('.comment-sync-status');

function saveVideoComments() {
    try {
        localStorage.setItem(commentStorageKey, JSON.stringify(videoComments));
    } catch (error) {
        console.error('Could not save comments for this video:', error);
    }
}

const commentsContainer = document.querySelector('.under');
const commentTemplate = document.getElementById('comment-template');
const commentForm = document.querySelector('.comment-form');
const commentList = document.querySelector('.mobile-comments-list-items');
const mobileCommentsToggle = document.querySelector('.mobile-comments-toggle');
const mobileCommentsCount = document.querySelector('.mobile-comments-count');
const mobileCommentsPanel = document.getElementById('mobile-comments-panel');
const mobileCommentsClose = document.querySelector('.mobile-comments-close');

function renderMobileCommentsCount() {
    if (!mobileCommentsCount) {
        console.error('Cannot render comment count: the mobile comments count element was not found.');
        return;
    }

    const commentCount = videoComments.reduce(
        (total, comment) => total + 1 + comment.replies.length,
        0
    );
    mobileCommentsCount.textContent = shortViews(commentCount);
    mobileCommentsCount.setAttribute(
        'aria-label',
        `${commentCount.toLocaleString()} comments and replies`
    );
}

const mobileCommentsContainer = videoPlayer && videoPlayer.closest('.main-video-container');

if (
    mobileCommentsToggle &&
    mobileCommentsPanel &&
    mobileCommentsClose &&
    mobileCommentsContainer
) {
    const mobileCommentsMedia = window.matchMedia('(max-width: 640px)');

    function updateMobileCommentsPosition() {
        if (mobileCommentsPanel.classList.contains('is-open')) {
            mobileCommentsPanel.style.top =
                `${Math.max(0, videoPlayer.getBoundingClientRect().bottom)}px`;
        }
    }

    function setMobileCommentsOpen(open, restoreFocus) {
        if (open && !mobileCommentsMedia.matches) return;

        mobileCommentsPanel.classList.toggle('is-open', open);
        mobileCommentsPanel.setAttribute(
            'aria-hidden',
            String(mobileCommentsMedia.matches && !open)
        );
        mobileCommentsToggle.setAttribute('aria-expanded', String(open));
        document.body.classList.toggle('mobile-comments-open', open);
        mobileCommentsContainer.classList.toggle('mobile-comments-open', open);

        if (open) {
            updateMobileCommentsPosition();
            mobileCommentsClose.focus({ preventScroll: true });
        } else {
            mobileCommentsPanel.style.removeProperty('top');
            if (restoreFocus && mobileCommentsMedia.matches) {
                mobileCommentsToggle.focus({ preventScroll: true });
            }
        }
    }

    mobileCommentsToggle.addEventListener('click', () => setMobileCommentsOpen(true));
    mobileCommentsClose.addEventListener('click', () => setMobileCommentsOpen(false, true));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && mobileCommentsPanel.classList.contains('is-open')) {
            setMobileCommentsOpen(false, true);
        }
    });
    window.addEventListener('resize', updateMobileCommentsPosition);
    mobileCommentsMedia.addEventListener('change', event => {
        if (event.matches) {
            mobileCommentsPanel.setAttribute('aria-hidden', 'true');
        } else {
            setMobileCommentsOpen(false, false);
        }
    });
    mobileCommentsPanel.setAttribute('aria-hidden', String(mobileCommentsMedia.matches));
}

function createAvatar(avatar, imageClass, initialsClass) {
    if (avatar.src) {
        const image = document.createElement('img');
        image.className = imageClass;
        image.src = resolveToobAssetPath(
            avatar.src === 'profile' ? getCurrentProfile().avatar : avatar.src
        );
        image.alt = avatar.alt || getCurrentProfile().name;
        return image;
    }

    const initials = document.createElement('span');
    initials.className = `${initialsClass} ${avatar.className}`;
    initials.setAttribute('role', 'img');
    initials.setAttribute('aria-label', avatar.label);
    initials.textContent = avatar.initials;
    return initials;
}

const commentDataByElement = new WeakMap();
let commentNumber = 0;

function renderVideoComments(videoSrc) {
    if (!commentsContainer || !commentTemplate || !commentList) {
        console.error('Cannot render video comments: comment container, list, or template was not found.');
        return;
    }

    if (videoSrc === commentVideoSrc) return;

    commentVideoSrc = videoSrc;
    commentStorageKey = `toob:video-comments:${commentVideoSrc}`;
    videoComments = loadVideoComments();
    renderCurrentCommentList();
    startSharedVideoSync(videoSrc);
}

function initializeCommentControls(comment) {
    const reactionGroup = comment.querySelector('.reaction-group');
    const likeButton = reactionGroup && reactionGroup.querySelector('.btnlike');
    const heartbreakButton = reactionGroup && reactionGroup.querySelector('.btnunlike');
    const replyToggle = comment.querySelector('.reply-toggle');
    const replies = comment.querySelector('.replies-section');
    const repliesClose = comment.querySelector('.replies-close');
    const replyButton = comment.querySelector('.replymini');
    const replyForm = comment.querySelector('.reply-form');
    const replyInput = replyForm && replyForm.querySelector('textarea');
    const replyAvatar = comment.querySelector('.reply-avatar');
    const replyCancel = comment.querySelector('.reply-cancel');
    const emojiToggle = comment.querySelector('.reply-emoji-toggle');
    const emojiPicker = comment.querySelector('.reply-emoji-picker');
    const repliesToggle = replyToggle;
    const repliesList = comment.querySelector('.replies-list');
    const noReplies = comment.querySelector('.no-replies');

    if (!likeButton || !heartbreakButton || !replies || !repliesClose || !replyButton || !replyForm || !replyInput || !replyAvatar || !replyCancel || !emojiToggle || !emojiPicker || !repliesToggle || !repliesList || !noReplies) {
        console.error('Comment controls are missing required elements.', comment);
        return;
    }

    const commentData = commentDataByElement.get(comment);
    if (!commentData) {
        console.error('Comment data is missing for its controls.', comment);
        return;
    }

    likeButton.addEventListener('click', () => {
        const isLiked = likeButton.getAttribute('aria-pressed') === 'true';
        const previous = {
            liked: commentData.liked === true,
            heartbroken: commentData.heartbroken === true,
            likeCount: commentData.likeCount || 0,
            heartbreakCount: commentData.heartbreakCount || 0
        };
        if (!isLiked) {
            heartbreakButton.setAttribute('aria-pressed', 'false');
            heartbreakButton.setAttribute('aria-label', 'Dislike comment');
            commentData.heartbroken = false;
        }
        commentData.liked = !isLiked;
        commentData.likeCount = Math.max(0, previous.likeCount + Number(!isLiked) - Number(previous.liked));
        commentData.heartbreakCount = Math.max(
            0,
            previous.heartbreakCount - Number(previous.heartbroken && !isLiked)
        );
        updateCommentReactionButtons(comment);
        persistCommentReaction(comment, previous, commentData.liked ? 'like' : null);
    });

    heartbreakButton.addEventListener('click', () => {
        const isHeartbroken = heartbreakButton.getAttribute('aria-pressed') === 'true';
        const previous = {
            liked: commentData.liked === true,
            heartbroken: commentData.heartbroken === true,
            likeCount: commentData.likeCount || 0,
            heartbreakCount: commentData.heartbreakCount || 0
        };
        if (!isHeartbroken) {
            likeButton.setAttribute('aria-pressed', 'false');
            likeButton.setAttribute('aria-label', 'Like');
            commentData.liked = false;
        }
        commentData.heartbroken = !isHeartbroken;
        commentData.heartbreakCount = Math.max(
            0,
            previous.heartbreakCount + Number(!isHeartbroken) - Number(previous.heartbroken)
        );
        commentData.likeCount = Math.max(
            0,
            previous.likeCount - Number(previous.liked && !isHeartbroken)
        );
        updateCommentReactionButtons(comment);
        persistCommentReaction(comment, previous, commentData.heartbroken ? 'heartbreak' : null);
    });

    replyToggle.addEventListener('click', () => {
        const expanded = replyToggle.getAttribute('aria-expanded') === 'true';
        replyToggle.setAttribute('aria-expanded', String(!expanded));
        replies.hidden = expanded;
        comment.classList.toggle('replies-open', !expanded);
        if (!expanded) {
            repliesClose.focus();
        }
    });

    repliesClose.addEventListener('click', () => {
        replies.hidden = true;
        repliesToggle.setAttribute('aria-expanded', 'false');
        comment.classList.remove('replies-open');
        repliesToggle.focus();
    });

    const resizeReplyInput = () => {
        replyInput.style.height = 'auto';
        const bottomBorder = parseFloat(getComputedStyle(replyInput).borderBottomWidth) || 0;
        replyInput.style.height = `${replyInput.scrollHeight + bottomBorder}px`;
    };

    replyButton.addEventListener('click', () => {
        replyForm.hidden = false;
        replyButton.setAttribute('aria-expanded', 'true');
        replyInput.focus();
        resizeReplyInput();
    });

    replyCancel.addEventListener('click', () => {
        replyForm.reset();
        replyInput.setCustomValidity('');
        resizeReplyInput();
        replyForm.hidden = true;
        emojiPicker.hidden = true;
        emojiToggle.setAttribute('aria-expanded', 'false');
        replyButton.setAttribute('aria-expanded', 'false');
    });

    emojiToggle.addEventListener('click', () => {
        const expanded = emojiToggle.getAttribute('aria-expanded') === 'true';
        emojiToggle.setAttribute('aria-expanded', String(!expanded));
        emojiPicker.hidden = expanded;
    });

    emojiPicker.querySelectorAll('[data-emoji]').forEach(emojiButton => {
        emojiButton.addEventListener('click', () => {
            const start = replyInput.selectionStart;
            const end = replyInput.selectionEnd;
            replyInput.setRangeText(emojiButton.dataset.emoji, start, end, 'end');
            resizeReplyInput();
            replyInput.focus();
        });
    });

    replyInput.addEventListener('input', () => {
        replyInput.setCustomValidity('');
        resizeReplyInput();
    });

    replyForm.addEventListener('submit', async event => {
        event.preventDefault();
        const replyText = replyInput.value.trim();

        if (!replyText) {
            replyInput.setCustomValidity('Please enter a reply.');
            replyInput.reportValidity();
            return;
        }

        const submitButton = replyForm.querySelector('.reply-confirm');
        if (submitButton) submitButton.disabled = true;
        try {
            let replyData;
            if (isSharedCommentId(commentData.id)) {
                const profile = getCurrentProfile();
                const row = await window.toobSharedComments.insertComment({
                    videoSrc: commentVideoSrc,
                    parentId: commentData.id,
                    text: replyText,
                    profile
                });
                replyData = {
                    id: row.id,
                    username: row.author_name,
                    text: row.body,
                    avatar: {
                        src: row.avatar_src,
                        alt: `Profile picture for ${row.author_name}`
                    },
                    createdAt: row.created_at
                };
            } else {
                const profile = getCurrentProfile();
                replyData = {
                    username: profile.name,
                    text: replyText,
                    avatar: {
                        src: profile.avatar,
                        alt: profile.name
                    }
                };
                setCommentSyncStatus(
                    'Replies to preset comments stay on this browser; replies to shared comments sync publicly.'
                );
            }
            const activeCommentData = videoComments.find(
                item => item.id === commentData.id
            ) || commentData;
            if (!activeCommentData.replies.some(item => item.id === replyData.id)) {
                activeCommentData.replies.push(replyData);
            }
            const activeComment = Array.from(commentList.querySelectorAll('.comment'))
                .find(item => commentDataByElement.get(item) === activeCommentData) || comment;
            const activeRepliesList = activeComment.querySelector('.replies-list');
            if (
                activeRepliesList &&
                (!replyData.id ||
                    !activeRepliesList.querySelector(`[data-reply-id="${replyData.id}"]`))
            ) {
                activeRepliesList.append(createReplyElement(replyData));
            }
            const activeNoReplies = activeComment.querySelector('.no-replies');
            if (activeNoReplies) activeNoReplies.hidden = true;
            renderMobileCommentsCount();
            if (!isSharedCommentId(commentData.id)) saveVideoComments();
            const activeReplies = activeComment.querySelector('.replies-section');
            const activeRepliesClose = activeComment.querySelector('.replies-close');
            const activeRepliesToggle = activeComment.querySelector('.reply-toggle');
            if (activeReplies) activeReplies.hidden = false;
            activeComment.classList.add('replies-open');
            if (activeRepliesToggle) activeRepliesToggle.setAttribute('aria-expanded', 'true');
            if (activeRepliesClose) activeRepliesClose.focus();
            replyForm.reset();
            resizeReplyInput();
            replyForm.hidden = true;
            emojiPicker.hidden = true;
            emojiToggle.setAttribute('aria-expanded', 'false');
            replyButton.setAttribute('aria-expanded', 'false');
        } catch (error) {
            console.error('Could not post the reply.', error);
            setCommentSyncStatus('Could not post your reply. Please try again.');
        } finally {
            if (submitButton) submitButton.disabled = false;
        }
    });
}

function createReplyElement(replyData) {
    const reply = document.createElement('div');
    reply.className = 'reply-item';
    if (replyData.id) reply.dataset.replyId = replyData.id;
    reply.append(
        createAvatar(
            replyData.avatar,
            'reply-item-avatar',
            'reply-item-avatar reply-avatar-initial'
        )
    );

    const text = document.createElement('p');
    if (replyData.username) {
        const username = document.createElement('strong');
        username.textContent = replyData.username;
        text.append(username, document.createTextNode(` ${replyData.text}`));
    } else {
        text.textContent = replyData.text;
    }
    reply.append(text);
    return reply;
}

function createComment(commentData) {
    const fragment = commentTemplate.content.cloneNode(true);
    const comment = fragment.querySelector('.comment');
    const number = ++commentNumber;
    const replyFormId = `reply-form-${number}`;
    const replyTextId = `reply-text-${number}`;
    const emojiPickerId = `reply-emoji-picker-${number}`;
    const repliesId = `comment-replies-${number}`;

    comment.classList.toggle('is-own-comment', commentData.isOwn === true);
    if (commentData.id) comment.dataset.commentId = commentData.id;
    const avatarContainer = comment.querySelector('.coomment');
    const commentBody = comment.querySelector('.cumment');
    const nameElement = comment.querySelector('.name');
    if (commentData.isOwn) {
        commentBody.insertBefore(avatarContainer, nameElement);
    }
    avatarContainer.append(
        createAvatar(commentData.avatar, '', 'comment-avatar-initial')
    );
    nameElement.textContent = commentData.username;
    if (commentData.pinned === true) {
        comment.classList.add('is-pinned-comment');
        const pinBadge = document.createElement('span');
        pinBadge.className = 'pinned-comment-badge';
        const pinIcon = document.createElement('i');
        pinIcon.className = 'fa-solid fa-thumbtack';
        pinIcon.setAttribute('aria-hidden', 'true');
        pinBadge.append(pinIcon, document.createTextNode(' Pinned'));
        nameElement.append(' ', pinBadge);
    }
    comment.querySelector('.comment-text').textContent = commentData.text;

    const replyButton = comment.querySelector('.replymini');
    replyButton.setAttribute('aria-controls', replyFormId);
    comment.querySelector('.reply-form').id = replyFormId;
    comment.querySelector('.reply-form textarea').id = replyTextId;

    const emojiPicker = comment.querySelector('.reply-emoji-picker');
    emojiPicker.id = emojiPickerId;
    comment.querySelector('.reply-emoji-toggle').setAttribute(
        'aria-controls',
        emojiPickerId
    );

    const repliesToggle = comment.querySelector('.reply-toggle');
    repliesToggle.setAttribute('aria-controls', repliesId);
    comment.querySelector('.replies-section').id = repliesId;

    const repliesList = comment.querySelector('.replies-list');
    const noReplies = comment.querySelector('.no-replies');
    noReplies.hidden = commentData.replies.length > 0;

    commentDataByElement.set(comment, commentData);
    updateCommentReactionButtons(comment);

    commentData.replies.forEach(replyData => {
        repliesList.append(createReplyElement(replyData));
    });

    initializeCommentControls(comment);
    return comment;
}

if (!commentsContainer || !commentTemplate || !commentList) {
    console.error('Comment container, list, or template was not found.');
} else {
    videoComments.forEach(commentData => {
        commentList.append(createComment(commentData));
    });
    renderMobileCommentsCount();
    startSharedVideoSync(commentVideoSrc);

    mainVideo.addEventListener('videochange', event => {
        const videoSrc = event.detail && event.detail.src;
        if (typeof videoSrc !== 'string' || !videoSrc) {
            console.error('Cannot switch video comments: selected video source is missing.');
            return;
        }
        renderVideoComments(videoSrc);
    });
}

if (!commentsContainer || !commentTemplate || !commentForm) {
    console.error('Comment composer, container, or template was not found.');
} else {
    const commentInput = commentForm.querySelector('textarea');
    const commentAvatar = commentForm.querySelector('.reply-avatar');
    const emojiToggle = commentForm.querySelector('.reply-emoji-toggle');
    const emojiPicker = commentForm.querySelector('.reply-emoji-picker');

    if (!commentInput || !commentAvatar || !emojiToggle || !emojiPicker) {
        console.error('Comment composer controls are missing required elements.');
    } else {
        const resizeCommentInput = () => {
            commentInput.style.height = 'auto';
            const bottomBorder = parseFloat(getComputedStyle(commentInput).borderBottomWidth) || 0;
            commentInput.style.height = `${commentInput.scrollHeight + bottomBorder}px`;
        };

        commentInput.addEventListener('input', () => {
            commentInput.setCustomValidity('');
            resizeCommentInput();
        });

        emojiToggle.addEventListener('click', () => {
            const expanded = emojiToggle.getAttribute('aria-expanded') === 'true';
            emojiToggle.setAttribute('aria-expanded', String(!expanded));
            emojiPicker.hidden = expanded;
        });

        emojiPicker.querySelectorAll('[data-emoji]').forEach(emojiButton => {
            emojiButton.addEventListener('click', () => {
                const start = commentInput.selectionStart;
                const end = commentInput.selectionEnd;
                commentInput.setRangeText(emojiButton.dataset.emoji, start, end, 'end');
                resizeCommentInput();
                commentInput.focus();
            });
        });

        commentForm.addEventListener('submit', async event => {
            event.preventDefault();
            const text = commentInput.value.trim();

            if (!text) {
                commentInput.setCustomValidity('Please enter a comment.');
                commentInput.reportValidity();
                return;
            }

            const submitButton = commentForm.querySelector('[type="submit"]');
            if (submitButton) submitButton.disabled = true;
            try {
                let commentData;
                const profile = getCurrentProfile();
                if (window.toobSharedComments) {
                    const row = await window.toobSharedComments.insertComment({
                        videoSrc: commentVideoSrc,
                        text,
                        profile
                    });
                    commentData = {
                        id: row.id,
                        username: row.author_name,
                        text: row.body,
                        isOwn: true,
                        avatar: {
                            src: row.avatar_src,
                            alt: `Profile picture for ${row.author_name}`
                        },
                        replies: [],
                        createdAt: row.created_at,
                        likeCount: 0,
                        heartbreakCount: 0,
                        liked: false,
                        heartbroken: false
                    };
                } else {
                    commentData = {
                        username: profile.name,
                        text,
                        isOwn: true,
                        avatar: { src: 'profile', alt: profile.name },
                        replies: []
                    };
                    setCommentSyncStatus(
                        'Shared comments are unavailable; this comment is saved only in this browser.'
                    );
                }

                if (!videoComments.some(existing => existing.id === commentData.id)) {
                    const comment = createComment(commentData);
                    const pinnedIndex = videoComments.findIndex(
                        existingComment => existingComment.pinned === true
                    );
                    const insertionIndex = pinnedIndex === -1 ? 0 : pinnedIndex + 1;
                    commentList.insertBefore(
                        comment,
                        commentList.children[insertionIndex] || null
                    );
                    videoComments.splice(insertionIndex, 0, commentData);
                }
                renderMobileCommentsCount();
                if (!isSharedCommentId(commentData.id)) saveVideoComments();
                commentForm.reset();
                commentInput.setCustomValidity('');
                resizeCommentInput();
                emojiPicker.hidden = true;
                emojiToggle.setAttribute('aria-expanded', 'false');
                commentInput.focus();
            } catch (error) {
                console.error('Could not post the comment.', error);
                setCommentSyncStatus('Could not post your comment. Please try again.');
            } finally {
                if (submitButton) submitButton.disabled = false;
            }
        });
    }
}

window.addEventListener('toob-profile-updated', event => {
    const profile = event.detail;
    if (!profile || typeof profile.name !== 'string' || typeof profile.avatar !== 'string') return;

    videoComments.forEach(commentData => {
        if (commentData.isOwn === true || commentData.username === '@you') {
            commentData.isOwn = true;
            commentData.username = profile.name;
            commentData.avatar = { src: 'profile', alt: profile.name };
        }
    });

    if (commentsContainer) {
        commentsContainer.querySelectorAll('.comment.is-own-comment').forEach(comment => {
            const commentData = commentDataByElement.get(comment);
            if (!commentData) return;
            commentData.username = profile.name;
            commentData.avatar = { src: 'profile', alt: profile.name };
            const name = comment.querySelector('.name');
            const avatarContainer = comment.querySelector('.coomment');
            if (name) name.textContent = profile.name;
            if (avatarContainer) {
                avatarContainer.replaceChildren(
                    createAvatar(commentData.avatar, '', 'comment-avatar-initial')
                );
            }
        });
    }

    saveVideoComments();
});

function shortViews(count) {
    if (count >= 1e9) return `${Math.floor(count / 1e9)}B`;
    if (count >= 1e6) return `${Math.floor(count / 1e6)}M`;
    if (count >= 1e3) return `${Math.floor(count / 1e3)}K`;
    return String(count);
}

const header = document.querySelector('.header');

if (header) {
    const updateHeader = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 100);
    };

    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
}

        window.openmenu = openmenu;
        window.closemenu = closemenu;
    })();
}

(() => {
const searchInput = document.querySelector('.searchbar input');
const searchButton = document.querySelector('.searchbar .searchbtn');
const searchBar = searchInput && searchInput.closest('.searchbar');
const currentSearch = new URLSearchParams(window.location.search).get('q') || '';

if (searchInput) {
    searchInput.value = currentSearch;
}

function openSearchResults() {
    if (!searchInput) return;

    const query = searchInput.value.trim();
    const resultsUrl = new URL('aproject(4).html', window.location.href);
    if (query) {
        resultsUrl.searchParams.set('q', query);
    } else {
        resultsUrl.searchParams.delete('q');
    }
    window.location.href = resultsUrl.href;
}

if (searchInput && searchButton && searchBar) {
    const mobileSearchMedia = window.matchMedia('(max-width: 640px)');

    function updateMobileSearchState() {
        const expanded = mobileSearchMedia.matches && searchBar.classList.contains('is-expanded');
        searchButton.setAttribute('aria-expanded', String(expanded));
        searchButton.setAttribute(
            'aria-label',
            mobileSearchMedia.matches && !expanded ? 'Open search' : 'Search'
        );
    }

    function setMobileSearchExpanded(expanded, focusInput) {
        searchBar.classList.toggle('is-expanded', expanded);
        updateMobileSearchState();
        if (focusInput) {
            searchInput.focus({ preventScroll: true });
        }
    }

    searchInput.setAttribute('aria-label', 'Search');
    updateMobileSearchState();
    mobileSearchMedia.addEventListener('change', () => {
        setMobileSearchExpanded(false, false);
    });

    searchButton.addEventListener('click', event => {
        if (mobileSearchMedia.matches && !searchBar.classList.contains('is-expanded')) {
            event.preventDefault();
            setMobileSearchExpanded(true, true);
            return;
        }
        openSearchResults();
    });
    searchInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            event.preventDefault();
            openSearchResults();
        }
    });
    searchBar.addEventListener('keydown', event => {
        if (
            event.key === 'Escape' &&
            mobileSearchMedia.matches &&
            searchBar.classList.contains('is-expanded')
        ) {
            event.preventDefault();
            setMobileSearchExpanded(false, false);
            searchButton.focus({ preventScroll: true });
        }
    });
    document.addEventListener('pointerdown', event => {
        if (
            mobileSearchMedia.matches &&
            searchBar.classList.contains('is-expanded') &&
            !searchBar.contains(event.target)
        ) {
            setMobileSearchExpanded(false, false);
        }
    });
}

const resultsGrid = document.querySelector(
    '.header-only-page:not(.watched-videos-page):not(.liked-videos-page):not(.saved-videos-page) .maincontent'
);
if (resultsGrid) {
    const searchTerms = currentSearch
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);
    const cards = [...resultsGrid.querySelectorAll('.video-card')];
    let matchCount = 0;

    cards.forEach(card => {
        const searchableText = [
            card.dataset.searchTitle || '',
            card.dataset.searchTags || ''
        ].join(' ').toLowerCase();
        const matches = searchTerms.every(term => searchableText.includes(term));
        card.hidden = !matches;
        if (matches) matchCount++;
    });

    const emptyState = document.createElement('p');
    emptyState.className = 'search-empty-state';
    emptyState.setAttribute('role', 'status');
    emptyState.textContent = 'No videos match your search.';
    emptyState.hidden = matchCount > 0;
    resultsGrid.append(emptyState);
}

})();
