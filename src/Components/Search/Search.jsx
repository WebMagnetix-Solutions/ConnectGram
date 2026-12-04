import { useState } from "react";
import { userList } from "../../Utils/api/user";
import { useNavigate } from "react-router";

const SearchSkeleton = () => {
    return (
        <div className="space-y-2.5">
            <div className="w-20 h-3 rounded bg-[#1B2330] animate-pulse mx-1" />
            {[0, 1, 2, 3].map((slot) => (
                <div key={slot} className="flex items-center justify-between gap-3 p-3 bg-[#161B24] border border-[#222B3A] rounded-2xl animate-pulse">
                    <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-full bg-[#1B2330] shrink-0" />
                        <div className="space-y-1.5">
                            <div className="w-28 h-3.5 rounded bg-[#1B2330]" />
                            <div className="w-20 h-2.5 rounded bg-[#1B2330]" />
                        </div>
                    </div>
                    <div className="w-14 h-7 rounded-xl bg-[#1B2330] shrink-0" />
                </div>
            ))}
        </div>
    );
};

const Search = () => {
    const [searchResult, setSearchResult] = useState([]);
    const [search, setSearch] = useState("");
    const [searchedQuery, setSearchedQuery] = useState("");
    const [hasSearched, setHasSearched] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const navigate = useNavigate();

    const getSearchResult = async (e) => {
        if (e) e.preventDefault();

        const query = search.trim();
        if (!query) {
            setErrorMessage("Enter a name or username to search.");
            return;
        }

        setIsLoading(true);
        setHasSearched(true);
        setSearchedQuery(query);
        setErrorMessage("");

        try {
            const response = await userList(query);
            if (response?.result) {
                setSearchResult(response.result);
            } else {
                setSearchResult([]);
                setErrorMessage(response?.message || "No users found.");
            }
        } catch {
            setSearchResult([]);
            setErrorMessage("Something went wrong while searching. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleClear = () => {
        setSearch("");
        setSearchedQuery("");
        setSearchResult([]);
        setHasSearched(false);
        setErrorMessage("");
    };

    return (
        <div className="w-full max-w-180 mx-auto text-[#F1F5FA]">
            <div className="mb-5">
                <h1 className="text-xl font-semibold tracking-tight text-[#F1F5FA]">
                    Search
                </h1>
                <p className="text-xs text-[#8E9EB3] mt-0.5">
                    Find people and creators across Connect Gram.
                </p>
            </div>

            <form onSubmit={getSearchResult} className="relative flex items-center">
                <i className="fa fa-search text-[#69788C] text-sm absolute left-4 pointer-events-none" />

                <input type="text" name="search" value={search} onChange={(e) => { setSearch(e.target.value); if (errorMessage) setErrorMessage(""); }} placeholder="Search by name or @username..." autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} className="w-full pl-10 pr-24 py-2.5 text-sm text-[#F1F5FA] placeholder-[#69788C] bg-[#161B24] border border-[#222B3A] rounded-2xl outline-none transition-colors focus:border-[#A5C8F2]" />

                <div className="absolute right-1.5 flex items-center gap-1">
                    {search && (
                        <button type="button" onClick={handleClear} aria-label="Clear search" className="w-7 h-7 flex items-center justify-center rounded-xl text-[#8E9EB3] hover:text-[#F1F5FA] hover:bg-[#1B2330] transition-colors cursor-pointer">
                            <i className="fa fa-times text-xs" />
                        </button>
                    )}

                    <button type="submit" disabled={isLoading} className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#B8D4F5] text-[#11151C] hover:bg-[#CBE0F8] disabled:opacity-50 transition-colors cursor-pointer">
                        Search
                    </button>
                </div>
            </form>

            {errorMessage && (
                <div role="alert" className="mt-4 px-3.5 py-2.5 rounded-xl bg-red-950/40 border border-red-900/60 text-xs text-red-300 flex items-center justify-between gap-2">
                    <span>
                        {errorMessage}
                    </span>
                    <button type="button" onClick={() => setErrorMessage("")} aria-label="Dismiss message" className="text-red-300/80 hover:text-red-200 cursor-pointer shrink-0">
                        <i className="fa fa-times text-[11px]" />
                    </button>
                </div>
            )}

            <div className="mt-6">
                {isLoading ? (
                    <SearchSkeleton />
                ) : searchResult.length > 0 ? (
                    <div className="space-y-2.5">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-[#69788C] px-1">
                            Results ({searchResult.length})
                        </p>

                        {searchResult.map((item) => (
                            <div key={item._id} onClick={() => navigate(`/user?username=${item.username}`)} className="flex items-center justify-between gap-3 p-3 bg-[#161B24] border border-[#222B3A] hover:border-[#A5C8F2]/30 hover:bg-[#1B2330] rounded-2xl transition-colors cursor-pointer">
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="p-0.5 rounded-full border border-[#A5C8F2]/30 shrink-0">
                                        <img src={item.pic} alt={item.username} className="w-10 h-10 rounded-full object-cover" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <h2 className="text-sm font-semibold text-[#F1F5FA] truncate">
                                                {item.name}
                                            </h2>
                                            {item.verified && (
                                                <img src={import.meta.env.VITE_VERIFY} alt="Verified" className="w-3.5 h-3.5 shrink-0" />
                                            )}
                                        </div>
                                        <p className="text-xs text-[#8E9EB3] truncate">
                                            @{item.username}
                                        </p>
                                    </div>
                                </div>

                                <span className="text-xs font-medium text-[#B3D1F4] px-3 py-1.5 rounded-xl bg-[#11151C] border border-[#222B3A] shrink-0">
                                    View
                                </span>
                            </div>
                        ))}
                    </div>
                ) : hasSearched && !errorMessage ? (
                    <div className="bg-[#161B24] border border-[#222B3A] rounded-2xl p-10 text-center">
                        <div className="w-11 h-11 rounded-2xl bg-[#1B2330] border border-[#2A3548] flex items-center justify-center mx-auto mb-3 text-[#B3D1F4]">
                            <i className="fa fa-user-slash text-sm" />
                        </div>
                        <p className="text-sm font-semibold text-[#F1F5FA]">
                            No accounts found
                        </p>
                        <p className="text-xs text-[#8E9EB3] mt-1">
                            No users matched &ldquo;{searchedQuery}&rdquo;. Try checking the spelling or searching another handle.
                        </p>
                    </div>
                ) : !errorMessage ? (
                    <div className="bg-[#161B24]/60 border border-dashed border-[#222B3A] rounded-2xl p-10 text-center">
                        <div className="w-11 h-11 rounded-2xl bg-[#1B2330] border border-[#2A3548] flex items-center justify-center mx-auto mb-3 text-[#B3D1F4]">
                            <i className="fa fa-users text-sm" />
                        </div>
                        <p className="text-xs text-[#8E9EB3]">
                            Type a name or username above to discover people.
                        </p>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default Search;