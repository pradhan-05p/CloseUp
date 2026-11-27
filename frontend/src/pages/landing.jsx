import '../landing.css'
import { Link } from 'react-router-dom';

export default function LandingPage() {
    return (
        <div className="landingPageContainer">
            <nav>
                <div className="navheader">
                    <h2><b><i>CloseUp</i></b></h2>
                </div>
            </nav>

            <div className="landingMainContainer">
                <div>
                    <h1><span style={{ color: "#d45f06" }}>Connect</span> with Someone  <span style={{ color: "#f20c0c" }}>Special💖</span></h1>
                    <p>Cover the Emotions With <i>CloseUp</i></p>
                    <div role='button'>
                        <Link to={"/auth"}>Get Started</Link>
                    </div>
                </div>
                <div>
                    <img src="./mobile.png" alt="img" />
                </div>
            </div>

        </div>
    )
}