import { Facebook, Twitter, Instagram, Youtube } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-16" data-testid="footer">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold text-primary mb-4">CineVerse</h3>
            <p className="text-muted-foreground">
              Discover your next favorite movie with personalized AI-powered recommendations.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Explore</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <a href="/" className="hover:text-foreground transition-colors" data-testid="footer-movies">
                  Movies
                </a>
              </li>
              <li>
                <a href="/" className="hover:text-foreground transition-colors" data-testid="footer-tv-shows">
                  TV Shows
                </a>
              </li>
              <li>
                <a href="/categories" className="hover:text-foreground transition-colors" data-testid="footer-genres">
                  Genres
                </a>
              </li>
              <li>
                <a href="/category/upcoming" className="hover:text-foreground transition-colors" data-testid="footer-new-releases">
                  New Releases
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Community</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <a href="/reviews" className="hover:text-foreground transition-colors" data-testid="footer-reviews">
                  Reviews
                </a>
              </li>
              <li>
                <a href="/" className="hover:text-foreground transition-colors" data-testid="footer-discussions">
                  Discussions
                </a>
              </li>
              <li>
                <a href="/" className="hover:text-foreground transition-colors" data-testid="footer-watchlists">
                  Watchlists
                </a>
              </li>
              <li>
                <a href="/recommendations" className="hover:text-foreground transition-colors" data-testid="footer-recommendations">
                  Recommendations
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Follow Us</h4>
            <div className="flex space-x-4">
              <a 
                href="#" 
                className="text-muted-foreground hover:text-primary transition-colors" 
                data-testid="footer-facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a 
                href="#" 
                className="text-muted-foreground hover:text-primary transition-colors" 
                data-testid="footer-twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a 
                href="#" 
                className="text-muted-foreground hover:text-primary transition-colors" 
                data-testid="footer-instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a 
                href="#" 
                className="text-muted-foreground hover:text-primary transition-colors" 
                data-testid="footer-youtube"
              >
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
        
        <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
          <p data-testid="footer-copyright">&copy; 2024 CineVerse. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
