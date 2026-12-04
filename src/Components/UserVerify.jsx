import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { validUser } from "../Utils/api/user";
import Page404 from "./Page404";

const verificationRequests = new Map();

const verifyOnce = (id) => {
    if (!verificationRequests.has(id)) {
        verificationRequests.set(id, validUser(id));
    }
    return verificationRequests.get(id);
};

const UserVerifySkeleton = () => {
    return (
        <div className="animate-pulse flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-[#1B2330] border border-[#2A3548] mb-4" />
            <div className="w-20 h-5 rounded-full bg-[#1B2330] mb-3" />
            <div className="w-40 h-5 rounded bg-[#1B2330]" />
            <div className="w-56 h-3 rounded bg-[#1B2330] mt-2.5" />
            <div className="w-44 h-3 rounded bg-[#1B2330] mt-1.5" />
            <div className="w-full h-10 rounded-xl bg-[#1B2330] mt-6" />
        </div>
    );
};

const UserVerify = () => {
    const { id } = useParams();
    const [status, setStatus] = useState("verifying");
    const [statusMessage, setStatusMessage] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        if (!id) {
            setStatus("invalid");
            return;
        }

        let isCancelled = false;

        const verifyAccount = async () => {
            setStatus("verifying");
            try {
                const response = await verifyOnce(id);
                if (isCancelled) return;

                if (response?.result) {
                    setStatusMessage(
                        response.message || "Your account has been verified."
                    );
                    setStatus("verified");
                } else {
                    verificationRequests.delete(id);
                    setStatusMessage(
                        response?.message || "Your account verification failed."
                    );
                    setStatus("invalid");
                }
            } catch {
                if (isCancelled) return;
                verificationRequests.delete(id);
                setStatus("invalid");
                setStatusMessage("Failed to verify your account. Please try again.");
            }
        };

        verifyAccount();

        return () => {
            isCancelled = true;
        };
    }, [id]);

    if (status === "invalid") {
        return <Page404 />;
    }

    return (
        <div className="min-h-screen w-full bg-[#11151C] text-[#F1F5FA] flex items-center justify-center p-4">
            <div className="w-full max-w-100 bg-[#161B24] border border-[#222B3A] rounded-2xl p-7 text-center shadow-2xl">
                <div className="flex items-center justify-center gap-2.5 mb-6">
                    <div className="w-7 h-7 rounded-lg bg-[#B8D4F5] text-[#11151C] font-bold text-xs flex items-center justify-center tracking-tighter">
                        CG
                    </div>
                    <span className="font-semibold text-sm tracking-tight text-[#F1F5FA]">
                        Connect Gram
                    </span>
                </div>

                {status === "verifying" || !statusMessage ? (
                    <UserVerifySkeleton />
                ) : (
                    <>
                        <div className="w-12 h-12 rounded-2xl bg-[#1B2330] border border-[#A5C8F2]/30 flex items-center justify-center mx-auto mb-4 text-[#B8D4F5]">
                            <i className="fa fa-check text-lg" />
                        </div>

                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1B2330] border border-[#A5C8F2]/25 text-[11px] font-medium text-[#B3D1F4] mb-3">
                            <i className="fa fa-check-circle text-[10px]" />
                            <span>Verified</span>
                        </div>

                        <h1 className="text-lg font-semibold tracking-tight text-[#F1F5FA]">
                            Account verified
                        </h1>
                        <p className="text-xs text-[#8E9EB3] mt-1.5 leading-relaxed">
                            {statusMessage}
                        </p>

                        <button type="button" onClick={() => navigate("/login", { replace: true })} className="mt-6 w-full h-10 px-4 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] active:scale-[0.99] transition-all cursor-pointer">
                            Continue to sign in
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default UserVerify;