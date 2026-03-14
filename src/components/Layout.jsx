import Header from './Header';
import BottomNavbar from './BottomNavbar';
import Footer from './Footer';

export default function Layout({ children }) {
    return (
        <div className="min-h-screen bg-white flex flex-col">
            <Header />
            {/* max-w container with NO extra side padding – children handle their own px */}
            <main className="flex-1 pb-20 sm:pb-0 w-full max-w-screen-xl mx-auto">
                {children}
            </main>
            <Footer />
            <BottomNavbar />
        </div>
    );
}
