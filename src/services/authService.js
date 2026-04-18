import prisma from "../models/prisma.js"
import { comparePasswords, hashPassword } from "../utils/passwords.js";
import { generateToken } from "../utils/token.js";

const login = async ({ email, password }) => {
    const user = await prisma.user.findUnique({
        where: { email },
        select: { id: true, name: true, email: true, password: true }
    });

    if (!user) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    const isPasswordValid = await comparePasswords(password, user.password);

    if (!isPasswordValid) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    const token = generateToken(user.id);

    return {
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
        },
        token,
    }
};

const register = async ({ email, name, password }) => {
    // Vérifier si l'email est déjà utilisé
    const existingUser = await prisma.user.findUnique({
        where: { email }
    });

    if (existingUser) {
        const error = new Error("Email already in use");
        error.statusCode = 409;
        throw error;
    }

    // Hash du mot de passe
    const hashedPassword = await hashPassword(password);

    // Création de l'utilisateur
    const user = await prisma.user.create({
        data: { email, name, password: hashedPassword },
        select: { id: true, name: true, email: true, createdAt: true }
    });

    const token = generateToken(user.id);

    return { user, token };
};

const getMe = async (userId) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, email: true, createdAt: true, updatedAt: true }
    });

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return { user };
};

export { login, register, getMe };
