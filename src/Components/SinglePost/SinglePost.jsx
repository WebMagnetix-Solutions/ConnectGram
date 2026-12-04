import { Fragment, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { addViews, deletePost, getSinglePost, likeOrDislike, saveOrUnSave } from "../../Utils/api/post";
import { getMyData } from "../../Auth";
import Comments from "../Comments/Comments";
import { copyToClipboard } from "../../Utils/Helper/Helper";
import ShareTo from "../Modal/ShareTo";
import CreateMention from "../CreateMention";

const SinglePostSkeleton = () => {
    return (
        <div className="w-full max-w-117.5 mx-auto flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <div className="w-16 h-7 rounded-xl bg-[#161B24] border border-[#222B3A] animate-pulse" />
                <div className="w-10 h-3 rounded bg-[#161B24] animate-pulse" />
            </div>

            <div className="w-full bg-[#161B24] border border-[#222B3A] rounded-2xl overflow-hidden animate-pulse">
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
            </div>
        </div>
    );
};

const SinglePost = () => {
    const location = useLocation();
    const view = new URLSearchParams(location.search).get("view");
    const navigate = useNavigate();

    const [singlePost, setSinglePost] = useState(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [showComment, setShowComment] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [shareTo, setShareTo] = useState("");
    const [likeBurst, setLikeBurst] = useState(false);
    const [copiedLink, setCopiedLink] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const userInfo = getMyData();
    const videoRef = useRef(null);

    useEffect(() => {
        if (!view) {
            navigate("/", { replace: true });
            return;
        }

        const fetchData = async () => {
            setIsLoading(true);
            setErrorMessage("");
            try {
                const response = await getSinglePost(view);
                if (response?.result?.[0]) {
                    setSinglePost(response.result[0]);
                } else {
                    setSinglePost(null);
                    setErrorMessage(response?.message || "Post not found or no longer available.");
                }
            } catch {
                setSinglePost(null);
                setErrorMessage("Unable to load post. Please try again.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [view, navigate]);

    const updateLike = async () => {
        if (!singlePost?._id || !userInfo?._id) return;
        const response = await likeOrDislike(singlePost._id, userInfo._id);
        if (response?.likes) {
            setSinglePost((prev) => ({ ...prev, likes: response.likes }));
        }
    };

    const handleDoubleTapLike = async () => {
        if (!singlePost?._id) return;
        setLikeBurst(true);
        setTimeout(() => setLikeBurst(false), 650);

        if (!singlePost.likes?.includes(userInfo._id)) {
            await updateLike();
        }
    };

    const updateSave = async () => {
        if (!singlePost?._id || !userInfo?._id) return;
        const response = await saveOrUnSave(singlePost._id, userInfo._id);
        if (response?.saved) {
            setSinglePost((prev) => ({ ...prev, saved: response.saved }));
        }
    };

    const handleCopyLink = () => {
        copyToClipboard(`${window.location.origin}/post?view=${singlePost._id}`);
        setCopiedLink(true);
        setTimeout(() => {
            setCopiedLink(false);
            setMenuOpen(false);
        }, 700);
    };

    const removePost = async () => {
        if (isDeleting || !singlePost?._id) return;
        setIsDeleting(true);
        try {
            const response = await deletePost(singlePost._id, singlePost.url, singlePost.type);
            if (response) {
                setSinglePost(null);
                setMenuOpen(false);
                navigate("/", { replace: true });
            } else {
                setErrorMessage("Unable to delete post.");
            }
        } catch {
            setErrorMessage("Unable to delete post. Please try again.");
        } finally {
            setIsDeleting(false);
        }
    };

    const handleVideoClick = async () => {
        const targetVideo = videoRef.current;
        if (!targetVideo) return;

        if (targetVideo.paused) {
            targetVideo.play();
            setIsPlaying(true);
        } else {
            targetVideo.pause();
            setIsPlaying(false);
        }

        if (!singlePost.views?.includes(userInfo._id)) {
            const resData = await addViews(singlePost._id, userInfo._id);
            if (resData?.result) {
                setSinglePost((prev) =>
                    prev && !prev.views?.includes(userInfo._id)
                        ? { ...prev, views: resData.result }
                        : prev
                );
            }
        }
    };

    const toggleMute = (e) => {
        e.stopPropagation();
        if (!videoRef.current) return;
        const nextMuted = !videoRef.current.muted;
        videoRef.current.muted = nextMuted;
        setIsMuted(nextMuted);
    };

    if (isLoading) {
        return <SinglePostSkeleton />;
    }

    if (!singlePost?._id) {
        return (
            <div className="w-full max-w-[470px] mx-auto">
                <div className="bg-[#161B24] border border-[#222B3A] rounded-2xl p-10 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-[#1B2330] border border-[#2A3548] flex items-center justify-center mx-auto mb-3.5 text-[#B3D1F4]">
                        <i className="far fa-image text-lg" />
                    </div>
                    <p className="text-sm font-semibold text-[#F1F5FA]">
                        Post unavailable
                    </p>
                    <p className="text-xs text-[#8E9EB3] mt-1 mb-5">
                        {errorMessage || "This post may have been removed or the link is invalid."}
                    </p>
                    <button type="button" onClick={() => navigate("/")} className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] transition-colors cursor-pointer">
                        Back to feed
                    </button>
                </div>
            </div>
        );
    }

    const author = singlePost.user?.[0] || {};
    const isLiked = singlePost.likes?.includes(userInfo._id);
    const isSaved = singlePost.saved?.includes(userInfo._id);
    const isOwnPost = userInfo._id === author._id;

    return (
        <Fragment>
            {shareTo && (
                <ShareTo shareTo={shareTo} setShareTo={setShareTo} userInfo={userInfo} />
            )}
            <Comments post={showComment} posts={singlePost} setPosts={setSinglePost} setShowComment={setShowComment} />

            <div className="w-full max-w-[470px] mx-auto flex flex-col gap-4 text-[#F1F5FA]">
                <div className="flex items-center justify-between">
                    <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#161B24] border border-[#222B3A] hover:border-[#2C374A] text-xs font-medium text-[#B8C5D6] hover:text-[#F1F5FA] transition-colors cursor-pointer">
                        <i className="fa fa-arrow-left text-[11px]" />
                        <span>
                            Back
                        </span>
                    </button>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#69788C]">
                        Post
                    </span>
                </div>

                {errorMessage && (
                    <div role="alert" className="px-3.5 py-2.5 rounded-xl bg-red-950/40 border border-red-900/60 text-xs text-red-300 flex items-center justify-between gap-2">
                        <span>
                            {errorMessage}
                        </span>
                        <button type="button" onClick={() => setErrorMessage("")} aria-label="Dismiss message" className="text-red-300/80 hover:text-red-200 cursor-pointer shrink-0">
                            <i className="fa fa-times text-[11px]" />
                        </button>
                    </div>
                )}

                <article className="w-full bg-[#161B24] border border-[#222B3A] rounded-2xl overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3.5">
                        <div className="flex items-center gap-3 min-w-0">
                            <div onClick={() => navigate(`/user?username=${author.username}`)} className="p-0.5 rounded-full border border-[#A5C8F2]/35 cursor-pointer shrink-0">
                                <img src={author.pic} alt={author.username} className="w-9 h-9 rounded-full object-cover" />
                            </div>
                            <div className="flex flex-col min-w-0">
                                <button type="button" onClick={() => navigate(`/user?username=${author.username}`)} className="text-sm font-semibold text-[#F1F5FA] hover:text-[#B8D4F5] flex items-center gap-1 truncate cursor-pointer text-left transition-colors">
                                    <span className="truncate">
                                        {author.username}
                                    </span>
                                    {author.verified && (
                                        <img className="w-3.5 h-3.5 shrink-0" src={import.meta.env.VITE_VERIFY} alt="Verified" />
                                    )}
                                </button>
                                {singlePost.location ? (
                                    <span className="text-[11px] text-[#7B8B9E] flex items-center gap-1 truncate">
                                        <i className="fa fa-location-dot text-[9px] text-[#69788C]" />
                                        <span className="truncate">
                                            {singlePost.location}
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
                            <button type="button" onClick={() => setMenuOpen((prev) => !prev)} aria-label="Post options" className="w-8 h-8 flex items-center justify-center rounded-xl text-[#8E9EB3] hover:text-[#F1F5FA] hover:bg-[#1B2330] transition-colors cursor-pointer">
                                <i className="fa fa-ellipsis text-sm" />
                            </button>

                            {menuOpen && (
                                <div className="absolute right-0 top-9 z-30 w-44 bg-[#11151C] border border-[#222B3A] rounded-xl py-1.5 shadow-2xl text-xs">
                                    <button type="button" onClick={handleCopyLink} className="w-full px-3.5 py-2 text-left text-[#E4ECF5] hover:bg-[#1B2330] hover:text-[#F1F5FA] flex items-center gap-2.5 transition-colors cursor-pointer">
                                        <i className={`fa ${copiedLink ? "fa-check text-[#B3D1F4]" : "fa-copy text-[#7B8B9E]"} w-3.5`} />
                                        {copiedLink ? "Link copied" : "Copy link"}
                                    </button>
                                    {isOwnPost && (
                                        <button type="button" disabled={isDeleting} onClick={removePost} className="w-full px-3.5 py-2 text-left text-red-400 hover:bg-[#1B2330] hover:text-red-300 disabled:opacity-50 flex items-center gap-2.5 transition-colors cursor-pointer border-t border-[#222B3A] mt-1 pt-2">
                                            <i className="fa fa-trash w-3.5" />
                                            {isDeleting ? "Deleting..." : "Delete post"}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="px-3">
                        <div onDoubleClick={handleDoubleTapLike} className="relative bg-[#11151C] border border-[#222B3A] rounded-xl aspect-square w-full flex items-center justify-center overflow-hidden select-none">
                            {singlePost.type === "image" && (
                                <img src={singlePost.url} alt={singlePost.caption || "Post media"} className="w-full h-full object-contain cursor-pointer" />
                            )}

                            {singlePost.type === "video" && (
                                <div className="relative w-full h-full flex items-center justify-center">
                                    <video ref={videoRef} src={singlePost.url} onClick={handleVideoClick} playsInline loop className="w-full h-full object-contain cursor-pointer" />
                                    {!isPlaying && (
                                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
                                            <div className="w-12 h-12 rounded-full bg-[#11151C]/90 border border-[#A5C8F2]/30 flex items-center justify-center text-[#F1F5FA]">
                                                <i className="fa fa-play text-sm ml-0.5" />
                                            </div>
                                        </div>
                                    )}
                                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                                        <span className="px-2.5 py-1 rounded-lg bg-[#11151C]/85 border border-[#222B3A] text-[11px] font-medium text-[#E4ECF5]">
                                            {(singlePost.views?.length || 0).toLocaleString()} views
                                        </span>
                                        <button type="button" onClick={toggleMute} aria-label={isMuted ? "Unmute video" : "Mute video"} className="pointer-events-auto w-8 h-8 rounded-lg bg-[#11151C]/85 border border-[#222B3A] text-[#E4ECF5] hover:text-[#F1F5FA] flex items-center justify-center transition-colors cursor-pointer">
                                            <i className={`fa ${isMuted ? "fa-volume-xmark" : "fa-volume-high"} text-xs`} />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {likeBurst && (
                                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                    <i className="fas fa-heart text-[#F1F5FA]/90 text-5xl animate-ping" />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="p-4 space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <button type="button" onClick={updateLike} aria-label={isLiked ? "Unlike" : "Like"} className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${isLiked ? "bg-red-500/10 border-red-500/25 text-red-400" : "bg-[#11151C] border-[#222B3A] text-[#B8C5D6] hover:text-[#F1F5FA] hover:border-[#2C374A]"}`}>
                                    <i className={`${isLiked ? "fas" : "far"} fa-heart text-sm`} />
                                    <span>
                                        {(singlePost.likes?.length || 0).toLocaleString()}
                                    </span>
                                </button>

                                <button type="button" onClick={() => setShowComment(singlePost._id)} aria-label="Comment" className="px-3 py-1.5 rounded-xl bg-[#11151C] border border-[#222B3A] text-xs font-medium text-[#B8C5D6] hover:text-[#F1F5FA] hover:border-[#2C374A] flex items-center gap-1.5 transition-colors cursor-pointer">
                                    <i className="far fa-comment text-sm" />
                                    <span>
                                        {(singlePost.comments?.length || 0).toLocaleString()}
                                    </span>
                                </button>

                                <button type="button" onClick={() => setShareTo(singlePost._id)} aria-label="Share" className="w-8 h-8 rounded-xl bg-[#11151C] border border-[#222B3A] text-[#B8C5D6] hover:text-[#F1F5FA] hover:border-[#2C374A] flex items-center justify-center transition-colors cursor-pointer">
                                    <i className="far fa-paper-plane text-xs" />
                                </button>
                            </div>

                            <button type="button" onClick={updateSave} aria-label={isSaved ? "Unsave" : "Save"} className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${isSaved ? "bg-[#1B2330] border-[#A5C8F2]/30 text-[#B8D4F5]" : "bg-[#11151C] border-[#222B3A] text-[#B8C5D6] hover:text-[#F1F5FA] hover:border-[#2C374A]"}`}>
                                <i className={`${isSaved ? "fas" : "far"} fa-bookmark text-xs`} />
                            </button>
                        </div>

                        {(singlePost.caption || singlePost.tags?.length > 0) && (
                            <div className="text-xs leading-relaxed text-[#B8C5D6] break-words">
                                <span onClick={() => navigate(`/user?username=${author.username}`)} className="font-semibold text-[#F1F5FA] mr-1.5 cursor-pointer hover:underline">
                                    {author.username}
                                </span>
                                {singlePost.caption && (
                                    <CreateMention text={singlePost.caption} />
                                )}
                                {singlePost.tags?.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                        {singlePost.tags.map((tagItem) => (
                                            <span key={tagItem} className="px-2 py-0.5 rounded-md bg-[#11151C] border border-[#222B3A] text-[11px] font-medium text-[#B3D1F4]">
                                                {tagItem}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <button type="button" onClick={() => setShowComment(singlePost._id)} className="w-full px-3 py-2 rounded-xl bg-[#11151C] border border-[#222B3A] hover:border-[#2C374A] text-left text-xs text-[#69788C] hover:text-[#8E9EB3] flex items-center justify-between transition-colors cursor-pointer">
                            <span>
                                {singlePost.comments?.length > 0 ? `View all ${singlePost.comments.length} comments` : "Write a comment..."}
                            </span>
                            <i className="fa fa-chevron-right text-[10px]" />
                        </button>
                    </div>
                </article>
            </div>
        </Fragment>
    );
};

export default SinglePost;