"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PostsService = class PostsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createPostDto) {
        const { categoryIds, ...postData } = createPostDto;
        const author = await this.prisma.user.findUnique({
            where: { id: postData.authorId },
        });
        if (!author) {
            throw new common_1.NotFoundException(`User with ID ${postData.authorId} not found`);
        }
        return this.prisma.post.create({
            data: {
                ...postData,
                categories: categoryIds?.length
                    ? {
                        create: categoryIds.map((categoryId) => ({
                            category: { connect: { id: categoryId } },
                        })),
                    }
                    : undefined,
            },
            include: {
                author: { select: { id: true, name: true, email: true } },
                categories: {
                    include: { category: true },
                },
            },
        });
    }
    async findAll() {
        return this.prisma.post.findMany({
            include: {
                author: { select: { id: true, name: true } },
                categories: {
                    include: { category: { select: { id: true, name: true } } },
                },
            },
        });
    }
    async findOne(id) {
        const post = await this.prisma.post.findUnique({
            where: { id },
            include: {
                author: { select: { id: true, name: true, email: true } },
                categories: {
                    include: { category: true },
                },
            },
        });
        if (!post) {
            throw new common_1.NotFoundException(`Post with ID ${id} not found`);
        }
        return post;
    }
    async update(id, updatePostDto) {
        await this.findOne(id);
        const { categoryIds, ...postData } = updatePostDto;
        return this.prisma.post.update({
            where: { id },
            data: {
                ...postData,
                categories: categoryIds
                    ? {
                        deleteMany: {},
                        create: categoryIds.map((categoryId) => ({
                            category: { connect: { id: categoryId } },
                        })),
                    }
                    : undefined,
            },
            include: {
                author: { select: { id: true, name: true, email: true } },
                categories: {
                    include: { category: true },
                },
            },
        });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.post.delete({
            where: { id },
        });
    }
    async findByAuthor(authorId) {
        return this.prisma.post.findMany({
            where: { authorId },
            include: {
                categories: {
                    include: { category: { select: { id: true, name: true } } },
                },
            },
        });
    }
};
exports.PostsService = PostsService;
exports.PostsService = PostsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PostsService);
//# sourceMappingURL=posts.service.js.map