import { useEffect, useState } from "react";
import { getChatList } from "../../Utils/api/chat";
import { getMyData } from "../../Auth";
import { useNavigate } from "react-router";
import Verified from "../Verified";

const ChatListSkeleton = () => {
    return (
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5 bg-[#11151C]/50">
            {[0, 1, 2, 3, 4].map((slot) => (
                <div key={slot} className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#161B24] border border-[#222B3A] animate-pulse">
                    <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-[#1B2330] shrink-0" />
                        <div className="space-y-2">
                            <div className="w-28 h-3.5 rounded bg-[#1B2330]" />
                            <div className="w-40 h-2.5 rounded bg-[#1B2330]" />
                        </div>
                    </div>
                    <div className="w-10 h-3 rounded bg-[#1B2330] shrink-0" />
                </div>
            ))}
        </div>
    );
};

const ChatList = ({ setMessageShow, newMessage }) => {
    const [chats, setChats] = useState([]);
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSearching, setIsSearching] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const userInfo = getMyData();
    const navigate = useNavigate();

    const formatChats = (list = []) => {
        return list.map((item) => {
            const otherUser = item.users?.[0]?._id === userInfo._id ? item.users?.[1] : item.users?.[0];
            return { ...item, users: otherUser ? [otherUser] : [] };
        });
    };

    const fetchChats = async (query = "", showMainLoader = false) => {
        if (!userInfo?._id) return;
        if (showMainLoader) {
            setIsLoading(true);
        } else {
            setIsSearching(true);
        }
        setErrorMessage("");

        try {
            const response = await getChatList(userInfo._id, query);
            if (response?.result) {
                setChats(formatChats(response.result));
            } else {
                setChats([]);
                setErrorMessage(response?.message || "Unable to load conversations.");
            }
        } catch {
            setChats([]);
            setErrorMessage("Unable to load conversations. Please try again.");
        } finally {
            setIsLoading(false);
            setIsSearching(false);
        }
    };

    useEffect(() => {
        fetchChats(search.trim(), true);
    }, [newMessage, userInfo?._id]);

    const handleSearchSubmit = async (e) => {
        if (e) e.preventDefault();
        await fetchChats(search.trim(), false);
    };

    const handleSearchChange = async (value) => {
        setSearch(value);
        if (errorMessage) setErrorMessage("");
        if (value.trim() === "") {
            await fetchChats("", false);
        }
    };

    const formatTimestamp = (dateValue) => {
        if (!dateValue) return "";
        return new Date(dateValue).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const handleAvatarClick = (e, username) => {
        e.stopPropagation();
        if (username) {
            navigate(`/user?username=${username}`);
        }
    };

    return (
        <div className="flex flex-col h-full w-full bg-[#161B24] text-[#F1F5FA]">
            <header className="px-4 sm:px-5 py-4 border-b border-[#222B3A] bg-[#161B24] space-y-3.5 shrink-0">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[#F1F5FA]">
                            Messages
                        </h1>
                        <p className="text-[11px] text-[#7B8B9E] mt-0.5">
                            {isLoading ? "Loading conversations..." : `${chats.length} ${chats.length === 1 ? "conversation" : "conversations"}`}
                        </p>
                    </div>

                    <button type="button" onClick={() => navigate("/search")} className="px-3 py-1.5 rounded-xl bg-[#11151C] border border-[#222B3A] hover:border-[#A5C8F2]/35 text-xs font-medium text-[#B3D1F4] hover:text-[#CBE0F8] flex items-center gap-1.5 transition-colors cursor-pointer">
                        <i className="fa fa-plus text-[10px]" />
                        <span>
                            New chat
                        </span>
                    </button>
                </div>

                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                    <i className="fa fa-search text-[#69788C] text-xs absolute left-3.5 pointer-events-none" />
                    <input type="text" value={search} onChange={(e) => handleSearchChange(e.target.value)} placeholder="Search conversations..." autoComplete="off" className="w-full pl-9 pr-24 py-2 text-xs sm:text-sm text-[#F1F5FA] placeholder-[#69788C] bg-[#11151C] border border-[#222B3A] rounded-xl outline-none transition-colors focus:border-[#A5C8F2]" />
                    <div className="absolute right-1.5 flex items-center gap-1">
                        {search && (
                            <button type="button" onClick={() => handleSearchChange("")} aria-label="Clear search" className="w-7 h-7 rounded-lg text-[#8E9EB3] hover:text-[#F1F5FA] hover:bg-[#1B2330] flex items-center justify-center transition-colors cursor-pointer">
                                <i className="fa fa-times text-xs" />
                            </button>
                        )}
                        <button type="submit" disabled={isSearching} className="px-3 py-1 rounded-lg text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] disabled:opacity-50 transition-colors cursor-pointer">
                            {isSearching ? "..." : "Find"}
                        </button>
                    </div>
                </form>
            </header>

            {errorMessage && (
                <div role="alert" className="mx-4 sm:mx-5 mt-3 px-3.5 py-2 rounded-xl bg-red-950/40 border border-red-900/60 text-xs text-red-300 flex items-center justify-between gap-2 shrink-0">
                    <span>
                        {errorMessage}
                    </span>
                    <button type="button" onClick={() => setErrorMessage("")} aria-label="Dismiss error" className="text-red-300/80 hover:text-red-200 cursor-pointer shrink-0">
                        <i className="fa fa-times text-[11px]" />
                    </button>
                </div>
            )}

            {isLoading ? (
                <ChatListSkeleton />
            ) : (
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5 bg-[#11151C]/50">
                    {chats.length === 0 ? (
                        <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center rounded-2xl bg-[#161B24] border border-dashed border-[#222B3A] p-8">
                            <div className="w-11 h-11 rounded-2xl bg-[#1B2330] border border-[#2A3548] flex items-center justify-center text-[#B3D1F4] mb-3">
                                <i className="fab fa-facebook-messenger text-base" />
                            </div>
                            <p className="text-sm font-semibold text-[#F1F5FA]">
                                {search.trim() ? "No matching chats" : "No conversations yet"}
                            </p>
                            <p className="text-xs text-[#8E9EB3] mt-1 mb-4 max-w-xs">
                                {search.trim() ? `No conversations found for "${search.trim()}".` : "Find people you follow and start a direct message."}
                            </p>
                            {!search.trim() && (
                                <button type="button" onClick={() => navigate("/search")} className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] transition-colors cursor-pointer">
                                    Find people
                                </button>
                            )}
                        </div>
                    ) : (
                        chats.map((item) => {
                            const contact = item.users?.[0] || {};
                            const previewText = item.lastMessage?.trim() || "No messages yet";

                            return (
                                <div key={item._id} onClick={() => setMessageShow(item)} className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#161B24] border border-[#222B3A] hover:border-[#A5C8F2]/30 hover:bg-[#1B2330] transition-colors cursor-pointer group">
                                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                        <div onClick={(e) => handleAvatarClick(e, contact.username)} className="p-0.5 rounded-full border border-[#A5C8F2]/35 shrink-0">
                                            <img alt={contact.username || "User"} src={contact.pic} className="w-11 h-11 rounded-full object-cover bg-[#11151C]" />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5">
                                                <h2 className="text-sm font-semibold text-[#F1F5FA] group-hover:text-[#B8D4F5] truncate transition-colors">
                                                    {contact.name || contact.username}
                                                </h2>
                                                {contact.verified && (
                                                    <Verified verified={contact.verified} />
                                                )}
                                            </div>
                                            <p className="text-xs text-[#8E9EB3] truncate mt-0.5 flex items-center gap-1.5">
                                                <i className="fa fa-check-double text-[10px] text-[#B3D1F4] shrink-0" />
                                                <span className="truncate">
                                                    {previewText}
                                                </span>
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                                        <span className="text-[11px] text-[#7B8B9E]">
                                            {formatTimestamp(item.updatedAt)}
                                        </span>
                                        <i className="fa fa-chevron-right text-[10px] text-[#69788C] group-hover:text-[#B3D1F4] transition-colors" />
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
};

export default ChatList;