import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { blogAPI, authAPI } from '../utils/api';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';

const ManageModerators = () => {
  const { blogId } = useParams();
  const [moderators, setModerators] = useState([]);
  const [newModeratorUsername, setNewModeratorUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchModerators();
  }, [blogId]);

  const fetchModerators = async () => {
    try {
      const response = await blogAPI.getModerators(blogId);
      setModerators(response.moderators);
    } catch (error) {
      setError('Failed to fetch moderators');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleUserSearch = async (query) => {
    try {
      const response = await authAPI.searchUsers(query);
      setSearchResults(response.users || []);
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setNewModeratorUsername(user.username);
    setSearchResults([]);
  };

  const handleAssignModerator = async (e) => {
    e.preventDefault();
    
    if (!newModeratorUsername.trim()) {
      setError('Please enter a username');
      return;
    }

    if (!selectedUser) {
      setError('Please select a user from the search results');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await blogAPI.assignModerator(blogId, newModeratorUsername);
      
      if (response.message === 'Moderator assigned successfully') {
        setSuccess('Moderator assigned successfully!');
        setNewModeratorUsername('');
        setSelectedUser(null);
        setSearchResults([]);
        fetchModerators(); // Refresh the list
      } else {
        setError(response.message || 'Failed to assign moderator');
      }
    } catch (error) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveModerator = async (username) => {
    if (!confirm(`Are you sure you want to remove ${username} as a moderator?`)) {
      return;
    }

    try {
      const response = await blogAPI.removeModerator(blogId, username);
      
      if (response.message === 'Moderator removed successfully') {
        setSuccess('Moderator removed successfully!');
        fetchModerators(); // Refresh the list
      } else {
        setError(response.message || 'Failed to remove moderator');
      }
    } catch (error) {
      setError('An error occurred. Please try again.');
    }
  };

  const clearForm = () => {
    setNewModeratorUsername('');
    setSelectedUser(null);
    setSearchResults([]);
    setError('');
    setSuccess('');
  };

  if (fetchLoading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-lg text-gray-600">Loading moderators...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Manage Blog Moderators</h1>
              <p className="text-gray-600 mt-2">
                Assign users as moderators to allow them to edit this blog
              </p>
            </div>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => navigate(`/blog/${blogId}`)}
                className="flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span>Back to Blog</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/dashboard')}
                className="flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span>Dashboard</span>
              </Button>
            </div>
          </div>
        </Card.Header>
        
        <Card.Content>
          {/* Add Moderator Form */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add New Moderator
            </h3>
            
            <form onSubmit={handleAssignModerator}>
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {error}
                </div>
              )}
              
              {success && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {success}
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="md:col-span-2">
                  <Input
                    label="Search Users"
                    type="search"
                    value={newModeratorUsername}
                    onChange={(e) => setNewModeratorUsername(e.target.value)}
                    placeholder="Start typing to search for users..."
                    searchSuggestions={searchResults}
                    onSuggestionSelect={handleUserSelect}
                    onSearch={handleUserSearch}
                    required
                  />
                  {selectedUser && (
                    <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-medium text-sm">
                            {selectedUser.username.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{selectedUser.username}</p>
                          <p className="text-sm text-gray-600">Current Role: {selectedUser.role}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-end space-x-2">
                  <Button
                    type="submit"
                    disabled={loading || !selectedUser}
                    className="flex-1"
                  >
                    {loading ? (
                      <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Adding...</span>
                      </div>
                    ) : (
                      'Add Moderator'
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={clearForm}
                    className="px-4"
                  >
                    Clear
                  </Button>
                </div>
              </div>
            </form>
          </div>

          {/* Current Moderators List */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 flex items-center">
                <svg className="w-5 h-5 text-gray-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Current Moderators ({moderators.length})
              </h3>
            </div>
            
            {moderators.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-b-lg">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                </div>
                <p className="text-gray-600 text-lg">No moderators assigned yet</p>
                <p className="text-gray-500 mt-2">Add users as moderators to help manage this blog</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {moderators.map((moderator) => (
                  <div key={moderator._id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-semibold text-sm">
                            {moderator.username.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800 text-lg">{moderator.username}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {moderator.role}
                            </span>
                            <span className="text-sm text-gray-500">Moderator</span>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleRemoveModerator(moderator.username)}
                        className="flex items-center space-x-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        <span>Remove</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card.Content>
      </Card>
    </div>
  );
};

export default ManageModerators;
