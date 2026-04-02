import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
    create(createCategoryDto: CreateCategoryDto): Promise<{
        name: string;
        id: number;
        createdAt: Date;
    }>;
    findAll(): Promise<({
        posts: ({
            post: {
                id: number;
                title: string;
                published: boolean;
            };
        } & {
            assignedAt: Date;
            categoryId: number;
            postId: number;
        })[];
    } & {
        name: string;
        id: number;
        createdAt: Date;
    })[]>;
    findOne(id: number): Promise<{
        posts: ({
            post: {
                id: number;
                title: string;
                published: boolean;
                author: {
                    name: string;
                    id: number;
                };
            };
        } & {
            assignedAt: Date;
            categoryId: number;
            postId: number;
        })[];
    } & {
        name: string;
        id: number;
        createdAt: Date;
    }>;
    update(id: number, updateCategoryDto: UpdateCategoryDto): Promise<{
        name: string;
        id: number;
        createdAt: Date;
    }>;
    remove(id: number): Promise<{
        name: string;
        id: number;
        createdAt: Date;
    }>;
}
