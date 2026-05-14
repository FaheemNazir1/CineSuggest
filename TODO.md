# TODO: Fix ML Recommendations to Show Movies Related to User Choices

## Tasks
- [x] Add `discoverMovies` method to `server/services/tmdb.ts` for flexible movie discovery with parameters.
- [x] Modify `fetchMovieCandidates` in `server/services/ml-recommendations.ts` to use discover endpoint with filters for genres, language, and runtime based on user preferences.
- [ ] Test the updated recommendations to ensure they match user selections.

## Future Enhancement
- [ ] Implement machine learning model for personalized recommendations based on user likes/dislikes and ratings to predict high-rating movies.
