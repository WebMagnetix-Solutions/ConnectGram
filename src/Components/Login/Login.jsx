import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { userLogin } from "../../Utils/api/user";
import { setAuth } from "../../Auth";

const INITIAL_FORM_STATE = {
    username: "",
    password: "",
};

const Login = () => {
    const [formData, setFormData] = useState(INITIAL_FORM_STATE);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const navigate = useNavigate();
    const redirectTimerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
        };
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (errorMessage) {
            setErrorMessage("");
        }
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleLogin = async (e) => {
        e.preventDefault();

        const trimmedUsername = formData.username.trim();
        if (!trimmedUsername || !formData.password) {
            setErrorMessage("Please enter both username and password.");
            return;
        }

        if (isSubmitting) return;
        setIsSubmitting(true);
        setErrorMessage("");

        try {
            const response = await userLogin({
                username: trimmedUsername,
                password: formData.password,
            });

            if (response?.token) {
                setAuth(response.token, response.user);
                redirectTimerRef.current = setTimeout(() => {
                    navigate("/", { replace: true });
                }, 400);
            } else {
                setIsSubmitting(false);
                setErrorMessage(response?.message || "Invalid credentials.");
            }
        } catch {
            setIsSubmitting(false);
            setErrorMessage("Unable to sign in. Please try again.");
        }
    };

    return (
        <div className="min-h-screen w-full bg-[#11151C] text-[#F1F5FA] grid grid-cols-1 lg:grid-cols-2">
            <div className="hidden lg:flex flex-col justify-between p-12 bg-[#161B24] border-r border-[#222B3A] relative overflow-hidden select-none">
                <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_right,#222B3A_1px,transparent_1px),linear-gradient(to_bottom,#222B3A_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-30 pointer-events-none" />

                <div className="relative z-10 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#B8D4F5] text-[#11151C] font-bold text-sm flex items-center justify-center tracking-tighter">
                        CG
                    </div>
                    <span className="font-semibold text-base tracking-tight text-[#F1F5FA]">
                        Connect Gram
                    </span>
                </div>

                <div className="relative z-10 max-w-md mx-auto w-full space-y-4">
                    <div className="bg-[#11151C]/90 border border-[#222B3A] rounded-2xl p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            {["AK", "MR", "SL", "JD"].map((initials, index) => (
                                <div key={initials} className={`w-11 h-11 rounded-full p-0.5 ${index < 2 ? "border border-[#B8D4F5]" : "border border-[#2A3548]"}`}>
                                    <div className="w-full h-full rounded-full bg-[#1B2330] flex items-center justify-center text-xs font-semibold text-[#E4ECF5]">
                                        {initials}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <span className="text-[11px] font-medium text-[#B3D1F4] bg-[#1B2330] border border-[#A5C8F2]/20 px-2.5 py-1 rounded-full">
                            24h Stories
                        </span>
                    </div>

                    <div className="bg-[#11151C]/90 border border-[#222B3A] rounded-2xl p-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-[#1B2330] border border-[#2A3548] flex items-center justify-center text-xs font-semibold text-[#F1F5FA]">
                                    AR
                                </div>
                                <div>
                                    <div className="flex items-center gap-1.5">
                                        <p className="text-xs font-semibold text-[#F1F5FA]">
                                            alex.rivera
                                        </p>
                                        <i className="fa fa-check-circle text-[11px] text-[#B3D1F4]" />
                                    </div>
                                    <p className="text-[11px] text-[#7B8B9E]">
                                        Tokyo, Japan
                                    </p>
                                </div>
                            </div>
                            <span className="text-[11px] text-[#7B8B9E]">
                                2m ago
                            </span>
                        </div>

                        <div className="h-36 rounded-xl bg-[#161D28] border border-[#222B3A] flex flex-col justify-end p-4">
                            <p className="text-xs font-medium text-[#E4ECF5]">
                                Golden hour over Shibuya crossing.
                            </p>
                            <p className="text-[11px] text-[#8E9EB3] mt-0.5">
                                #photography #street #tokyo
                            </p>
                        </div>

                        <div className="flex items-center justify-between pt-1 text-xs text-[#8E9EB3]">
                            <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1.5 text-[#E4ECF5]">
                                    <i className="fas fa-heart text-red-400" /> 1,248
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <i className="far fa-comment" /> 84
                                </span>
                            </div>
                            <i className="fas fa-bookmark text-[#B3D1F4]" />
                        </div>
                    </div>
                </div>

                <div className="relative z-10 max-w-md">
                    <p className="text-lg font-medium tracking-tight text-[#F1F5FA] leading-snug">
                        Share moments, stories, and real-time conversations without the noise.
                    </p>
                    <p className="text-xs text-[#69788C] mt-2">
                        Connect Gram &bull; Built for creators and close circles.
                    </p>
                </div>
            </div>

            <div className="flex flex-col justify-center items-center px-4 sm:px-8 py-12">
                <div className="w-full max-w-[380px]">
                    <div className="flex lg:hidden items-center gap-2.5 mb-8">
                        <div className="w-8 h-8 rounded-lg bg-[#B8D4F5] text-[#11151C] font-bold text-sm flex items-center justify-center tracking-tighter">
                            CG
                        </div>
                        <span className="font-semibold text-base tracking-tight text-[#F1F5FA]">
                            Connect Gram
                        </span>
                    </div>

                    <div className="mb-7">
                        <h1 className="text-2xl font-semibold tracking-tight text-[#F1F5FA]">
                            Welcome back
                        </h1>
                        <p className="text-sm text-[#8E9EB3] mt-1">
                            Sign in to see updates from people you follow.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} noValidate className="bg-[#161B24] border border-[#222B3A] rounded-2xl p-6 space-y-5">
                        {errorMessage && (
                            <div role="alert" className="px-3.5 py-2.5 rounded-xl bg-red-950/40 border border-red-900/60 text-xs text-red-300">
                                {errorMessage}
                            </div>
                        )}

                        <div>
                            <label htmlFor="username" className="block text-xs font-medium text-[#B8C5D6] mb-1.5">
                                Username
                            </label>
                            <div className="relative flex items-center">
                                <span className="absolute left-3.5 text-sm text-[#69788C] select-none pointer-events-none">
                                    @
                                </span>
                                <input id="username" type="text" name="username" value={formData.username} onChange={handleInputChange} disabled={isSubmitting} placeholder="username" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required className="w-full pl-8 pr-3.5 py-2.5 text-sm text-[#F1F5FA] placeholder-[#69788C] bg-[#11151C] border border-[#222B3A] rounded-xl outline-none transition-colors focus:border-[#A5C8F2] disabled:opacity-60" />
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label htmlFor="password" className="block text-xs font-medium text-[#B8C5D6]">
                                    Password
                                </label>
                                <button type="button" onClick={() => navigate("/reset-password")} className="text-xs text-[#8E9EB3] hover:text-[#B8D4F5] transition-colors cursor-pointer">
                                    Forgot password?
                                </button>
                            </div>
                            <div className="relative flex items-center">
                                <input id="password" type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleInputChange} disabled={isSubmitting} placeholder="Enter your password" autoComplete="current-password" required className="w-full pl-3.5 pr-14 py-2.5 text-sm text-[#F1F5FA] placeholder-[#69788C] bg-[#11151C] border border-[#222B3A] rounded-xl outline-none transition-colors focus:border-[#A5C8F2] disabled:opacity-60" />
                                <button type="button" onClick={() => setShowPassword((prev) => !prev)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3.5 text-xs font-medium text-[#8E9EB3] hover:text-[#B8D4F5] transition-colors cursor-pointer select-none">
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="w-full h-10 px-4 rounded-xl text-sm font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] active:scale-[0.99] transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer">
                            {isSubmitting ? (
                                <>
                                    <span aria-hidden="true" className="w-4 h-4 rounded-full border-2 border-[#11151C]/25 border-t-[#11151C] animate-spin" />
                                    <span>
                                        Signing in...
                                    </span>
                                </>
                            ) : (
                                "Sign in"
                            )}
                        </button>
                    </form>

                    <p className="text-xs text-[#8E9EB3] text-center mt-6">
                        New to Connect Gram?{" "}
                        <button type="button" onClick={() => navigate("/signup")} className="text-[#B8D4F5] font-medium hover:underline cursor-pointer">
                            Create an account
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;