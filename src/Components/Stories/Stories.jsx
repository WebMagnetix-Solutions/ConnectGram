import { Fragment, useEffect, useState } from "react";
import { getMe } from "../../Utils/api/user";
import { createStory, getStories, updateStoryView } from "../../Utils/api/story";

const Stories = ({ userInfo, stories, setStories, setSelectedStory }) => {
    const [myData, setMyData] = useState({});
    const [storyMedia, setStoryMedia] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const [openingId, setOpeningId] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await getMe(userInfo._id);
                if (response?.result) {
                    setMyData(response.result);
                }
            } catch {
                setMyData({});
            }
        };

        if (userInfo?._id) {
            fetchData();
        }
    }, [userInfo?._id]);

    useEffect(() => {
        if (!storyMedia) {
            setPreviewUrl("");
            return;
        }
        const objectUrl = URL.createObjectURL(storyMedia);
        setPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [storyMedia]);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setErrorMessage("Only image stories are supported right now.");
            return;
        }

        setErrorMessage("");
        setStoryMedia(file);
    };

    const handleCancelStory = () => {
        if (isUploading) return;
        setStoryMedia(null);
        setErrorMessage("");
    };

    const handlePublishStory = async () => {
        if (!storyMedia || isUploading) return;

        setIsUploading(true);
        setErrorMessage("");

        try {
            const formBody = new FormData();
            formBody.append("posted_by", myData._id || userInfo._id);
            formBody.append("file", storyMedia);

            const response = await createStory(formBody);
            if (response?.result) {
                setStories((prev) => [response.result, ...prev]);
                setStoryMedia(null);
            } else {
                setErrorMessage(response?.message || "Unable to upload story.");
            }
        } catch {
            setErrorMessage("Unable to upload story. Please try again.");
        } finally {
            setIsUploading(false);
        }
    };

    const selectStory = async (item) => {
        if (openingId) return;
        setOpeningId(item._id);
        setErrorMessage("");

        try {
            const response = await getStories(userInfo._id);
            if (!response?.result) {
                setErrorMessage(response?.message || "Unable to load stories.");
                return;
            }

            const updatedList = [...response.result];
            const ownStoryIndex = updatedList.findIndex((s) => s.posted_by === userInfo._id);
            if (ownStoryIndex > -1) {
                const [ownStory] = updatedList.splice(ownStoryIndex, 1);
                updatedList.unshift(ownStory);
            }

            const targetStory = updatedList.find((s) => s._id === item._id);
            if (!targetStory) {
                setStories(updatedList);
                setErrorMessage("This story has expired or was removed.");
                return;
            }

            const authorId = item?.user?.[0]?._id || item.posted_by;
            if (authorId !== userInfo._id && !item.views?.includes(userInfo._id)) {
                const viewRes = await updateStoryView(item._id, userInfo._id);
                if (viewRes?.result) {
                    setStories(
                        updatedList.map((s) =>
                            s._id === item._id
                                ? { ...s, views: [...(s.views || []), userInfo._id] }
                                : s
                        )
                    );
                } else {
                    setStories(updatedList);
                }
            } else {
                setStories(updatedList);
            }

            setSelectedStory(targetStory);
        } catch {
            setErrorMessage("Unable to open story. Please try again.");
        } finally {
            setOpeningId("");
        }
    };

    return (
        <Fragment>
            <div className="w-full flex items-start gap-3 overflow-x-auto pb-1 select-none">
                <label className="group flex flex-col items-center gap-1.5 w-16 shrink-0 cursor-pointer">
                    <div className="relative w-15 h-15 rounded-full p-0.5 border border-dashed border-[#A5C8F2]/50 group-hover:border-[#B8D4F5] transition-colors">
                        <img alt="Your story" src={previewUrl || myData.pic || userInfo?.pic} className="w-full h-full rounded-full object-cover bg-[#11151C]" />
                        <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#B8D4F5] text-[#11151C] border-2 border-[#161B24] flex items-center justify-center shadow-sm">
                            <i className="fa fa-plus text-[9px]" />
                        </span>
                    </div>
                    <span className="text-[11px] font-medium text-[#E4ECF5] group-hover:text-[#B8D4F5] truncate w-full text-center transition-colors">
                        Add story
                    </span>
                    <input type="file" accept="image/*" onChange={handleFileChange} disabled={isUploading} className="hidden" />
                </label>

                {stories.map((item) => {
                    const author = item.user?.[0] || {};
                    const isOwn = item.posted_by === userInfo._id || author._id === userInfo._id;
                    const isSeen = item.views?.includes(userInfo._id);
                    const isOpening = openingId === item._id;

                    const ringClass = isOwn
                        ? "border-[#E4ECF5]"
                        : isSeen
                            ? "border-[#2A3548]"
                            : "border-[#B8D4F5]";

                    return (
                        <button key={item._id} type="button" onClick={() => selectStory(item)} disabled={Boolean(openingId)} className="group flex flex-col items-center gap-1.5 w-16 shrink-0 cursor-pointer disabled:opacity-70">
                            <div className={`relative w-15 h-15 rounded-full p-0.5 border-2 ${ringClass} transition-transform group-hover:scale-[1.03]`}>
                                <img src={author.pic} alt={author.name || author.username || "Story"} className="w-full h-full rounded-full object-cover bg-[#11151C]" />
                                {isOpening && (
                                    <div className="absolute inset-0 rounded-full bg-[#11151C]/70 flex items-center justify-center">
                                        <span className="w-4 h-4 rounded-full border-2 border-[#B8D4F5]/30 border-t-[#B8D4F5] animate-spin" />
                                    </div>
                                )}
                            </div>
                            <span className={`text-[11px] truncate w-full text-center transition-colors ${isSeen && !isOwn ? "text-[#69788C]" : "text-[#B8C5D6] group-hover:text-[#F1F5FA]"}`}>
                                {isOwn ? "Your story" : author.name || author.username}
                            </span>
                        </button>
                    );
                })}
            </div>

            {errorMessage && (
                <div role="alert" className="mt-2.5 px-3 py-2 rounded-xl bg-red-950/40 border border-red-900/60 flex items-center justify-between gap-2 text-xs text-red-300">
                    <span>
                        {errorMessage}
                    </span>
                    <button type="button" onClick={() => setErrorMessage("")} aria-label="Dismiss message" className="text-red-300/80 hover:text-red-200 cursor-pointer shrink-0">
                        <i className="fa fa-times text-[11px]" />
                    </button>
                </div>
            )}

            {storyMedia && (
                <div className="mt-3 p-3 rounded-xl bg-[#11151C] border border-[#222B3A] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        {previewUrl && (
                            <img src={previewUrl} alt="Story preview" className="w-11 h-11 rounded-lg object-cover border border-[#2A3548] shrink-0" />
                        )}
                        <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#F1F5FA] truncate">
                                Ready to share story
                            </p>
                            <p className="text-[11px] text-[#7B8B9E] truncate">
                                Visible to followers for 24 hours
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <button type="button" onClick={handleCancelStory} disabled={isUploading} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#161B24] border border-[#222B3A] text-[#8E9EB3] hover:text-[#F1F5FA] disabled:opacity-50 transition-colors cursor-pointer">
                            Cancel
                        </button>
                        <button type="button" onClick={handlePublishStory} disabled={isUploading} className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] disabled:opacity-60 flex items-center gap-1.5 transition-colors cursor-pointer">
                            {isUploading && (
                                <span aria-hidden="true" className="w-3 h-3 rounded-full border-2 border-[#11151C]/25 border-t-[#11151C] animate-spin" />
                            )}
                            <span>
                                {isUploading ? "Sharing..." : "Share"}
                            </span>
                        </button>
                    </div>
                </div>
            )}
        </Fragment>
    );
};

export default Stories;