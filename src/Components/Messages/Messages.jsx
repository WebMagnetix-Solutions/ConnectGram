import { useEffect, useRef, useState } from "react";
import { getAllMessages, sendMessgae } from "../../Utils/api/chat";
import { getMyData } from "../../Auth";
import { useSocket } from "../../Hooks/Context";
import { useNavigate } from "react-router";
import { isWebUri } from "valid-url";
import Verified from "../Verified";

const MessagesSkeleton = () => {
    return (
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-[#11151C]/50">
            {[false, true, false, true, true, false].map((isOwn, index) => (
                <div key={index} className={`w-full flex ${isOwn ? "justify-end" : "justify-start"} animate-pulse`}>
                    <div className={`h-11 rounded-2xl border ${isOwn ? "w-48 bg-[#1B2330] border-[#A5C8F2]/15 rounded-br-sm" : "w-56 bg-[#161B24] border-[#222B3A] rounded-bl-sm"}`} />
                </div>
            ))}
        </div>
    );
};

const Messages = ({ messageShow, newMessage, setMessageShow }) => {
    const selectedChat = useRef(null);
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const userInfo = getMyData();
    const messagesRef = useRef(null);
    const { socket } = useSocket();
    const navigate = useNavigate();

    const recipient = messageShow?.users?.[0] || {};

    useEffect(() => {
        selectedChat.current = messageShow;
        if (!messageShow?._id) return;

        const fetchData = async () => {
            setIsLoading(true);
            setErrorMessage("");
            try {
                const response = await getAllMessages(messageShow._id);
                if (response?.result) {
                    setMessages(response.result);
                } else {
                    setMessages([]);
                    setErrorMessage(response?.message || "Unable to load messages.");
                }
            } catch {
                setMessages([]);
                setErrorMessage("Unable to load messages. Please try again.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [messageShow]);

    useEffect(() => {
        if (newMessage?.chat_id && newMessage._id) {
            setMessages((prev) =>
                prev.some((item) => item._id === newMessage._id) ? prev : [...prev, newMessage]
            );
        }
    }, [newMessage]);

    useEffect(() => {
        if (messagesRef.current) {
            messagesRef.current.scrollTo({
                top: messagesRef.current.scrollHeight,
                behavior: "smooth",
            });
        }
    }, [messages, isLoading]);

    const handleSendMessage = async (e) => {
        if (e) e.preventDefault();
        const trimmedContent = message.trim();
        if (!trimmedContent || isSending || !selectedChat.current?._id) return;

        setIsSending(true);
        setErrorMessage("");

        try {
            const response = await sendMessgae({
                content: trimmedContent,
                chat_id: selectedChat.current._id,
                sender: userInfo._id,
            });

            if (response?.result) {
                socket?.emit("newMessage", response.result);
                setMessage("");
                setMessages((prev) => [...prev, response.result]);
            } else {
                setErrorMessage(response?.message || "Failed to send message.");
            }
        } catch {
            setErrorMessage("Failed to send message. Please try again.");
        } finally {
            setIsSending(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const formatTime = (dateValue) => {
        if (!dateValue) return "";
        return new Date(dateValue).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const renderMessageContent = (rawText = "", isOwn) => {
        const tokens = rawText.split(/(\s+)/);
        return tokens.map((token, idx) => {
            if (token && isWebUri(token)) {
                return (
                    <a key={idx} href={token} target="_blank" rel="noopener noreferrer" className={`underline underline-offset-2 break-all font-medium ${isOwn ? "text-[#11151C] hover:opacity-80" : "text-[#B8D4F5] hover:text-[#CBE0F8]"}`}>
                        {token}
                    </a>
                );
            }
            return <span key={idx}>{token}</span>;
        });
    };

    return (
        <div className="flex flex-col h-full w-full bg-[#161B24] text-[#F1F5FA]">
            <header className="px-4 py-3 border-b border-[#222B3A] bg-[#161B24] flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                    <button type="button" onClick={() => setMessageShow("")} aria-label="Back to conversations" className="w-8 h-8 rounded-xl bg-[#11151C] border border-[#222B3A] hover:border-[#2C374A] text-[#8E9EB3] hover:text-[#F1F5FA] flex items-center justify-center transition-colors cursor-pointer shrink-0">
                        <i className="fa fa-arrow-left text-xs" />
                    </button>

                    <div onClick={() => recipient.username && navigate(`/user?username=${recipient.username}`)} className="flex items-center gap-3 min-w-0 cursor-pointer group">
                        <div className="p-0.5 rounded-full border border-[#A5C8F2]/35 shrink-0">
                            <img alt={recipient.username || "User"} src={recipient.pic} className="w-9 h-9 rounded-full object-cover bg-[#11151C]" />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-1">
                                <h2 className="text-sm font-semibold text-[#F1F5FA] group-hover:text-[#B8D4F5] truncate transition-colors">
                                    {recipient.name}
                                </h2>
                                {recipient.verified && (
                                    <Verified verified={recipient.verified} />
                                )}
                            </div>
                            <p className="text-[11px] text-[#7B8B9E] truncate">
                                @{recipient.username}
                            </p>
                        </div>
                    </div>
                </div>

                {recipient.username && (
                    <button type="button" onClick={() => navigate(`/user?username=${recipient.username}`)} className="px-3 py-1.5 rounded-xl bg-[#11151C] border border-[#222B3A] hover:border-[#2C374A] text-xs font-medium text-[#B8C5D6] hover:text-[#F1F5FA] transition-colors cursor-pointer shrink-0">
                        Profile
                    </button>
                )}
            </header>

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

            {isLoading ? (
                <MessagesSkeleton />
            ) : (
                <div ref={messagesRef} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5 bg-[#11151C]/50">
                    {messages.length === 0 ? (
                        <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center p-6">
                            <div className="w-11 h-11 rounded-2xl bg-[#1B2330] border border-[#2A3548] flex items-center justify-center text-[#B3D1F4] mb-3">
                                <i className="far fa-paper-plane text-sm" />
                            </div>
                            <p className="text-xs font-semibold text-[#F1F5FA]">
                                No messages yet
                            </p>
                            <p className="text-[11px] text-[#7B8B9E] mt-1 max-w-xs">
                                Send a message to start your conversation with {recipient.name || "this user"}.
                            </p>
                        </div>
                    ) : (
                        messages.map((item, index) => {
                            const senderId = typeof item.sender === "object" ? item.sender?._id : item.sender;
                            const isOwn = senderId === userInfo._id;

                            return (
                                <div key={item._id || index} className={`w-full flex ${isOwn ? "justify-end" : "justify-start"}`}>
                                    <div className={`max-w-[78%] sm:max-w-[68%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words ${isOwn ? "bg-[#B8D4F5] text-[#11151C] rounded-br-sm font-medium" : "bg-[#1B2330] border border-[#222B3A] text-[#F1F5FA] rounded-bl-sm"}`}>
                                        <div>
                                            {renderMessageContent(item?.content, isOwn)}
                                        </div>
                                        <div className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${isOwn ? "text-[#11151C]/70" : "text-[#7B8B9E]"}`}>
                                            <span>
                                                {formatTime(item.createdAt)}
                                            </span>
                                            {isOwn && (
                                                <i className="fa fa-check-double text-[9px]" />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            <form onSubmit={handleSendMessage} className="p-3 sm:p-3.5 border-t border-[#222B3A] bg-[#161B24] flex items-end gap-2.5 shrink-0">
                <textarea rows={1} value={message} onChange={(e) => { setMessage(e.target.value); if (errorMessage) setErrorMessage(""); }} onKeyDown={handleKeyDown} disabled={isSending} placeholder="Write a message..." className="flex-1 resize-none px-3.5 py-2.5 text-xs sm:text-sm text-[#F1F5FA] placeholder-[#69788C] bg-[#11151C] border border-[#222B3A] rounded-xl outline-none transition-colors focus:border-[#A5C8F2] max-h-28 disabled:opacity-60" />
                <button type="submit" disabled={isSending || !message.trim()} aria-label="Send message" className="h-10 px-4 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0">
                    {isSending ? (
                        <span aria-hidden="true" className="w-3.5 h-3.5 rounded-full border-2 border-[#11151C]/25 border-t-[#11151C] animate-spin" />
                    ) : (
                        <>
                            <span className="hidden sm:inline">
                                Send
                            </span>
                            <i className="fa fa-paper-plane text-xs" />
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default Messages;