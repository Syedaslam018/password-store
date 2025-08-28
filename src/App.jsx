import { createContext, useContext, useReducer, useState } from 'react';
import { Search, Plus, Edit, Trash2, Eye, EyeOff, Lock } from 'lucide-react';

// Password Context
const PasswordContext = createContext();

// Password Reducer
const passwordReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_PASSWORD':
      return [...state, { ...action.payload, id: Date.now() }];
    case 'UPDATE_PASSWORD':
      return state.map(password => 
        password.id === action.payload.id ? action.payload : password
      );
    case 'DELETE_PASSWORD':
      return state.filter(password => password.id !== action.payload);
    default:
      return state;
  }
};

// Initial passwords data
const initialPasswords = [
  { id: 1, title: 'Gmail', username: 'user@gmail.com', password: 'mySecretPass123', category: 'Email' },
  { id: 2, title: 'Facebook', username: 'user@example.com', password: 'socialPass456', category: 'Social' },
  { id: 3, title: 'Bank Account', username: 'john.doe', password: 'bankPass789', category: 'Finance' }
];

// Context Provider Component
const PasswordProvider = ({ children }) => {
  const [passwords, dispatch] = useReducer(passwordReducer, initialPasswords);
  const [searchTerm, setSearchTerm] = useState('');

  const addPassword = (password) => {
    dispatch({ type: 'ADD_PASSWORD', payload: password });
  };

  const updatePassword = (password) => {
    dispatch({ type: 'UPDATE_PASSWORD', payload: password });
  };

  const deletePassword = (id) => {
    dispatch({ type: 'DELETE_PASSWORD', payload: id });
  };

  const filteredPasswords = passwords.filter(password =>
    password.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    password.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    password.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <PasswordContext.Provider value={{
      passwords,
      filteredPasswords,
      searchTerm,
      setSearchTerm,
      addPassword,
      updatePassword,
      deletePassword,
      totalCount: passwords.length
    }}>
      {children}
    </PasswordContext.Provider>
  );
};

// Custom hook to use Password Context
const usePasswords = () => {
  const context = useContext(PasswordContext);
  if (!context) {
    throw new Error('usePasswords must be used within a PasswordProvider');
  }
  return context;
};

// Password Form Component (Child)
const PasswordForm = ({ editingPassword, setEditingPassword, setShowForm }) => {
  const { addPassword, updatePassword } = usePasswords();
  const [formData, setFormData] = useState(
    editingPassword || { title: '', username: '', password: '', category: '' }
  );

  const handleSubmit = () => {
    if (!formData.title || !formData.username || !formData.password) {
      alert('Please fill in all required fields');
      return;
    }

    if (editingPassword) {
      updatePassword(formData);
    } else {
      addPassword(formData);
    }

    setFormData({ title: '', username: '', password: '', category: '' });
    setEditingPassword(null);
    setShowForm(false);
  };

  const handleCancel = () => {
    setFormData({ title: '', username: '', password: '', category: '' });
    setEditingPassword(null);
    setShowForm(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        {editingPassword ? 'Edit Password' : 'Add New Password'}
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Title *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Gmail, Facebook"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Username/Email *
          </label>
          <input
            type="text"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="username or email"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password *
          </label>
          <input
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="password"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select Category</option>
            <option value="Email">Email</option>
            <option value="Social">Social Media</option>
            <option value="Finance">Finance</option>
            <option value="Work">Work</option>
            <option value="Shopping">Shopping</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            {editingPassword ? 'Update Password' : 'Add Password'}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="flex-1 bg-gray-500 text-white py-3 px-4 rounded-lg hover:bg-gray-600 transition-colors font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

// Password Item Component (Child)
const PasswordItem = ({ password, setEditingPassword, setShowForm }) => {
  const { deletePassword } = usePasswords();
  const [showPassword, setShowPassword] = useState(false);

  const handleEdit = () => {
    setEditingPassword(password);
    setShowForm(true);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this password?')) {
      deletePassword(password.id);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-1">{password.title}</h3>
          {password.category && (
            <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
              {password.category}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleEdit}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={handleDelete}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Username</label>
          <div className="text-gray-800 bg-gray-50 p-2 rounded">{password.username}</div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Password</label>
          <div className="flex items-center gap-2">
            <div className="flex-1 text-gray-800 bg-gray-50 p-2 rounded font-mono">
              {showPassword ? password.password : '••••••••••••'}
            </div>
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Search Bar Component (Child)
const SearchBar = () => {
  const { searchTerm, setSearchTerm } = usePasswords();

  return (
    <div className="relative mb-6">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search passwords by title, username, or category..."
        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
    </div>
  );
};

// Statistics Component (Child)
const Statistics = () => {
  const { totalCount, filteredPasswords } = usePasswords();

  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg p-6 mb-6">
      <div className="flex items-center gap-4">
        <Lock size={32} />
        <div>
          <h2 className="text-2xl font-bold">Password Keeper</h2>
          <p className="text-blue-100">
            Total Passwords: {totalCount} | 
            {filteredPasswords.length !== totalCount && ` Showing: ${filteredPasswords.length}`}
          </p>
        </div>
      </div>
    </div>
  );
};

// Password List Component (Child)
const PasswordList = ({ setEditingPassword, setShowForm }) => {
  const { filteredPasswords, searchTerm } = usePasswords();

  if (filteredPasswords.length === 0) {
    return (
      <div className="text-center py-12">
        <Lock size={64} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-600 mb-2">
          {searchTerm ? 'No passwords found' : 'No passwords stored yet'}
        </h3>
        <p className="text-gray-500">
          {searchTerm 
            ? 'Try adjusting your search terms'
            : 'Add your first password to get started'
          }
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
      {filteredPasswords.map((password) => (
        <PasswordItem
          key={password.id}
          password={password}
          setEditingPassword={setEditingPassword}
          setShowForm={setShowForm}
        />
      ))}
    </div>
  );
};

// Main Component
const PasswordKeeper = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingPassword, setEditingPassword] = useState(null);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto p-6">
        <Statistics />
        
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Your Passwords</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Plus size={20} />
            Add Password
          </button>
        </div>

        {showForm && (
          <PasswordForm
            editingPassword={editingPassword}
            setEditingPassword={setEditingPassword}
            setShowForm={setShowForm}
          />
        )}

        <SearchBar />
        
        <PasswordList 
          setEditingPassword={setEditingPassword} 
          setShowForm={setShowForm}
        />
      </div>
    </div>
  );
};

// App Component with Context Provider
export default function App() {
  return (
    <PasswordProvider>
      <PasswordKeeper />
    </PasswordProvider>
  );
}