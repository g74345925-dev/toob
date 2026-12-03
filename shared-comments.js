(() => {
    const config = window.TOOB_SUPABASE_CONFIG;
    if (!config || typeof config.url !== 'string' || typeof config.anonKey !== 'string') {
        throw new Error('Supabase browser configuration is missing.');
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
        throw new Error('The Supabase JavaScript client did not load.');
    }

    const client = window.supabase.createClient(config.url, config.anonKey, {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: false
        }
    });

    let guestSessionPromise;

    async function getGuestUser() {
        if (!guestSessionPromise) {
            guestSessionPromise = (async () => {
                const { data: sessionData, error: sessionError } =
                    await client.auth.getSession();
                if (sessionError) throw sessionError;
                if (sessionData.session) return sessionData.session.user;

                const { data, error } = await client.auth.signInAnonymously();
                if (error) throw error;
                if (!data.user) throw new Error('Supabase did not return a guest identity.');
                return data.user;
            })().catch(error => {
                guestSessionPromise = null;
                throw error;
            });
        }
        return guestSessionPromise;
    }

    async function loadVideo(videoSrc) {
        const user = await getGuestUser();
        const { data: comments, error: commentsError } = await client
            .from('toob_comments')
            .select('id, video_src, parent_id, author_id, author_name, body, avatar_src, created_at')
            .eq('video_src', videoSrc)
            .order('created_at', { ascending: false });
        if (commentsError) throw commentsError;

        const topLevelIds = comments
            .filter(comment => comment.parent_id === null)
            .map(comment => comment.id);
        const commentReactionsPromise = topLevelIds.length
            ? client
                .from('toob_comment_reactions')
                .select('comment_id, actor_id, reaction')
                .in('comment_id', topLevelIds)
            : Promise.resolve({ data: [], error: null });
        const [commentReactionsResult, videoReactionsResult] = await Promise.all([
            commentReactionsPromise,
            client
                .from('toob_video_reactions')
                .select('actor_id, reaction')
                .eq('video_src', videoSrc)
        ]);
        if (commentReactionsResult.error) throw commentReactionsResult.error;
        if (videoReactionsResult.error) throw videoReactionsResult.error;

        return {
            userId: user.id,
            comments,
            commentReactions: commentReactionsResult.data,
            videoReactions: videoReactionsResult.data
        };
    }

    async function insertComment({ videoSrc, parentId = null, text, profile }) {
        const user = await getGuestUser();
        const authorName = typeof profile.name === 'string' ? profile.name.trim() : '';
        const avatarSrc = typeof profile.avatar === 'string' && profile.avatar
            ? profile.avatar
            : 'images/teto.png';
        const { data, error } = await client
            .from('toob_comments')
            .insert({
                video_src: videoSrc,
                parent_id: parentId,
                author_id: user.id,
                author_name: authorName,
                body: text,
                avatar_src: avatarSrc
            })
            .select('id, video_src, parent_id, author_id, author_name, body, avatar_src, created_at')
            .single();
        if (error) throw error;
        return data;
    }

    async function setCommentReaction(commentId, reaction) {
        const user = await getGuestUser();
        const query = client
            .from('toob_comment_reactions')
            .delete()
            .eq('comment_id', commentId)
            .eq('actor_id', user.id);
        if (!reaction) {
            const { error } = await query;
            if (error) throw error;
            return;
        }

        const { error } = await client
            .from('toob_comment_reactions')
            .upsert(
                { comment_id: commentId, actor_id: user.id, reaction },
                { onConflict: 'comment_id,actor_id' }
            );
        if (error) throw error;
    }

    async function setVideoReaction(videoSrc, reaction) {
        const user = await getGuestUser();
        const query = client
            .from('toob_video_reactions')
            .delete()
            .eq('video_src', videoSrc)
            .eq('actor_id', user.id);
        if (!reaction) {
            const { error } = await query;
            if (error) throw error;
            return;
        }

        const { error } = await client
            .from('toob_video_reactions')
            .upsert(
                { video_src: videoSrc, actor_id: user.id, reaction },
                { onConflict: 'video_src,actor_id' }
            );
        if (error) throw error;
    }

    function subscribe(videoSrc, onChange, onStatus) {
        const channel = client
            .channel(`toob-public-${Math.random().toString(36).slice(2)}`)
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'toob_comments' },
                payload => {
                    const row = payload.new && Object.keys(payload.new).length
                        ? payload.new
                        : payload.old;
                    if (row && row.video_src === videoSrc) onChange();
                }
            )
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'toob_comment_reactions' },
                () => onChange()
            )
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'toob_video_reactions' },
                payload => {
                    const row = payload.new && Object.keys(payload.new).length
                        ? payload.new
                        : payload.old;
                    if (row && row.video_src === videoSrc) onChange();
                }
            )
            .subscribe(status => {
                if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
                    onStatus(new Error(`Supabase realtime subscription status: ${status}.`));
                }
            });

        return () => {
            client.removeChannel(channel).catch(error => {
                console.error('Could not close the shared comment subscription.', error);
            });
        };
    }

    window.toobSharedComments = {
        ready: getGuestUser,
        loadVideo,
        insertComment,
        setCommentReaction,
        setVideoReaction,
        subscribe
    };
})();
