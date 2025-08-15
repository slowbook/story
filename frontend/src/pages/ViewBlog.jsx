import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { blogAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Button from '../components/Button';

const ViewBlog = () => {
  const { blogId } = useParams();
  const [blog, setBlog] = useState(null);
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
  const isMainAuthor = blog && blog.authors && blog.authors.length > 0 && 
    blog.authors[0]._id === currentUserId;

  useEffect(() => {
    fetchBlog();
  }, [blogId]);

  const fetchBlog = async () => {
    try {
      const blogData = await blogAPI.getBlog(blogId);
      setBlog(blogData);
    } catch (error) {
      setError('Failed to fetch blog');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-lg text-gray-600">Loading blog...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <Card.Content>
            <div className="text-center py-8">
              <div className="text-red-600 mb-4">{error}</div>
              <Link to="/blogs">
                <Button variant="outline">Back to Blogs</Button>
              </Link>
            </div>
          </Card.Content>
        </Card>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <Card.Content>
            <div className="text-center py-8">
              <div className="text-gray-600 mb-4">Blog not found</div>
              <Link to="/blogs">
                <Button variant="outline">Back to Blogs</Button>
              </Link>
            </div>
          </Card.Content>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <Card.Header>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Blog Post</h1>
              <div className="text-sm text-gray-600">
                By: {blog.authors?.map(author => author.username).join(', ') || 'Unknown Author'}
              </div>
              <div className="text-sm text-gray-500">
                Created: {new Date(blog.createdAt).toLocaleDateString()}
              </div>
            </div>
            {token && (
              <div className="flex space-x-2">
                <Link to={`/edit-blog/${blog._id}`}>
                  <Button size="sm">Edit</Button>
                </Link>
                {isMainAuthor && (
                  <Link to={`/manage-moderators/${blog._id}`}>
                    <Button variant="outline" size="sm">Manage Moderators</Button>
                  </Link>
                )}
              </div>
            )}
          </div>
        </Card.Header>
        <Card.Content>
          <div className="prose prose-gray max-w-none">
            <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
              {blog.content}
            </div>
          </div>
        </Card.Content>
        <Card.Footer>
          <div className="flex justify-between items-center">
            <Link to="/blogs">
              <Button variant="outline">Back to All Blogs</Button>
            </Link>
            {token && (
              <Link to="/dashboard">
                <Button variant="outline">Dashboard</Button>
              </Link>
            )}
          </div>
        </Card.Footer>
      </Card>
    </div>
  );
};

export default ViewBlog;
