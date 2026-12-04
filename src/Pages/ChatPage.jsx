import { useEffect, useRef, useState } from "react";
import ChatList from "../Components/Messages/ChatList";
import Messages from "../Components/Messages/Messages";
import { useSocket } from "../Hooks/Context";
import { getMyData } from "../Auth";

const ChatPage = () => {
    const [messageShow, setMessageShow] = useState("");
    const currentChat = useRef(null);
    const { socket } = useSocket();
    const [newMessage, setNewMessage] = useState({});
    const [refreshList, setRefreshList] = useState(0);
    const [incomingAlert, setIncomingAlert] = useState(null);
    const userInfo = getMyData();

    useEffect(() => {
        if (socket && userInfo?._id) {
            socket.emit("setup", userInfo._id);
        }
    }, [socket, userInfo?._id]);

    useEffect(() => {
        currentChat.current = messageShow || null;
        if (messageShow && incomingAlert?.chatId === messageShow._id) {
            setIncomingAlert(null);
        }
    }, [messageShow, incomingAlert?.chatId]);

    useEffect(() => {
        if (!incomingAlert) return;
        const timer = setTimeout(() => {
            setIncomingAlert(null);
        }, 4500);
        return () => clearTimeout(timer);
    }, [incomingAlert]);

    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (response) => {
            setRefreshList(Date.now());
            if (response?.chat_id?._id === currentChat.current?._id) {
                setNewMessage(response);
            } else if (response?.sender?.name) {
                setIncomingAlert({
                    chatId: response.chat_id?._id,
                    senderName: response.sender.name,
                    content: response.content,
                });
            }
        };

        socket.on("ReceivedMessage", handleNewMessage);
        return () => {
            socket.off("ReceivedMessage", handleNewMessage);
        };
    }, [socket]);

    return (
        <div className="w-full max-w-4xl mx-auto h-[calc(100vh-5rem)] sm:h-[calc(100vh-3rem)] flex flex-col text-[#F1F5FA]">
            {incomingAlert && (
                <div role="status" className="mb-3 px-4 py-2.5 rounded-2xl bg-[#161B24] border border-[#A5C8F2]/30 flex items-center justify-between gap-3 text-xs shadow-lg shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-2 h-2 rounded-full bg-[#B8D4F5] shrink-0" />
                        <p className="truncate text-[#E4ECF5]">
                            <span className="font-semibold text-[#F1F5FA]">
                                {incomingAlert.senderName}
                            </span>
                            {incomingAlert.content ? `: ${incomingAlert.content}` : " sent you a message"}
                        </p>
                    </div>
                    <button type="button" onClick={() => setIncomingAlert(null)} aria-label="Dismiss notification" className="text-[#8E9EB3] hover:text-[#F1F5FA] transition-colors cursor-pointer shrink-0">
                        <i className="fa fa-times text-[11px]" />
                    </button>
                </div>
            )}

            <div className="flex-1 min-h-0 w-full bg-[#161B24] border border-[#222B3A] rounded-2xl overflow-hidden flex flex-col">
                {messageShow ? (
                    <Messages newMessage={newMessage} messageShow={messageShow} setMessageShow={setMessageShow} />
                ) : (
                    <ChatList messageShow={messageShow} newMessage={refreshList} setMessageShow={setMessageShow} />
                )}
            </div>
        </div>
    );
};

export default ChatPage;