import { AppRoutes } from "@/routes/app-routes";
import { Footer } from "@/components/Footer";

function App() {

    return (
        <div className="flex flex-column min-h-screen surface-ground">

            <div className="flex flex-column flex-grow-1">
                <AppRoutes />
            </div>

            <Footer />

        </div>
    );
}

export default App;