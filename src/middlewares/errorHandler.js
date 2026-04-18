const errorHandler = (err, req, res, next) => {
    console.error(err.stack);

    // Gestion des erreurs Prisma
    if (err.code === 'P2002') {
        return res.status(409).json({
            message: "A record with this value already exists (unique constraint violated)."
        });
    }

    if (err.code === 'P2025') {
        return res.status(404).json({
            message: "Record not found."
        });
    }

    // Utiliser le statusCode personnalisé s'il existe
    const statusCode = err.statusCode || 500;

    return res.status(statusCode).json({
        message: err.message || "Internal Server Error"
    });
};

export default errorHandler;
