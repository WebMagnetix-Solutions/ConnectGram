import { Fragment, createRef, useEffect, useRef, useState } from "react";
import { addViews, deletePost, getFollowingPost, likeOrDislike, saveOrUnSave } from "../../Utils/api/post";
import { getMyData } from "../../Auth";
import Comments from "../Comments/Comments";
import { useNavigate } from "react-router";
import { copyToClipboard } from "../../Utils/Helper/Helper";
import Stories from "../Stories/Stories";
import ViewStory from "../Modal/ViewStory";
import { getStories } from "../../Utils/api/story";
import ShareTo from "../Modal/ShareTo";
import CreateMention from "../CreateMention";

const FeedSkeleton = () => {
    return (
        <div className="w-full max-w-117.5 mx-auto flex flex-col gap-6">
            <section aria-label="Loading stories" className="w-full bg-[#161B24] border border-[#222B3A] rounded-2xl p-3.5 animate-pulse">
                <div className="flex items-center justify-between px-1 mb-2.5">
                    <div className="w-12 h-3 rounded bg-[#1B2330]" />
                    <div className="w-14 h-3 rounded bg-[#1B2330]" />
                </div>
                <div className="flex items-start gap-3 overflow-hidden pb-1">
                    {[0, 1, 2, 3, 4].map((slot) => (
                        <div key={slot} className="flex flex-col items-center gap-1.5 w-16 shrink-0">
                            <div className="w-15 h-15 rounded-full bg-[#1B2330] border border-[#222B3A]" />
                            <div className="w-12 h-2.5 rounded bg-[#1B2330]" />
                        </div>
                    ))}
                </div>
            </section>

            {[0, 1].map((slot) => (
                <article key={slot} className="w-full bg-[#161B24] border border-[#222B3A] rounded-2xl overflow-hidden animate-pulse">
                    <div className="flex items-center justify-between px-4 py-3.5">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#1B2330]" />
                            <div className="space-y-1.5">
                                <div className="w-28 h-3.5 rounded bg-[#1B2330]" />
                                <div className="w-20 h-2.5 rounded bg-[#1B2330]" />
                            </div>
                        </div>
                        <div className="w-8 h-8 rounded-xl bg-[#1B2330]" />
                    </div>

                    <div className="px-3">
                        <div className="bg-[#11151C] border border-[#222B3A] rounded-xl aspect-square w-full" />
                    </div>

                    <div className="p-4 space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-16 h-8 rounded-xl bg-[#1B2330]" />
                                <div className="w-16 h-8 rounded-xl bg-[#1B2330]" />
                                <div className="w-8 h-8 rounded-xl bg-[#1B2330]" />
                            </div>
                            <div className="w-8 h-8 rounded-xl bg-[#1B2330]" />
                        </div>

                        <div className="space-y-2">
                            <div className="w-4/5 h-3 rounded bg-[#1B2330]" />
                            <div className="w-3/5 h-3 rounded bg-[#1B2330]" />
                        </div>

                        <div className="w-full h-9 rounded-xl bg-[#11151C] border border-[#222B3A]" />
                    </div>
                </article>
            ))}
        </div>
    );
};

const Feed = () => {
    const [posts, setPosts] = useState([]);
    const userInfo = getMyData();
    const [menuOptions, setMenuOptions] = useState("");
    const [showComment, setShowComment] = useState("");
    const [selectedStory, setSelectedStory] = useState({});
    const [stories, setStories] = useState([]);
    const navigate = useNavigate();
    const [shareTo, setShareTo] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const videoRefs = useRef([]);
    const [currentPlaying, setCurrentPlaying] = useState(-1);
    const [likeBurstId, setLikeBurstId] = useState("");
    const [copiedPostId, setCopiedPostId] = useState("");
    const [deletingPostId, setDeletingPostId] = useState("");
    const [mutedVideos, setMutedVideos] = useState({});

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [postRes, storyRes] = await Promise.all([
                    getFollowingPost(userInfo._id),
                    getStories(userInfo._id),
                ]);

                if (storyRes?.result) {
                    const storyList = [...storyRes.result];
                    const ownStoryIndex = storyList.findIndex(
                        (item) => item.posted_by === userInfo._id
                    );
                    if (ownStoryIndex > -1) {
                        const [ownStory] = storyList.splice(ownStoryIndex, 1);
                        storyList.unshift(ownStory);
                    }
                    setStories(storyList);
                }

                if (postRes?.result) {
                    videoRefs.current = postRes.result.map(() => createRef());
                    setPosts(postRes.result);
                }
            } catch {
                setPosts([]);
            } finally {
                setIsLoading(false);
            }
        };

        if (userInfo?._id) {
            fetchData();
        }
    }, [userInfo?._id]);

    const toggleMenu = (id) => {
        setMenuOptions((prev) => (prev === id ? "" : id));
    };

    const updateLike = async (postId, userId) => {
        const response = await likeOrDislike(postId, userId);
        if (response?.likes) {
            setPosts((prev) =>
                prev.map((item) =>
                    item._id === postId ? { ...item, likes: response.likes } : item
                )
            );
        }
    };

    const handleDoubleTapLike = async (post) => {
        setLikeBurstId(post._id);
        setTimeout(() => setLikeBurstId(""), 650);

        if (!post.likes?.includes(userInfo._id)) {
            await updateLike(post._id, userInfo._id);
        }
    };

    const updateSave = async (postId, userId) => {
        const response = await saveOrUnSave(postId, userId);
        if (response?.saved) {
            setPosts((prev) =>
                prev.map((item) =>
                    item._id === postId ? { ...item, saved: response.saved } : item
                )
            );
        }
    };

    const handleCopyLink = (postId) => {
        copyToClipboard(`${window.location.origin}/post?view=${postId}`);
        setCopiedPostId(postId);
        setTimeout(() => {
            setCopiedPostId("");
            setMenuOptions("");
        }, 700);
    };

    const removePost = async (postId, url, type) => {
        if (deletingPostId) return;
        setDeletingPostId(postId);
        try {
            const response = await deletePost(postId, url, type);
            if (response) {
                setPosts((prev) => prev.filter((item) => item._id !== postId));
                setMenuOptions("");
            }
        } finally {
            setDeletingPostId("");
        }
    };

    const toggleVideo = (playIndex) => {
        const targetVideo = videoRefs.current?.[playIndex]?.current;
        if (!targetVideo) return;

        if (targetVideo.paused) {
            targetVideo.play();
            setCurrentPlaying(playIndex);
            videoRefs.current.forEach((item, index) => {
                if (index !== playIndex && item?.current) {
                    item.current.pause();
                }
            });
        } else {
            targetVideo.pause();
            setCurrentPlaying(-1);
        }
    };

    const toggleMute = (e, postId, playIndex) => {
        e.stopPropagation();
        const targetVideo = videoRefs.current?.[playIndex]?.current;
        if (!targetVideo) return;
        const nextMuted = !targetVideo.muted;
        targetVideo.muted = nextMuted;
        setMutedVideos((prev) => ({ ...prev, [postId]: nextMuted }));
    };

    const handleVideoClick = async (item, index) => {
        toggleVideo(index);
        if (!item.views?.includes(userInfo._id)) {
            const resData = await addViews(item._id, userInfo._id);
            if (resData?.result) {
                setPosts((prev) =>
                    prev.map((post) =>
                        post._id === item._id && !post.views?.includes(userInfo._id)
                            ? { ...post, views: resData.result }
                            : post
                    )
                );
            }
        }
    };

    if (isLoading) {
        return <FeedSkeleton />;
    }

    return (
        <Fragment>
            {shareTo && (
                <ShareTo shareTo={shareTo} setShareTo={setShareTo} userInfo={userInfo} />
            )}
            {userInfo?._id && (
                <ViewStory selectedStory={selectedStory} setStories={setStories} setSelectedStory={setSelectedStory} />
            )}

            <div className="w-full max-w-117.5 mx-auto flex flex-col gap-6">
                <section aria-label="Stories" className="w-full bg-[#161B24] border border-[#222B3A] rounded-2xl p-3.5 shadow-sm">
                    <div className="flex items-center justify-between px-1 mb-2.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#69788C]">
                            Stories
                        </span>
                        <span className="text-[11px] text-[#7B8B9E]">
                            {stories.length} active
                        </span>
                    </div>
                    <Stories userInfo={userInfo} stories={stories} setStories={setStories} setSelectedStory={setSelectedStory} />
                </section>

                {posts.length === 0 && (
                    <div className="bg-[#161B24] border border-[#222B3A] rounded-2xl p-12 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-[#1B2330] border border-[#2A3548] flex items-center justify-center mx-auto mb-3.5 text-[#B3D1F4]">
                            <i className="far fa-compass text-lg" />
                        </div>
                        <p className="text-sm font-semibold text-[#F1F5FA]">
                            Your feed is quiet
                        </p>
                        <p className="text-xs text-[#8E9EB3] mt-1 mb-5 max-w-xs mx-auto leading-relaxed">
                            Follow creators or share your first post to start seeing updates here.
                        </p>
                        <button type="button" onClick={() => navigate("/search")} className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] transition-colors cursor-pointer">
                            Explore accounts
                        </button>
                    </div>
                )}

                {posts.map((item, index) => {
                    const author = item.user?.[0] || {};
                    const isLiked = item.likes?.includes(userInfo._id);
                    const isSaved = item.saved?.includes(userInfo._id);
                    const isOwnPost = userInfo._id === author._id;
                    const isMuted = Boolean(mutedVideos[item._id]);

                    return (
                        <article key={item._id} className="w-full bg-[#161B24] border border-[#222B3A] hover:border-[#2C374A] transition-colors rounded-2xl overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3.5">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div onClick={() => navigate(`/user?username=${author.username}`)} className="p-0.5 rounded-full border border-[#A5C8F2]/35 cursor-pointer shrink-0">
                                        <img src={author.pic} alt={author.username} className="w-9 h-9 rounded-full object-cover" />
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <button type="button" onClick={() => navigate(`/user?username=${author.username}`)} className="text-sm font-semibold text-[#F1F5FA] hover:text-[#B8D4F5] flex items-center gap-1 truncate cursor-pointer text-left transition-colors">
                                                <span className="truncate">
                                                    {author.username}
                                                </span>
                                                {author.verified && (
                                                    <img className="w-3.5 h-3.5 shrink-0" src={import.meta.env.VITE_VERIFY} alt="Verified" />
                                                )}
                                            </button>
                                        </div>
                                        {item.location ? (
                                            <span className="text-[11px] text-[#7B8B9E] flex items-center gap-1 truncate">
                                                <i className="fa fa-location-dot text-[9px] text-[#69788C]" />
                                                <span className="truncate">
                                                    {item.location}
                                                </span>
                                            </span>
                                        ) : (
                                            <span className="text-[11px] text-[#69788C] truncate">
                                                @{author.username}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="relative">
                                    <button type="button" onClick={() => toggleMenu(item._id)} aria-label="Post options" className="w-8 h-8 flex items-center justify-center rounded-xl text-[#8E9EB3] hover:text-[#F1F5FA] hover:bg-[#1B2330] transition-colors cursor-pointer">
                                        <i className="fa fa-ellipsis text-sm" />
                                    </button>

                                    {menuOptions === item._id && (
                                        <div className="absolute right-0 top-9 z-30 w-44 bg-[#11151C] border border-[#222B3A] rounded-xl py-1.5 shadow-2xl text-xs">
                                            <button type="button" onClick={() => handleCopyLink(item._id)} className="w-full px-3.5 py-2 text-left text-[#E4ECF5] hover:bg-[#1B2330] hover:text-[#F1F5FA] flex items-center gap-2.5 transition-colors cursor-pointer">
                                                <i className={`fa ${copiedPostId === item._id ? "fa-check text-[#B3D1F4]" : "fa-copy text-[#7B8B9E]"} w-3.5`} />
                                                {copiedPostId === item._id ? "Link copied" : "Copy link"}
                                            </button>
                                            <button type="button" onClick={() => { setMenuOptions(""); navigate(`/post?view=${item._id}`); }} className="w-full px-3.5 py-2 text-left text-[#E4ECF5] hover:bg-[#1B2330] hover:text-[#F1F5FA] flex items-center gap-2.5 transition-colors cursor-pointer">
                                                <i className="fa fa-arrow-up-right-from-square w-3.5 text-[#7B8B9E]" />
                                                Open post
                                            </button>
                                            {isOwnPost && (
                                                <button type="button" disabled={deletingPostId === item._id} onClick={() => removePost(item._id, item.url, item.type)} className="w-full px-3.5 py-2 text-left text-red-400 hover:bg-[#1B2330] hover:text-red-300 disabled:opacity-50 flex items-center gap-2.5 transition-colors cursor-pointer border-t border-[#222B3A] mt-1 pt-2">
                                                    <i className="fa fa-trash w-3.5" />
                                                    {deletingPostId === item._id ? "Deleting..." : "Delete post"}
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="px-3">
                                <div onDoubleClick={() => handleDoubleTapLike(item)} className="relative bg-[#11151C] border border-[#222B3A] rounded-xl aspect-square w-full flex items-center justify-center overflow-hidden select-none">
                                    {item.type === "image" && (
                                        <img src={item.url} alt={item.caption || "Post media"} className="w-full h-full object-contain cursor-pointer" />
                                    )}

                                    {item.type === "video" && (
                                        <div className="relative w-full h-full flex items-center justify-center">
                                            <video onClick={() => handleVideoClick(item, index)} ref={videoRefs.current?.[index]} src={item.url} playsInline loop className="w-full h-full object-contain cursor-pointer" />
                                            {currentPlaying !== index && (
                                                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
                                                    <div className="w-12 h-12 rounded-full bg-[#11151C]/90 border border-[#A5C8F2]/30 flex items-center justify-center text-[#F1F5FA]">
                                                        <i className="fa fa-play text-sm ml-0.5" />
                                                    </div>
                                                </div>
                                            )}
                                            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                                                <span className="px-2.5 py-1 rounded-lg bg-[#11151C]/85 border border-[#222B3A] text-[11px] font-medium text-[#E4ECF5]">
                                                    {(item.views?.length || 0).toLocaleString()} views
                                                </span>
                                                <button type="button" onClick={(e) => toggleMute(e, item._id, index)} aria-label={isMuted ? "Unmute video" : "Mute video"} className="pointer-events-auto w-8 h-8 rounded-lg bg-[#11151C]/85 border border-[#222B3A] text-[#E4ECF5] hover:text-[#F1F5FA] flex items-center justify-center transition-colors cursor-pointer">
                                                    <i className={`fa ${isMuted ? "fa-volume-xmark" : "fa-volume-high"} text-xs`} />
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {likeBurstId === item._id && (
                                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                            <i className="fas fa-heart text-[#F1F5FA]/90 text-5xl animate-ping" />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <button type="button" onClick={() => updateLike(item._id, userInfo._id)} aria-label={isLiked ? "Unlike" : "Like"} className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${isLiked ? "bg-red-500/10 border-red-500/25 text-red-400" : "bg-[#11151C] border-[#222B3A] text-[#B8C5D6] hover:text-[#F1F5FA] hover:border-[#2C374A]"}`}>
                                            <i className={`${isLiked ? "fas" : "far"} fa-heart text-sm`} />
                                            <span>
                                                {(item.likes?.length || 0).toLocaleString()}
                                            </span>
                                        </button>

                                        <button type="button" onClick={() => setShowComment(item._id)} aria-label="Comment" className="px-3 py-1.5 rounded-xl bg-[#11151C] border border-[#222B3A] text-xs font-medium text-[#B8C5D6] hover:text-[#F1F5FA] hover:border-[#2C374A] flex items-center gap-1.5 transition-colors cursor-pointer">
                                            <i className="far fa-comment text-sm" />
                                            <span>
                                                {(item.comments?.length || 0).toLocaleString()}
                                            </span>
                                        </button>

                                        <button type="button" onClick={() => setShareTo(item._id)} aria-label="Share" className="w-8 h-8 rounded-xl bg-[#11151C] border border-[#222B3A] text-[#B8C5D6] hover:text-[#F1F5FA] hover:border-[#2C374A] flex items-center justify-center transition-colors cursor-pointer">
                                            <i className="far fa-paper-plane text-xs" />
                                        </button>
                                    </div>

                                    <button type="button" onClick={() => updateSave(item._id, userInfo._id)} aria-label={isSaved ? "Unsave" : "Save"} className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${isSaved ? "bg-[#1B2330] border-[#A5C8F2]/30 text-[#B8D4F5]" : "bg-[#11151C] border-[#222B3A] text-[#B8C5D6] hover:text-[#F1F5FA] hover:border-[#2C374A]"}`}>
                                        <i className={`${isSaved ? "fas" : "far"} fa-bookmark text-xs`} />
                                    </button>
                                </div>

                                {(item.caption || item.tags?.length > 0) && (
                                    <div className="text-xs leading-relaxed text-[#B8C5D6] break-words">
                                        <span onClick={() => navigate(`/user?username=${author.username}`)} className="font-semibold text-[#F1F5FA] mr-1.5 cursor-pointer hover:underline">
                                            {author.username}
                                        </span>
                                        {item.caption && (
                                            <CreateMention text={item.caption} />
                                        )}
                                        {item.tags?.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 mt-2">
                                                {item.tags.map((tagItem) => (
                                                    <span key={tagItem} className="px-2 py-0.5 rounded-md bg-[#11151C] border border-[#222B3A] text-[11px] font-medium text-[#B3D1F4]">
                                                        {tagItem}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                <button type="button" onClick={() => setShowComment(item._id)} className="w-full px-3 py-2 rounded-xl bg-[#11151C] border border-[#222B3A] hover:border-[#2C374A] text-left text-xs text-[#69788C] hover:text-[#8E9EB3] flex items-center justify-between transition-colors cursor-pointer">
                                    <span>
                                        {item.comments?.length > 0 ? `View all ${item.comments.length} comments` : "Write a comment..."}
                                    </span>
                                    <i className="fa fa-chevron-right text-[10px]" />
                                </button>
                            </div>
                        </article>
                    );
                })}
            </div>

            <Comments posts={posts} setPosts={setPosts} post={showComment} setShowComment={setShowComment} />
        </Fragment>
    );
};

export default Feed;