const Verified = ({ verified, size = "sm" }) => {
    if (!verified) {
        return null;
    }

    const sizeClasses = {
        xs: "w-3 h-3",
        sm: "w-3.5 h-3.5",
        md: "w-4 h-4",
    };

    const verifyIcon = import.meta.env.VITE_VERIFY;

    if (!verifyIcon) {
        return (
            <span title="Verified account" aria-label="Verified account" className={`inline-flex items-center justify-center rounded-full bg-[#B8D4F5] text-[#11151C] shrink-0 ${sizeClasses[size] || sizeClasses.sm}`}>
                <i className="fa fa-check text-[8px]" />
            </span>
        );
    }

    return (
        <img src={verifyIcon} alt="Verified account" title="Verified account" className={`inline-block object-contain shrink-0 ${sizeClasses[size] || sizeClasses.sm}`} />
    );
};

export default Verified;