import { useLocation, useNavigate } from "react-router";
import ChatPage from "../../Pages/ChatPage";
import Feed from "../Feed/Feed";
import MyProfile from "../MyProfile/MyProfile";
import NewPost from "../NewPost/NewPost";
import Search from "../Search/Search";
import SinglePost from "../SinglePost/SinglePost";
import ViewUserProfile from "../ViewUserProfile/ViewUserProfile";

const ROUTE_CONFIG = {
    "/": { component: Feed, layout: "default", isNeedSuggestions: true },
    "/search": { component: Search, layout: "default" },
    "/new-post": { component: NewPost, layout: "wide" },
    "/my-profile": { component: MyProfile, layout: "default" },
    "/post": { component: SinglePost, layout: "default", isNeedSuggestions: true },
    "/messenger": { component: ChatPage, layout: "wide" },
    "/user": { component: ViewUserProfile, layout: "default" },
};

const Home = () => {
    const { pathname } = useLocation();
    const navigate = useNavigate();

    const activeRoute = ROUTE_CONFIG[pathname];
    const ActiveComponent = activeRoute?.component;
    console.log(pathname);
    const isNeedSuggestions = activeRoute.isNeedSuggestions;

    return (
        <main className={`col-span-12 sm:col-span-11 md:col-span-9 ${isNeedSuggestions ? "lg:col-span-6" : "lg:col-span-10"} min-h-screen w-full mx-auto bg-[#11151C] text-[#F1F5FA] px-3 sm:px-6 pt-4 sm:pt-6 pb-20 sm:pb-8 flex justify-center`}>
            <div className="w-full max-w-full">
                {ActiveComponent ? (
                    <ActiveComponent />
                ) : (
                    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center border border-[#222B3A] bg-[#161B24] rounded-2xl p-8">
                        <p className="text-xs font-medium uppercase tracking-wider text-[#69788C] mb-2">
                            404
                        </p>
                        <h2 className="text-lg font-semibold text-[#F1F5FA]">
                            Page not found
                        </h2>
                        <p className="text-sm text-[#8E9EB3] mt-1 mb-5">
                            The view you are looking for does not exist or has moved.
                        </p>
                        <button type="button" onClick={() => navigate("/")} className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] transition-colors cursor-pointer">
                            Return to Feed
                        </button>
                    </div>
                )}
            </div>
        </main>
    );
};

export default Home;