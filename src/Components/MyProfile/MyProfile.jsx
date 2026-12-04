import { Fragment, useEffect, useState } from "react";
import { getFollowers, getFollowings, getMe } from "../../Utils/api/user";
import { getMyData, removeAuth } from "../../Auth";
import MyPosts from "./MyPosts";
import { useNavigate } from "react-router";
import EditProfile from "../Modal/EditProfile";
import FollowList from "../Modal/FollowList";
import Verified from "../Verified";
import CreateMention from "../CreateMention";

const PROFILE_TABS = [
    { id: "image", label: "Posts", icon: "fa fa-th" },
    { id: "video", label: "Videos", icon: "fa fa-play-circle" },
    { id: "saved", label: "Saved", icon: "far fa-bookmark" },
];

const MyProfileSkeleton = () => {
    return (
        <div className="w-full max-w-3xl mx-auto">
            <section className="bg-[#161B24] border border-[#222B3A] rounded-2xl p-5 sm:p-6 mb-6 animate-pulse">
                <div className="flex flex-col sm:flex-row sm:items-start gap-5 sm:gap-6">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#1B2330] shrink-0" />
                    <div className="flex-1 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="space-y-2">
                                <div className="w-36 h-4 rounded bg-[#1B2330]" />
                                <div className="w-24 h-3 rounded bg-[#1B2330]" />
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-24 h-8 rounded-xl bg-[#1B2330]" />
                                <div className="w-20 h-8 rounded-xl bg-[#1B2330]" />
                            </div>
                        </div>
                        <div className="space-y-2 pt-1">
                            <div className="w-3/4 h-3 rounded bg-[#1B2330]" />
                            <div className="w-1/2 h-3 rounded bg-[#1B2330]" />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-3 border-t border-[#222B3A] mt-5 pt-4 gap-3">
                    {[0, 1, 2].map((slot) => (
                        <div key={slot} className="h-5 w-20 rounded bg-[#1B2330]" />
                    ))}
                </div>
            </section>

            <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-[#161B24] border border-[#222B3A] rounded-2xl mb-5 animate-pulse">
                {[0, 1, 2].map((slot) => (
                    <div key={slot} className="h-8 rounded-xl bg-[#1B2330]" />
                ))}
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 animate-pulse">
                {[0, 1, 2, 3, 4, 5].map((slot) => (
                    <div key={slot} className="aspect-square rounded-2xl bg-[#161B24] border border-[#222B3A]" />
                ))}
            </div>
        </div>
    );
};

const MyProfile = () => {
    const [myData, setMyData] = useState(null);
    const [selected, setSelected] = useState("image");
    const [isEdit, setEdit] = useState(false);
    const [followList, setFollowList] = useState({ title: "", list: [] });
    const [isLoading, setIsLoading] = useState(true);
    const [loadingFollowType, setLoadingFollowType] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setErrorMessage("");
            try {
                const user = getMyData();
                if (!user?._id) {
                    navigate("/login", { replace: true });
                    return;
                }
                const response = await getMe(user._id);
                if (response?.result) {
                    setMyData(response.result);
                } else {
                    setErrorMessage(response?.message || "Unable to load profile.");
                }
            } catch {
                setErrorMessage("Failed to load profile. Please try again.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [navigate]);

    const handleLogOut = () => {
        removeAuth();
        navigate("/login", { replace: true });
    };

    const fetchFollow = async (type, userId) => {
        if (!userId || loadingFollowType) return;
        setLoadingFollowType(type);
        setErrorMessage("");
        try {
            const response =
                type === "Followers"
                    ? await getFollowers(userId)
                    : await getFollowings(userId);
            if (response?.result) {
                setFollowList({ title: type, list: response.result });
            } else {
                setErrorMessage(response?.message || `Could not load ${type.toLowerCase()}.`);
            }
        } catch {
            setErrorMessage(`Could not load ${type.toLowerCase()}. Please try again.`);
        } finally {
            setLoadingFollowType("");
        }
    };

    if (isLoading) {
        return <MyProfileSkeleton />;
    }

    if (!myData) {
        return (
            <div className="w-full max-w-3xl mx-auto">
                <div className="bg-[#161B24] border border-[#222B3A] rounded-2xl p-10 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-[#1B2330] border border-[#2A3548] flex items-center justify-center mx-auto mb-3.5 text-[#B3D1F4]">
                        <i className="far fa-user text-lg" />
                    </div>
                    <p className="text-sm font-semibold text-[#F1F5FA]">
                        Profile unavailable
                    </p>
                    <p className="text-xs text-[#8E9EB3] mt-1 mb-5">
                        {errorMessage || "Unable to load your profile details right now."}
                    </p>
                    <button type="button" onClick={() => navigate("/")} className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] transition-colors cursor-pointer">
                        Back to feed
                    </button>
                </div>
            </div>
        );
    }

    return (
        <Fragment>
            <FollowList list={followList} setMyData={setMyData} myData={myData} setFollowList={setFollowList} />
            <EditProfile myData={myData} setMyData={setMyData} setEdit={setEdit} isEdit={isEdit} />

            <div className="w-full max-w-3xl mx-auto text-[#F1F5FA]">
                {errorMessage && (
                    <div role="alert" className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-950/40 border border-red-900/60 text-xs text-red-300 flex items-center justify-between gap-2">
                        <span>
                            {errorMessage}
                        </span>
                        <button type="button" onClick={() => setErrorMessage("")} aria-label="Dismiss message" className="text-red-300/80 hover:text-red-200 cursor-pointer shrink-0">
                            <i className="fa fa-times text-[11px]" />
                        </button>
                    </div>
                )}

                <section className="bg-[#161B24] border border-[#222B3A] rounded-2xl p-5 sm:p-6 mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-5 sm:gap-6">
                        <div className="p-1 rounded-full border border-[#A5C8F2]/35 shrink-0 self-start">
                            <img src={myData.pic} alt={myData.username} className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover bg-[#11151C]" />
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                        <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-[#F1F5FA] truncate">
                                            {myData.name || myData.username}
                                        </h1>
                                        <Verified verified={myData.verified} />
                                    </div>
                                    <p className="text-xs text-[#7B8B9E] truncate mt-0.5">
                                        @{myData.username}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button type="button" onClick={() => setEdit(true)} className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] transition-colors cursor-pointer">
                                        Edit profile
                                    </button>
                                    <button type="button" onClick={handleLogOut} title="Sign out" aria-label="Sign out" className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[#11151C] text-[#8E9EB3] border border-[#222B3A] hover:text-red-400 hover:border-red-500/30 hover:bg-red-950/20 transition-colors flex items-center gap-1.5 cursor-pointer">
                                        <i className="fa fa-sign-out text-xs" />
                                        <span className="hidden sm:inline">
                                            Sign out
                                        </span>
                                    </button>
                                </div>
                            </div>

                            <div className="mt-3.5 text-xs sm:text-sm leading-relaxed text-[#B8C5D6] max-w-xl wrap-break-word">
                                {myData.bio ? (
                                    <CreateMention text={myData.bio} />
                                ) : (
                                    <span className="text-[#69788C]">
                                        No bio added yet.
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 border-t border-[#222B3A] mt-5 pt-4">
                        <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-1.5">
                            <span className="text-sm sm:text-base font-semibold text-[#F1F5FA]">
                                {(myData.posts?.length || 0).toLocaleString()}
                            </span>
                            <span className="text-xs text-[#7B8B9E]">
                                Posts
                            </span>
                        </div>

                        <button type="button" disabled={Boolean(loadingFollowType)} onClick={() => fetchFollow("Followers", myData._id)} className="flex flex-col sm:flex-row sm:items-baseline sm:gap-1.5 text-left group cursor-pointer disabled:opacity-60">
                            <span className="text-sm sm:text-base font-semibold text-[#F1F5FA] group-hover:text-[#B8D4F5] transition-colors">
                                {(myData.followers?.length || 0).toLocaleString()}
                            </span>
                            <span className="text-xs text-[#7B8B9E] group-hover:text-[#E4ECF5] transition-colors">
                                {loadingFollowType === "Followers" ? "Loading..." : "Followers"}
                            </span>
                        </button>

                        <button type="button" disabled={Boolean(loadingFollowType)} onClick={() => fetchFollow("Followings", myData._id)} className="flex flex-col sm:flex-row sm:items-baseline sm:gap-1.5 text-left group cursor-pointer disabled:opacity-60">
                            <span className="text-sm sm:text-base font-semibold text-[#F1F5FA] group-hover:text-[#B8D4F5] transition-colors">
                                {(myData.following?.length || 0).toLocaleString()}
                            </span>
                            <span className="text-xs text-[#7B8B9E] group-hover:text-[#E4ECF5] transition-colors">
                                {loadingFollowType === "Followings" ? "Loading..." : "Following"}
                            </span>
                        </button>
                    </div>
                </section>

                <div className="sticky top-0 z-20 bg-[#11151C]/95 backdrop-blur-md pb-4">
                    <nav aria-label="Profile content tabs" className="grid grid-cols-3 gap-1.5 p-1.5 bg-[#161B24] border border-[#222B3A] rounded-2xl">
                        {PROFILE_TABS.map((tab) => {
                            const isActive = selected === tab.id;
                            return (
                                <button key={tab.id} type="button" onClick={() => setSelected(tab.id)} className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${isActive ? "bg-[#B8D4F5] text-[#11151C]" : "text-[#8E9EB3] hover:text-[#F1F5FA] hover:bg-[#1B2330]"}`}>
                                    <i className={`${tab.icon} text-xs`} />
                                    <span>
                                        {tab.label}
                                    </span>
                                </button>
                            );
                        })}
                    </nav>
                </div>

                <div>
                    <MyPosts type={selected} />
                </div>
            </div>
        </Fragment>
    );
};

export default MyProfile;