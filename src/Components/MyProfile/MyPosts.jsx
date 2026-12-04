import { useEffect, useState } from "react";
import { getMyData } from "../../Auth";
import { getMyPosts, getSavedPosts } from "../../Utils/api/post";
import { useNavigate } from "react-router";

const EMPTY_STATE_COPY = {
    image: {
        icon: "far fa-image",
        title: "No photos yet",
        description: "Photos you share will appear in your profile grid.",
        showAction: true,
    },
    video: {
        icon: "fa fa-play-circle",
        title: "No videos yet",
        description: "Short videos you upload will appear here.",
        showAction: true,
    },
    saved: {
        icon: "far fa-bookmark",
        title: "No saved posts",
        description: "Bookmark posts from your feed to revisit them anytime.",
        showAction: false,
    },
};

const MyPostsSkeleton = () => {
    return (
        <div className="grid grid-cols-3 gap-2 sm:gap-3 animate-pulse">
            {[0, 1, 2, 3, 4, 5].map((slot) => (
                <div key={slot} className="aspect-square rounded-2xl bg-[#161B24] border border-[#222B3A]" />
            ))}
        </div>
    );
};

const MyPosts = ({ type = "image" }) => {
    const [myPosts, setMyPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    const userInfo = getMyData();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            if (!userInfo?._id) return;
            setIsLoading(true);
            setErrorMessage("");

            try {
                if (type === "saved") {
                    const response = await getSavedPosts(userInfo._id);
                    if (response?.result) {
                        setMyPosts(
                            response.result.filter((item) => item.saved?.includes(userInfo._id))
                        );
                    } else {
                        setMyPosts([]);
                        setErrorMessage(response?.message || "Unable to load saved posts.");
                    }
                } else {
                    const response = await getMyPosts(userInfo._id);
                    if (response?.result) {
                        setMyPosts(response.result.filter((item) => item.type === type));
                    } else {
                        setMyPosts([]);
                        setErrorMessage(response?.message || "Unable to load posts.");
                    }
                }
            } catch {
                setMyPosts([]);
                setErrorMessage("Failed to load posts. Please try again.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [type, userInfo?._id]);

    if (isLoading) {
        return <MyPostsSkeleton />;
    }

    if (errorMessage) {
        return (
            <div role="alert" className="px-4 py-3 rounded-2xl bg-red-950/40 border border-red-900/60 text-xs text-red-300 flex items-center justify-between gap-2">
                <span>
                    {errorMessage}
                </span>
                <button type="button" onClick={() => setErrorMessage("")} aria-label="Dismiss message" className="text-red-300/80 hover:text-red-200 cursor-pointer shrink-0">
                    <i className="fa fa-times text-[11px]" />
                </button>
            </div>
        );
    }

    if (myPosts.length === 0) {
        const emptyInfo = EMPTY_STATE_COPY[type] || EMPTY_STATE_COPY.image;
        return (
            <div className="bg-[#161B24] border border-[#222B3A] rounded-2xl p-10 text-center">
                <div className="w-11 h-11 rounded-2xl bg-[#1B2330] border border-[#2A3548] flex items-center justify-center mx-auto mb-3 text-[#B3D1F4]">
                    <i className={`${emptyInfo.icon} text-base`} />
                </div>
                <p className="text-sm font-semibold text-[#F1F5FA]">
                    {emptyInfo.title}
                </p>
                <p className="text-xs text-[#8E9EB3] mt-1 max-w-xs mx-auto leading-relaxed">
                    {emptyInfo.description}
                </p>
                {emptyInfo.showAction && (
                    <button type="button" onClick={() => navigate("/new-post")} className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] transition-colors cursor-pointer">
                        Create post
                    </button>
                )}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {myPosts.map((item) => {
                const likeCount = item.likes?.length || 0;
                const commentCount = item.comments?.length || 0;

                return (
                    <button key={item._id} type="button" onClick={() => navigate(`/post?view=${item._id}`)} aria-label={item.caption || "Open post"} className="relative group aspect-square w-full bg-[#161B24] border border-[#222B3A] hover:border-[#A5C8F2]/40 rounded-2xl overflow-hidden cursor-pointer focus:outline-none focus:border-[#A5C8F2] transition-colors">
                        {item.type === "image" && (
                            <img alt={item.caption || "Post media"} src={item.url} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                        )}

                        {item.type === "video" && (
                            <>
                                <video src={item.url} muted playsInline preload="metadata" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                                <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-lg bg-[#11151C]/85 border border-[#222B3A] text-[#F1F5FA] flex items-center justify-center pointer-events-none">
                                    <i className="fa fa-play text-[9px] ml-0.5" />
                                </span>
                            </>
                        )}

                        <div className="absolute inset-0 bg-[#11151C]/75 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-4 text-xs sm:text-sm font-semibold text-[#F1F5FA]">
                            <span className="flex items-center gap-1.5">
                                <i className="fas fa-heart text-red-400" />
                                <span>
                                    {likeCount.toLocaleString()}
                                </span>
                            </span>
                            <span className="flex items-center gap-1.5">
                                <i className="fas fa-comment text-[#B8D4F5]" />
                                <span>
                                    {commentCount.toLocaleString()}
                                </span>
                            </span>
                        </div>
                    </button>
                );
            })}
        </div>
    );
};

export default MyPosts;