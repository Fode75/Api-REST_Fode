import prisma from "../models/prisma.js"
import { hashPassword } from "../utils/passwords.js";

// Sélection sans le mot de passe
const userSelect = {
    id: true,
    email: true,
    name: true,
    createdAt: true,
    updatedAt: true,
};

const getAllUsers = async ({ page = 1, limit = 10 } = {}) => {
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [usersList, usersCount] = await Promise.all([
        prisma.user.findMany({
            skip,
            take: limitNum,
            select: userSelect,
        }),
        prisma.user.count(),
    ]);

    return {
        data: usersList,
        total: usersCount,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(usersCount / limitNum),
    };
};

const getUserById = async (id) => {
    const user = await prisma.user.findUnique({
        where: { id },
        select: userSelect,
    });

    return { data: user };
};

const createUser = async (userData) => {
    const createdUser = await prisma.user.create({
        data: {
            email: userData.email,
            name: userData.name,
            password: await hashPassword(userData.password),
        },
        select: userSelect,
    });
    return { data: createdUser };
};

const updateUser = async (id, userData) => {
    const updatedUser = await prisma.user.update({
        where: { id },
        data: {
            ...(userData.email && { email: userData.email }),
            ...(userData.name && { name: userData.name }),
        },
        select: userSelect,
    });

    return { data: updatedUser };
};

const deleteUser = async (id) => {
    return prisma.user.delete({ where: { id } });
};

export { getAllUsers, getUserById, createUser, updateUser, deleteUser };
