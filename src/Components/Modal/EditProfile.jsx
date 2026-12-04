import { useEffect, useState } from "react";
import { profileEdit } from "../../Utils/api/user";

const EditProfile = ({ setMyData, myData, setEdit, isEdit }) => {
    const [formData, setFormData] = useState({ name: "", username: "", pic: "", bio: "" });
    const [previewUrl, setPreviewUrl] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        if (!isEdit || !myData) return;

        setFormData({
            name: myData.name || "",
            username: myData.username || "",
            pic: myData.pic || "",
            bio: myData.bio || "",
        });
        setErrorMessage("");
        setIsSubmitting(false);
    }, [isEdit, myData]);

    useEffect(() => {
        if (formData.pic instanceof File) {
            const objectUrl = URL.createObjectURL(formData.pic);
            setPreviewUrl(objectUrl);
            return () => URL.revokeObjectURL(objectUrl);
        }
        setPreviewUrl(formData.pic || myData?.pic || "");
    }, [formData.pic, myData?.pic]);

    useEffect(() => {
        if (!isEdit) return;
        const handleKeyDown = (e) => {
            if (e.key === "Escape" && !isSubmitting) {
                setEdit(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isEdit, isSubmitting, setEdit]);

    if (!isEdit) {
        return null;
    }

    const handleClose = () => {
        if (isSubmitting) return;
        setEdit(false);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (errorMessage) setErrorMessage("");
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setErrorMessage("Please select a valid image file.");
            return;
        }

        if (file.size / (1024 * 1024) > 5) {
            setErrorMessage("Profile picture must be smaller than 5MB.");
            return;
        }

        setErrorMessage("");
        setFormData((prev) => ({ ...prev, pic: file }));
    };

    const handleFormData = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        const trimmedName = formData.name.trim();
        const trimmedUsername = formData.username.trim();
        const trimmedBio = formData.bio.trim();

        if (trimmedName.length < 4) {
            setErrorMessage("Name should be at least 4 characters.");
            return;
        }
        if (trimmedUsername.length < 4) {
            setErrorMessage("Username should be at least 4 characters.");
            return;
        }
        if (trimmedBio && trimmedBio.length < 10) {
            setErrorMessage("Bio should be at least 10 characters.");
            return;
        }

        const newForm = new FormData();
        let hasChanges = false;

        if (myData.name !== trimmedName) {
            newForm.append("name", trimmedName);
            hasChanges = true;
        }
        if (myData.username !== trimmedUsername) {
            newForm.append("username", trimmedUsername);
            hasChanges = true;
        }
        if (formData.pic instanceof File) {
            newForm.append("pic", formData.pic);
            hasChanges = true;
        }
        if ((myData.bio || "") !== trimmedBio) {
            newForm.append("bio", trimmedBio);
            hasChanges = true;
        }

        if (!hasChanges) {
            setEdit(false);
            return;
        }

        newForm.append("id", myData._id);
        setIsSubmitting(true);
        setErrorMessage("");

        try {
            const response = await profileEdit(newForm);
            if (response?.result) {
                setMyData(response.result);
                setEdit(false);
            } else {
                setErrorMessage(response?.message || "Unable to update profile.");
            }
        } catch {
            setErrorMessage("Unable to update profile. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div onClick={handleClose} role="dialog" aria-modal="true" aria-label="Edit profile" className="fixed inset-0 z-50 bg-[#0A0D12]/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[460px] max-h-[88vh] bg-[#161B24] border border-[#222B3A] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#F1F5FA]">
                <div className="flex items-center justify-between px-5 py-4 border-b border-[#222B3A] shrink-0">
                    <div>
                        <h2 className="text-base font-semibold tracking-tight text-[#F1F5FA]">
                            Edit profile
                        </h2>
                        <p className="text-[11px] text-[#7B8B9E] mt-0.5">
                            Update your public profile details
                        </p>
                    </div>
                    <button type="button" onClick={handleClose} disabled={isSubmitting} aria-label="Close modal" className="w-8 h-8 rounded-xl bg-[#11151C] border border-[#222B3A] text-[#8E9EB3] hover:text-[#F1F5FA] hover:border-[#2C374A] disabled:opacity-50 flex items-center justify-center transition-colors cursor-pointer">
                        <i className="fa fa-times text-xs" />
                    </button>
                </div>

                <form onSubmit={handleFormData} className="flex-1 overflow-y-auto p-5 space-y-4">
                    {errorMessage && (
                        <div role="alert" className="px-3.5 py-2.5 rounded-xl bg-red-950/40 border border-red-900/60 text-xs text-red-300 flex items-center justify-between gap-2">
                            <span>
                                {errorMessage}
                            </span>
                            <button type="button" onClick={() => setErrorMessage("")} aria-label="Dismiss error" className="text-red-300/80 hover:text-red-200 cursor-pointer shrink-0">
                                <i className="fa fa-times text-[11px]" />
                            </button>
                        </div>
                    )}

                    <div className="flex flex-col items-center py-2">
                        <label className="group relative cursor-pointer">
                            <div className="p-1 rounded-full border border-[#A5C8F2]/40 group-hover:border-[#B8D4F5] transition-colors">
                                <img src={previewUrl} alt={formData.username || "Profile"} className="w-20 h-20 rounded-full object-cover bg-[#11151C]" />
                            </div>
                            <span className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#B8D4F5] text-[#11151C] border-2 border-[#161B24] flex items-center justify-center shadow-sm group-hover:bg-[#CBE0F8] transition-colors">
                                <i className="fa fa-camera text-[10px]" />
                            </span>
                            <input type="file" accept="image/*" disabled={isSubmitting} onChange={handleFileChange} className="hidden" />
                        </label>
                        <span className="text-[11px] text-[#7B8B9E] mt-2">
                            Click photo to change avatar
                        </span>
                    </div>

                    <div>
                        <label htmlFor="edit-name" className="block text-xs font-medium text-[#B8C5D6] mb-1.5">
                            Name
                        </label>
                        <input id="edit-name" type="text" name="name" value={formData.name} onChange={handleInputChange} disabled={isSubmitting} placeholder="Your display name" className="w-full px-3.5 py-2.5 text-sm text-[#F1F5FA] placeholder-[#69788C] bg-[#11151C] border border-[#222B3A] rounded-xl outline-none transition-colors focus:border-[#A5C8F2] disabled:opacity-60" />
                    </div>

                    <div>
                        <label htmlFor="edit-username" className="block text-xs font-medium text-[#B8C5D6] mb-1.5">
                            Username
                        </label>
                        <div className="relative flex items-center">
                            <span className="absolute left-3.5 text-sm text-[#69788C] select-none pointer-events-none">
                                @
                            </span>
                            <input id="edit-username" type="text" name="username" value={formData.username} onChange={handleInputChange} disabled={isSubmitting} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="username" className="w-full pl-8 pr-3.5 py-2.5 text-sm text-[#F1F5FA] placeholder-[#69788C] bg-[#11151C] border border-[#222B3A] rounded-xl outline-none transition-colors focus:border-[#A5C8F2] disabled:opacity-60" />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label htmlFor="edit-bio" className="block text-xs font-medium text-[#B8C5D6]">
                                Bio <span className="text-[#69788C] font-normal">(optional)</span>
                            </label>
                            <span className="text-[11px] text-[#69788C]">
                                {formData.bio.length} chars
                            </span>
                        </div>
                        <textarea id="edit-bio" name="bio" rows={3} value={formData.bio} onChange={handleInputChange} disabled={isSubmitting} placeholder="Tell people a bit about yourself..." className="w-full resize-none px-3.5 py-2.5 text-sm text-[#F1F5FA] placeholder-[#69788C] bg-[#11151C] border border-[#222B3A] rounded-xl outline-none transition-colors focus:border-[#A5C8F2] disabled:opacity-60" />
                    </div>

                    <div className="pt-3 border-t border-[#222B3A] flex items-center justify-end gap-2.5">
                        <button type="button" onClick={handleClose} disabled={isSubmitting} className="px-4 py-2 rounded-xl text-xs font-medium bg-[#11151C] border border-[#222B3A] text-[#8E9EB3] hover:text-[#F1F5FA] hover:border-[#2C374A] disabled:opacity-50 transition-colors cursor-pointer">
                            Cancel
                        </button>
                        <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all cursor-pointer">
                            {isSubmitting ? (
                                <>
                                    <span aria-hidden="true" className="w-3.5 h-3.5 rounded-full border-2 border-[#11151C]/25 border-t-[#11151C] animate-spin" />
                                    <span>
                                        Saving...
                                    </span>
                                </>
                            ) : (
                                "Save changes"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditProfile;