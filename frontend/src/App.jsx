import { AuthProvider } from "./contexts/authContext";
import AuthenticationPage from "./pages/authentication";
import LandingPage from "./pages/landing";
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import VideoMeetComponent from "./pages/videomeet";
import HomeComponent from "./pages/home" 
import History from "./pages/history";


function App() {

  return (
    <div>
      <Router>
        <AuthProvider>
          <Routes>
            <Route path='/' element={<LandingPage />}></Route>
            <Route path='/auth' element={<AuthenticationPage />}></Route>
            <Route path='/meet/:url' element={<VideoMeetComponent />}></Route>
            <Route path='/home' element={<HomeComponent />}></Route>
            <Route path="/history" element={<History />} />
          </Routes>
        </AuthProvider>
      </Router>
    </div>
  )
}

export default App
