import { Fragment } from "react";
import { useLocation, useNavigate } from "react-router";

const NAV_ITEMS = [
    { label: "Home", path: "/", icon: "fa fa-home" },
    { label: "Search", path: "/search", icon: "fa fa-search" },
    { label: "Create", path: "/new-post", icon: "far fa-square-plus" },
    { label: "Messages", path: "/messenger", icon: "fab fa-facebook-messenger" },
    { label: "Profile", path: "/my-profile", icon: "fa fa-user" },
];

const SideBar = () => {
    const { pathname } = useLocation();
    const navigate = useNavigate();

    const handleNavigation = (path) => {
        navigate(path);
    };

    return (
        <Fragment>
            <aside className="hidden sm:flex flex-col justify-between sm:col-span-1 md:col-span-3 lg:col-span-2 h-screen sticky top-0 bg-[#11151C] border-r border-[#222B3A] px-3 py-6 select-none">
                <div className="space-y-8">
                    <div onClick={() => handleNavigation("/")} className="flex items-center justify-center md:justify-start gap-2.5 px-2 cursor-pointer">
                        <img src="./logo.png" alt="Connect Gram" className="h-7 w-auto object-contain hidden md:block" />
                        <div className="md:hidden w-8 h-8 rounded-lg bg-[#B8D4F5] text-[#11151C] font-bold text-xs flex items-center justify-center tracking-tighter">
                            CG
                        </div>
                    </div>

                    <nav className="space-y-1.5">
                        {NAV_ITEMS.map((item) => {
                            const isActive = pathname === item.path;
                            return (
                                <button key={item.path} type="button" onClick={() => handleNavigation(item.path)} aria-label={item.label} className={`w-full flex items-center justify-center md:justify-start gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${isActive ? "bg-[#1B2330] text-[#F1F5FA] border border-[#A5C8F2]/25" : "text-[#8E9EB3] border border-transparent hover:text-[#E4ECF5] hover:bg-[#161D28]"}`}>
                                    <i className={`${item.icon} w-5 text-center text-base ${isActive ? "text-[#B3D1F4]" : "text-[#7B8B9E]"}`} />
                                    <span className="hidden md:inline tracking-tight">
                                        {item.label}
                                    </span>
                                </button>
                            );
                        })}
                    </nav>
                </div>

                <div className="hidden md:block pt-4 border-t border-[#1F2735] px-2">
                    <p className="text-[11px] text-[#69788C]">
                        Connect Gram
                    </p>
                </div>
            </aside>

            <nav className="sm:hidden fixed bottom-0 inset-x-0 h-14 bg-[#11151C]/95 backdrop-blur-md border-t border-[#222B3A] z-20 flex items-center justify-around px-2">
                {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.path;
                    return (
                        <button key={item.path} type="button" onClick={() => handleNavigation(item.path)} aria-label={item.label} className={`flex flex-col items-center justify-center w-12 h-10 rounded-xl transition-colors cursor-pointer ${isActive ? "text-[#F1F5FA] bg-[#1B2330] border border-[#A5C8F2]/25" : "text-[#7B8B9E] hover:text-[#E4ECF5]"}`}>
                            <i className={`${item.icon} text-lg`} />
                        </button>
                    );
                })}
            </nav>
        </Fragment>
    );
};

export default SideBar;