export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  createdAt: string;
}

export class UserModel implements User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  createdAt: string;

  constructor(
    firstName: string,
    lastName: string,
    email: string,
    phone: string,
    id: string = '',
    createdAt: string = new Date().toISOString()
  ) {
    this.id = id || this.generateId();
    this.firstName = firstName;
    this.lastName = lastName;
    this.email = email;
    this.phone = phone;
    this.createdAt = createdAt;
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  toJSON(): User {
    return {
      id: this.id,
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      phone: this.phone,
      createdAt: this.createdAt,
    };
  }
}
