import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { blogAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Button from '../components/Button';

const AllBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useAuth();

  // Function to decode JWT token and get user ID
  const getCurrentUserId = () => {
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.id;
    } catch (error) {
      return null;
    }
  };

  const currentUserId = getCurrentUserId();

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const blogsData = await blogAPI.getAllBlogs();
      setBlogs(blogsData);
    } catch (error) {
      setError('Failed to fetch blogs');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-lg text-gray-600">Loading blogs...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">All Blogs</h1>
        {token && (
          <Link to="/create-blog">
            <Button>Create New Blog</Button>
          </Link>
        )}
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {blogs.length === 0 ? (
        <Card>
          <Card.Content>
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-800 mb-2">No blogs yet</h3>
              <p className="text-gray-600 mb-4">Be the first to create a blog post!</p>
              {token && (
                <Link to="/create-blog">
                  <Button>Create First Blog</Button>
                </Link>
              )}
            </div>
          </Card.Content>
        </Card>
      ) : (
        <div className="space-y-6">
          {blogs.map((blog) => {
            const isMainAuthor = blog.authors && blog.authors.length > 0 && 
              blog.authors[0]._id === currentUserId;
            
            return (
              <Card key={blog._id} className="hover:shadow-lg transition-shadow">
                <Card.Content>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">
                        Blog Post
                      </h3>
                      <p className="text-gray-600 mb-4 line-clamp-3">
                        {blog.content.substring(0, 250)}...
                      </p>
                      <div className="text-sm text-gray-500 space-y-1">
                        <div>By: {blog.authors?.map(author => author.username).join(', ') || 'Unknown'}</div>
                        <div>Created: {new Date(blog.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 sm:flex-col sm:gap-2 sm:flex-shrink-0">
                      <Link to={`/blog/${blog._id}`}>
                        <Button variant="outline" size="sm" className="w-full sm:w-auto">Read More</Button>
                      </Link>
                      {token && (
                        <>
                          <Link to={`/edit-blog/${blog._id}`}>
                            <Button size="sm" className="w-full sm:w-auto">Edit</Button>
                          </Link>
                          {isMainAuthor && (
                            <Link to={`/manage-moderators/${blog._id}`}>
                              <Button variant="secondary" size="sm" className="w-full sm:w-auto">Moderators</Button>
                            </Link>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </Card.Content>
              </Card>
            );
          })}
        </div>
      )}

      {token && (
        <div className="mt-8 text-center">
          <Link to="/dashboard">
            <Button variant="outline">Go to Dashboard</Button>
          </Link>
        </div>
      )}
    </div>
  );
};

export default AllBlogs;
