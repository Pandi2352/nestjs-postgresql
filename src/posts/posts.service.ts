import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createPostDto: CreatePostDto) {
    const { categoryIds, ...postData } = createPostDto;

    // Verify author exists
    const author = await this.prisma.user.findUnique({
      where: { id: postData.authorId },
    });
    if (!author) {
      throw new NotFoundException(
        `User with ID ${postData.authorId} not found`,
      );
    }

    return this.prisma.post.create({
      data: {
        ...postData,
        // Connect categories if provided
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

  async findOne(id: number) {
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
      throw new NotFoundException(`Post with ID ${id} not found`);
    }

    return post;
  }

  async update(id: number, updatePostDto: UpdatePostDto) {
    await this.findOne(id);

    const { categoryIds, ...postData } = updatePostDto;

    return this.prisma.post.update({
      where: { id },
      data: {
        ...postData,
        // Replace all categories if provided
        categories: categoryIds
          ? {
              deleteMany: {}, // Remove existing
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

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.post.delete({
      where: { id },
    });
  }

  // Extra: Get posts by a specific user (demonstrates relation query)
  async findByAuthor(authorId: number) {
    return this.prisma.post.findMany({
      where: { authorId },
      include: {
        categories: {
          include: { category: { select: { id: true, name: true } } },
        },
      },
    });
  }
}
