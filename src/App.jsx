import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login/Login";
import Dashboard from "./pages/dashboard/Dashboard";
import Register from "./pages/Register/Register";
import MySkills from "./pages/MySkills/MySkills";
import BrowseSkills from "./pages/BrowseSkills/BrowseSkills";
import Messages from "./pages/Messages/Messages";
import Settings from "./pages/Settings/Settings";
import SavedSkills from "./pages/SavedSkills/SavedSkills";

function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Login />}
                />

                <Route
                    path="/dashboard"
                    element={<Dashboard />}
                />
                <Route
                    path="/register"
                    element={<Register />}
                />
                <Route
                    path="/my-skills"
                    element={<MySkills />}
                />
                <Route path="/browse-skills" element={<BrowseSkills />} />
                <Route path="/messages" element={<Messages />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/saved" element={<SavedSkills />} />


            </Routes>

        </BrowserRouter>

    );

}

export default App;