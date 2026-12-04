import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { addComment, commentLikeOrDislike, getComments } from "../../Utils/api/post";
import { getMyData } from "../../Auth";
import { getMoment } from "../../Utils/Helper/Helper";
import CreateMention from "../CreateMention";

const Comments = ({ post, setShowComment, posts, setPosts }) => {
    const [comments, setComments] = useState([]);
    const [commentText, setCommentText] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [likingId, setLikingId] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const userInfo = getMyData();
    const navigate = useNavigate();
    const isOpen = Boolean(post);

    useEffect(() => {
        if (!post) {
            setComments([]);
            setCommentText("");
            setErrorMessage("");
            return;
        }

        const fetchData = async () => {
            setIsLoading(true);
            setErrorMessage("");
            try {
                const response = await getComments(post);
                if (response?.result) {
                    setComments(response.result);
                } else {
                    setComments([]);
                    setErrorMessage(response?.message || "Unable to load comments.");
                }
            } catch {
                setComments([]);
                setErrorMessage("Unable to load comments. Please try again.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [post]);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setShowComment("");
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, setShowComment]);

    if (!isOpen) {
        return null;
    }

    const handleClose = () => {
        if (isSubmitting) return;
        setShowComment("");
    };

    const handleComment = async (e) => {
        if (e) e.preventDefault();
        const trimmedMessage = commentText.trim();
        if (!trimmedMessage) {
            setErrorMessage("Write a comment before posting.");
            return;
        }
        if (isSubmitting) return;

        setIsSubmitting(true);
        setErrorMessage("");

        try {
            const response = await addComment({
                message: trimmedMessage,
                post_id: post,
                posted_by: userInfo._id,
            });

            if (response?.result) {
                setCommentText("");
                setComments(response.result);
                if (Array.isArray(posts)) {
                    setPosts(
                        posts.map((item) =>
                            item._id === post ? { ...item, comments: response.result } : item
                        )
                    );
                } else if (posts && typeof posts === "object") {
                    setPosts({ ...posts, comments: response.result });
                }
            } else {
                setErrorMessage(response?.message || "Unable to post comment.");
            }
        } catch {
            setErrorMessage("Unable to post comment. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const manageCommentLike = async (commentId) => {
        if (likingId) return;
        setLikingId(commentId);
        try {
            const response = await commentLikeOrDislike(commentId, userInfo._id);
            if (response?.likes) {
                setComments((prev) =>
                    prev.map((item) =>
                        item._id === commentId ? { ...item, likes: response.likes } : item
                    )
                );
            }
        } finally {
            setLikingId("");
        }
    };

    const handleUserNavigate = (username) => {
        if (!username) return;
        setShowComment("");
        navigate(`/user?username=${username}`);
    };

    return (
        <div onClick={handleClose} role="dialog" aria-modal="true" aria-label="Comments" className="fixed inset-0 z-50 bg-[#0A0D12]/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[460px] h-[82vh] sm:h-[78vh] max-h-[680px] bg-[#161B24] border border-[#222B3A] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#F1F5FA]">
                <div className="flex items-center justify-between px-5 py-4 border-b border-[#222B3A] shrink-0">
                    <div>
                        <h2 className="text-base font-semibold tracking-tight text-[#F1F5FA]">
                            Comments
                        </h2>
                        <p className="text-[11px] text-[#7B8B9E] mt-0.5">
                            {isLoading ? "Loading conversation..." : `${comments.length} ${comments.length === 1 ? "comment" : "comments"}`}
                        </p>
                    </div>
                    <button type="button" onClick={handleClose} aria-label="Close comments" className="w-8 h-8 rounded-xl bg-[#11151C] border border-[#222B3A] text-[#8E9EB3] hover:text-[#F1F5FA] hover:border-[#2C374A] flex items-center justify-center transition-colors cursor-pointer">
                        <i className="fa fa-times text-xs" />
                    </button>
                </div>

                {errorMessage && (
                    <div role="alert" className="mx-4 mt-3 px-3.5 py-2 rounded-xl bg-red-950/40 border border-red-900/60 text-xs text-red-300 flex items-center justify-between gap-2 shrink-0">
                        <span>
                            {errorMessage}
                        </span>
                        <button type="button" onClick={() => setErrorMessage("")} aria-label="Dismiss message" className="text-red-300/80 hover:text-red-200 cursor-pointer shrink-0">
                            <i className="fa fa-times text-[11px]" />
                        </button>
                    </div>
                )}

                <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                    {isLoading ? (
                        <div className="space-y-2.5">
                            {[0, 1, 2, 3].map((slot) => (
                                <div key={slot} className="p-3 rounded-xl bg-[#11151C] border border-[#222B3A] flex items-start gap-3 animate-pulse">
                                    <div className="w-8 h-8 rounded-full bg-[#1B2330] shrink-0" />
                                    <div className="flex-1 space-y-2">
                                        <div className="w-28 h-2.5 rounded bg-[#1B2330]" />
                                        <div className="w-4/5 h-3 rounded bg-[#1B2330]" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : comments.length === 0 ? (
                        <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center rounded-xl bg-[#11151C] border border-dashed border-[#222B3A] p-8">
                            <div className="w-10 h-10 rounded-xl bg-[#161B24] border border-[#222B3A] flex items-center justify-center text-[#B3D1F4] mb-3">
                                <i className="far fa-comment text-sm" />
                            </div>
                            <p className="text-xs font-semibold text-[#F1F5FA]">
                                No comments yet
                            </p>
                            <p className="text-[11px] text-[#69788C] mt-1">
                                Start the conversation below.
                            </p>
                        </div>
                    ) : (
                        comments.map((item) => {
                            const author = item.user?.[0] || {};
                            const isLiked = item.likes?.includes(userInfo._id);
                            const likeCount = item.likes?.length || 0;

                            return (
                                <div key={item._id} className="p-3 rounded-xl bg-[#11151C] border border-[#222B3A] hover:border-[#2C374A] transition-colors flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                        <img alt={author.username || "User"} src={author.pic} onClick={() => handleUserNavigate(author.username)} className="w-8 h-8 rounded-full object-cover border border-[#2A3548] cursor-pointer shrink-0 mt-0.5" />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <button type="button" onClick={() => handleUserNavigate(author.username)} className="text-xs font-semibold text-[#F1F5FA] hover:text-[#B8D4F5] flex items-center gap-1 transition-colors cursor-pointer">
                                                    <span className="truncate">
                                                        {author.username}
                                                    </span>
                                                    {author.verified && (
                                                        <img className="w-3 h-3 shrink-0" src={import.meta.env.VITE_VERIFY} alt="Verified" />
                                                    )}
                                                </button>
                                                <span className="text-[10px] text-[#69788C]">
                                                    &bull; {getMoment(item.createdAt)}
                                                </span>
                                            </div>
                                            {item.message && (
                                                <div className="text-xs text-[#B8C5D6] leading-relaxed mt-1 break-words">
                                                    <CreateMention text={item.message} />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <button type="button" onClick={() => manageCommentLike(item._id)} disabled={likingId === item._id} aria-label={isLiked ? "Unlike comment" : "Like comment"} className={`px-2 py-1 rounded-lg border text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer shrink-0 ${isLiked ? "bg-red-500/10 border-red-500/25 text-red-400" : "bg-[#161B24] border-[#222B3A] text-[#7B8B9E] hover:text-[#F1F5FA]"}`}>
                                        <i className={`${isLiked ? "fas" : "far"} fa-heart text-[10px]`} />
                                        {likeCount > 0 && (
                                            <span>
                                                {likeCount}
                                            </span>
                                        )}
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>

                <form onSubmit={handleComment} className="p-3.5 border-t border-[#222B3A] bg-[#161B24] flex items-center gap-2.5 shrink-0">
                    {userInfo?.pic && (
                        <img src={userInfo.pic} alt={userInfo.username || "You"} className="w-8 h-8 rounded-full object-cover border border-[#2A3548] shrink-0" />
                    )}
                    <input type="text" value={commentText} onChange={(e) => { setCommentText(e.target.value); if (errorMessage) setErrorMessage(""); }} disabled={isSubmitting} placeholder="Add a comment..." className="flex-1 px-3.5 py-2 text-xs text-[#F1F5FA] placeholder-[#69788C] bg-[#11151C] border border-[#222B3A] rounded-xl outline-none transition-colors focus:border-[#A5C8F2] disabled:opacity-60" />
                    <button type="submit" disabled={isSubmitting || !commentText.trim()} aria-label="Post comment" className="h-8 px-3.5 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0">
                        {isSubmitting ? (
                            <span aria-hidden="true" className="w-3.5 h-3.5 rounded-full border-2 border-[#11151C]/25 border-t-[#11151C] animate-spin" />
                        ) : (
                            <>
                                <span>
                                    Post
                                </span>
                                <i className="fa fa-paper-plane text-[10px]" />
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Comments;