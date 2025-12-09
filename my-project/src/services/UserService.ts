import { User, UserModel } from '../models/User';
import { EventEmitter } from './EventEmitter';

export class UserService {
  private static instance: UserService;
  private users: User[] = [];
  private readonly STORAGE_KEY = 'users_database';
  public usersChanged = new EventEmitter<User[]>();

  private constructor() {
    this.loadUsersFromStorage();
  }

  static getInstance(): UserService {
    if (!UserService.instance) {
      UserService.instance = new UserService();
    }
    return UserService.instance;
  }

  // Load users from localStorage
  private loadUsersFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        this.users = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading users from localStorage:', error);
      this.users = [];
    }
  }

  // Save users to localStorage
  private saveUsersToStorage(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.users));
      this.usersChanged.emit([...this.users]);
    } catch (error) {
      console.error('Error saving users to localStorage:', error);
    }
  }

  // Get all users
  getAllUsers(): User[] {
    return [...this.users];
  }

  // Get user by ID
  getUserById(id: string): User | null {
    return this.users.find(user => user.id === id) || null;
  }

  // Add new user
  addUser(firstName: string, lastName: string, email: string, phone: string): User {
    const newUser = new UserModel(firstName, lastName, email, phone);
    const user = newUser.toJSON();
    this.users.push(user);
    this.saveUsersToStorage();
    return user;
  }

  // Update existing user
  updateUser(id: string, firstName: string, lastName: string, email: string, phone: string): User | null {
    const userIndex = this.users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
      return null;
    }

    this.users[userIndex] = {
      ...this.users[userIndex],
      firstName,
      lastName,
      email,
      phone,
    };

    this.saveUsersToStorage();
    return this.users[userIndex];
  }

  // Delete user
  deleteUser(id: string): boolean {
    const initialLength = this.users.length;
    this.users = this.users.filter(user => user.id !== id);
    
    if (this.users.length < initialLength) {
      this.saveUsersToStorage();
      return true;
    }
    return false;
  }

  // Clear all users
  clearAllUsers(): void {
    this.users = [];
    this.saveUsersToStorage();
  }

  // Search users
  searchUsers(query: string): User[] {
    const lowerQuery = query.toLowerCase();
    return this.users.filter(user =>
      user.firstName.toLowerCase().includes(lowerQuery) ||
      user.lastName.toLowerCase().includes(lowerQuery) ||
      user.email.toLowerCase().includes(lowerQuery) ||
      user.phone.includes(query)
    );
  }

  // Validate email format
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validate phone format (basic validation)
  isValidPhone(phone: string): boolean {
    const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
    return phoneRegex.test(phone);
  }
}
