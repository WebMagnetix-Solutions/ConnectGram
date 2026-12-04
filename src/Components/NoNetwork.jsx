import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

const NoNetwork = () => {
    const [isChecking, setIsChecking] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        localStorage.removeItem("lostInternet");

        const handleOnline = () => {
            navigate("/", { replace: true });
        };

        window.addEventListener("online", handleOnline);
        return () => window.removeEventListener("online", handleOnline);
    }, [navigate]);

    const handleRetry = () => {
        if (isChecking) return;
        setIsChecking(true);
        setStatusMessage("");

        setTimeout(() => {
            if (navigator.onLine) {
                navigate("/", { replace: true });
            } else {
                setStatusMessage("Still offline. Check your Wi-Fi or mobile data and try again.");
                setIsChecking(false);
            }
        }, 500);
    };

    return (
        <div className="min-h-screen w-full bg-[#11151C] text-[#F1F5FA] flex items-center justify-center p-4">
            <div className="w-full max-w-[400px] bg-[#161B24] border border-[#222B3A] rounded-2xl p-7 text-center shadow-2xl">
                <div className="w-12 h-12 rounded-2xl bg-[#1B2330] border border-[#2A3548] flex items-center justify-center mx-auto mb-4 text-[#B3D1F4]">
                    <i className="fa fa-wifi text-lg" />
                </div>

                <h1 className="text-lg font-semibold tracking-tight text-[#F1F5FA]">
                    No internet connection
                </h1>
                <p className="text-xs text-[#8E9EB3] mt-1.5 leading-relaxed">
                    Connect Gram couldn&apos;t reach the network. Check your connection and try again.
                </p>

                {statusMessage && (
                    <div role="alert" className="mt-4 px-3.5 py-2 rounded-xl bg-red-950/40 border border-red-900/60 text-xs text-red-300">
                        {statusMessage}
                    </div>
                )}

                <div className="mt-6 flex flex-col gap-2.5">
                    <button type="button" onClick={handleRetry} disabled={isChecking} aria-busy={isChecking} className="w-full h-10 px-4 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] active:scale-[0.99] disabled:opacity-60 flex items-center justify-center gap-2 transition-all cursor-pointer">
                        {isChecking ? (
                            <>
                                <span aria-hidden="true" className="w-3.5 h-3.5 rounded-full border-2 border-[#11151C]/25 border-t-[#11151C] animate-spin" />
                                <span>
                                    Checking connection...
                                </span>
                            </>
                        ) : (
                            <>
                                <i className="fa fa-rotate-right text-[11px]" />
                                <span>
                                    Try again
                                </span>
                            </>
                        )}
                    </button>
                </div>

                <p className="text-[11px] text-[#69788C] mt-4">
                    We&apos;ll automatically reconnect once you&apos;re back online.
                </p>
            </div>
        </div>
    );
};

export default NoNetwork;