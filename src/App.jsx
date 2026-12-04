import { useEffect, useState } from "react";
import AppRouter from "./Routes/Routes";
import { v4 as uuidv4 } from "uuid";
import { useSocket } from "./Hooks/Context";

const App = () => {
    const { socket } = useSocket();
    const [incomingAlert, setIncomingAlert] = useState(null);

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
            if (window.location.pathname === "/messenger") return;
            if (response?.sender?.name) {
                setIncomingAlert({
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

    useEffect(() => {
        let touchTime = null;

        const touchStart = () => {
            touchTime = Date.now();
        };

        const touchEnd = (e) => {
            if (!touchTime) return;
            const touchDuration = Date.now() - touchTime;
            touchTime = null;
            if (touchDuration > 300 && e.cancelable) {
                e.preventDefault();
            }
        };

        const handleConnectionChange = () => {
            if (navigator.onLine) {
                if (window.location.pathname.startsWith("/lost/connection/")) {
                    window.location.href = "/";
                }
            } else if (!window.location.pathname.startsWith("/lost/connection/")) {
                const route = uuidv4();
                localStorage.setItem("lostInternet", route);
                window.location.href = `/lost/connection/${route}`;
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === "F12" || (e.ctrlKey && e.shiftKey && e.key.toUpperCase() === "I")) {
                e.preventDefault();
            }
        };

        if (!navigator.onLine && !window.location.pathname.startsWith("/lost/connection/")) {
            handleConnectionChange();
        }

        document.body.style.overscrollBehavior = "none";
        window.addEventListener("online", handleConnectionChange);
        window.addEventListener("offline", handleConnectionChange);
        document.addEventListener("touchstart", touchStart, { passive: true });
        document.addEventListener("touchend", touchEnd);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overscrollBehavior = "";
            window.removeEventListener("online", handleConnectionChange);
            window.removeEventListener("offline", handleConnectionChange);
            document.removeEventListener("touchstart", touchStart);
            document.removeEventListener("touchend", touchEnd);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    return (
        <div className="min-h-screen w-full bg-[#11151C] text-[#F1F5FA] antialiased">
            {incomingAlert && (
                <div role="status" className="fixed top-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-xs px-4 py-3 rounded-2xl bg-[#161B24] border border-[#A5C8F2]/30 shadow-2xl flex items-center justify-between gap-3 text-xs">
                    <button type="button" onClick={() => { setIncomingAlert(null); window.location.href = "/messenger"; }} className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group flex-1">
                        <span className="w-2 h-2 rounded-full bg-[#B8D4F5] shrink-0" />
                        <p className="truncate text-[#E4ECF5] group-hover:text-[#F1F5FA] transition-colors">
                            <span className="font-semibold text-[#F1F5FA]">
                                {incomingAlert.senderName}
                            </span>
                            {incomingAlert.content ? `: ${incomingAlert.content}` : " sent you a message"}
                        </p>
                    </button>
                    <button type="button" onClick={() => setIncomingAlert(null)} aria-label="Dismiss notification" className="text-[#8E9EB3] hover:text-[#F1F5FA] transition-colors cursor-pointer shrink-0">
                        <i className="fa fa-times text-[11px]" />
                    </button>
                </div>
            )}

            <AppRouter />
        </div>
    );
};

export default App;