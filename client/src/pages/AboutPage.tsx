import { Film, Star, Users, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-8 pt-24">
      <div className="max-w-4xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            About CineVerse
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Your ultimate destination for movie discovery, reviews, and personalized recommendations
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card>
            <CardHeader className="text-center">
              <Film className="w-12 h-12 mx-auto mb-2 text-primary" />
              <CardTitle className="text-lg">Movie Discovery</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Explore thousands of movies with detailed information, trailers, and cast details
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="text-center">
              <Star className="w-12 h-12 mx-auto mb-2 text-accent" />
              <CardTitle className="text-lg">User Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Share your thoughts and read authentic reviews from fellow movie enthusiasts
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="text-center">
              <TrendingUp className="w-12 h-12 mx-auto mb-2 text-primary" />
              <CardTitle className="text-lg">Smart Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Get personalized movie suggestions based on your preferences and viewing history
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="text-center">
              <Users className="w-12 h-12 mx-auto mb-2 text-accent" />
              <CardTitle className="text-lg">Community</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Connect with other movie lovers, share recommendations, and discover new favorites
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* About Content */}
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Our Mission</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground leading-relaxed">
                CineVerse is built for movie enthusiasts who want more than just basic information.
                We believe that discovering great movies should be an enjoyable, personalized experience
                that helps you find exactly what you're in the mood for.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Whether you're looking for the latest blockbuster, an indie gem, or trying to decide
                what to watch on a cozy night in, CineVerse combines the wisdom of the community
                with smart technology to guide you to your next favorite film.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Features</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">For Movie Lovers</h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• Comprehensive movie database with detailed information</li>
                    <li>• User-generated reviews and ratings</li>
                    <li>• Advanced search and filtering options</li>
                    <li>• Movie trailers and cast information</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">Smart Technology</h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• AI-powered recommendations</li>
                    <li>• Personalized suggestions based on your taste</li>
                    <li>• Trending movies and popularity metrics</li>
                    <li>• Genre-based discovery</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Get Started</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground leading-relaxed">
                Ready to discover your next favorite movie? Start by exploring our homepage to see
                trending movies, or use our advanced search to find something specific. Don't forget
                to create an account to save your favorites, write reviews, and get personalized recommendations!
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <a
                  href="/#"
                  className="inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Browse Movies
                </a>
                <a
                  href="/#/recommendations"
                  className="inline-flex items-center justify-center px-6 py-3 border border-border rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
                >
                  Get Recommendations
                </a>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 pt-8 border-t border-border">
          <p className="text-muted-foreground">
            © 2025 CineVerse. Made with ❤️ for movie lovers everywhere.
          </p>
        </div>
      </div>
    </div>
  );
}
