import { useEffect, useState } from "react";
import { getFollowings } from "../../Utils/api/user";
import { createChat, sendMessgae } from "../../Utils/api/chat";
import { useSocket } from "../../Hooks/Context";
import { copyToClipboard } from "../../Utils/Helper/Helper";
import Verified from "../Verified";

const ShareTo = ({ shareTo, setShareTo, userInfo }) => {
    const [followings, setFollowings] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [sentList, setSentList] = useState([]);
    const [sendingId, setSendingId] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    const { socket } = useSocket();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await getFollowings(userInfo._id);
                if (response?.result) {
                    setFollowings(response.result);
                }
            } catch {
                setFollowings([]);
            } finally {
                setIsLoading(false);
            }
        };

        if (userInfo?._id) {
            fetchData();
        }
    }, [userInfo?._id]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setShareTo("");
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [setShareTo]);

    const handleSendMessage = async (chatUserId) => {
        if (sentList.includes(chatUserId) || sendingId) return;

        setSendingId(chatUserId);
        try {
            const resData = await createChat(userInfo._id, chatUserId);
            if (resData?.result?._id) {
                const messageData = {
                    content: `${window.location.origin}/post?view=${shareTo}`,
                    chat_id: resData.result._id,
                    sender: userInfo._id,
                };
                const response = await sendMessgae(messageData);
                if (response?.result) {
                    socket?.emit("newMessage", response.result);
                    setSentList((prev) => [...prev, chatUserId]);
                }
            }
        } finally {
            setSendingId("");
        }
    };

    const handleCopyPostLink = () => {
        copyToClipboard(`${window.location.origin}/post?view=${shareTo}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    const filteredFollowings = followings.filter((item) => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return true;
        return (
            item.name?.toLowerCase().includes(query) ||
            item.username?.toLowerCase().includes(query)
        );
    });

    return (
        <div onClick={() => setShareTo("")} role="dialog" aria-modal="true" aria-label="Share post" className="fixed inset-0 z-50 bg-[#0A0D12]/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[440px] max-h-[82vh] bg-[#161B24] border border-[#222B3A] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#F1F5FA]">
                <div className="flex items-center justify-between px-5 py-4 border-b border-[#222B3A]">
                    <div>
                        <h2 className="text-base font-semibold tracking-tight text-[#F1F5FA]">
                            Share post
                        </h2>
                        <p className="text-[11px] text-[#7B8B9E] mt-0.5">
                            Send directly to people you follow
                        </p>
                    </div>
                    <button type="button" onClick={() => setShareTo("")} aria-label="Close share dialog" className="w-8 h-8 rounded-xl bg-[#11151C] border border-[#222B3A] text-[#8E9EB3] hover:text-[#F1F5FA] hover:border-[#2C374A] flex items-center justify-center transition-colors cursor-pointer">
                        <i className="fa fa-times text-xs" />
                    </button>
                </div>

                <div className="p-4 border-b border-[#222B3A] space-y-3">
                    <div className="relative flex items-center">
                        <i className="fa fa-search text-[#69788C] text-xs absolute left-3.5 pointer-events-none" />
                        <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search following..." autoComplete="off" className="w-full pl-9 pr-8 py-2 text-xs text-[#F1F5FA] placeholder-[#69788C] bg-[#11151C] border border-[#222B3A] rounded-xl outline-none transition-colors focus:border-[#A5C8F2]" />
                        {searchQuery && (
                            <button type="button" onClick={() => setSearchQuery("")} aria-label="Clear search" className="absolute right-2.5 text-[#7B8B9E] hover:text-[#F1F5FA] cursor-pointer">
                                <i className="fa fa-times text-xs" />
                            </button>
                        )}
                    </div>

                    <button type="button" onClick={handleCopyPostLink} className="w-full px-3.5 py-2 rounded-xl bg-[#11151C] border border-[#222B3A] hover:border-[#2C374A] text-xs font-medium text-[#E4ECF5] flex items-center justify-between transition-colors cursor-pointer">
                        <span className="flex items-center gap-2 text-[#8E9EB3] truncate">
                            <i className="fa fa-link text-[#B3D1F4]" />
                            <span className="truncate">
                                {`${window.location.origin}/post?view=${shareTo}`}
                            </span>
                        </span>
                        <span className="text-[#B8D4F5] font-semibold shrink-0 ml-3">
                            {copied ? "Copied" : "Copy link"}
                        </span>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {isLoading ? (
                        <div className="space-y-2.5">
                            {[0, 1, 2, 3].map((slot) => (
                                <div key={slot} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#11151C] border border-[#222B3A] animate-pulse">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-[#1B2330]" />
                                        <div className="space-y-1.5">
                                            <div className="w-24 h-3 rounded bg-[#1B2330]" />
                                            <div className="w-16 h-2.5 rounded bg-[#1B2330]" />
                                        </div>
                                    </div>
                                    <div className="w-14 h-7 rounded-lg bg-[#1B2330]" />
                                </div>
                            ))}
                        </div>
                    ) : filteredFollowings.length === 0 ? (
                        <div className="py-10 px-4 text-center rounded-xl bg-[#11151C] border border-dashed border-[#222B3A]">
                            <p className="text-xs font-medium text-[#E4ECF5]">
                                {searchQuery ? "No matching users" : "Not following anyone yet"}
                            </p>
                            <p className="text-[11px] text-[#69788C] mt-1">
                                {searchQuery ? `No results for "${searchQuery}".` : "Follow people to share posts with them directly."}
                            </p>
                        </div>
                    ) : (
                        filteredFollowings.map((item) => {
                            const isSent = sentList.includes(item._id);
                            const isSending = sendingId === item._id;

                            return (
                                <div key={item._id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#11151C] border border-[#222B3A] hover:border-[#2C374A] transition-colors">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <img alt={item.username} src={item.pic} className="w-10 h-10 rounded-full object-cover border border-[#2A3548] shrink-0" />
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1">
                                                <p className="text-xs font-semibold text-[#F1F5FA] truncate">
                                                    {item.name}
                                                </p>
                                                {item.verified && (
                                                    <Verified verified={item.verified} />
                                                )}
                                            </div>
                                            <p className="text-[11px] text-[#7B8B9E] truncate">
                                                @{item.username}
                                            </p>
                                        </div>
                                    </div>

                                    <button type="button" disabled={isSent || isSending} onClick={() => handleSendMessage(item._id)} className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 ${isSent ? "bg-[#1B2330] border border-[#A5C8F2]/25 text-[#B3D1F4] cursor-default" : "bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] disabled:opacity-50 cursor-pointer"}`}>
                                        {isSending ? "Sending..." : isSent ? "Sent" : "Send"}
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default ShareTo;