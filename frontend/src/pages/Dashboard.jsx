import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { blogAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Button from '../components/Button';

const Dashboard = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token, user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      fetchBlogs();
    }
  }, [authLoading, user]);

  const fetchBlogs = async () => {
    try {
      const response = await blogAPI.getAllBlogs();
      setBlogs(response);
    } catch (error) {
      setError('Failed to fetch blogs');
    } finally {
      setLoading(false);
    }
  };

  // Show loading while auth is initializing
  if (authLoading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  // Show loading while fetching blogs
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
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <Link to="/create-blog">
          <Button>Create New Blog</Button>
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      <div className="space-y-6">
        <Card className="border-dashed border-2 border-gray-300 hover:border-gray-400 transition-colors">
          <Card.Content className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-8 gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-medium text-gray-800 mb-1">Create New Blog</h3>
                <p className="text-gray-600">Start writing your next blog post</p>
              </div>
            </div>
            <Link to="/create-blog" className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto">Get Started</Button>
            </Link>
          </Card.Content>
        </Card>

        {blogs.slice(0, 5).map((blog) => {
          const isMainAuthor = blog.authors && blog.authors.length > 0 && 
            blog.authors[0]._id === user?._id;
          
          return (
            <Card key={blog._id} className="hover:shadow-lg transition-shadow">
              <Card.Content>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      Blog Post
                    </h3>
                    <p className="text-gray-600 mb-3 line-clamp-3">
                      {blog.content.substring(0, 200)}...
                    </p>
                    <div className="text-sm text-gray-500">
                      By: {blog.authors?.map(author => author.username).join(', ') || 'Unknown'}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:flex-col sm:gap-2 sm:flex-shrink-0">
                    <Link to={`/blog/${blog._id}`}>
                      <Button variant="outline" size="sm" className="w-full sm:w-auto">View</Button>
                    </Link>
                    <Link to={`/edit-blog/${blog._id}`}>
                      <Button size="sm" className="w-full sm:w-auto">Edit</Button>
                    </Link>
                    {isMainAuthor && (
                      <Link to={`/manage-moderators/${blog._id}`}>
                        <Button variant="secondary" size="sm" className="w-full sm:w-auto">Moderators</Button>
                      </Link>
                    )}
                  </div>
                </div>
              </Card.Content>
            </Card>
          );
        })}
      </div>

      <div className="mt-8 text-center">
        <Link to="/blogs">
          <Button variant="outline">View All Blogs</Button>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
