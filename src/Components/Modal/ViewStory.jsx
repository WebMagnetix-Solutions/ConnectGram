import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getMyData } from "../../Auth";
import { deleteSingleStory } from "../../Utils/api/story";
import moment from "moment";

const ViewStory = ({ selectedStory, setStories, setSelectedStory }) => {
    const [isDeleting, setIsDeleting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const userInfo = getMyData();
    const navigate = useNavigate();

    const isOpen = Boolean(selectedStory?._id);
    const author = selectedStory?.user?.[0] || {};
    const isOwnStory = Boolean(userInfo?._id && author._id === userInfo._id);

    useEffect(() => {
        setConfirmDelete(false);
        setErrorMessage("");
        setIsDeleting(false);
    }, [selectedStory?._id]);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setSelectedStory({});
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, setSelectedStory]);

    if (!isOpen) {
        return null;
    }

    const handleClose = () => {
        if (isDeleting) return;
        setSelectedStory({});
    };

    const handleDeleteStory = async () => {
        if (isDeleting || !selectedStory?._id) return;
        setIsDeleting(true);
        setErrorMessage("");

        try {
            const response = await deleteSingleStory(selectedStory._id, userInfo._id);
            if (response?.result) {
                setStories(response.result);
                setSelectedStory({});
            } else {
                setErrorMessage(response?.message || "Unable to delete story.");
                setConfirmDelete(false);
            }
        } catch {
            setErrorMessage("Unable to delete story. Please try again.");
            setConfirmDelete(false);
        } finally {
            setIsDeleting(false);
        }
    };

    const handleAuthorClick = (e) => {
        e.stopPropagation();
        if (!author.username) return;
        setSelectedStory({});
        navigate(`/user?username=${author.username}`);
    };

    return (
        <div onClick={handleClose} role="dialog" aria-modal="true" aria-label="Story viewer" className="fixed inset-0 z-50 bg-[#0A0D12]/90 backdrop-blur-md flex items-center justify-center p-4 select-none">
            <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-[420px] h-[85vh] max-h-[760px] bg-[#161B24] border border-[#222B3A] rounded-2xl shadow-2xl overflow-hidden flex flex-col justify-between text-[#F1F5FA]">
                <div className="relative z-20 p-3.5 bg-gradient-to-b from-[#0A0D12]/85 via-[#0A0D12]/45 to-transparent space-y-3">
                    <div className="w-full h-1 rounded-full bg-[#222B3A] overflow-hidden">
                        <div className="w-full h-full bg-[#B8D4F5] rounded-full" />
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <button type="button" onClick={handleAuthorClick} className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer">
                            <div className="p-0.5 rounded-full border border-[#B8D4F5]/60 shrink-0">
                                <img className="w-9 h-9 rounded-full object-cover bg-[#11151C]" alt={author.username || "Author"} src={author.pic} />
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-1">
                                    <p className="text-xs font-semibold text-[#F1F5FA] group-hover:text-[#B8D4F5] truncate transition-colors">
                                        {author.name || author.username}
                                    </p>
                                    {author.verified && (
                                        <img className="w-3.5 h-3.5 shrink-0" src={import.meta.env.VITE_VERIFY} alt="Verified" />
                                    )}
                                </div>
                                <p className="text-[11px] text-[#8E9EB3] truncate">
                                    {moment(selectedStory.createdAt).fromNow()}
                                </p>
                            </div>
                        </button>

                        <div className="flex items-center gap-2 shrink-0">
                            {isOwnStory && !confirmDelete && (
                                <button type="button" onClick={() => setConfirmDelete(true)} disabled={isDeleting} aria-label="Delete story" className="w-8 h-8 rounded-xl bg-[#11151C]/85 border border-[#222B3A] text-[#8E9EB3] hover:text-red-400 hover:border-red-500/30 flex items-center justify-center transition-colors cursor-pointer">
                                    <i className="fa fa-trash text-xs" />
                                </button>
                            )}

                            <button type="button" onClick={handleClose} disabled={isDeleting} aria-label="Close story" className="w-8 h-8 rounded-xl bg-[#11151C]/85 border border-[#222B3A] text-[#8E9EB3] hover:text-[#F1F5FA] hover:border-[#2C374A] flex items-center justify-center transition-colors cursor-pointer">
                                <i className="fa fa-times text-xs" />
                            </button>
                        </div>
                    </div>

                    {confirmDelete && isOwnStory && (
                        <div className="p-2.5 rounded-xl bg-[#11151C]/95 border border-[#222B3A] flex items-center justify-between gap-2 text-xs">
                            <span className="text-[#E4ECF5] font-medium pl-1">
                                Delete this story?
                            </span>
                            <div className="flex items-center gap-1.5">
                                <button type="button" onClick={() => setConfirmDelete(false)} disabled={isDeleting} className="px-2.5 py-1 rounded-lg bg-[#161B24] border border-[#222B3A] text-[#8E9EB3] hover:text-[#F1F5FA] transition-colors cursor-pointer">
                                    Cancel
                                </button>
                                <button type="button" onClick={handleDeleteStory} disabled={isDeleting} className="px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/30 text-red-300 hover:bg-red-500/25 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer">
                                    {isDeleting && (
                                        <span aria-hidden="true" className="w-3 h-3 rounded-full border-2 border-red-300/30 border-t-red-300 animate-spin" />
                                    )}
                                    <span>
                                        {isDeleting ? "Deleting..." : "Delete"}
                                    </span>
                                </button>
                            </div>
                        </div>
                    )}

                    {errorMessage && (
                        <div role="alert" className="px-3 py-2 rounded-xl bg-red-950/70 border border-red-900/60 text-xs text-red-300 flex items-center justify-between gap-2">
                            <span>
                                {errorMessage}
                            </span>
                            <button type="button" onClick={() => setErrorMessage("")} aria-label="Dismiss error" className="text-red-300/80 hover:text-red-200 cursor-pointer">
                                <i className="fa fa-times text-[11px]" />
                            </button>
                        </div>
                    )}
                </div>

                <div className="absolute inset-0 bg-[#11151C] flex items-center justify-center">
                    <img src={selectedStory.url} alt={author.name ? `${author.name}'s story` : "Story"} className="w-full h-full object-contain" />
                </div>

                {isOwnStory && (
                    <div className="relative z-20 p-3.5 bg-linear-to-t from-[#0A0D12]/85 via-[#0A0D12]/40 to-transparent flex items-center justify-center">
                        <div className="px-3.5 py-1.5 rounded-xl bg-[#11151C]/90 border border-[#222B3A] flex items-center gap-2 text-xs font-medium text-[#E4ECF5]">
                            <i className="far fa-eye text-[#B3D1F4]" />
                            <span>
                                {(selectedStory.views?.length || 0).toLocaleString()} {selectedStory.views?.length === 1 ? "view" : "views"}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ViewStory;