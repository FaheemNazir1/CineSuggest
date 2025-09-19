import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MovieCard } from "./MovieCard";
import type { TMDbMovie } from "@/types";

interface MovieCarouselProps {
  title: string;
  movies: TMDbMovie[];
  onViewAll?: () => void;
}

export function MovieCarousel({ title, movies, onViewAll }: MovieCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    
    const scrollAmount = 320; // Width of movie card + gap
    const currentScroll = scrollContainerRef.current.scrollLeft;
    const newScroll = direction === "left" 
      ? currentScroll - scrollAmount 
      : currentScroll + scrollAmount;
    
    scrollContainerRef.current.scrollTo({
      left: newScroll,
      behavior: "smooth",
    });
  };

  if (!movies || movies.length === 0) {
    return (
      <section className="mb-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold section-header" data-testid={`carousel-title-${title.toLowerCase().replace(/\s+/g, '-')}`}>
            {title}
          </h2>
        </div>
        <div className="text-center py-8 text-muted-foreground">
          No movies available at the moment.
        </div>
      </section>
    );
  }

  return (
    <section className="mb-12">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold section-header" data-testid={`carousel-title-${title.toLowerCase().replace(/\s+/g, '-')}`}>
          {title}
        </h2>
        <div className="flex items-center gap-4">
          {onViewAll && (
            <Button
              variant="ghost"
              onClick={onViewAll}
              className="text-muted-foreground hover:text-foreground"
              data-testid={`view-all-${title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              View All
            </Button>
          )}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => scroll("left")}
              className="p-2"
              data-testid={`scroll-left-${title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => scroll("right")}
              className="p-2"
              data-testid={`scroll-right-${title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
      
      <div
        ref={scrollContainerRef}
        className="carousel-container flex overflow-x-auto gap-6 pb-4"
        data-testid={`carousel-container-${title.toLowerCase().replace(/\s+/g, '-')}`}
      >
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  );
}
