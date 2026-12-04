import { useEffect, useState } from "react";
import { followOrUnfollow, suggestUsers } from "../../Utils/api/user";
import { getMyData } from "../../Auth";
import { useLocation, useNavigate } from "react-router";

const SuggestionsSkeleton = () => {
    return (
        <div className="space-y-2.5">
            {[0, 1, 2, 3].map((slot) => (
                <div key={slot} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#11151C] border border-[#222B3A] animate-pulse">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#1B2330] shrink-0" />
                        <div className="space-y-1.5">
                            <div className="w-24 h-3 rounded bg-[#1B2330]" />
                            <div className="w-16 h-2.5 rounded bg-[#1B2330]" />
                        </div>
                    </div>
                    <div className="w-16 h-7 rounded-lg bg-[#1B2330] shrink-0" />
                </div>
            ))}
        </div>
    );
};

const HomeSuggestions = () => {
    const [suggestions, setSuggestions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [followingId, setFollowingId] = useState("");
    const [followedIds, setFollowedIds] = useState([]);
    const [errorMessage, setErrorMessage] = useState("");
    const userInfo = getMyData();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setErrorMessage("");
            try {
                const response = await suggestUsers(userInfo._id);
                if (response?.result) {
                    setSuggestions(response.result.filter((item) => item._id !== userInfo._id));
                } else {
                    setSuggestions([]);
                }
            } catch {
                setSuggestions([]);
                setErrorMessage("Unable to load suggestions.");
            } finally {
                setIsLoading(false);
            }
        };

        if (userInfo?._id) {
            fetchData();
        }
    }, [userInfo?._id]);

    const manageFollow = async (userId, toId) => {
        if (followingId) return;
        setFollowingId(toId);
        setErrorMessage("");
        try {
            const response = await followOrUnfollow(userId, toId);
            if (response?.following) {
                setFollowedIds((prev) => [...prev, toId]);
                setTimeout(() => {
                    setSuggestions((prev) => prev.filter((item) => item._id !== toId));
                    setFollowedIds((prev) => prev.filter((id) => id !== toId));
                }, 700);
            } else {
                setErrorMessage(response?.message || "Unable to follow user.");
            }
        } catch {
            setErrorMessage("Unable to follow user. Please try again.");
        } finally {
            setFollowingId("");
        }
    };

    if (location.pathname !== "/" && location.pathname !== "/post") return null;

    return (
        <aside className="hidden lg:flex lg:col-span-4 h-screen sticky top-0 bg-[#11151C] border-l border-[#222B3A] px-5 py-6 justify-center overflow-y-auto">
            <div className="w-full max-w-85 space-y-5">
                <div className="bg-[#161B24] border border-[#222B3A] rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-4 px-1">
                        <div>
                            <h2 className="text-sm font-semibold text-[#F1F5FA] tracking-tight">
                                Suggested for you
                            </h2>
                            <p className="text-[11px] text-[#7B8B9E] mt-0.5">
                                People you may want to follow
                            </p>
                        </div>
                        <button type="button" onClick={() => navigate("/search")} className="text-xs font-medium text-[#B3D1F4] hover:text-[#CBE0F8] transition-colors cursor-pointer">
                            See all
                        </button>
                    </div>

                    {errorMessage && (
                        <div role="alert" className="mb-3 px-3 py-2 rounded-xl bg-red-950/40 border border-red-900/60 text-[11px] text-red-300 flex items-center justify-between gap-2">
                            <span>
                                {errorMessage}
                            </span>
                            <button type="button" onClick={() => setErrorMessage("")} aria-label="Dismiss error" className="text-red-300/80 hover:text-red-200 cursor-pointer shrink-0">
                                <i className="fa fa-times text-[10px]" />
                            </button>
                        </div>
                    )}

                    {isLoading ? (
                        <SuggestionsSkeleton />
                    ) : suggestions.length === 0 ? (
                        <div className="py-8 px-4 text-center rounded-xl bg-[#11151C] border border-dashed border-[#222B3A]">
                            <div className="w-10 h-10 rounded-xl bg-[#161B24] border border-[#222B3A] flex items-center justify-center mx-auto mb-2.5 text-[#B3D1F4]">
                                <i className="fa fa-user-plus text-xs" />
                            </div>
                            <p className="text-xs font-medium text-[#E4ECF5]">
                                No suggestions right now
                            </p>
                            <p className="text-[11px] text-[#69788C] mt-1">
                                Check back later or search for accounts to follow.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2.5">
                            {suggestions.map((item) => {
                                const isProcessing = followingId === item._id;
                                const isFollowed = followedIds.includes(item._id);

                                return (
                                    <div key={item._id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#11151C] border border-[#222B3A] hover:border-[#2C374A] transition-colors">
                                        <div onClick={() => navigate(`/user?username=${item.username}`)} className="flex items-center gap-3 min-w-0 cursor-pointer group">
                                            <div className="p-0.5 rounded-full border border-[#A5C8F2]/30 shrink-0">
                                                <img src={item.pic} alt={item.username} className="w-9 h-9 rounded-full object-cover" />
                                            </div>
                                            <div className="flex flex-col min-w-0">
                                                <div className="flex items-center gap-1">
                                                    <span className="text-xs font-semibold text-[#F1F5FA] group-hover:text-[#B8D4F5] truncate transition-colors">
                                                        {item.name}
                                                    </span>
                                                    {item.verified && (
                                                        <img className="w-3.5 h-3.5 shrink-0" src={import.meta.env.VITE_VERIFY} alt="Verified" />
                                                    )}
                                                </div>
                                                <span className="text-[11px] text-[#7B8B9E] truncate">
                                                    @{item.username}
                                                </span>
                                            </div>
                                        </div>

                                        <button type="button" disabled={isProcessing || isFollowed} onClick={() => manageFollow(userInfo._id, item._id)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors shrink-0 ${isFollowed ? "bg-[#1B2330] border border-[#A5C8F2]/25 text-[#B3D1F4] cursor-default" : "bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"}`}>
                                            {isProcessing ? "..." : isFollowed ? "Following" : item.following?.includes(userInfo._id) ? "Follow back" : "Follow"}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="px-2 flex items-center justify-between text-[11px] text-[#69788C]">
                    <span>
                        Connect Gram
                    </span>
                    <span>
                        &copy; {new Date().getFullYear()}
                    </span>
                </div>
            </div>
        </aside>
    );
};

export default HomeSuggestions;