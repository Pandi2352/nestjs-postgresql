import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(createUserDto: CreateUserDto): Promise<{
        name: string;
        email: string;
        password: string;
        isActive: boolean;
        id: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findAll(): Promise<{
        name: string;
        email: string;
        isActive: boolean;
        id: number;
        createdAt: Date;
        updatedAt: Date;
        posts: {
            id: number;
            title: string;
            published: boolean;
        }[];
    }[]>;
    findOne(id: number): Promise<{
        name: string;
        email: string;
        isActive: boolean;
        id: number;
        createdAt: Date;
        updatedAt: Date;
        posts: {
            id: number;
            createdAt: Date;
            title: string;
            content: string;
            published: boolean;
        }[];
    }>;
    update(id: number, updateUserDto: UpdateUserDto): Promise<{
        name: string;
        email: string;
        isActive: boolean;
        id: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remove(id: number): Promise<{
        name: string;
        email: string;
        password: string;
        isActive: boolean;
        id: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
