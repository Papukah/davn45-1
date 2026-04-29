const mongoose = require('mongoose');
const Movie = require('./movieModel');

async function connectDB() {
    await mongoose.connect('mongodb://127.0.0.1:27017/movieDB');
    await Movie.deleteMany({});
}

async function addMovies() {
    await Movie.create({
        title: 'The Godfather',
        director: 'Francis Ford Coppola',
        releaseYear: 1972,
        genre: 'Drama',
        imdbRating: 9.2,
    });

    try {
        await Movie.create([
            {
                title: 'Inception',
                director: 'Christopher Nolan',
                releaseYear: 2015,
                genre: 'Action',
                imdbRating: 8.8,
            },
            {
                title: 'The Dark Knight',
                director: 'Christopher Nolan',
                releaseYear: 2008,
                genre: 'Action',
                imdbRating: 9.0,
            },
            {
                title: 'Bad Movie',
                director: 'Unknown',
                releaseYear: 2020,
                genre: 'Comedy',
                imdbRating: 12,
            },
        ]);
    } catch (err) {
        console.log('Validation error caught (expected):', err.message);
    }
}

async function getMovies() {
    const all = await Movie.find();
    console.log('All movies:', all.map((m) => m.title));

    const topRated = await Movie.find({ imdbRating: { $gt: 8.0 } });
    console.log('Rating > 8.0:', topRated.map((m) => m.title));

    const filtered = await Movie.find({
        releaseYear: { $gt: 2010 },
        genre: { $in: ['Action', 'Drama'] },
    });
    console.log('After 2010, Action or Drama:', filtered.map((m) => m.title));

    const hidden = await Movie.find().select('-_id -__v');
    console.log('Without _id and __v:', hidden);
}

async function updateMovieRating(movieId, newRating) {
    const updated = await Movie.findByIdAndUpdate(
        movieId,
        { imdbRating: newRating },
        { returnDocument: 'after', runValidators: true }
    );

    if (updated) {
        console.log('Updated movie:', updated.title, '| New rating:', updated.imdbRating);
    } else {
        console.log('Movie not found');
    }
}

async function removeMovie(movieId) {
    const result = await Movie.deleteOne({ _id: movieId });

    if (result.deletedCount === 0) {
        console.log('ფილმი ვერ მოიძებნა');
    } else {
        console.log('ფილმი წარმატებით წაიშალა');
    }
}

async function main() {
    await connectDB();
    await addMovies();
    await getMovies();

    const firstMovie = await Movie.findOne({ title: 'The Godfather' });

    if (firstMovie) {
        await updateMovieRating(firstMovie._id, 9.5);
        await removeMovie(firstMovie._id);
    }

    await mongoose.disconnect();
}

main().catch(console.error);