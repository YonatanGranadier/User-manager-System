import { useState, useEffect } from 'react';
import { User } from '../models/User';
import { UserService } from '../services/UserService';
import '../styles/UsersList.css';

interface UsersListProps {
  onAddUser: () => void;
  onEditUser: (user: User) => void;
}

export default function UsersList({ onAddUser, onEditUser }: UsersListProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const userService = UserService.getInstance();

  // Subscribe to user changes
  useEffect(() => {
    const unsubscribe = userService.usersChanged.subscribe((updatedUsers) => {
      setUsers(updatedUsers);
      filterUsers(updatedUsers, searchQuery);
    });

    // Load initial users
    const initialUsers = userService.getAllUsers();
    setUsers(initialUsers);
    filterUsers(initialUsers, searchQuery);

    return unsubscribe;
  }, []);

  const filterUsers = (usersList: User[], query: string) => {
    if (!query.trim()) {
      setFilteredUsers(usersList);
      return;
    }

    const results = userService.searchUsers(query);
    setFilteredUsers(results);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    filterUsers(users, query);
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      setIsLoading(true);
      setTimeout(() => {
        userService.deleteUser(userId);
        setIsLoading(false);
      }, 300);
    }
  };

  const handleEditUser = (user: User) => {
    onEditUser(user);
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to delete all users? This action cannot be undone.')) {
      setIsLoading(true);
      setTimeout(() => {
        userService.clearAllUsers();
        setIsLoading(false);
      }, 300);
    }
  };

  return (
    <div className="users-container">
      <div className="users-header">
        <h1 className="users-title">Users Management</h1>
        <button
          className="btn btn-primary"
          onClick={onAddUser}
          disabled={isLoading}
        >
          + Add New User
        </button>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={searchQuery}
          onChange={handleSearch}
          className="search-input"
          disabled={isLoading}
        />
        <span className="search-results">
          {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} found
        </span>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="no-users">
          <p>No users found</p>
          <p className="no-users-subtext">
            {users.length === 0 ? 'Click "Add New User" to create your first user' : 'Try adjusting your search criteria'}
          </p>
        </div>
      ) : (
        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Created Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="user-row">
                  <td className="cell-name">{user.firstName}</td>
                  <td className="cell-name">{user.lastName}</td>
                  <td className="cell-email">{user.email}</td>
                  <td className="cell-phone">{user.phone}</td>
                  <td className="cell-date">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="cell-actions">
                    <button
                      className="btn btn-edit"
                      onClick={() => handleEditUser(user)}
                      disabled={isLoading}
                      title="Edit user"
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-delete"
                      onClick={() => handleDeleteUser(user.id)}
                      disabled={isLoading}
                      title="Delete user"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {users.length > 0 && (
        <div className="users-footer">
          <button
            className="btn btn-danger"
            onClick={handleClearAll}
            disabled={isLoading || users.length === 0}
          >
            Clear All Users
          </button>
        </div>
      )}
    </div>
  );
}
