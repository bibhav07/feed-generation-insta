import { UserRepository } from "../../infrastructure/db/UserRepository";
import jwt from 'jsonwebtoken';
import bcrypt from "bcryptjs";

const userRepo = new UserRepository();
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_change_me'

export class AuthService {
    async signUp(username: string, email: string, password: string) {
        return await userRepo.createUser(username, email, password);
    }

    async login(email: string, password: string) {
        const user = await userRepo.findByEmail(email);
        console.log(user);
        
        if (!user) throw new Error('User not found');

        const isValid = await bcrypt.compare(password, user.password_hash);
        if (!isValid) throw new Error('Invalid password');

        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });
        return { token, user: { id: user.id, username: user.username } };
    }
}