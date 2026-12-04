import { useEffect, useMemo, useRef, useState } from "react";
import { createPost } from "../../Utils/api/post";
import { getMyData } from "../../Auth";
import { useNavigate } from "react-router";

const NewPost = () => {
    const [postFile, setPostFile] = useState(null);
    const [tag, setTag] = useState("");
    const [formData, setFormData] = useState({
        caption: "",
        tags: [],
        location: "",
    });
    const [isDragging, setIsDragging] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const fileInputRef = useRef(null);
    const redirectTimerRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        return () => {
            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
        };
    }, []);

    const validateAndSetFile = (file) => {
        if (!file) return;

        setErrorMessage("");
        const fileType = file.type.split("/")[0];

        if (fileType === "video") {
            const video = document.createElement("video");
            const tempUrl = URL.createObjectURL(file);
            video.preload = "metadata";
            video.onloadedmetadata = () => {
                URL.revokeObjectURL(tempUrl);
                if (video.duration > 30) {
                    setErrorMessage("Video length must be 30 seconds or less.");
                    setPostFile(null);
                } else {
                    setPostFile(file);
                }
            };
            video.onerror = () => {
                URL.revokeObjectURL(tempUrl);
                setErrorMessage("Unable to read video file.");
            };
            video.src = tempUrl;
        } else if (fileType === "image") {
            if (file.size / (1024 * 1024) > 5) {
                setErrorMessage("Image must be smaller than 5MB.");
                setPostFile(null);
            } else {
                setPostFile(file);
            }
        } else {
            setErrorMessage("Only image and video files are supported.");
            setPostFile(null);
        }
    };

    const selectedFileSource = useMemo(
        () => (postFile ? URL.createObjectURL(postFile) : null),
        [postFile]
    );

    useEffect(() => {
        return () => {
            if (selectedFileSource) {
                URL.revokeObjectURL(selectedFileSource);
            }
        };
    }, [selectedFileSource]);

    const setFormChange = (key, value) => {
        if (errorMessage) setErrorMessage("");
        setFormData((prev) => ({ ...prev, [key]: value }));
    };

    const addTag = () => {
        const cleaned = tag.trim().replace(/^#+/, "");
        if (!cleaned) return;

        if (formData.tags.length >= 10) {
            setErrorMessage("Maximum of 10 tags allowed.");
            return;
        }

        const formattedTag = `#${cleaned}`;
        if (
            formData.tags.some(
                (item) => item.toLowerCase() === formattedTag.toLowerCase()
            )
        ) {
            setErrorMessage("Tag already added.");
            return;
        }

        setErrorMessage("");
        setFormData((prev) => ({
            ...prev,
            tags: [...prev.tags, formattedTag],
        }));
        setTag("");
    };

    const handleTagKeyDown = (e) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addTag();
        }
    };

    const removeTag = (itemToRemove) => {
        setFormData((prev) => ({
            ...prev,
            tags: prev.tags.filter((item) => item !== itemToRemove),
        }));
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files?.[0];
        validateAndSetFile(droppedFile);
    };

    const handleNewPost = async (e) => {
        e.preventDefault();

        if (!postFile) {
            setErrorMessage("Please select an image or video first.");
            return;
        }
        if (formData.tags.length === 0) {
            setErrorMessage("Please add at least one tag.");
            return;
        }
        if (isSubmitting) return;

        setIsSubmitting(true);
        setErrorMessage("");
        setSuccessMessage("");

        try {
            const formBody = new FormData();
            for (const key in formData) {
                formBody.append(key, formData[key]);
            }
            const postedBy = getMyData();
            formBody.append("posted_by", postedBy._id);
            formBody.append("file", postFile);

            const response = await createPost(formBody);
            if (response?.result) {
                setSuccessMessage("Post published successfully.");
                redirectTimerRef.current = setTimeout(() => {
                    navigate("/", { replace: true });
                }, 700);
            } else {
                setIsSubmitting(false);
                setErrorMessage(response?.message || "Could not publish post.");
            }
        } catch {
            setIsSubmitting(false);
            setErrorMessage("Could not publish post. Please try again.");
        }
    };

    const fileCategory = postFile?.type.split("/")[0];

    return (
        <div className="w-full max-w-4xl mx-auto text-[#F1F5FA]">
            <div className="mb-6">
                <h1 className="text-xl font-semibold tracking-tight text-[#F1F5FA]">
                    Create new post
                </h1>
                <p className="text-xs text-[#8E9EB3] mt-0.5">
                    Upload media and add context before sharing with your followers.
                </p>
            </div>

            {errorMessage && (
                <div role="alert" className="mb-5 px-3.5 py-2.5 rounded-xl bg-red-950/40 border border-red-900/60 text-xs text-red-300 flex items-center justify-between gap-2">
                    <span>
                        {errorMessage}
                    </span>
                    <button type="button" onClick={() => setErrorMessage("")} aria-label="Dismiss message" className="text-red-300/80 hover:text-red-200 cursor-pointer shrink-0">
                        <i className="fa fa-times text-[11px]" />
                    </button>
                </div>
            )}

            {successMessage && (
                <div role="status" className="mb-5 px-3.5 py-2.5 rounded-xl bg-[#1B2330] border border-[#A5C8F2]/30 text-xs text-[#B8D4F5] flex items-center gap-2">
                    <i className="fa fa-check-circle text-[#B3D1F4]" />
                    <span>
                        {successMessage}
                    </span>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-6">
                    <div onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop} onClick={() => !postFile && fileInputRef.current?.click()} className={`relative aspect-square w-full rounded-2xl border transition-colors overflow-hidden flex flex-col items-center justify-center ${postFile ? "bg-[#11151C] border-[#222B3A]" : isDragging ? "bg-[#1B2330] border-[#A5C8F2] cursor-pointer" : "bg-[#161B24] border-dashed border-[#222B3A] hover:border-[#A5C8F2]/50 hover:bg-[#1B2330]/60 cursor-pointer"}`}>
                        {!postFile ? (
                            <div className="text-center px-6">
                                <div className="w-12 h-12 rounded-2xl bg-[#1B2330] border border-[#2A3548] flex items-center justify-center mx-auto mb-3.5 text-[#B3D1F4]">
                                    <i className="far fa-image text-lg" />
                                </div>
                                <p className="text-sm font-semibold text-[#F1F5FA]">
                                    Click to upload or drag and drop
                                </p>
                                <p className="text-xs text-[#8E9EB3] mt-1">
                                    Images up to 5MB &bull; Videos up to 30 seconds
                                </p>
                            </div>
                        ) : (
                            <>
                                {fileCategory === "image" && (
                                    <img src={selectedFileSource} alt="Selected preview" className="w-full h-full object-contain" />
                                )}
                                {fileCategory === "video" && (
                                    <video src={selectedFileSource} controls playsInline className="w-full h-full object-contain" />
                                )}

                                <div className="absolute top-3 right-3 flex items-center gap-2">
                                    <button type="button" disabled={isSubmitting} onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }} className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[#11151C]/90 text-[#E4ECF5] border border-[#222B3A] hover:border-[#A5C8F2]/40 hover:text-[#F1F5FA] disabled:opacity-50 transition-colors cursor-pointer">
                                        Replace
                                    </button>
                                    <button type="button" disabled={isSubmitting} onClick={(e) => { e.stopPropagation(); setPostFile(null); if (fileInputRef.current) { fileInputRef.current.value = ""; } }} aria-label="Remove media" className="w-8 h-8 rounded-xl bg-[#11151C]/90 text-[#8E9EB3] border border-[#222B3A] hover:text-red-400 hover:border-red-500/30 disabled:opacity-50 flex items-center justify-center transition-colors cursor-pointer">
                                        <i className="fa fa-times text-xs" />
                                    </button>
                                </div>
                            </>
                        )}

                        <input ref={fileInputRef} type="file" accept="image/*,video/*" className="hidden" onChange={(e) => validateAndSetFile(e.target.files?.[0])} />
                    </div>
                </div>

                <form onSubmit={handleNewPost} className="lg:col-span-6 bg-[#161B24] border border-[#222B3A] rounded-2xl p-5 sm:p-6 space-y-5">
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label htmlFor="caption" className="block text-xs font-medium text-[#B8C5D6]">
                                Caption
                            </label>
                            <span className="text-[11px] text-[#69788C]">
                                {formData.caption.length} chars
                            </span>
                        </div>
                        <textarea id="caption" name="caption" rows={4} value={formData.caption} onChange={(e) => setFormChange(e.target.name, e.target.value)} disabled={isSubmitting} placeholder="Write a caption for your post..." className="w-full resize-none px-3.5 py-2.5 text-sm text-[#F1F5FA] placeholder-[#69788C] bg-[#11151C] border border-[#222B3A] rounded-xl outline-none transition-colors focus:border-[#A5C8F2] disabled:opacity-60" />
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label htmlFor="tags" className="block text-xs font-medium text-[#B8C5D6]">
                                Tags <span className="text-[#69788C] font-normal">(required)</span>
                            </label>
                            <span className="text-[11px] text-[#69788C]">
                                {formData.tags.length}/10
                            </span>
                        </div>

                        <div className="flex gap-2">
                            <div className="relative flex-1 flex items-center">
                                <span className="absolute left-3.5 text-sm text-[#69788C] select-none pointer-events-none">
                                    #
                                </span>
                                <input id="tags" type="text" value={tag} onChange={(e) => { if (/^[a-zA-Z0-9]{0,30}$/.test(e.target.value)) { setTag(e.target.value.trim()); if (errorMessage) setErrorMessage(""); } }} onKeyDown={handleTagKeyDown} disabled={isSubmitting} placeholder="design, photography..." className="w-full pl-7 pr-3.5 py-2 text-sm text-[#F1F5FA] placeholder-[#69788C] bg-[#11151C] border border-[#222B3A] rounded-xl outline-none transition-colors focus:border-[#A5C8F2] disabled:opacity-60" />
                            </div>
                            <button type="button" onClick={addTag} disabled={!tag.trim() || formData.tags.length >= 10 || isSubmitting} className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#1B2330] border border-[#2A3548] text-[#E4ECF5] hover:border-[#A5C8F2]/40 hover:text-[#F1F5FA] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer">
                                Add
                            </button>
                        </div>

                        {formData.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-3">
                                {formData.tags.map((item) => (
                                    <span key={item} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#11151C] border border-[#222B3A] text-[#B3D1F4]">
                                        {item}
                                        <button type="button" onClick={() => removeTag(item)} disabled={isSubmitting} aria-label={`Remove ${item}`} className="text-[#7B8B9E] hover:text-red-400 transition-colors cursor-pointer">
                                            <i className="fa fa-times text-[10px]" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <label htmlFor="location" className="block text-xs font-medium text-[#B8C5D6] mb-1.5">
                            Location <span className="text-[#69788C] font-normal">(optional)</span>
                        </label>
                        <div className="relative flex items-center">
                            <i className="fa fa-location-dot text-[#69788C] text-xs absolute left-3.5 pointer-events-none" />
                            <input id="location" type="text" name="location" value={formData.location} onChange={(e) => setFormChange(e.target.name, e.target.value)} disabled={isSubmitting} placeholder="Add a city or place" className="w-full pl-9 pr-3.5 py-2 text-sm text-[#F1F5FA] placeholder-[#69788C] bg-[#11151C] border border-[#222B3A] rounded-xl outline-none transition-colors focus:border-[#A5C8F2] disabled:opacity-60" />
                        </div>
                    </div>

                    <div className="pt-3 border-t border-[#222B3A] flex items-center justify-end gap-3">
                        <button type="button" onClick={() => navigate("/")} disabled={isSubmitting} className="px-4 py-2 rounded-xl text-xs font-medium text-[#8E9EB3] hover:text-[#F1F5FA] disabled:opacity-50 transition-colors cursor-pointer">
                            Cancel
                        </button>
                        <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center gap-2 cursor-pointer">
                            {isSubmitting ? (
                                <>
                                    <span aria-hidden="true" className="w-3.5 h-3.5 rounded-full border-2 border-[#11151C]/25 border-t-[#11151C] animate-spin" />
                                    <span>
                                        Publishing...
                                    </span>
                                </>
                            ) : (
                                <>
                                    <span>
                                        Publish post
                                    </span>
                                    <i className="fa fa-paper-plane text-[11px]" />
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NewPost;