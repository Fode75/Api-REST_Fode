import prisma from "../models/prisma.js"

const getAllMovies = async ({ page = 1, limit = 10 } = {}) => {
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [moviesList, moviesCount] = await Promise.all([
        prisma.movie.findMany({ skip, take: limitNum }),
        prisma.movie.count(),
    ]);

    return {
        data: moviesList,
        total: moviesCount,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(moviesCount / limitNum),
    };
};

const getMovieById = async (id) => {
    const movie = await prisma.movie.findUnique({ where: { id } });
    return { data: movie };
};

const searchMovies = async ({ title, genre }) => {
    const movies = await prisma.movie.findMany({
        where: {
            ...(title && { title: { contains: title, mode: 'insensitive' } }),
            ...(genre && { genre: { contains: genre, mode: 'insensitive' } }),
        }
    });

    return { data: movies, total: movies.length };
};

const createMovie = async (movieData) => {
    const movie = await prisma.movie.create({
        data: {
            title: movieData.title,
            description: movieData.description,
            releaseYear: movieData.releaseYear,
            genre: movieData.genre,
            director: movieData.director,
            rating: movieData.rating ?? 0,
        }
    });
    return { data: movie };
};

const updateMovie = async (id, movieData) => {
    const movie = await prisma.movie.update({
        where: { id },
        data: {
            ...(movieData.title && { title: movieData.title }),
            ...(movieData.description !== undefined && { description: movieData.description }),
            ...(movieData.releaseYear && { releaseYear: movieData.releaseYear }),
            ...(movieData.genre && { genre: movieData.genre }),
            ...(movieData.director && { director: movieData.director }),
            ...(movieData.rating !== undefined && { rating: movieData.rating }),
        }
    });
    return { data: movie };
};

const deleteMovie = async (id) => {
    return prisma.movie.delete({ where: { id } });
};

export { getAllMovies, getMovieById, searchMovies, createMovie, updateMovie, deleteMovie };
