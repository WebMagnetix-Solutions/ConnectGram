import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getMyData } from "../../Auth";
import { followOrUnfollow } from "../../Utils/api/user";
import Verified from "../Verified";

const FollowList = ({ list, myData, setMyData, setFollowList }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [processingId, setProcessingId] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const userInfo = getMyData();
    const navigate = useNavigate();

    const isOpen = Boolean(list?.title);
    const items = Array.isArray(list?.list) ? list.list : [];

    useEffect(() => {
        if (!isOpen) {
            setSearchQuery("");
            setErrorMessage("");
            setProcessingId("");
            return;
        }

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setFollowList({ title: "", list: [] });
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, setFollowList]);

    if (!isOpen) {
        return null;
    }

    const handleClose = () => {
        setFollowList({ title: "", list: [] });
    };

    const manageFollow = async (userId, toId) => {
        if (!userId || !toId || processingId) return;
        setProcessingId(toId);
        setErrorMessage("");

        try {
            const response = await followOrUnfollow(userId, toId);
            if (response?.following) {
                setMyData((prev) => {
                    const currentFollowing = Array.isArray(prev?.following) ? prev.following : [];
                    const exists = currentFollowing.includes(toId);
                    const updatedFollowing = exists
                        ? currentFollowing.filter((id) => id !== toId)
                        : [...currentFollowing, toId];
                    return { ...prev, following: updatedFollowing };
                });
            } else {
                setErrorMessage(response?.message || "Unable to update follow status.");
            }
        } catch {
            setErrorMessage("Unable to update follow status. Please try again.");
        } finally {
            setProcessingId("");
        }
    };

    const handleUserNavigate = (username) => {
        if (!username) return;
        handleClose();
        navigate(`/user?username=${username}`);
    };

    const filteredItems = items.filter((item) => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return true;
        return (
            item.name?.toLowerCase().includes(query) ||
            item.username?.toLowerCase().includes(query)
        );
    });

    return (
        <div onClick={handleClose} role="dialog" aria-modal="true" aria-label={list.title} className="fixed inset-0 z-50 bg-[#0A0D12]/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[440px] max-h-[82vh] bg-[#161B24] border border-[#222B3A] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#F1F5FA]">
                <div className="flex items-center justify-between px-5 py-4 border-b border-[#222B3A] shrink-0">
                    <div>
                        <h2 className="text-base font-semibold tracking-tight text-[#F1F5FA]">
                            {list.title}
                        </h2>
                        <p className="text-[11px] text-[#7B8B9E] mt-0.5">
                            {items.length} {items.length === 1 ? "account" : "accounts"}
                        </p>
                    </div>
                    <button type="button" onClick={handleClose} aria-label="Close modal" className="w-8 h-8 rounded-xl bg-[#11151C] border border-[#222B3A] text-[#8E9EB3] hover:text-[#F1F5FA] hover:border-[#2C374A] flex items-center justify-center transition-colors cursor-pointer">
                        <i className="fa fa-times text-xs" />
                    </button>
                </div>

                {items.length > 0 && (
                    <div className="px-4 pt-3.5 pb-2.5 border-b border-[#222B3A] shrink-0">
                        <div className="relative flex items-center">
                            <i className="fa fa-search text-[#69788C] text-xs absolute left-3.5 pointer-events-none" />
                            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={`Search ${list.title.toLowerCase()}...`} autoComplete="off" className="w-full pl-9 pr-8 py-2 text-xs text-[#F1F5FA] placeholder-[#69788C] bg-[#11151C] border border-[#222B3A] rounded-xl outline-none transition-colors focus:border-[#A5C8F2]" />
                            {searchQuery && (
                                <button type="button" onClick={() => setSearchQuery("")} aria-label="Clear search" className="absolute right-2.5 text-[#7B8B9E] hover:text-[#F1F5FA] cursor-pointer">
                                    <i className="fa fa-times text-xs" />
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {errorMessage && (
                    <div role="alert" className="mx-4 mt-3 px-3.5 py-2 rounded-xl bg-red-950/40 border border-red-900/60 text-xs text-red-300 flex items-center justify-between gap-2 shrink-0">
                        <span>
                            {errorMessage}
                        </span>
                        <button type="button" onClick={() => setErrorMessage("")} aria-label="Dismiss error" className="text-red-300/80 hover:text-red-200 cursor-pointer shrink-0">
                            <i className="fa fa-times text-[11px]" />
                        </button>
                    </div>
                )}

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {filteredItems.length === 0 ? (
                        <div className="py-10 px-4 text-center rounded-xl bg-[#11151C] border border-dashed border-[#222B3A]">
                            <div className="w-10 h-10 rounded-xl bg-[#161B24] border border-[#222B3A] flex items-center justify-center text-[#B3D1F4] mx-auto mb-2.5">
                                <i className="fa fa-users text-xs" />
                            </div>
                            <p className="text-xs font-semibold text-[#F1F5FA]">
                                {searchQuery.trim() ? "No matching accounts" : `No ${list.title.toLowerCase()} yet`}
                            </p>
                            <p className="text-[11px] text-[#69788C] mt-1">
                                {searchQuery.trim() ? `No users matched "${searchQuery.trim()}".` : `Accounts in this list will appear here.`}
                            </p>
                        </div>
                    ) : (
                        filteredItems.map((item) => {
                            const isSelf = userInfo?._id === item._id || userInfo?.username === item.username;
                            const isFollowing = myData?.following?.includes(item._id);
                            const isFollower = myData?.followers?.includes(item._id);
                            const isBusy = processingId === item._id;

                            return (
                                <div key={item._id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#11151C] border border-[#222B3A] hover:border-[#2C374A] transition-colors">
                                    <div onClick={() => handleUserNavigate(item.username)} className="flex items-center gap-3 min-w-0 cursor-pointer group flex-1">
                                        <div className="p-0.5 rounded-full border border-[#A5C8F2]/35 shrink-0">
                                            <img alt={item.username} src={item.pic} className="w-10 h-10 rounded-full object-cover bg-[#161B24]" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1">
                                                <p className="text-xs font-semibold text-[#F1F5FA] group-hover:text-[#B8D4F5] truncate transition-colors">
                                                    {item.name || item.username}
                                                </p>
                                                <Verified verified={item.verified} size="xs" />
                                            </div>
                                            <p className="text-[11px] text-[#7B8B9E] truncate">
                                                @{item.username}
                                            </p>
                                        </div>
                                    </div>

                                    {isSelf ? (
                                        <span className="px-3 py-1 rounded-lg bg-[#161B24] border border-[#222B3A] text-[11px] font-medium text-[#7B8B9E] shrink-0">
                                            You
                                        </span>
                                    ) : (
                                        <button type="button" disabled={isBusy} onClick={() => manageFollow(myData?._id || userInfo?._id, item._id)} className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors shrink-0 ${isFollowing ? "bg-[#161B24] border border-[#222B3A] text-[#E4ECF5] hover:border-red-500/30 hover:text-red-300" : "bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8]"} disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer`}>
                                            {isBusy ? "..." : isFollowing ? "Unfollow" : isFollower ? "Follow back" : "Follow"}
                                        </button>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default FollowList;