import { useNavigate } from "react-router";

const Page404 = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen w-full bg-[#11151C] text-[#F1F5FA] flex items-center justify-center p-4">
            <div className="w-full max-w-[400px] bg-[#161B24] border border-[#222B3A] rounded-2xl p-7 text-center shadow-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B2330] border border-[#A5C8F2]/25 text-xs font-mono font-semibold text-[#B3D1F4] mb-4">
                    <span>404</span>
                    <span className="text-[#69788C]">&bull;</span>
                    <span>Not Found</span>
                </div>

                <h1 className="text-lg font-semibold tracking-tight text-[#F1F5FA]">
                    Page doesn&apos;t exist
                </h1>
                <p className="text-xs text-[#8E9EB3] mt-1.5 leading-relaxed">
                    The link you followed may be broken, or the page may have been removed from Connect Gram.
                </p>

                <div className="mt-6 flex items-center gap-2.5">
                    <button type="button" onClick={() => navigate(-1)} className="flex-1 h-10 px-4 rounded-xl text-xs font-medium bg-[#11151C] border border-[#222B3A] text-[#B8C5D6] hover:text-[#F1F5FA] hover:border-[#2C374A] flex items-center justify-center gap-2 transition-colors cursor-pointer">
                        <i className="fa fa-arrow-left text-[11px]" />
                        <span>
                            Go back
                        </span>
                    </button>

                    <button type="button" onClick={() => navigate("/", { replace: true })} className="flex-1 h-10 px-4 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] active:scale-[0.99] flex items-center justify-center gap-2 transition-all cursor-pointer">
                        <i className="fa fa-home text-[11px]" />
                        <span>
                            Home feed
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Page404;