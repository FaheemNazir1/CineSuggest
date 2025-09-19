import { useState } from "react";
import { Link } from "wouter";
import { Search, User, Menu, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthModals } from "./AuthModals";
import { ProfileModal } from "./ProfileModal";

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [showAuthModals, setShowAuthModals] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to search results
      window.location.href = `/#search?q=${encodeURIComponent(searchQuery)}`;
    }
  };

  const handleAuthClick = (mode: "login" | "register") => {
    setAuthMode(mode);
    setShowAuthModals(true);
  };

  const handleLogout = async () => {
    try {
      await logout();
      setShowProfileModal(false);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <>
      <nav className="fixed top-0 w-full z-50 bg-background/90 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-2xl font-bold text-primary" data-testid="logo">
              CineVerse
            </Link>
            <div className="hidden md:flex space-x-6">
              <Link href="/" className="hover:text-primary transition-colors" data-testid="nav-home">
                Home
              </Link>
              <Link href="/categories" className="hover:text-primary transition-colors" data-testid="nav-categories">
                Categories
              </Link>
              <Link href="/recommendations" className="hover:text-primary transition-colors" data-testid="nav-recommendations">
                Recommendations
              </Link>
              <Link href="/reviews" className="hover:text-primary transition-colors" data-testid="nav-reviews">
                Reviews
              </Link>
              <Link href="/about" className="hover:text-primary transition-colors" data-testid="nav-about">
                About
              </Link>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <form onSubmit={handleSearch} className="hidden md:flex items-center space-x-2">
              <Input
                type="search"
                placeholder="Search movies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
                data-testid="search-input"
              />
              <Button type="submit" size="sm" variant="ghost" data-testid="search-button">
                <Search className="w-4 h-4" />
              </Button>
            </form>

            {isAuthenticated ? (
              <div className="hidden md:flex items-center space-x-2">
                <Button
                  variant="ghost"
                  onClick={() => setShowProfileModal(true)}
                  className="flex items-center space-x-2"
                  data-testid="profile-button"
                >
                  <User className="w-4 h-4" />
                  <span>{user?.username}</span>
                </Button>
                <Button variant="ghost" onClick={handleLogout} data-testid="logout-button">
                  Logout
                </Button>
              </div>
            ) : (
              <div className="hidden md:flex items-center space-x-2">
                <Button
                  variant="ghost"
                  onClick={() => handleAuthClick("login")}
                  data-testid="login-button"
                >
                  Login
                </Button>
                <Button
                  onClick={() => handleAuthClick("register")}
                  data-testid="register-button"
                >
                  Sign Up
                </Button>
              </div>
            )}

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              data-testid="mobile-menu-button"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-card border-t border-border">
            <div className="px-4 py-4 space-y-4">
              <form onSubmit={handleSearch} className="flex items-center space-x-2">
                <Input
                  type="search"
                  placeholder="Search movies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                  data-testid="mobile-search-input"
                />
                <Button type="submit" size="sm" variant="ghost" data-testid="mobile-search-button">
                  <Search className="w-4 h-4" />
                </Button>
              </form>
              
              <div className="space-y-2">
                <Link href="/" className="block py-2 hover:text-primary transition-colors" data-testid="mobile-nav-home">
                  Home
                </Link>
                <Link href="/categories" className="block py-2 hover:text-primary transition-colors" data-testid="mobile-nav-categories">
                  Categories
                </Link>
                <Link href="/recommendations" className="block py-2 hover:text-primary transition-colors" data-testid="mobile-nav-recommendations">
                  Recommendations
                </Link>
                <Link href="/reviews" className="block py-2 hover:text-primary transition-colors" data-testid="mobile-nav-reviews">
                  Reviews
                </Link>
                <Link href="/about" className="block py-2 hover:text-primary transition-colors" data-testid="mobile-nav-about">
                  About
                </Link>
              </div>

              <div className="pt-4 border-t border-border">
                {isAuthenticated ? (
                  <div className="space-y-2">
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setShowProfileModal(true);
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full justify-start"
                      data-testid="mobile-profile-button"
                    >
                      <User className="w-4 h-4 mr-2" />
                      {user?.username}
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={handleLogout}
                      className="w-full justify-start"
                      data-testid="mobile-logout-button"
                    >
                      Logout
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Button
                      variant="ghost"
                      onClick={() => {
                        handleAuthClick("login");
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full justify-start"
                      data-testid="mobile-login-button"
                    >
                      Login
                    </Button>
                    <Button
                      onClick={() => {
                        handleAuthClick("register");
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full justify-start"
                      data-testid="mobile-register-button"
                    >
                      Sign Up
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      <AuthModals
        isOpen={showAuthModals}
        onClose={() => setShowAuthModals(false)}
        mode={authMode}
        onSwitchMode={setAuthMode}
      />

      {isAuthenticated && (
        <ProfileModal
          isOpen={showProfileModal}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </>
  );
}
