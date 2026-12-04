import { Fragment, useEffect, useState } from "react";
import { followOrUnfollow, getFollowers, getFollowings, getMe, getUserByUsername } from "../../Utils/api/user";
import { getMyData } from "../../Auth";
import { useLocation, useNavigate } from "react-router";
import ViewUserPosts from "./ViewUserPosts";
import { createChat } from "../../Utils/api/chat";
import FollowList from "../Modal/FollowList";
import Verified from "../Verified";
import CreateMention from "../CreateMention";

const USER_TABS = [
    { id: "image", label: "Posts", icon: "fa fa-th" },
    { id: "video", label: "Videos", icon: "fa fa-play-circle" },
];

const ViewUserProfileSkeleton = () => {
    return (
        <div className="w-full max-w-3xl mx-auto">
            <div className="mb-4 flex items-center justify-between">
                <div className="w-16 h-7 rounded-xl bg-[#161B24] border border-[#222B3A] animate-pulse" />
                <div className="w-14 h-3 rounded bg-[#161B24] animate-pulse" />
            </div>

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
                                <div className="w-20 h-8 rounded-xl bg-[#1B2330]" />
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

            <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#161B24] border border-[#222B3A] rounded-2xl mb-5 animate-pulse">
                {[0, 1].map((slot) => (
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

const ViewUserProfile = () => {
    const [userData, setUserData] = useState(null);
    const [userInfo, setUserInfo] = useState(null);
    const [selected, setSelected] = useState("image");
    const [followList, setFollowList] = useState({ title: "", list: [] });
    const [isLoading, setIsLoading] = useState(true);
    const [isFollowingBusy, setIsFollowingBusy] = useState(false);
    const [isMessagingBusy, setIsMessagingBusy] = useState(false);
    const [loadingFollowType, setLoadingFollowType] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const location = useLocation();
    const searchUsername = new URLSearchParams(location.search).get("username");
    const navigate = useNavigate();

    useEffect(() => {
        if (!searchUsername) {
            navigate("/search", { replace: true });
            return;
        }

        const fetchData = async () => {
            setIsLoading(true);
            setErrorMessage("");
            setSelected("image");

            try {
                const authUser = getMyData();
                const [targetRes, currentRes] = await Promise.all([
                    getUserByUsername(searchUsername),
                    authUser?._id ? getMe(authUser._id) : Promise.resolve(null),
                ]);

                if (currentRes?.result) {
                    setUserInfo(currentRes.result);
                } else if (authUser) {
                    setUserInfo(authUser);
                }

                if (targetRes?.result) {
                    setUserData(targetRes.result);
                } else {
                    setUserData(null);
                    setErrorMessage(targetRes?.message || "User profile not found.");
                }
            } catch {
                setUserData(null);
                setErrorMessage("Failed to load user profile. Please try again.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [searchUsername, navigate]);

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

    const manageFollow = async () => {
        if (!userInfo?._id || !userData?._id || isFollowingBusy) return;
        setIsFollowingBusy(true);
        setErrorMessage("");

        try {
            const response = await followOrUnfollow(userInfo._id, userData._id);
            if (response?.following) {
                setUserData((prev) => {
                    const currentFollowers = Array.isArray(prev?.followers) ? prev.followers : [];
                    const alreadyFollowing = currentFollowers.includes(userInfo._id);
                    return {
                        ...prev,
                        followers: alreadyFollowing
                            ? currentFollowers.filter((id) => id !== userInfo._id)
                            : [...currentFollowers, userInfo._id],
                    };
                });

                setUserInfo((prev) => {
                    if (!prev) return prev;
                    const currentFollowing = Array.isArray(prev.following) ? prev.following : [];
                    const alreadyFollowing = currentFollowing.includes(userData._id);
                    return {
                        ...prev,
                        following: alreadyFollowing
                            ? currentFollowing.filter((id) => id !== userData._id)
                            : [...currentFollowing, userData._id],
                    };
                });
            } else {
                setErrorMessage(response?.message || "Unable to update follow status.");
            }
        } catch {
            setErrorMessage("Unable to update follow status. Please try again.");
        } finally {
            setIsFollowingBusy(false);
        }
    };

    const handleStartChat = async () => {
        if (!userInfo?._id || !userData?._id || isMessagingBusy) return;
        setIsMessagingBusy(true);
        setErrorMessage("");

        try {
            const response = await createChat(userInfo._id, userData._id);
            if (response?.result) {
                navigate("/messenger");
            } else {
                setErrorMessage(response?.message || "Unable to open conversation.");
            }
        } catch {
            setErrorMessage("Unable to open conversation. Please try again.");
        } finally {
            setIsMessagingBusy(false);
        }
    };

    if (isLoading) {
        return <ViewUserProfileSkeleton />;
    }

    if (!userData?._id) {
        return (
            <div className="w-full max-w-3xl mx-auto">
                <div className="bg-[#161B24] border border-[#222B3A] rounded-2xl p-10 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-[#1B2330] border border-[#2A3548] flex items-center justify-center mx-auto mb-3.5 text-[#B3D1F4]">
                        <i className="far fa-user text-lg" />
                    </div>
                    <p className="text-sm font-semibold text-[#F1F5FA]">
                        Account not found
                    </p>
                    <p className="text-xs text-[#8E9EB3] mt-1 mb-5">
                        {errorMessage || "This profile may have been removed or the username is incorrect."}
                    </p>
                    <button type="button" onClick={() => navigate("/search")} className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] transition-colors cursor-pointer">
                        Search users
                    </button>
                </div>
            </div>
        );
    }

    const isOwnProfile = Boolean(userInfo?._id && userInfo._id === userData._id);
    const isFollowing = Boolean(userInfo?._id && userData.followers?.includes(userInfo._id));
    const followsYou = Boolean(userInfo?._id && userData.following?.includes(userInfo._id));

    return (
        <Fragment>
            <FollowList list={followList} setMyData={setUserInfo} myData={userInfo} setFollowList={setFollowList} />

            <div className="w-full max-w-3xl mx-auto text-[#F1F5FA]">
                <div className="flex items-center justify-between mb-4">
                    <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#161B24] border border-[#222B3A] hover:border-[#2C374A] text-xs font-medium text-[#B8C5D6] hover:text-[#F1F5FA] transition-colors cursor-pointer">
                        <i className="fa fa-arrow-left text-[11px]" />
                        <span>
                            Back
                        </span>
                    </button>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#69788C]">
                        Profile
                    </span>
                </div>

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
                            <img src={userData.pic} alt={userData.username} className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover bg-[#11151C]" />
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                        <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-[#F1F5FA] truncate">
                                            {userData.name || userData.username}
                                        </h1>
                                        <Verified verified={userData.verified} />
                                    </div>
                                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                        <p className="text-xs text-[#7B8B9E] truncate">
                                            @{userData.username}
                                        </p>
                                        {followsYou && !isOwnProfile && (
                                            <span className="px-2 py-0.5 rounded-md bg-[#11151C] border border-[#222B3A] text-[10px] font-medium text-[#8E9EB3]">
                                                Follows you
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 w-full sm:w-auto">
                                    {isOwnProfile ? (
                                        <button type="button" onClick={() => navigate("/my-profile")} className="w-full sm:w-auto px-4 py-1.5 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] transition-colors cursor-pointer">
                                            Manage profile
                                        </button>
                                    ) : (
                                        <Fragment>
                                            <button type="button" disabled={isFollowingBusy} onClick={manageFollow} className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${isFollowing ? "bg-[#11151C] border border-[#222B3A] text-[#E4ECF5] hover:border-red-500/30 hover:text-red-300" : "bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8]"}`}>
                                                {isFollowingBusy ? "..." : isFollowing ? "Unfollow" : followsYou ? "Follow back" : "Follow"}
                                            </button>

                                            <button type="button" disabled={isMessagingBusy} onClick={handleStartChat} className="flex-1 sm:flex-initial px-4 py-1.5 rounded-xl text-xs font-semibold bg-[#11151C] border border-[#222B3A] text-[#E4ECF5] hover:border-[#A5C8F2]/40 hover:text-[#F1F5FA] disabled:opacity-50 flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
                                                <i className="far fa-paper-plane text-[11px] text-[#B3D1F4]" />
                                                <span>
                                                    {isMessagingBusy ? "Opening..." : "Message"}
                                                </span>
                                            </button>
                                        </Fragment>
                                    )}
                                </div>
                            </div>

                            <div className="mt-3.5 text-xs sm:text-sm leading-relaxed text-[#B8C5D6] max-w-xl break-words">
                                {userData.bio ? (
                                    <CreateMention text={userData.bio} />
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
                                {(userData.posts?.length || 0).toLocaleString()}
                            </span>
                            <span className="text-xs text-[#7B8B9E]">
                                Posts
                            </span>
                        </div>

                        <button type="button" disabled={Boolean(loadingFollowType)} onClick={() => fetchFollow("Followers", userData._id)} className="flex flex-col sm:flex-row sm:items-baseline sm:gap-1.5 text-left group cursor-pointer disabled:opacity-60">
                            <span className="text-sm sm:text-base font-semibold text-[#F1F5FA] group-hover:text-[#B8D4F5] transition-colors">
                                {(userData.followers?.length || 0).toLocaleString()}
                            </span>
                            <span className="text-xs text-[#7B8B9E] group-hover:text-[#E4ECF5] transition-colors">
                                {loadingFollowType === "Followers" ? "Loading..." : "Followers"}
                            </span>
                        </button>

                        <button type="button" disabled={Boolean(loadingFollowType)} onClick={() => fetchFollow("Followings", userData._id)} className="flex flex-col sm:flex-row sm:items-baseline sm:gap-1.5 text-left group cursor-pointer disabled:opacity-60">
                            <span className="text-sm sm:text-base font-semibold text-[#F1F5FA] group-hover:text-[#B8D4F5] transition-colors">
                                {(userData.following?.length || 0).toLocaleString()}
                            </span>
                            <span className="text-xs text-[#7B8B9E] group-hover:text-[#E4ECF5] transition-colors">
                                {loadingFollowType === "Followings" ? "Loading..." : "Following"}
                            </span>
                        </button>
                    </div>
                </section>

                <div className="sticky top-0 z-20 bg-[#11151C]/95 backdrop-blur-md pb-4">
                    <nav aria-label="User profile tabs" className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#161B24] border border-[#222B3A] rounded-2xl">
                        {USER_TABS.map((tab) => {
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
                    <ViewUserPosts searchUsername={searchUsername} type={selected} />
                </div>
            </div>
        </Fragment>
    );
};

export default ViewUserProfile;