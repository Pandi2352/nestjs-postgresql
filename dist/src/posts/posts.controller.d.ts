import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
export declare class PostsController {
    private readonly postsService;
    constructor(postsService: PostsService);
    create(createPostDto: CreatePostDto): Promise<{
        author: {
            name: string;
            email: string;
            id: number;
        };
        categories: ({
            category: {
                name: string;
                id: number;
                createdAt: Date;
            };
        } & {
            assignedAt: Date;
            categoryId: number;
            postId: number;
        })[];
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        published: boolean;
        authorId: number;
    }>;
    findAll(): Promise<({
        author: {
            name: string;
            id: number;
        };
        categories: ({
            category: {
                name: string;
                id: number;
            };
        } & {
            assignedAt: Date;
            categoryId: number;
            postId: number;
        })[];
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        published: boolean;
        authorId: number;
    })[]>;
    findOne(id: number): Promise<{
        author: {
            name: string;
            email: string;
            id: number;
        };
        categories: ({
            category: {
                name: string;
                id: number;
                createdAt: Date;
            };
        } & {
            assignedAt: Date;
            categoryId: number;
            postId: number;
        })[];
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        published: boolean;
        authorId: number;
    }>;
    update(id: number, updatePostDto: UpdatePostDto): Promise<{
        author: {
            name: string;
            email: string;
            id: number;
        };
        categories: ({
            category: {
                name: string;
                id: number;
                createdAt: Date;
            };
        } & {
            assignedAt: Date;
            categoryId: number;
            postId: number;
        })[];
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        published: boolean;
        authorId: number;
    }>;
    remove(id: number): Promise<{
        id: number;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        published: boolean;
        authorId: number;
    }>;
    findByAuthor(authorId: number): Promise<({
        categories: ({
            category: {
                name: string;
                id: number;
            };
        } & {
            assignedAt: Date;
            categoryId: number;
            postId: number;
        })[];
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        published: boolean;
        authorId: number;
    })[]>;
}
