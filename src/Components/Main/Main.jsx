import Home from "../Home/Home";
import HomeSuggestions from "../HomeSuggestions/HomeSuggestions";
import SideBar from "../SideMenu/SideBar";

const Main = () => {
    return <div className="min-h-screen w-full bg-zinc-950 text-zinc-100 grid grid-cols-12">
        <SideBar />
        <Home />
        <HomeSuggestions />
    </div>
};

export default Main;